import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const taskSchema = z.object({
    tasks: z.array(
        z.object({
            title: z.string(),
            description: z.string().optional(),
            priority: z.enum(['Low', 'Medium', 'High'])
        })
    )
});

export async function breakdownGoal(goal: string) {
    try {
        // Ensure OPENAI_API_KEY is available in process.env
        const { object } = await generateObject({
            model: openai('gpt-4o-mini'),
            schema: taskSchema,
            prompt: `Break down the following goal into structured, actionable tasks for a sprint planner. Goal: "${goal}"`,
        });

        return object;
    } catch (error) {
        console.error('AI Breakdown Error:', error);
        throw new Error('Failed to generate task suggestions');
    }
}
