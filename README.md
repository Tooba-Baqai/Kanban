# Sprint Planner — AI-Augmented Sprint Planning Tool

You will build an AI-augmented sprint planning tool. The app lets users create boards, organize tasks across columns (Backlog, In Progress, Done), and use AI to break vague goals into structured, actionable tasks.

## Architecture Overview

![Sprint Planner Architecture Diagram](./project-diagram.png)

---

## Tech Stack

| Layer          | Technology                                     |
| -------------- | ---------------------------------------------- |
| Frontend       | TanStack Start (React, TypeScript, Tailwind CSS) |
| Backend API    | Elysia (Bun)                                   |
| Database       | SQLite + Drizzle ORM                           |
| AI Integration | AI SDK with structured output + schema validation |
| Package Manager| Bun                                            |

---

## Learning Objectives

By completing this project, you should understand:

- How frontend and backend communicate via typed APIs
- How to design a relational schema with Drizzle ORM and SQLite
- How to integrate AI using structured outputs
- How to rely on schema validation instead of free-form AI text
- How to build a clean full-stack codebase
- How to collaborate using Git branches, pull requests, and code review

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed (`curl -fsSL https://bun.sh/install | bash`)
- If you are using windows, I would highly recommend setting up WSL for your dev environment, this is something we can discuss further at some point

### Running the Project

**Backend** (runs on port 3001):

```bash
cd backend
bun install
bun run dev
```

**Frontend** (runs on port 3000):

```bash
cd frontend
bun install
bun run dev
```

> The backend must be running before the frontend can make API calls.

---

## Project Structure

You should organize your code roughly like this. You are expected to create the files and folders that don't exist yet.

```
intro-project/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Elysia app entry point, mounts route modules
│   │   ├── db/
│   │   │   ├── schema.ts         # Drizzle table definitions
│   │   │   └── index.ts          # Database connection + Drizzle client
│   │   ├── routes/
│   │   │   ├── boards.ts         # Board route handlers
│   │   │   └── tasks.ts          # Task route handlers (including AI breakdown)
│   │   └── services/
│   │       └── ai.ts             # AI SDK integration (structured output logic)
│   ├── drizzle.config.ts            # Drizzle Kit configuration
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # Home page (list of boards)
│   │   ├── board/
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Single board view (Kanban layout)
│   │   └── layout.tsx            # Root layout
│   ├── components/               # Reusable UI components
│   └── package.json
└── README.md
```

This is a guideline, not a rigid rule. You may adjust folder names or add files as needed, but keep a clear separation between routes, services, and database logic.

---

## Functional Requirements

### 1. Boards

Users can:

- Create a board (with a name)
- View a board (see its tasks organized by column)
- Delete a board

Each board contains three fixed columns:

- **Backlog**
- **In Progress**
- **Done**

These columns are not stored in the database as separate entities. They are fixed status values on tasks.

---

### 2. Tasks

Users can:

- Create a task
- Edit a task (title, description, priority)
- Delete a task
- Move a task between columns (update its status)

Each task has:

| Field       | Type                           | Required |
| ----------- | ------------------------------ | -------- |
| title       | string                         | Yes      |
| description | string                         | No       |
| priority    | `"Low"` \| `"Medium"` \| `"High"` | Yes      |
| status      | `"Backlog"` \| `"In Progress"` \| `"Done"` | Yes |

Every task must belong to a board. Deleting a board should delete its tasks.

---

### 3. AI Task Breakdown

This is the core feature that distinguishes this project. Users can enter a vague goal like:

> "Implement authentication for my app"

The system should:

1. Send the goal to an AI endpoint on the backend
2. Use the AI SDK's **structured output** feature to define a strict schema for the response
3. Return validated task suggestions to the frontend
4. Allow the user to **review and approve** before saving anything

#### Expected AI Output Schema

Define a schema similar to this:

```typescript
{
  tasks: [
    {
      title: string,          // required
      description?: string,   // optional
      priority: "Low" | "Medium" | "High"  // required
    }
  ]
}
```

#### Rules

- The AI SDK must validate output automatically against your schema.
- You must handle validation errors gracefully (do not crash, return a meaningful error).
- You must **not** auto-save AI output. The user must confirm before tasks are created.
- AI logic must live in a **service layer** (`services/ai.ts`), not directly in route handlers.
- Log AI errors clearly on the backend for debugging.

---

## Technical Requirements

### Backend (Elysia)

You must:

- Define typed routes with request/response validation
- Validate incoming request bodies (use Zod)
- Integrate the AI SDK in a service layer
- Handle structured output errors without crashing
- Return consistent JSON responses (consider a standard shape like `{ data, error }`)

#### Required API Routes

```
POST   /boards              Create a new board
GET    /boards/:id          Get a board and its tasks
DELETE /boards/:id          Delete a board and its tasks

POST   /tasks               Create a new task
PATCH  /tasks/:id           Update a task (title, description, priority, status)
DELETE /tasks/:id           Delete a task

POST   /tasks/ai-breakdown  Generate AI task suggestions from a goal
```

Keep route handlers thin. Business logic (especially AI calls) belongs in service functions.

---

### Database (SQLite + Drizzle ORM)

Use [Drizzle ORM](https://orm.drizzle.team/) to define your schema and query the database. Drizzle gives you type-safe queries and a clean way to define tables in TypeScript instead of writing raw SQL.

Design and implement a schema with at least these two tables:

#### `boards`

| Column     | Type    | Constraints                    |
| ---------- | ------- | ------------------------------ |
| id         | INTEGER | PRIMARY KEY, AUTOINCREMENT     |
| name       | TEXT    | NOT NULL                       |
| created_at | TEXT    | DEFAULT CURRENT_TIMESTAMP      |

#### `tasks`

| Column      | Type    | Constraints                                         |
| ----------- | ------- | --------------------------------------------------- |
| id          | INTEGER | PRIMARY KEY, AUTOINCREMENT                          |
| board_id    | INTEGER | NOT NULL, FOREIGN KEY REFERENCES boards(id) ON DELETE CASCADE |
| title       | TEXT    | NOT NULL                                            |
| description | TEXT    |                                                     |
| status      | TEXT    | NOT NULL, DEFAULT 'Backlog'                         |
| priority    | TEXT    | NOT NULL                                            |
| created_at  | TEXT    | DEFAULT CURRENT_TIMESTAMP                           |

These columns map to Drizzle's `sqliteTable` definitions. For example, your `schema.ts` will use helpers like `integer`, `text`, and `references` from `drizzle-orm/sqlite-core` to define these tables declaratively in TypeScript.

Requirements:

- Define all tables using Drizzle's schema API (no raw CREATE TABLE statements)
- Use foreign keys with cascade deletes to prevent orphan tasks
- Use `drizzle-kit` to manage migrations (`bun run drizzle-kit generate` and `bun run drizzle-kit migrate`)
- Enable foreign keys explicitly in SQLite: `PRAGMA foreign_keys = ON` (configure this when creating the Drizzle client)

---

### Frontend (TanStack Start)

The UI must include:

- A **home page** listing all boards with the ability to create/delete boards
- A **board page** with a Kanban-style layout showing three columns
- A **task creation form** (title, description, priority)
- The ability to **move tasks** between columns
- An **AI breakdown panel or modal** where the user enters a goal and reviews suggestions
- A **loading state** while AI generation is in progress
- A **clear error state** if AI generation fails

Design can be minimal but must be functional and usable. Use Tailwind CSS for styling.

---

## Implementation Guide

Work through the project in this order. Each phase builds on the previous one.

### Phase 1: Database Setup

1. Install Drizzle and the SQLite driver: `bun add drizzle-orm better-sqlite3` and `bun add -d drizzle-kit @types/better-sqlite3`
2. Create `src/db/schema.ts` — define your `boards` and `tasks` tables using Drizzle's `sqliteTable` API
3. Create `src/db/index.ts` — initialize the `better-sqlite3` connection and create the Drizzle client
4. Create a `drizzle.config.ts` at the backend root for `drizzle-kit`
5. Generate and run your first migration: `bun run drizzle-kit generate` then `bun run drizzle-kit migrate`
6. Verify tables are created correctly (you can inspect the `.db` file with any SQLite viewer)

### Phase 2: Board API

1. Create `src/routes/boards.ts` with the three board routes
2. Mount the routes in `src/index.ts`
3. Test with `curl` or a tool like [Bruno](https://www.usebruno.com/)/Postman:
   - Create a board, retrieve it, delete it
4. Verify cascade deletes work (create a board, add tasks manually in the DB, delete the board, confirm tasks are gone)

### Phase 3: Task API

1. Create `src/routes/tasks.ts` with the three task routes
2. Implement input validation (reject missing fields, invalid priorities, etc.)
3. Test the full CRUD cycle

### Phase 4: Frontend — Boards

1. Replace the default TanStack Start landing page with a board list
2. Add a form to create boards and a button to delete them
3. Wire up API calls to the backend

### Phase 5: Frontend — Kanban Board

1. Build the board detail page with three columns
2. Render tasks in their respective columns
3. Add task creation form
4. Implement task movement between columns (drag-and-drop is optional; buttons are fine)
5. Add task editing and deletion

### Phase 6: AI Integration

1. Install the AI SDK in the backend (`bun add ai` + your provider package)
2. Create `src/services/ai.ts` with the structured output logic
3. Define your Zod schema for the expected AI response
4. Wire up the `POST /tasks/ai-breakdown` route
5. Handle errors: invalid schema responses, API failures, rate limits
6. Build the frontend panel/modal for entering goals and reviewing suggestions
7. Add loading and error states
8. Ensure tasks are only saved after user approval

---

## Collaboration and Code Review

This project is a team effort. You are expected to work together using Git branches and pull requests, just as you would on a real engineering team.

### How to Work Together

1. **Break work into small pieces.** Before you start coding, sit down together and divide the phases above into individual tasks that one person can own. For example, one person might take "Board API routes" while another takes "Database schema and initialization." Write these down so ownership is clear.

2. **One branch per task.** Each task gets its own branch off `main`. Name branches descriptively:
   ```
   feature/board-api
   feature/task-crud
   feature/kanban-ui
   feature/ai-breakdown-service
   fix/cors-configuration
   ```

3. **Keep branches small and focused.** A branch should represent a single logical unit of work — one API resource, one UI page, one integration. If a branch touches too many things, it's too big. Split it up.

4. **Open pull requests for everything.** Never merge directly into `main`. Every change goes through a PR, even if it's small. This is how you practice real-world collaboration.

5. **Review each other's code.** Every PR must be reviewed by at least one teammate before merging. This is not optional — it's one of the most important skills you'll practice here.

### What to Look for in Code Review

When reviewing a teammate's PR, check for:

- **Correctness** — Does the code do what it's supposed to? Are edge cases handled?
- **Readability** — Can you understand the code without the author explaining it? Are variables and functions named clearly?
- **Types** — Are TypeScript types used properly? Any `any` types that should be specific?
- **Validation** — Are inputs validated? What happens with bad data?
- **Error handling** — Does the code fail gracefully or crash?
- **Organization** — Is the code in the right file/layer? Is business logic leaking into route handlers?
- **Consistency** — Does this follow the same patterns used elsewhere in the codebase?

Leave specific, constructive comments. "This looks wrong" is not helpful. "This query doesn't handle the case where `board_id` doesn't exist — consider returning a 404" is helpful.

### Git Workflow

```
main (stable, only merged PRs)
 ├── feature/database-setup        (Person A)
 ├── feature/board-api             (Person B)
 ├── feature/board-list-ui         (Person A)
 ├── feature/task-api              (Person B)
 ├── feature/kanban-board-ui       (Person A)
 ├── feature/ai-breakdown-service  (Person B)
 └── ...
```

**Steps for each task:**

```bash
# 1. Start from an up-to-date main
git checkout main
git pull

# 2. Create your branch
git checkout -b feature/your-task-name

# 3. Do your work, commit often with clear messages
git add .
git commit -m "Add board CRUD routes with input validation"

# 4. Push your branch
git push -u origin feature/your-task-name

# 5. Open a PR on GitHub and request a review from your teammate

# 6. After approval, merge into main (use the GitHub UI)

# 7. After merging, everyone pulls the latest main before starting new work
git checkout main
git pull
```

### Handling Conflicts

You will run into merge conflicts. That's normal and expected. When it happens:

1. Pull the latest `main` into your branch: `git merge main`
2. Resolve the conflicts in your editor (look for the `<<<<<<<` markers)
3. Test that everything still works after resolving
4. Commit the resolution and push

If you're unsure about a conflict, talk to the person whose code conflicts with yours. Don't guess.

### Task Delegation Tips

- **Identify dependencies.** Some tasks block others (e.g., the Task API depends on the Database being set up). Plan the order so nobody is waiting idle.
- **Parallelize where possible.** Backend and frontend work can often happen simultaneously. One person builds the API while the other builds the UI that will consume it — agree on the API contract (route paths, request/response shapes) upfront.
- **Communicate constantly.** If you change an API response shape, tell your teammate immediately. Don't let them discover it when their code breaks.
- **Keep PRs moving.** Don't let a PR sit unreviewed for a long time. Review promptly so your teammate isn't blocked.

---

## Tips and Gotchas

- **Port conflict**: The backend defaults to port 3000, the same as TanStack Start. Change the backend to port 3001 (or another port) in `src/index.ts`.
- **CORS**: The frontend (port 3000) calling the backend (port 3001) is a cross-origin request. You will need to enable CORS on the Elysia server. Look into `@elysiajs/cors`.
- **SQLite foreign keys**: Foreign keys are disabled by default in SQLite. You must run `PRAGMA foreign_keys = ON` when you open the connection. Pass this as a pragma option when creating the `better-sqlite3` instance.
- **Drizzle migrations**: After changing `schema.ts`, always regenerate migrations with `drizzle-kit generate`. Don't edit generated migration files by hand.
- **AI SDK structured output**: Read the [AI SDK docs on structured output](https://sdk.vercel.ai/docs/ai-sdk-core/generating-structured-data). The `generateObject` function with a Zod schema is what you want.
- **Environment variables**: Store your AI API key in a `.env` file. Never commit it. The `.gitignore` already covers `.env` files.
- **Error handling**: Don't let unhandled errors crash the server. Wrap AI calls in try/catch and return proper error responses.
- **TypeScript**: Use TypeScript properly. Avoid `any`. Define types/interfaces for your data models.

---

## Definition of Done

Your project is complete when:

- [ ] Boards can be created, viewed, and deleted
- [ ] Tasks can be created, edited, moved between columns, and deleted
- [ ] Deleting a board deletes all its tasks
- [ ] The Kanban board displays tasks in the correct columns
- [ ] The AI breakdown endpoint accepts a goal and returns structured task suggestions
- [ ] AI output is validated against a schema; errors are handled gracefully
- [ ] The frontend shows a loading state during AI generation
- [ ] The frontend shows an error state if AI generation fails
- [ ] AI-generated tasks are not saved until the user approves them
- [ ] The codebase is organized (routes, services, db layers are separated)
- [ ] No `any` types in TypeScript (be intentional with your types)
- [ ] The app runs locally with `bun run dev` in both directories
- [ ] All features were implemented via branches and merged through reviewed PRs
- [ ] Every PR was reviewed by at least one teammate before merging

---

## Resources

- [Elysia Documentation](https://elysiajs.com/)
- [TanStack Start Documentation](https://tanstack.com/start/latest)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Drizzle ORM — SQLite Column Types](https://orm.drizzle.team/docs/column-types/sqlite)
- [Drizzle Kit (Migrations)](https://orm.drizzle.team/docs/kit-overview)
- [AI SDK Documentation](https://sdk.vercel.ai/docs)
- [AI SDK — Generating Structured Data](https://sdk.vercel.ai/docs/ai-sdk-core/generating-structured-data)
- [SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
