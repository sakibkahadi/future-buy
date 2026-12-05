import * as React from "react";
import {
  Button,
  type ButtonColorVariant,
  type ButtonProps,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SecondaryButtonProps extends Omit<ButtonProps, "variant"> {
  variant?: ButtonColorVariant;
}

const secondaryButtonStyles: Record<ButtonColorVariant, string> = {
  default:
    "border-emerald-700 bg-white text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100 focus-visible:ring-emerald-700",
  destructive:
    "border-rose-600 bg-white text-rose-600 hover:bg-rose-50 active:bg-rose-100 focus-visible:ring-rose-600",
};

const SecondaryButton = React.forwardRef<
  HTMLButtonElement,
  SecondaryButtonProps
>(({ variant = "default", className, ...props }, ref) => (
  <Button
    {...props}
    ref={ref}
    variant="outline"
    className={cn(secondaryButtonStyles[variant], className)}
  />
));

SecondaryButton.displayName = "SecondaryButton";

export { SecondaryButton };
