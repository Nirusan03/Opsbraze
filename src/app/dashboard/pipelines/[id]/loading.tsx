import { LoadingRegion, PageHeaderSkeleton, TableSkeleton } from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion>
      <Skeleton className="mb-4 h-5 w-24" />
      <PageHeaderSkeleton description />
      <Skeleton className="h-44 rounded-xl" />
      <Skeleton className="mt-10 h-[47rem] rounded-xl" />
      <div className="mt-10">
        <TableSkeleton rows={4} />
      </div>
    </LoadingRegion>
  );
}
