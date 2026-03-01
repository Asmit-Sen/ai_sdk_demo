import { tool } from "ai";
import z from "zod";

export const imageTool = tool({
  description: 'Generate an image based on a text prompt.',
  inputSchema: z.object({
    prompt: z.string().describe('The text prompt to generate an image from.'),
  }),
  execute: 
    async function generateImage({ prompt }: { prompt: string }) {
        const result: any = await fetch(`https://gen.pollinations.ai/image/${prompt}?model=flux`, {
            headers: {
            Accept: 'image/jpeg',
            Authorization: `Bearer ${process.env.POLLINATION_API_KEY}`
            }
        })
        
        console.log({
            status: result.status,
            url: result.url,
            body : result.body,
        })

        // upload image to imgbb
        const formData = new FormData();
        formData.append('image', await result.blob());

        const imgbbResult: any = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, {
            method: 'POST',
            body: formData,
        }).then(res => res.json());

        if(!imgbbResult.success) {
            throw new Error('Failed to upload image to imgbb');
        }
        
        // const blob = await result.blob();
        // const arrayBuffer = await blob.arrayBuffer();
        // const buffer = Buffer.from(arrayBuffer);
        // const dataUrl = `data:${blob.type};base64,${buffer.toString('base64')}`;
        
        return { url: imgbbResult.data.url };
    }
});
