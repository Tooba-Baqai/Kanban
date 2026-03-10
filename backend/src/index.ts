import Fastify from 'fastify';
import cors from '@fastify/cors';
import { boardRoutes } from './routes/boards';
import { taskRoutes } from './routes/tasks';
import 'dotenv/config';

const fastify = Fastify({
  logger: true
});

const start = async () => {
  try {
    await fastify.register(cors, {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
    });

    // API Routes
    await fastify.register(boardRoutes);
    await fastify.register(taskRoutes);

    fastify.get('/', async () => {
      return { message: 'Sprint Planner API' };
    });

    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    console.log(`🚀 Backend is running at http://localhost:3001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
