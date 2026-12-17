// Integration tests. They need a real MongoDB:
//   MONGODB_URI_TEST=mongodb://127.0.0.1:27017/dayline_test npm test
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-test-secret-test-secret';
process.env.MONGODB_URI = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/dayline_test';

import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');
const { Task } = await import('../src/models/Task.js');

const app = createApp();
const inHours = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

async function signUp(name, email, password = 'Passw0rdOK') {
  const res = await request(app).post('/api/auth/register').send({ name, email, password });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return { token: res.body.token, user: res.body.user, password };
}
const authed = (token) => ({ Authorization: `Bearer ${token}` });
async function addTask(token, over = {}) {
  const res = await request(app)
    .post('/api/tasks')
    .set(authed(token))
    .send({ title: 'Task', priority: 'medium', dueDate: inHours(5), ...over });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.task;
}

before(async () => {
  await connectDb();
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDb();
});
beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
});

test('register, login and fetch the current user', async () => {
  const { user } = await signUp('Asha', 'Asha@Example.com');
  assert.equal(user.email, 'asha@example.com');
  assert.equal(user.passwordHash, undefined);

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'asha@example.com', password: 'Passw0rdOK' });
  assert.equal(login.status, 200);

  const me = await request(app).get('/api/auth/me').set(authed(login.body.token));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.name, 'Asha');
});

test('rejects duplicate emails, weak passwords and bad credentials', async () => {
  await signUp('Asha', 'asha@example.com');
  const dup = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Other', email: 'ASHA@example.com', password: 'Passw0rdOK' });
  assert.equal(dup.status, 409);

  const weak = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Weak', email: 'weak@example.com', password: 'short' });
  assert.equal(weak.status, 400);

  const bad = await request(app)
    .post('/api/auth/login')
    .send({ email: 'asha@example.com', password: 'wrong-password1' });
  assert.equal(bad.status, 401);

  const injection = await request(app)
    .post('/api/auth/login')
    .send({ email: { $gt: '' }, password: { $gt: '' } });
  assert.equal(injection.status, 400);
});

test('task routes require authentication', async () => {
  assert.equal((await request(app).get('/api/tasks')).status, 401);
  assert.equal((await request(app).post('/api/tasks').send({})).status, 401);
  const bad = await request(app).get('/api/tasks').set(authed('not.a.token'));
  assert.equal(bad.status, 401);
});

test('PRIVACY: a user can never read, edit, complete or delete another user\'s task', async () => {
  const alice = await signUp('Alice', 'alice@example.com');
  const bob = await signUp('Bob', 'bob@example.com');
  const secret = await addTask(alice.token, { title: 'Alice secret' });

  // read
  assert.equal((await request(app).get(`/api/tasks/${secret.id}`).set(authed(bob.token))).status, 404);
  // edit
  const edit = await request(app)
    .patch(`/api/tasks/${secret.id}`)
    .set(authed(bob.token))
    .send({ title: 'Hacked' });
  assert.equal(edit.status, 404);
  // complete
  const done = await request(app)
    .patch(`/api/tasks/${secret.id}`)
    .set(authed(bob.token))
    .send({ completed: true });
  assert.equal(done.status, 404);
  // delete
  assert.equal((await request(app).delete(`/api/tasks/${secret.id}`).set(authed(bob.token))).status, 404);

  // Bob's list, stats and search never include Alice's task
  const list = await request(app).get('/api/tasks?q=secret').set(authed(bob.token));
  assert.equal(list.body.total, 0);
  const stats = await request(app).get('/api/tasks/stats').set(authed(bob.token));
  assert.equal(stats.body.total, 0);

  // And the task is untouched for Alice
  const mine = await request(app).get(`/api/tasks/${secret.id}`).set(authed(alice.token));
  assert.equal(mine.status, 200);
  assert.equal(mine.body.task.title, 'Alice secret');
  assert.equal(mine.body.task.completed, false);
});

test('PRIVACY: ownership cannot be set or changed through the request body', async () => {
  const alice = await signUp('Alice', 'alice@example.com');
  const bob = await signUp('Bob', 'bob@example.com');

  const forged = await request(app)
    .post('/api/tasks')
    .set(authed(bob.token))
    .send({ title: 'Planted', dueDate: inHours(2), owner: alice.user.id });
  assert.equal(forged.status, 400);

  const task = await addTask(bob.token);
  const steal = await request(app)
    .patch(`/api/tasks/${task.id}`)
    .set(authed(bob.token))
    .send({ owner: alice.user.id });
  assert.equal(steal.status, 400);

  const stored = await Task.findById(task.id);
  assert.equal(String(stored.owner), bob.user.id);
  assert.equal(await Task.countDocuments({ owner: alice.user.id }), 0);
});

test('task CRUD, complete and reopen', async () => {
  const { token } = await signUp('Asha', 'asha@example.com');
  const task = await addTask(token, { title: '  Write README  ', description: 'Docs', priority: 'high' });
  assert.equal(task.title, 'Write README');
  assert.equal(task.priority, 'high');
  assert.equal(task.owner, undefined);

  const edited = await request(app)
    .patch(`/api/tasks/${task.id}`)
    .set(authed(token))
    .send({ title: 'Write the README', priority: 'low' });
  assert.equal(edited.body.task.title, 'Write the README');
  assert.equal(edited.body.task.priority, 'low');

  const done = await request(app).patch(`/api/tasks/${task.id}`).set(authed(token)).send({ completed: true });
  assert.equal(done.body.task.completed, true);
  assert.ok(done.body.task.completedAt);

  const reopened = await request(app).patch(`/api/tasks/${task.id}`).set(authed(token)).send({ completed: false });
  assert.equal(reopened.body.task.completed, false);
  assert.equal(reopened.body.task.completedAt, null);

  assert.equal((await request(app).delete(`/api/tasks/${task.id}`).set(authed(token))).status, 204);
  assert.equal((await request(app).get(`/api/tasks/${task.id}`).set(authed(token))).status, 404);
  assert.equal((await request(app).get('/api/tasks/not-an-id').set(authed(token))).status, 404);
});

test('overview: pending, completed, overdue and upcoming', async () => {
  const { token } = await signUp('Asha', 'asha@example.com');
  await addTask(token, { title: 'Late', dueDate: inHours(-5) });
  await addTask(token, { title: 'Soon', dueDate: inHours(5) });
  await addTask(token, { title: 'Later', dueDate: inHours(50) });
  const finished = await addTask(token, { title: 'Done', dueDate: inHours(-30) });
  await request(app).patch(`/api/tasks/${finished.id}`).set(authed(token)).send({ completed: true });

  const stats = await request(app).get('/api/tasks/stats').set(authed(token));
  assert.deepEqual(stats.body, { total: 4, completed: 1, pending: 3, overdue: 1, upcoming: 2 });

  const titles = async (qs) =>
    (await request(app).get(`/api/tasks?${qs}`).set(authed(token))).body.tasks.map((t) => t.title);

  assert.deepEqual(await titles('status=overdue'), ['Late']);
  assert.deepEqual(await titles('status=upcoming'), ['Soon', 'Later']);
  assert.deepEqual(await titles('status=pending'), ['Late', 'Soon', 'Later']);
  assert.deepEqual(await titles('status=completed'), ['Done']);
  assert.equal((await titles('status=all')).length, 4);
});

test('search, priority filter, sorting and pagination', async () => {
  const { token } = await signUp('Asha', 'asha@example.com');
  await addTask(token, { title: 'Buy milk', description: 'Oat', priority: 'low', dueDate: inHours(3) });
  await addTask(token, { title: 'Ship v1.0 (final)', priority: 'high', dueDate: inHours(6) });
  await addTask(token, { title: 'Call mum', description: 'About milk delivery', priority: 'medium', dueDate: inHours(9) });

  const get = async (qs) => (await request(app).get(`/api/tasks?${qs}`).set(authed(token))).body;

  assert.deepEqual((await get('q=milk')).tasks.map((t) => t.title), ['Buy milk', 'Call mum']);
  // regex characters are treated literally
  assert.deepEqual((await get('q=v1.0%20(final)')).tasks.map((t) => t.title), ['Ship v1.0 (final)']);
  assert.equal((await get('q=.*')).total, 0);
  assert.deepEqual((await get('priority=high')).tasks.map((t) => t.title), ['Ship v1.0 (final)']);
  assert.deepEqual((await get('sort=priority')).tasks.map((t) => t.priority), ['high', 'medium', 'low']);
  assert.deepEqual((await get('sort=-due')).tasks.map((t) => t.title), ['Call mum', 'Ship v1.0 (final)', 'Buy milk']);

  const page2 = await get('limit=2&page=2');
  assert.equal(page2.total, 3);
  assert.equal(page2.totalPages, 2);
  assert.equal(page2.tasks.length, 1);

  const bad = await request(app).get('/api/tasks?status=nope').set(authed(token));
  assert.equal(bad.status, 400);
});

test('profile update and password change revoke old sessions', async () => {
  const a = await signUp('Asha', 'asha@example.com');
  await signUp('Ravi', 'ravi@example.com');

  const profile = await request(app)
    .patch('/api/users/me')
    .set(authed(a.token))
    .send({ name: 'Asha K', bio: 'Builds things' });
  assert.equal(profile.body.user.name, 'Asha K');

  const clash = await request(app).patch('/api/users/me').set(authed(a.token)).send({ email: 'ravi@example.com' });
  assert.equal(clash.status, 409);

  const wrong = await request(app)
    .put('/api/users/me/password')
    .set(authed(a.token))
    .send({ currentPassword: 'nope-nope1', newPassword: 'NewPassw0rd' });
  assert.equal(wrong.status, 400);

  const changed = await request(app)
    .put('/api/users/me/password')
    .set(authed(a.token))
    .send({ currentPassword: a.password, newPassword: 'NewPassw0rd' });
  assert.equal(changed.status, 200);

  // the old token stops working, the fresh one works
  assert.equal((await request(app).get('/api/auth/me').set(authed(a.token))).status, 401);
  assert.equal((await request(app).get('/api/auth/me').set(authed(changed.body.token))).status, 200);

  const oldLogin = await request(app).post('/api/auth/login').send({ email: 'asha@example.com', password: a.password });
  assert.equal(oldLogin.status, 401);
  const newLogin = await request(app).post('/api/auth/login').send({ email: 'asha@example.com', password: 'NewPassw0rd' });
  assert.equal(newLogin.status, 200);
});

test('logout revokes the token', async () => {
  const { token } = await signUp('Asha', 'asha@example.com');
  assert.equal((await request(app).post('/api/auth/logout').set(authed(token))).status, 204);
  assert.equal((await request(app).get('/api/auth/me').set(authed(token))).status, 401);
});
