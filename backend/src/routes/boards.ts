import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { boards } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function boardRoutes(fastify: FastifyInstance) {
    fastify.get('/boards', async () => {
        return await db.select().from(boards);
    });

    fastify.post('/boards', {
        schema: {
            body: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: { type: 'string' }
                }
            }
        }
    }, async (request) => {
        const { name } = request.body as { name: string };
        const result = await db.insert(boards).values({ name }).returning();
        return result[0];
    });

    fastify.get('/boards/:id', async (request, reply) => {
        const { id } = request.params as { id: string };
        const boardId = parseInt(id);

        const board = await db.query.boards.findFirst({
            where: eq(boards.id, boardId),
            with: {
                tasks: true
            }
        });

        if (!board) {
            return reply.code(404).send({ error: 'Board not found' });
        }

        return board;
    });

    fastify.delete('/boards/:id', async (request) => {
        const { id } = request.params as { id: string };
        const boardId = parseInt(id);
        await db.delete(boards).where(eq(boards.id, boardId));
        return { success: true };
    });
}
