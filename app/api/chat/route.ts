'use server'

import { UIMessage, createAgentUIStreamResponse } from 'ai';
import { orchestratorAgent } from '@/lib/agents/orchestratorAgent';

export async function POST(req: Request) {
  try { 
    const { messages }: { messages: UIMessage[] } = await req.json();

    return createAgentUIStreamResponse({
      agent: orchestratorAgent,
      uiMessages: messages,
    });

  } catch (error) {
    console.error('Error in chat route:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}