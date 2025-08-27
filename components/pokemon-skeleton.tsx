import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function PokemonSkeleton() {
  return (
    <Card className="border-2 border-border">
      <CardContent className="p-4 text-center">
        {/* ID skeleton */}
        <Skeleton className="h-4 w-12 mx-auto mb-2" />

        {/* Image skeleton */}
        <Skeleton className="w-24 h-24 mx-auto mb-3 rounded-lg" />

        {/* Name skeleton */}
        <Skeleton className="h-5 w-20 mx-auto mb-3" />

        {/* Type badges skeleton */}
        <div className="flex gap-1 justify-center mb-3">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        {/* Stats skeleton */}
        <div className="flex justify-center gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>
      </CardContent>
    </Card>
  )
}
