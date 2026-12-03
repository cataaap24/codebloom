# 🌸 CodeBloom

**Every course you finish, blooms.** CodeBloom is a web app to organize programming courses: courses, tasks, a weekly calendar, notes and code snippets, study statistics, and a digital garden where each finished course becomes a flower with its name on a plant marker. Courses still in progress grow as sprouts whose height follows their progress.

Built with React 19, TypeScript, Tailwind CSS 4, tRPC, Express, MySQL and Drizzle ORM. Fully self-hosted: its own email and password auth, no third-party platform required.

---

## Features

- **Courses**: paste a course link and the title and description are filled in for you.
- **Tasks**: priority, due date and a label (course, project or practice).
- **Calendar**: study sessions and deadlines for the week.
- **Notes and snippets**: keep the code you never want to search for again.
- **Statistics**: hours studied and day streak, computed from real study sessions.
- **Garden**: one flower per finished course, plus a public link to share it (`/jardin/<token>`).

---

## Quick start

Requirements: **Node.js 20+**, **pnpm**, and **MySQL 8** (MariaDB 10.5+ also works).

```bash
git clone https://github.com/cataaap24/codebloom.git
cd codebloom
pnpm install

cp .env.example .env     # then fill in DATABASE_URL and JWT_SECRET
pnpm db:migrate          # creates the tables
pnpm dev                 # http://localhost:3000
```

Open the app, choose **Crear cuenta**, and you are in.

### Environment variables

| Variable       | Required | What it is                                                   |
| -------------- | -------- | ------------------------------------------------------------ |
| `DATABASE_URL` | yes      | `mysql://user:password@host:3306/codebloom`                   |
| `JWT_SECRET`   | yes      | At least 32 characters. Generate one with `openssl rand -hex 32`. The server refuses to start in production without it. |
| `PORT`         | no       | Defaults to 3000.                                            |

---

## Scripts

```bash
pnpm dev          # dev server with Vite HMR
pnpm build        # builds the client (dist/public) and the server (dist/index.js)
pnpm start        # runs the production build
pnpm check        # TypeScript
pnpm test         # Vitest
pnpm db:generate  # creates a migration after editing drizzle/schema.ts
pnpm db:migrate   # applies pending migrations
```

---

## Deployment

CodeBloom is a single Node process (Express serves the API and the built frontend), so it runs as is on any host that keeps a Node server alive, for example **Render**, **Railway** or **Fly.io**:

- Build command: `pnpm install && pnpm build`
- Start command: `pnpm start`
- Environment: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`
- Run `pnpm db:migrate` once against the production database.

For the database, any managed MySQL works (Railway MySQL, Aiven, TiDB Serverless, PlanetScale...).

> Vercel only runs serverless functions, so the Express server would need to be wrapped as a function in `api/` before it can work there. `vercel.json` is kept for that future step.

---

## Authentication

Email and password, hashed with bcrypt. A signed JWT (HS256) is stored in an `HttpOnly`, `SameSite=Lax` cookie that lasts 30 days.

| Method | Path                  | Body                          |
| ------ | --------------------- | ----------------------------- |
| POST   | `/api/auth/register`  | `{ email, password, name? }`  |
| POST   | `/api/auth/login`     | `{ email, password }`         |
| tRPC   | `auth.logout`         |                               |
| tRPC   | `auth.me`             | returns the user without the password hash |

---

## Project structure

```
client/src/
  pages/            Home, Login, Dashboard, Courses, Tasks, Calendar, Notes, Stats, Garden, PublicGarden
  components/       AppLayout, Bloom (logo + flower drawings), GardenBed, ui/ (Radix-based)
  index.css         design tokens (garden palette, type)
server/
  _core/            Express entry, auth routes, JWT, cookies, tRPC setup
  routers.ts        tRPC routers
  db.ts             Drizzle queries
drizzle/            schema.ts and SQL migrations
shared/             constants shared by client and server
```

---

## Design

- **Palette**: Pétalo `#FDF6F8` (page), Ciruela `#3A1F3D` (ink and sidebar), Orquídea `#B8437A` (actions), Hoja `#3F7D5C` (growth), Polen `#F2C94C` (streaks), Glicina `#CBB8F0`.
- **Type**: Cherry Bomb One for the logo and page titles, Figtree for everything else, JetBrains Mono for code.
- **Motif**: the plum "soil" runs from the sidebar to the garden bed; flowers carry plant markers with course names.

---

## License

MIT. Made by [@cataaap24](https://github.com/cataaap24).
