# Sprint Planner 🚀

An AI-augmented sprint planning tool that allows users to create Kanban boards, organize tasks, and leverage Artificial Intelligence to break down complex goals into actionable, structured tasks.

## 🌟 What is it about?
This project is a modern, full-stack Kanban board application designed to streamline project management. It features a standard board interface (Backlog, In Progress, Done) but is supercharged with an **AI Architect**. 

Instead of manually brainstorming every step of a large feature, users can input a "Mission Directive" (e.g., "Implement a secure user authentication system"). The AI Architect then uses LLMs (`gpt-4o-mini`) to automatically decompose that goal into a specific number of structured, prioritized tasks, which the user can edit and deploy straight to their board.

## 🛠️ How we built it (Tech Stack)

### Frontend
- **Framework**: React / Vite (TanStack Start architecture)
- **Styling**: Tailwind CSS (with beautiful glassmorphism and modern UI design)
- **Routing**: TanStack Router

### Backend
- **Runtime**: [Bun](https://bun.sh/) (Extremely fast JavaScript runtime)
- **Framework**: [Elysia.js](https://elysiajs.com/) (High-performance web framework for Bun)
- **Database**: SQLite (Local, lightweight database)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/) (For type-safe database queries and schema management)

### AI Integration
- **Provider**: OpenRouter (using OpenAI's `gpt-4o-mini` model)
- **SDK**: Vercel AI SDK
- **Validation**: Zod (Ensures the AI strictly returns valid JSON arrays with titles, descriptions, and priorities).

## ✨ Key Features
- **Project Boards**: Create and manage multiple independent workspaces/boards.
- **Kanban Flow**: Drag or move tasks between Backlog, In Progress, and Done.
- **AI Architect**: 
  - Set a **Complexity Level** (1 to 10) using a slider to determine exactly how many tasks the AI should generate.
  - The AI strictly returns structured tasks (Title, Description, Priority).
  - **Editable Previews**: Review and edit the AI's suggestions before deploying them to the board.

---

## 🚀 How to Run the Project Locally

### Prerequisites
You must have [Bun](https://bun.sh/) and Node.js/npm installed on your machine.

### 1. Database Setup & Backend
The backend handles the API, database connection, and AI routing.

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   bun install
   ```
3. Sync the database schema (creates the SQLite database):
   ```bash
   bun run db:push
   ```
4. Start the backend server:
   ```bash
   bun run dev
   ```
   *The backend will run on `http://localhost:3005`.*

### 2. Frontend Setup
The frontend contains the React application and the UI.

1. Open a **new** terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://127.0.0.1:3333`.*

### 3. Viewing the Database (Optional)
If you want to view or edit the raw data in your SQLite database visually, you can use Drizzle Studio.

1. Open a terminal in the `backend` folder.
2. Run the studio command:
   ```bash
   bun run db:studio
   ```
3. Open your browser to `https://local.drizzle.studio/?port=4984`.
