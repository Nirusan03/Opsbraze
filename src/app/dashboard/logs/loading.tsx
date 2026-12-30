import { LoadingRegion, PageHeaderSkeleton, TableSkeleton } from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion>
      <PageHeaderSkeleton />
      <Skeleton className="mb-4 h-8 w-full max-w-xl" />
      <TableSkeleton rows={12} />
    </LoadingRegion>
  );
}
