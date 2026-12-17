// Creates two demo accounts with sample tasks so you can see the privacy rules in action.
//   npm run seed
// Demo accounts only. Do not use these credentials anywhere real.
import mongoose from 'mongoose';
import { connectDb, disconnectDb } from './config/db.js';
import { User } from './models/User.js';
import { Task, PRIORITY_RANK } from './models/Task.js';

const DEMO_PASSWORD = 'Demo1234';
const hours = (h) => new Date(Date.now() + h * 3600 * 1000);

const demo = [
  {
    name: 'Asha Demo',
    email: 'asha@demo.dayline.app',
    tasks: [
      ['Submit internship assignment', 'Push to GitHub and share the repo link.', 'high', hours(5), false],
      ['Review pull request #42', 'Check the auth middleware changes.', 'high', hours(-20), false],
      ['Book dentist appointment', '', 'low', hours(72), false],
      ['Prepare weekly standup notes', 'Three bullets: done, doing, blocked.', 'medium', hours(26), false],
      ['Renew library card', '', 'low', hours(-60), false],
      ['Write project README', 'Screenshots, setup, env vars.', 'medium', hours(-30), true],
      ['Back up laptop', '', 'medium', hours(-90), true],
    ],
  },
  {
    name: 'Ravi Demo',
    email: 'ravi@demo.dayline.app',
    tasks: [
      ['Plan Saturday trek', 'Check the weather and carpool.', 'medium', hours(48), false],
      ['Pay electricity bill', '', 'high', hours(-4), false],
      ['Read chapter 7', 'Distributed systems.', 'low', hours(96), false],
    ],
  },
];

async function main() {
  await connectDb();
  for (const d of demo) {
    let user = await User.findOne({ email: d.email });
    if (!user) {
      user = new User({ name: d.name, email: d.email });
      await user.setPassword(DEMO_PASSWORD);
      await user.save();
    }
    await Task.deleteMany({ owner: user._id });
    await Task.insertMany(
      d.tasks.map(([title, description, priority, dueDate, completed]) => ({
        owner: user._id,
        title,
        description,
        priority,
        priorityRank: PRIORITY_RANK[priority],
        dueDate,
        completed,
        completedAt: completed ? new Date() : null,
      }))
    );
    console.log(`Seeded ${d.email} (${d.tasks.length} tasks)`);
  }
  console.log(`Demo password for both accounts: ${DEMO_PASSWORD}`);
  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
