import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateObject } from 'ai';
import { z } from 'zod';

const openrouter = createOpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY?.trim(),
    headers: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Sprint Planner",
    }
});

const taskSchema = z.object({
    tasks: z.array(
        z.object({
            title: z.string(),
            description: z.string(),
            priority: z.enum(['Low', 'Medium', 'High'])
        })
    )
});

export async function breakdownGoal(goal: string, count: number = 3) {
    try {
        const { object } = await generateObject({
            model: openrouter('openai/gpt-4o-mini'),
            schema: taskSchema,
            prompt: `Break down the following goal into exactly ${count} structured, actionable tasks for a sprint planner. Goal: "${goal}"`,
        });

        return object;
    } catch (error) {
        console.error('AI Breakdown Error:', error);
        throw new Error('Failed to generate task suggestions');
    }
}
