import { breakdownGoal } from './services/ai';
import 'dotenv/config';

async function main() {
    console.log("Starting AI breakdown test...");
    try {
        const result = await breakdownGoal("Test goal");
        console.log("Success:", JSON.stringify(result, null, 2));
    } catch (e) {
        console.error("Failed:", e);
    }
}

main();
