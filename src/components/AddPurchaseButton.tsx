import Link from "next/link";
import { Plus } from "lucide-react";
import { PrimaryButton } from "@/components/ui/primary-button";

export function AddPurchaseButton() {
  return (
    <PrimaryButton
      asChild
      aria-label="Add purchase"
      className="w-10 flex-none px-0 md:w-auto md:px-4"
    >
      <Link href="/purchases/new">
        <Plus className="size-4" aria-hidden="true" />
        <span className="sr-only md:not-sr-only">Add purchase</span>
      </Link>
    </PrimaryButton>
  );
}
