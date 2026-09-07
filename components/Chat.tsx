'use client';

import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Spinner } from '@/components/ui/spinner';
import type { MyAgentUIMessage } from '@/lib/agents/orchestratorAgent';
import { cn } from '@/lib/utils';
import { useChat } from '@ai-sdk/react';
import {
  AlertTriangle,
  ChevronDown,
  Clapperboard,
  Download,
  Expand,
  ImageIcon,
  Search,
  SendHorizonal,
  Sparkles,
  Square,
  User,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { SkeletonCard } from './SkeletonCard';

type ToolState = string;
type AnyPart = Record<string, any> & { type: string; state?: ToolState };

const SUGGESTIONS = [
  'Paint a sunset over snowy mountains',
  'Generate a video of ocean waves at dawn',
  'What happened in tech today?',
];

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, stop, error, regenerate } =
    useChat<MyAgentUIMessage>() as any;

  const isBusy = status === 'submitted' || status === 'streaming';
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, status]);

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || isBusy) return;
    sendMessage({ text: value });
    setInput('');
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col px-4 pt-8 pb-44">
      {/* Header */}
      <header className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-violet-600 shadow-lg">
          <Sparkles className="h-5 w-5 text-white" />
        </span>
        <div>
          <h1 className="text-base font-semibold tracking-tight">
            Spark Studio
          </h1>
          <p className="text-xs text-zinc-400">
            Ask, search, generate images & video
          </p>
        </div>
        {isBusy && (
          <span className="ml-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
            <Spinner className="h-3 w-3" /> Working…
          </span>
        )}
      </header>

      {/* Empty state */}
      {messages.length === 0 && (
        <div className="flex flex-col items-center py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-3xl border border-white/10 bg-zinc-900 shadow-xl">
            <Sparkles className="h-6 w-6 text-violet-300" />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-tight">
            What shall we create?
          </h2>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-zinc-400">
            I can answer, search the live web, and generate images or short
            videos for you.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => submit(s)}
                className="rounded-xl border border-white/10 bg-zinc-900/70 px-4 py-2.5 text-left text-sm text-zinc-200 transition hover:border-white/20 hover:bg-zinc-900"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex flex-col gap-5">
        {messages.map((message: any) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={cn(
                'flex w-full gap-2.5',
                isUser ? 'justify-end' : 'justify-start'
              )}
            >
              {/* Avatar (assistant only) */}
              {!isUser && (
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-violet-600">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </span>
              )}

              <div
                className={cn(
                  'flex min-w-0 flex-col gap-2',
                  isUser
                    ? 'max-w-[82%] items-end sm:max-w-[75%]'
                    : 'max-w-[94%] flex-1 sm:max-w-[88%]'
                )}
              >
                {message.parts.map((rawPart: any, i: number) => {
                  const part = rawPart as AnyPart;

                  /* ---------- text ---------- */
                  if (part.type === 'text') {
                    if (!part.text) return null;
                    return (
                      <div
                        key={i}
                        className={cn(
                          'w-fit max-w-full px-4 py-2.5 text-[15px] leading-relaxed wrap-break-word whitespace-pre-wrap shadow',
                          isUser
                            ? 'rounded-2xl rounded-br-md bg-blue-600 text-white'
                            : 'rounded-2xl rounded-bl-md border border-white/10 bg-zinc-900 text-zinc-100'
                        )}
                      >
                        {part.text}
                      </div>
                    );
                  }

                  /* ---------- image tool ---------- */
                  if (part.type === 'tool-imageTool') {
                    return (
                      <ImagePart key={i} part={part} />
                    );
                  }

                  /* ---------- video tool ---------- */
                  if (part.type === 'tool-videoTool') {
                    return (
                      <VideoPart key={i} part={part} />
                    );
                  }

                  /* ---------- tavily search ---------- */
                  if (part.type === 'tool-tavilySearch') {
                    return <SearchPart key={i} part={part} />;
                  }

                  /* ---------- any other tool (extract / crawl / map / dynamic) ---------- */
                  if (
                    part.type.startsWith('tool-') ||
                    part.type === 'dynamic-tool'
                  ) {
                    return <GenericToolPart key={i} part={part} />;
                  }

                  return null;
                })}
              </div>

              {/* Avatar (user) */}
              {isUser && (
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600">
                  <User className="h-3.5 w-3.5 text-white" />
                </span>
              )}
            </div>
          );
        })}

        {/* streaming indicator when no parts yet */}
        {status === 'submitted' && (
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-violet-600">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </span>
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-zinc-400">
              <Spinner className="h-4 w-4" /> Thinking…
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="flex-1">Something went wrong. Try again.</span>
            <Button
              size="sm"
              variant="ghost"
              className="text-red-200 hover:text-red-100"
              onClick={() => regenerate?.()}
            >
              Retry
            </Button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-background/80 backdrop-blur-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="mx-auto flex w-full max-w-2xl items-end gap-2 p-4"
        >
          <div className="flex flex-1 items-center rounded-2xl border border-white/10 bg-zinc-900 px-4 shadow-xl transition focus-within:border-white/25">
            <input
              className="h-12 w-full bg-transparent text-[15px] text-zinc-100 outline-none placeholder:text-zinc-500"
              value={input}
              autoFocus
              placeholder="Ask or describe an image / video…"
              onChange={(e) => setInput(e.target.value)}
            />
            {isBusy ? (
              <button
                type="button"
                onClick={() => stop?.()}
                aria-label="Stop"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300 transition hover:bg-red-500/25"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <SendHorizonal className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================== parts ============================== */

function ToolLabel({
  icon,
  name,
}: {
  icon: React.ReactNode;
  name: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
      {icon}
      {name}
    </div>
  );
}

function getPrompt(part: AnyPart): string | undefined {
  return (
    part.input?.prompt ??
    part.input?.query ??
    part.output?.query ??
    undefined
  );
}

function ImagePart({ part }: { part: AnyPart }) {
  const prompt = getPrompt(part);

  if (part.state === 'output-available' && part.output?.url) {
    const url: string = part.output.url;
    return (
      <div className="flex w-full max-w-110 flex-col gap-1.5">
        <ToolLabel
          icon={<ImageIcon className="h-3 w-3" />}
          name="Generated image"
        />
        <figure className="group overflow-hidden rounded-2xl border border-white/10 bg-black shadow-lg">
          {/* aspect preserved: natural ratio, capped height, no stretching */}
          <div className="relative w-full">
            <Image
              src={url}
              alt={prompt ?? 'Generated image'}
              width={1024}
              height={1024}
              sizes="(max-width: 640px) 92vw, 440px"
              loading="lazy"
              className="h-auto max-h-130 w-full object-contain"
            />
            {/* hover overlay */}
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
          </div>
          <figcaption className="flex items-center gap-2 border-t border-white/10 px-3 py-2">
            <p className="line-clamp-1 flex-1 text-xs text-zinc-400">
              {prompt ?? 'Generated image'}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open full size"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <Expand className="h-3.5 w-3.5" />
            </a>
            <a
              href={url}
              download
              aria-label="Download image"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </figcaption>
        </figure>
      </div>
    );
  }

  if (part.state === 'output-error') {
    return (
      <ToolError
        label="Image generation failed"
        detail={part.errorText ?? 'The model could not create an image.'}
      />
    );
  }

  return <SkeletonCard media="image" prompt={prompt} />;
}

function VideoPart({ part }: { part: AnyPart }) {
  const prompt = getPrompt(part);

  if (part.state === 'output-available' && part.output?.url) {
    const url: string = part.output.url;
    return (
      <div className="flex w-full max-w-110 flex-col gap-1.5">
        <ToolLabel
          icon={<Clapperboard className="h-3 w-3" />}
          name="Generated video"
        />
        <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-lg">
          {/* fixed 16:9 stage, letterboxed with object-contain — never stretched */}
          <video
            src={url}
            controls
            playsInline
            preload="metadata"
            className="aspect-video max-h-130 w-full bg-black object-contain"
          />
          <figcaption className="flex items-center gap-2 border-t border-white/10 px-3 py-2">
            <p className="line-clamp-1 flex-1 text-xs text-zinc-400">
              {prompt ?? 'Generated video'}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open video"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <Expand className="h-3.5 w-3.5" />
            </a>
            <a
              href={url}
              download="generated-video.mp4"
              aria-label="Download video"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </figcaption>
        </figure>
      </div>
    );
  }

  if (part.state === 'output-error') {
    return (
      <ToolError
        label="Video generation failed"
        detail={part.errorText ?? 'The model could not create a video.'}
      />
    );
  }

  return <SkeletonCard media="video" prompt={prompt} />;
}

function SearchPart({ part }: { part: AnyPart }) {
  const query = getPrompt(part);
  const done = part.state === 'output-available';

  if (part.state === 'output-error') {
    return (
      <ToolError label="Search failed" detail={part.errorText} />
    );
  }

  return (
    <div className="w-full max-w-110">
      <ToolLabel icon={<Search className="h-3 w-3" />} name="Web search" />
      <div className="mt-1.5 overflow-hidden rounded-xl border border-white/10 bg-zinc-900/60">
        <Collapsible defaultOpen={!done}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="group flex h-9 w-full items-center gap-2 px-3 text-xs text-zinc-300 hover:bg-white/5"
            >
              {!done && <Spinner className="h-3 w-3" />}
              <span className="truncate">
                {done ? 'Searched the web' : 'Searching the web…'}
                {query ? ` — “${query}”` : ''}
              </span>
              <ChevronDown className="ml-auto h-3.5 w-3.5 shrink-0 transition group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-3 pb-3 text-xs leading-relaxed text-zinc-400">
            {query && (
              <p className="rounded-lg bg-white/5 px-2.5 py-2">
                Query: <span className="text-zinc-200">{query}</span>
              </p>
            )}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}

function GenericToolPart({ part }: { part: AnyPart }) {
  const name = prettyToolName(part.type);
  if (part.state === 'output-error') {
    return <ToolError label={`${name} failed`} detail={part.errorText} />;
  }
  if (part.state === 'output-available') return null; // silent success for helper tools
  const detail = getPrompt(part);
  return (
    <div className="flex w-fit max-w-full items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/60 px-3 py-2 text-xs text-zinc-400">
      <Spinner className="h-3 w-3 shrink-0" />
      <span className="truncate">
        {name}…{detail ? ` “${detail}”` : ''}
      </span>
    </div>
  );
}

function ToolError({ label, detail }: { label: string; detail?: string }) {
  return (
    <div className="flex w-full max-w-110 items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200">
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div className="min-w-0">
        <p className="font-medium">{label}</p>
        {detail && <p className="mt-0.5 wrap-break-word text-red-200/70">{detail}</p>}
      </div>
    </div>
  );
}

function prettyToolName(type: string): string {
  const base = type.replace(/^tool-/, '');
  if (base === 'dynamic-tool') return 'Running tool';
  return base
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
