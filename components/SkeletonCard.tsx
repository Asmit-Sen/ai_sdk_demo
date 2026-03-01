import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "./ui/spinner"

export function SkeletonCard({media}: {media?: 'image' | 'video'}) {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        Generating {media} <Spinner/>
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full" />
      </CardContent>
    </Card>
  )
}
