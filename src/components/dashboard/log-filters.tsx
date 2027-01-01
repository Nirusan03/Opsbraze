"use client";

import { LoaderCircleIcon, SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { URGENCY_LEVELS } from "@/types/triage";

const ANY = "any";
const SEARCH_DELAY_MS = 300;

export type LogFilterValues = { q: string; urgency: string; status: string };

/** Filters live in the URL, so a filtered view can be bookmarked or shared. */
export function LogFilters({ values }: { values: LogFilterValues }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(values.q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function apply(changes: Partial<LogFilterValues>) {
    clearTimeout(timer.current);
    const next = { ...values, q: search, ...changes };
    const params = new URLSearchParams(
      Object.entries(next).filter(([, value]) => value.trim() !== ""),
    );
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  const hasFilters = Boolean(search || values.urgency || values.status);

  return (
    <div role="search" className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-80">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          aria-label="Search runs"
          placeholder="Search intent, sender or pipeline"
          className="pl-9 [&::-webkit-search-cancel-button]:hidden"
          onChange={(event) => {
            const q = event.target.value;
            setSearch(q);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => apply({ q }), SEARCH_DELAY_MS);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") apply({});
          }}
        />
      </div>
      <Select
        value={values.urgency || ANY}
        onValueChange={(value) => apply({ urgency: value === ANY ? "" : value })}
      >
        <SelectTrigger aria-label="Filter by urgency" className="w-36 max-sm:flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ANY}>Any urgency</SelectItem>
          {URGENCY_LEVELS.map((level) => (
            <SelectItem key={level} value={level} className="capitalize">
              {level}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={values.status || ANY}
        onValueChange={(value) => apply({ status: value === ANY ? "" : value })}
      >
        <SelectTrigger aria-label="Filter by status" className="w-32 max-sm:flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ANY}>Any status</SelectItem>
          <SelectItem value="success">Success</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button
          variant="ghost"
          className="h-10"
          onClick={() => {
            setSearch("");
            apply({ q: "", urgency: "", status: "" });
          }}
        >
          <XIcon />
          Clear
        </Button>
      )}
      {isPending && (
        <LoaderCircleIcon aria-label="Loading" className="size-4 animate-spin text-muted-foreground" />
      )}
    </div>
  );
}
