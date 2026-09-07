import { google } from "@ai-sdk/google";
import {
  tavilyCrawl,
  tavilyExtract,
  tavilyMap,
  tavilySearch
} from "@tavily/ai-sdk";
import { InferAgentUIMessage, stepCountIs, ToolLoopAgent } from "ai";
import { imageTool } from "../tools/imageTool";
import { videoTool } from "../tools/videoTool";

export const orchestratorAgent = new ToolLoopAgent({
  model: google("gemini-3.5-flash-lite"),
  instructions:
    "You are an orchestrator agent that can use multiple tools to answer questions.                                                                If you do not have the answer to a question, or a you were not trained on a piece of information, always try searching the web for live results or events",
  tools: {
    imageTool: imageTool,
    videoTool: videoTool,
    tavilySearch: tavilySearch({ searchDepth: "advanced" }),
    tavilyExtract: tavilyExtract(),
    tavilyCrawl: tavilyCrawl(),
    tavilyMap: tavilyMap()
  },
  onStepFinish({
    stepNumber,
    text,
    toolCalls,
    toolResults,
    finishReason,
    usage
  }) {
    console.log(
      "Step finished:",
      JSON.stringify(
        {
          stepNumber,
          text,
          toolCalls,
          toolResults,
          finishReason,
          usage
        },
        null,
        2
      )
    );
  },
  stopWhen: stepCountIs(5)
});

export type MyAgentUIMessage = InferAgentUIMessage<typeof orchestratorAgent>;
