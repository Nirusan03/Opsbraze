"use client"

import { CircleCheckIcon, CircleXIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-low" />,
        info: <InfoIcon className="size-4 text-primary-hover" />,
        warning: <TriangleAlertIcon className="size-4 text-medium" />,
        error: <CircleXIcon className="size-4 text-critical" />,
        loading: <LoaderCircleIcon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--muted)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--input)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "!items-start !gap-3 !p-4 !font-sans !shadow-raised",
          icon: "!mt-0.5",
          title: "!text-sm !font-medium",
          description: "!text-[13px] !text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
