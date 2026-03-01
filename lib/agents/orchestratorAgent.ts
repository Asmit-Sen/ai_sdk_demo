import { google } from "@ai-sdk/google";
import { InferAgentUIMessage, stepCountIs, ToolLoopAgent } from "ai";
import { researchTool } from "../tools/researchTool";
import { imageTool } from "../tools/imageTool";
import { videoTool } from "../tools/videoTool";
import { tavilyCrawl, tavilyExtract, tavilyMap, tavilySearch } from "@tavily/ai-sdk";

export const orchestratorAgent = new ToolLoopAgent({
    model : google('gemini-2.5-flash-lite'),
    instructions : "You are an orchestrator agent that can use multiple tools to answer questions.                                                                If you do not have the answer to a question, or a you were not trained on a piece of information, always try searching the web for live results or events",
    tools : {
        imageTool : imageTool,
        videoTool : videoTool,
        tavilySearch: tavilySearch({ searchDepth: "advanced" }),
        tavilyExtract: tavilyExtract(),
        tavilyCrawl: tavilyCrawl(),
        tavilyMap: tavilyMap(),
    },
    onStepFinish({ stepNumber, text, 
        toolCalls, toolResults, 
        finishReason, usage }){

        console.log('Step finished:', { 
            stepNumber, 
            text, 
            toolCalls, 
            toolResults, 
            finishReason, 
            usage });

    },
    stopWhen : stepCountIs(5),
});
    
export type MyAgentUIMessage = InferAgentUIMessage<typeof orchestratorAgent>;
