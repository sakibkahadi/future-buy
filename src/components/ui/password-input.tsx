"use client";
import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PrimaryButton } from "@/components/ui/primary-button";
import { cn } from "@/lib/utils";

export const PasswordInput = React.forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(({ className, ...props }, ref) => {
  const [visible, setVisible] = React.useState(false);
  return <div className="relative"><Input ref={ref} type={visible ? "text" : "password"} className={cn("pr-11", className)} {...props}/><PrimaryButton type="button" onClick={() => setVisible(value => !value)} className="absolute inset-y-0 right-0 w-11 rounded-l-none" aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="size-4"/> : <Eye className="size-4"/>}</PrimaryButton></div>;
});
PasswordInput.displayName = "PasswordInput";
