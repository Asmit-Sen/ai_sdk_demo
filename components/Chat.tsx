'use client';
import { useChat } from '@ai-sdk/react';
import { useState } from 'react';
import type { MyAgentUIMessage } from '@/lib/agents/orchestratorAgent';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import { SkeletonCard } from './SkeletonCard';

export default function Chat() {
  const [input, setInput] = useState('');
  
  const { messages, sendMessage } = useChat<MyAgentUIMessage>();
  return (
    <div className="flex flex-col gap-3 w-full max-w-lg py-24 mx-auto stretch">
      {messages.map(message => (
        <div key={message.id} className={`p-4 rounded-xl shadow-lg 
        ${message.role === 'user' ? 'bg-blue-700 w-auto self-end' : 'bg-gray-700 self-start w-auto'}`}>
          {/* <div className='text-center'>
            {message.role === 'user' ? 'User: ' : 'AI: '}
          </div> */}
            {message.parts.map((part, i) => {
                console.log(part)
                if (part.type === 'text') {
                  return <div className="my-2" key={i}>{part.text}</div>;
              } else if (part.type === 'tool-tavilySearch') {
                  return (<div key={i}>
                    <div className='text-xs text-gray-400'>Tool Call : Tavily-Search</div>
                    {part.state === "output-available" ? (
                      <Card className="w-full bg-gray-700 align-start border-none shadow-none">
                        <CardContent className='p-0'>
                          <Collapsible className="data-[state=open]:bg-gray-800 rounded-md">
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" className="group w-full bg-gray-700 text-xs">
                                Thoughts
                                <ChevronDown className="ml-auto group-data-[state=open]:rotate-180" />
                              </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
                              <div className='text-xs text-gray-200 mt-3'>
                                Looking for : {part.output!.query}
                              </div>
                            </CollapsibleContent>
                          </Collapsible>
                        </CardContent>
                      </Card>
                    ) : (
                      <div>
                        Calling Tavily Search<Spinner/>
                      </div>
                    )}
                  </div>);
              } 
              else if (part.type === 'tool-imageTool') {
                return (<div className='flex flex-col gap-2' key={i}>
                  <div className='text-xs text-gray-500'>Tool Call : ImageGenerator</div>
                  {part.state === "output-available" ? <img src={part.output!.url} alt="Generated image"
                  className='h-50 ' /> : 
                  <div>
                    <SkeletonCard media="image" />
                  </div>}
                </div>);
              }
              else if (part.type === 'tool-videoTool') {
                return (<div className='flex flex-col gap-2' key={i}>
                  <div className='text-xs text-gray-500'>Tool Call : VideoGenerator</div>
                  {part.state === "output-available" ? <video src={part.output!.url} controls autoPlay
                  className='h-50 ' /> : 
                    <div>
                      <SkeletonCard media="video" />
                    </div>}
                  </div>);
              }
            })}
        </div>
      ))}

      <form
        className="fixed bottom-0 w-full flex justify-center items-center gap-4 max-w-lg mx-auto p-4"
        onSubmit={e => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput('');
        }}
      >
        <input
          className=" dark:bg-zinc-900 w-full max-w-md p-2 border border-zinc-300 dark:border-zinc-800 rounded-xl shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="bg-blue-800 h-10 w-20 text-white p-2 rounded-xl shadow-lg">Send</button>
      </form>
    </div>
  );
}