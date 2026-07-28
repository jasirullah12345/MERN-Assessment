"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Link2 } from "lucide-react";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { toast } from "@/stores/toast-store";
import { cn } from "@/lib/cn";

export function ReferralLinkCard({
  referralLink,
  referralCode,
}: {
  referralLink: string;
  referralCode: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      toast.success("Link copied", "Share it anywhere.");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Couldn't copy — please copy manually.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your referral link</CardTitle>
        <CardDescription>
          Anyone who signs up with this link earns you points automatically.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div
            className={cn(
              "border-ink-200 bg-ink-50 flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 py-2.5",
              "dark:border-ink-800 dark:bg-ink-950",
            )}
          >
            <Link2 className="text-ink-400 h-4 w-4 shrink-0" />
            <span className="text-ink-800 dark:text-ink-100 truncate font-mono text-sm">
              {referralLink}
            </span>
          </div>
          <Button
            variant="primary"
            onClick={copy}
            leftIcon={
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Check className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Copy className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            }
          >
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
        <div className="text-ink-500 dark:text-ink-400 mt-4 flex items-center gap-2 text-xs">
          <span>Your code:</span>
          <span className="bg-ink-100 text-ink-800 dark:bg-ink-800 dark:text-ink-100 rounded-md px-2 py-0.5 font-mono">
            {referralCode}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}
