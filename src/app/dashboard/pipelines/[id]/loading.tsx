import { LoadingRegion, PageHeaderSkeleton, TableSkeleton } from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion>
      <PageHeaderSkeleton />
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="mt-8 h-[34rem] rounded-xl" />
      <div className="mt-8">
        <TableSkeleton rows={4} />
      </div>
    </LoadingRegion>
  );
}
