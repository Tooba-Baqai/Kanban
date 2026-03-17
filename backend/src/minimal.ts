import { Elysia } from 'elysia';
import { node } from '@elysiajs/node';

const app = new Elysia()
    .use(node())
    .get('/', () => 'Hello Node')
    .listen(3006, () => console.log('🚀 Minimal Elysia running on http://localhost:3006'));
