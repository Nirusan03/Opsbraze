import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { getAppUrl } from "@/lib/env";
import { cn } from "@/lib/utils";

import "./globals.css";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const title = "Opsbraze: AI lead and support triage for inbound webhooks";
const description =
  "Turn messy inbound webhooks into structured, routed actions. Extract entities, score urgency, draft replies, and route to Slack or any API.";

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: { default: title, template: "%s | Opsbraze" },
  description,
  openGraph: { title, description, siteName: "Opsbraze", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={cn("dark", geistSans.variable, geistMono.variable)}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-dvh antialiased">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
