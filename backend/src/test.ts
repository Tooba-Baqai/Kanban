import { Elysia } from 'elysia';

const app = new Elysia()
    .get('/', () => 'Hello Elysia')
    .listen(3001);

console.log(`🚀 Server is running at ${app.server?.hostname}:${app.server?.port}`);
