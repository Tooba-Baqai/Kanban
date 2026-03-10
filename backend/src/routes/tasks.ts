import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { tasks } from '../db/schema';
import { eq } from 'drizzle-orm';
import { breakdownGoal } from '../services/ai';

const taskBodySchema = {
    type: 'object',
    required: ['boardId', 'title', 'priority'],
    properties: {
        boardId: { type: 'number' },
        title: { type: 'string' },
        description: { type: 'string' },
        priority: { type: 'string', enum: ['Low', 'Medium', 'High'] },
        status: { type: 'string', enum: ['Backlog', 'In Progress', 'Done'] }
    }
};

const taskPatchSchema = {
    type: 'object',
    properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        priority: { type: 'string', enum: ['Low', 'Medium', 'High'] },
        status: { type: 'string', enum: ['Backlog', 'In Progress', 'Done'] }
    }
};

export async function taskRoutes(fastify: FastifyInstance) {
    fastify.post('/tasks', {
        schema: {
            body: taskBodySchema
        }
    }, async (request) => {
        const body = request.body as any;
        const result = await db.insert(tasks).values(body).returning();
        return result[0];
    });

    fastify.patch('/tasks/:id', {
        schema: {
            body: taskPatchSchema
        }
    }, async (request) => {
        const { id } = request.params as { id: string };
        const taskId = parseInt(id);
        const body = request.body as any;

        const result = await db.update(tasks)
            .set(body)
            .where(eq(tasks.id, taskId))
            .returning();
        return result[0];
    });

    fastify.delete('/tasks/:id', async (request) => {
        const { id } = request.params as { id: string };
        const taskId = parseInt(id);
        await db.delete(tasks).where(eq(tasks.id, taskId));
        return { success: true };
    });

    fastify.post('/tasks/ai-breakdown', {
        schema: {
            body: {
                type: 'object',
                required: ['goal'],
                properties: {
                    goal: { type: 'string' }
                }
            }
        }
    }, async (request) => {
        const { goal } = request.body as { goal: string };
        return await breakdownGoal(goal);
    });
}
