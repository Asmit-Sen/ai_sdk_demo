import { tool } from "ai";
import z from "zod";

export const videoTool = tool({
  description: "Generate a short video based on a text prompt.",
  inputSchema: z.object({
    prompt: z.string().describe("The text prompt to generate a video from.")
  }),
  execute: async function generateVideo({ prompt }: { prompt: string }) {
    const encodedPrompt = encodeURIComponent(prompt);
    const result = await fetch(
      `https://gen.pollinations.ai/video/${encodedPrompt}?model=nova-reel`,
      {
        headers: {
          Accept: "*/*",
          Authorization: `Bearer ${process.env.POLLINATION_API_KEY}`
        }
      }
    );

    console.log({
      status: result.status,
      url: result.url
    });

    const blob = await result.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const dataUrl = `data:${blob.type};base64,${buffer.toString("base64")}`;
    return { url: dataUrl };
  }
});
