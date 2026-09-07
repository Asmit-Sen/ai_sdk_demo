import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "./ui/spinner";
import { cn } from "@/lib/utils";
import { Clapperboard, ImageIcon } from "lucide-react";

export function SkeletonCard({
  media,
  prompt,
}: {
  media?: "image" | "video";
  prompt?: string;
}) {
  const isVideo = media === "video";
  return (
    <div className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-lg">
      {/* header */}
      <div className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-zinc-300">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
          {isVideo ? (
            <Clapperboard className="h-3.5 w-3.5" />
          ) : (
            <ImageIcon className="h-3.5 w-3.5" />
          )}
        </span>
        <span className="truncate">
          Generating {isVideo ? "video" : "image"}…
        </span>
        <Spinner className="ml-auto h-3.5 w-3.5 shrink-0" />
      </div>

      {/* media placeholder — aspect matches the final output so layout doesn't jump */}
      <div className="px-3.5">
        <Skeleton
          className={cn(
            "w-full rounded-xl",
            isVideo ? "aspect-video" : "aspect-square"
          )}
        />
      </div>

      {/* prompt / footer */}
      <div className="px-3.5 py-3">
        {prompt ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400">
            <span className="text-zinc-500">“{prompt}”</span>
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        )}
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/3 animate-[shimmer_1.4s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </div>
      </div>

      <style>{`@keyframes shimmer { 0% { transform: translateX(-100%);} 100% { transform: translateX(300%);} }`}</style>
    </div>
  );
}
