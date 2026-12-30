"use client";

import { useSyncExternalStore } from "react";

const FORMAT: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
};

const subscribe = () => () => {};

/** Renders in UTC on the server, then in the viewer's time zone after hydration. */
export function LocalTime({ value, className }: { value: string; className?: string }) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const date = new Date(value);
  return (
    <time
      dateTime={value}
      title={isClient ? date.toLocaleString() : undefined}
      className={className}
    >
      {date.toLocaleString("en-US", isClient ? FORMAT : { ...FORMAT, timeZone: "UTC" })}
    </time>
  );
}
