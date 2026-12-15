import type { ReactNode } from "react";
import { CheckList } from "../../lib/check-list.tsx";
import { Button } from "../Button/Button.tsx";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../Dialog/Dialog.tsx";

export interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Names the feature: "Upgrade to Pro to route cables". */
  title: ReactNode;
  /** Three, in the words of the pricing page. */
  benefits: readonly ReactNode[];
  /** From billing: "₹ 9,800". */
  price: ReactNode;
  /** After the price: "per seat / month · 3 seats in this workspace". */
  priceNote: ReactNode;
  /** "Upgrade to Pro". */
  upgradeLabel: string;
  onUpgrade: () => void;
  /** Default "Not now". */
  cancelLabel?: string;
  /** The close button's name. Default "Close". */
  closeLabel?: string;
}

/**
 * For someone who chose a locked action from a menu or with its keys. Anywhere
 * else, use an `UpgradePrompt` in the page.
 */
export function UpgradeDialog({
  open,
  onOpenChange,
  title,
  benefits,
  price,
  priceNote,
  upgradeLabel,
  onUpgrade,
  cancelLabel = "Not now",
  closeLabel,
}: UpgradeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader closeLabel={closeLabel}>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <CheckList items={benefits} />
          <DialogDescription>
            <span className="font-semibold text-strong tabular-nums">
              {price}
            </span>{" "}
            {priceNote}
          </DialogDescription>
        </DialogBody>
        <DialogActions>
          <DialogClose asChild>
            <Button>{cancelLabel}</Button>
          </DialogClose>
          <Button variant="primary" onClick={onUpgrade}>
            {upgradeLabel}
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
