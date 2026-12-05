import type { HTMLAttributes, ReactNode } from "react"; import { cn } from "@/lib/utils";
type Props = HTMLAttributes<HTMLElement> & { children: ReactNode };
export function Heading1({ className, ...props }: Props) { return <h1 className={cn("text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl", className)} {...props} />; }
export function Heading2({ className, ...props }: Props) { return <h2 className={cn("text-2xl font-bold tracking-tight text-slate-950", className)} {...props} />; }
export function Heading3({ className, ...props }: Props) { return <h3 className={cn("text-xl font-semibold tracking-tight text-slate-950", className)} {...props} />; }
export function Heading4({ className, ...props }: Props) { return <h4 className={cn("text-base font-semibold text-slate-950", className)} {...props} />; }
export function Paragraph({ className, ...props }: Props) { return <p className={cn("text-base leading-7 text-slate-600", className)} {...props} />; }
export function Lead({ className, ...props }: Props) { return <p className={cn("text-lg leading-8 text-slate-600", className)} {...props} />; }
export function Muted({ className, ...props }: Props) { return <p className={cn("text-sm text-slate-500", className)} {...props} />; }
