import {
  KpiSkeleton,
  LoadingRegion,
  PageHeaderSkeleton,
  TableSkeleton,
} from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion>
      <PageHeaderSkeleton />
      <KpiSkeleton />
      <Skeleton className="mt-10 mb-5 h-5 w-28" />
      <TableSkeleton rows={8} />
    </LoadingRegion>
  );
}
