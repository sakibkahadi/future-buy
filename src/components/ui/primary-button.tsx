import * as React from "react";
import {
  Button,
  type ButtonColorVariant,
  type ButtonProps,
} from "@/components/ui/button";

export interface PrimaryButtonProps extends Omit<ButtonProps, "variant"> {
  variant?: ButtonColorVariant;
}

const PrimaryButton = React.forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  ({ variant = "default", ...props }, ref) => (
    <Button
      {...props}
      ref={ref}
      variant={variant}
    />
  ),
);

PrimaryButton.displayName = "PrimaryButton";

export { PrimaryButton };
