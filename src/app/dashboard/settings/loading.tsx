import { LoadingRegion, PageHeaderSkeleton } from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion>
      <PageHeaderSkeleton description />
      <div className="max-w-3xl space-y-6">
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </LoadingRegion>
  );
}
