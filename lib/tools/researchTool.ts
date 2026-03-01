import { tool } from "ai";
import { tavilyAgent } from "../agents/tavilyAgent";
import z from "zod";

export const researchTool = tool({
    description: 'Perform research on a topic using web search and information extraction.',
    inputSchema: z.object({
        task: z.string().describe('The research question or topic to investigate.'),
    }),
    execute: 
        async ({ task }, { abortSignal }) => {
            const result = await tavilyAgent.generate({
            prompt: task,
            abortSignal,
        });
        return result.text;
    }
});