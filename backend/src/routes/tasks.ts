import { Elysia, t } from 'elysia';
import { db } from '../db';
import { tasks } from '../db/schema';
import { eq } from 'drizzle-orm';
import { breakdownGoal } from '../services/ai';

export const taskRoutes = new Elysia({ prefix: '/tasks' })
    .post('/', async ({ body }) => {
        const result = await db.insert(tasks).values(body as any).returning();
        return result[0];
    }, {
        body: t.Object({
            boardId: t.Number(),
            title: t.String(),
            description: t.Optional(t.String()),
            priority: t.String({ enum: ['Low', 'Medium', 'High'] }),
            status: t.Optional(t.String({ enum: ['Backlog', 'In Progress', 'Done'] }))
        })
    })
    .patch('/:id', async ({ params: { id }, body }) => {
        const taskId = parseInt(id);

        const result = await db.update(tasks)
            .set(body as any)
            .where(eq(tasks.id, taskId))
            .returning();
        return result[0];
    }, {
        body: t.Object({
            title: t.Optional(t.String()),
            description: t.Optional(t.String()),
            priority: t.Optional(t.String({ enum: ['Low', 'Medium', 'High'] })),
            status: t.Optional(t.String({ enum: ['Backlog', 'In Progress', 'Done'] }))
        })
    })
    .delete('/:id', async ({ params: { id } }) => {
        const taskId = parseInt(id);
        await db.delete(tasks).where(eq(tasks.id, taskId));
        return { success: true };
    })
    .post('/ai-breakdown', async ({ body: { goal, count } }) => {
        return await breakdownGoal(goal, count);
    }, {
        body: t.Object({
            goal: t.String(),
            count: t.Optional(t.Number({ minimum: 1, maximum: 10 }))
        })
    });
