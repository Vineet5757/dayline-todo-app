# Dayline: a private, multi-user to-do app

Dayline is a personal task manager where every person signs in to their own account and can only ever see and change **their own** tasks. It is built with **React**, **Node.js/Express** and **MongoDB** for the GetFly Technologies internship assignment.

| Overview | Tasks |
| --- | --- |
| ![Overview](docs/screenshots/02-overview.png) | ![Tasks](docs/screenshots/03-tasks.png) |
| ![New task](docs/screenshots/04-new-task.png) | ![Profile](docs/screenshots/05-profile.png) |
| ![Dark mode](docs/screenshots/06-overview-dark.png) | ![Sign in](docs/screenshots/01-login.png) |

The layout is responsive; on phones the sidebar becomes a bottom navigation bar.

<p align="center"><img src="docs/screenshots/07-mobile-overview.png" alt="Mobile overview" width="260" /></p>

## Key features

- **Accounts**: register, sign in, sign out. Passwords are hashed with bcrypt.
- **Task management**: create, view, edit and delete tasks; mark them complete or reopen them.
- **Task details**: title, description, priority (low / medium / high) and a due date and time.
- **Task overview**: pending, completed, overdue and upcoming tasks, with live counts, a completion ring, and an "Up next" list.
- **Search and filter**: search titles and descriptions, filter by status and priority, sort by due date, priority or newest, and load more as the list grows.
- **Profile**: update your name, email and bio, and change your password.
- **Privacy**: tasks are owned by their creator and every task operation is enforced on the server (see [How privacy is enforced](#how-user-accounts-and-private-tasks-are-handled)).
- **Extras**: dark mode, keyboard shortcut (`N` for a new task), optimistic completion toggle, accessible dialogs and forms, toast feedback.

## Technologies

| Layer | Stack |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router, Zustand, Tailwind CSS, date-fns, lucide-react |
| Backend | Node.js, Express 4, Mongoose, Zod (validation), JSON Web Tokens, bcryptjs, helmet, express-rate-limit |
| Database | MongoDB |
| Tests / CI | Node's built-in test runner + supertest, GitHub Actions |

## Code0 AI Development Experience

The [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used as a development assistant throughout the project. Code0 helped speed up implementation and debugging, while the generated suggestions were reviewed and verified through the application code, API tests, builds and browser testing.

| Development activity | How Code0 helped | Independent verification and final outcome |
| --- | --- | --- |
| Application structure | Used Code0 to understand the MERN project layout and suggest a structured split between React pages/components, Express routes, middleware, models and MongoDB configuration. | Reviewed the complete folder structure, dependency boundaries and import paths. Confirmed both frontend and backend run and build correctly. |
| Authentication and password UX | Used Code0 when designing login, registration and password-change flows, including password visibility controls and session handling. | Tested registration, login, invalid credentials, password updates, logout and protected routes with browser interactions and API tests. |
| Task CRUD and completion workflow | Used Code0 to trace task creation, editing, deletion and complete/reopen behavior across React state and Express APIs. | Fixed and tested task identifiers, verified MongoDB persistence after reload and confirmed private-task ownership in API integration tests. |
| UI refinement and debugging | Used Code0 to review the dashboard, task screens, responsive layout, color system and form styling, and to identify rendering or build errors. | Ran the production frontend build, inspected desktop/mobile layouts in the browser and removed the identified compile and React key warnings. |
| Testing and final debugging | Used Code0 to review API test coverage for authentication, validation, task privacy, pagination and profile changes. | Ran the complete Node integration suite and confirmed all major workflows pass; no major known runtime blockers remain. |

Code0 was used as a productivity and debugging aid. It did not replace project-level decisions: API behavior, database ownership rules, validation, test results and final UI changes were independently reviewed before they were accepted.

## Project structure

```
.
├── client/                 React frontend (Vite + TypeScript)
│   └── src/
│       ├── components/     AppShell, TaskItem, TaskFormModal, ProgressRing, Modal, ...
│       ├── pages/          Login, Register, Dashboard, Tasks, Profile
│       ├── store/          Zustand stores: auth, tasks, ui, toast, theme
│       └── lib/            API client, types, date helpers
├── server/                 Express API
│   ├── src/
│   │   ├── models/         User, Task (Mongoose)
│   │   ├── routes/         auth, tasks, users
│   │   ├── middleware/     requireAuth, validate, error handling
│   │   ├── schemas.js      Zod request schemas
│   │   └── seed.js         Demo data
│   └── tests/api.test.js   Integration tests, including cross-user privacy tests
├── docs/screenshots/
└── .github/workflows/ci.yml
```

## Getting started

**Prerequisites:** Node.js 18.18+ and a MongoDB instance (local, Docker, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. Install everything
npm run install:all          # or: npm --prefix server install && npm --prefix client install

# 2. Configure the backend
# Create server/.env with the variables listed below

# 3. (Optional) load demo data
npm run seed

# 4. Run API (http://localhost:5000) and web app (http://localhost:5173) together
npm install                  # once, installs the "concurrently" helper at the repo root
npm run dev
```

Or run them separately:

```bash
cd server && npm run dev     # API on :5000
cd client && npm run dev     # Web app on :5173 (proxies /api to :5000)
```

Quick MongoDB with Docker: `docker run -d -p 27017:27017 --name dayline-mongo mongo:7`

### Demo accounts

`npm run seed` creates two accounts, each with their own tasks, so you can see the privacy rules in action:

| Email | Password |
| --- | --- |
| `asha@demo.dayline.app` | `Demo1234` |
| `ravi@demo.dayline.app` | `Demo1234` |

These are demo-only credentials created by the seed script. Never use them in a real deployment.

## Environment variables

**`server/.env`** (create this file locally; it is git-ignored)

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/dayline` |
| `JWT_SECRET` | yes | Long random string used to sign tokens (32+ characters). Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `7d` |
| `CLIENT_ORIGIN` | no | Allowed browser origin(s) for CORS, comma separated. Default `http://localhost:5173` |
| `PORT` | no | API port, default `5000` |
| `NODE_ENV` | no | `development`, `test` or `production` |

**`client/.env`** (optional, create only if needed)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Only needed in production, e.g. `https://your-api.onrender.com/api`. In development Vite proxies `/api` to the backend. |

The server refuses to start if required variables are missing or too weak, and prints which ones.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run API and web app together (from the repo root) |
| `npm run seed` | Create the two demo accounts and sample tasks |
| `npm run build` | Type-check and build the frontend |
| `npm test` | Run the API integration tests (needs MongoDB, see below) |

### Running the tests

```bash
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/dayline_test npm test
```

The tests use a separate database and drop it afterwards. They cover registration and login, validation, NoSQL-injection attempts, the overview counts, search/filter/sort/pagination, profile and password changes, and, most importantly, **cross-user privacy** (a second user trying to read, edit, complete and delete the first user's task, and trying to forge ownership).

## How user accounts and private tasks are handled

**Accounts**
- Passwords are hashed with bcrypt (12 rounds) and never returned by the API.
- Sign-in returns a signed JWT. The frontend sends it as `Authorization: Bearer <token>`.
- Each token carries the user's `tokenVersion`. Changing your password or signing out bumps it, which immediately invalidates older tokens (so a stolen token stops working).
- Sign-in uses a constant-time style check (a dummy hash is compared when the email is unknown) and the same "Incorrect email or password" message for both cases. Auth endpoints are rate limited.

**Private tasks: enforced in the backend, not just hidden in the UI**
1. Every task document has an immutable `owner` field set **only** from the authenticated session (`req.user._id`), never from the request body. Requests that include `owner` (or any unknown field) are rejected with `400`.
2. Every task route sits behind `requireAuth`, and **every** database call is scoped by owner: `Task.findOne({ _id, owner })`, `findOneAndUpdate({ _id, owner }, ...)`, `findOneAndDelete({ _id, owner })`, and the list, search and stats queries all start from `{ owner }`.
3. Someone else's task id returns `404 Not found`, exactly like an id that does not exist, so ids cannot be probed.
4. All input is parsed with Zod into primitive types before it touches a query, so operator payloads such as `{ "$gt": "" }` are rejected. Search text is regex-escaped.
5. API responses are sent with `Cache-Control: no-store`, and the frontend clears cached tasks on sign-out.
6. There is no admin role, no sharing and no assignment; none of those routes exist.

## API reference

All task and profile routes require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account, returns `{ token, user }` |
| `POST` | `/api/auth/login` | Sign in, returns `{ token, user }` |
| `GET` | `/api/auth/me` | Current user |
| `POST` | `/api/auth/logout` | Sign out (revokes the token) |
| `GET` | `/api/tasks` | List your tasks. Query: `status` (`all\|pending\|overdue\|upcoming\|completed`), `priority`, `q`, `sort` (`due\|-due\|priority\|newest`), `page`, `limit` |
| `GET` | `/api/tasks/stats` | Counts: `total`, `pending`, `completed`, `overdue`, `upcoming` |
| `POST` | `/api/tasks` | Create a task `{ title, description?, priority?, dueDate }` |
| `GET` | `/api/tasks/:id` | Get one of your tasks |
| `PATCH` | `/api/tasks/:id` | Edit fields and/or `{ completed: true\|false }` to complete or reopen |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/users/me` | Your profile |
| `PATCH` | `/api/users/me` | Update `name`, `email`, `bio` |
| `PUT` | `/api/users/me/password` | Change password `{ currentPassword, newPassword }` |

**Status definitions:** *pending* = not completed; a pending task is *overdue* if its due time has passed, otherwise *upcoming*. Every pending task is exactly one of overdue or upcoming.

## Deployment notes

- **Database:** MongoDB Atlas (allow your API host's IP, or `0.0.0.0/0` for a demo).
- **API (Render / Railway):** root directory `server`, build `npm install`, start `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (your frontend URL) and `NODE_ENV=production`.
- **Frontend (Vercel / Netlify):** root directory `client`, build `npm run build`, output `dist`. Set `VITE_API_URL` to `https://<your-api-host>/api`. SPA rewrites are already configured (`vercel.json`, `public/_redirects`).

## Design notes and trade-offs

- **Token storage:** the JWT lives in `localStorage` to keep the frontend and API independently deployable. The trade-off is exposure to XSS; React escapes output by default and the API sets strict security headers via helmet. An httpOnly-cookie setup is the natural next step for a same-site deployment.
- **Due date is required** so that every pending task is cleanly overdue or upcoming and the overview counts always add up. The dashboard quick-add defaults to end of today.
- **Sign out revokes all sessions** because tokens are stateless and rotated through `tokenVersion`.
