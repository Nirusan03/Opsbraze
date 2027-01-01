import {
  LoadingRegion,
  PageHeaderSkeleton,
  PipelineCardSkeleton,
} from "@/components/dashboard/skeletons";

export default function Loading() {
  return (
    <LoadingRegion>
      <PageHeaderSkeleton description />
      <div className="grid gap-4 xl:grid-cols-2">
        <PipelineCardSkeleton />
        <PipelineCardSkeleton />
      </div>
    </LoadingRegion>
  );
}
