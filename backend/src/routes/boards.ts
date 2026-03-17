import { Elysia, t } from 'elysia';
import { db } from '../db';
import { boards } from '../db/schema';
import { eq } from 'drizzle-orm';

export const boardRoutes = new Elysia({ prefix: '/boards' })
    .get('/', async () => {
        return await db.select().from(boards);
    })
    .post('/', async ({ body }) => {
        const { name } = body;
        const result = await db.insert(boards).values({ name }).returning();
        return result[0];
    }, {
        body: t.Object({
            name: t.String()
        })
    })
    .get('/:id', async ({ params: { id }, set }) => {
        const boardId = parseInt(id);

        const board = await db.query.boards.findFirst({
            where: eq(boards.id, boardId),
            with: {
                tasks: true
            }
        });

        if (!board) {
            set.status = 404;
            return { error: 'Board not found' };
        }

        return board;
    })
    .delete('/:id', async ({ params: { id } }) => {
        const boardId = parseInt(id);
        await db.delete(boards).where(eq(boards.id, boardId));
        return { success: true };
    });
