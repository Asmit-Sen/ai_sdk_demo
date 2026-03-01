import { google } from "@ai-sdk/google";
import { tavilyCrawl, tavilyExtract, tavilyMap, tavilySearch } from "@tavily/ai-sdk";
import { Output, stepCountIs, ToolLoopAgent } from "ai";
import { StepBack } from "lucide-react";
import z from "zod";

//this is a web search sub agent that can be used by a parent agent to perform web searches and extract information from the web.
export const tavilyAgent = new ToolLoopAgent({
    model : google('gemini-2.5-flash-lite'),
    instructions : "You are a helpful assistant that can use the following tools to answer questions.You are expected to search the web for the latest information, and you should use the following tools to do so. Always try to use the tools whenever possible, and think step by step. After generating the answer, also generate a thought trace that explains your reasoning and the steps you took to arrive at the answer. This will help the user understand your thought process and build trust in your answers.",
    tools : {
        tavilySearch: tavilySearch({ searchDepth: "advanced" }),
        tavilyExtract: tavilyExtract(),
        tavilyCrawl: tavilyCrawl(),
        tavilyMap: tavilyMap(),
    },
    output : Output.object({
        schema: z.object({
            summary: z.string(),
            keyPoints: z.array(z.string()),
        }),
    }),
    stopWhen : stepCountIs(5),
});