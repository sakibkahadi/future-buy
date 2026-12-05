import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "FutureBuy — Personal Purchase Planner", description: "Plan your future purchases with intention." };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body className={dmSans.className} suppressHydrationWarning>{children}<Toaster  /></body></html>; }
