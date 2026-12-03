# 🌸 CodeBloom

**Every course you finish, blooms.** CodeBloom is a web app to organize programming courses: courses, tasks, a weekly calendar, notes and code snippets, study statistics, and a digital garden where each finished course becomes a flower with its name on a plant marker. Courses still in progress grow as sprouts whose height follows their progress.

**Live:** https://cataaap24.github.io/codebloom/

Built with React 19, TypeScript, Tailwind CSS 4, tRPC, Express, MySQL and Drizzle ORM. No third-party platform required.

### Two ways to run it

| Mode | Where | Data | Accounts |
| ---- | ----- | ---- | -------- |
| **Local** (`pnpm dev:local`, `pnpm build:pages`) | GitHub Pages or any static host | `localStorage` in each browser | none, just your name |
| **Server** (`pnpm dev`, `pnpm build`) | any Node host + MySQL | MySQL | email and password |

Both modes run the same tRPC routers. In local mode Vite swaps `server/db.ts` for `client/src/lib/localDb.ts` and a custom tRPC link calls the routers inside the browser, so validation and rules (flowers, achievements) behave identically. Shared gardens in local mode travel inside the link itself.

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
pnpm dev          # server mode: Express + Vite HMR (needs MySQL)
pnpm dev:local    # local mode: just Vite, data in the browser
pnpm build:pages  # static build for GitHub Pages (dist/public)
pnpm build        # builds the client (dist/public) and the server (dist/index.js)
pnpm start        # runs the production build
pnpm check        # TypeScript
pnpm test         # Vitest
pnpm db:generate  # creates a migration after editing drizzle/schema.ts
pnpm db:migrate   # applies pending migrations
```

---

## Deployment

### GitHub Pages (local mode)

Every push to `main` runs `.github/workflows/pages.yml`: tests, `pnpm build:pages`, and publishes `dist/public`. Routing uses `#/` paths so deep links work on Pages.

### Node host (server mode)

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
  components/       AppLayout (glass bar + dock), Bloom (flowers, aurora, logo), GardenBed, ui/
  lib/              localDb + localLink (local mode), sharedGarden, navigation
  index.css         design tokens, glass and gel styles
server/
  _core/            Express entry, auth routes, JWT, cookies, tRPC setup
  routers.ts        tRPC routers
  db.ts             Drizzle queries
drizzle/            schema.ts and SQL migrations
shared/             constants shared by client and server
```

---

## Design

- **Style**: liquid glass over a slowly drifting pastel aurora with a fine grain; bento dashboard; floating glass dock for navigation; glossy gradient ("gel") buttons.
- **Palette**: ink `#2B1630`, rose `#FF9CCB`, violet `#B9A0FF`, peach `#FFC9A8`, mint `#A8E6CF`, gel gradient `#FF6FAE → #8B5CF6`.
- **Type**: Bricolage Grotesque for headings, Figtree for text, JetBrains Mono for code.
- **Flowers**: six glossy SVG species (rosa, glicina, durazno, nomeolvides, girasol, menta) with per-petal gradients, highlights and colored shadows. Courses in progress grow as sprouts.

---

## License

MIT. Made by [@cataaap24](https://github.com/cataaap24).
