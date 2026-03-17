import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { boardRoutes } from './routes/boards';
import { taskRoutes } from './routes/tasks';
import 'dotenv/config';

const app = new Elysia()
  .use(cors())
  .use(boardRoutes)
  .use(taskRoutes)
  .listen(3005, () => {
    console.log(`🚀 Sprint Planner Backend (Elysia) is running on port 3005`);
  });
