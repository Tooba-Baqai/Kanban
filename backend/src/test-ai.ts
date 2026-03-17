import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateObject } from 'ai';
import { z } from 'zod';
import 'dotenv/config';

const openrouter = createOpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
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

async function testAI() {
    console.log("Testing OpenRouter AI Breakdown...");
    try {
        const { object } = await generateObject({
            model: openrouter('openai/gpt-4o-mini'),
            schema: taskSchema,
            prompt: 'Break down the goal: "Learn how to bake a cake"',
        });
        console.log("AI result:", JSON.stringify(object, null, 2));
    } catch (error) {
        console.error("AI test failed:", error);
    }
}

testAI();
