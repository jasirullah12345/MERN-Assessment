"use client";

import { motion } from "framer-motion";
import { Users, Sparkles } from "lucide-react";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";

export type ReferralItem = {
  id: string;
  pointsAwarded: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    createdAt: string;
  };
};

export function ReferralList({ items }: { items: ReferralItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>People you&rsquo;ve referred</CardTitle>
        <CardDescription>
          Everyone who joined Loop through your link, newest first.
        </CardDescription>
      </CardHeader>
      <CardBody>
        {items.length === 0 ? <EmptyState /> : <List items={items} />}
      </CardBody>
    </Card>
  );
}

function List({ items }: { items: ReferralItem[] }) {
  return (
    <ul className="-mx-2 divide-y divide-ink-100 dark:divide-ink-800">
      {items.map((item, idx) => (
        <motion.li
          key={item.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.4) }}
          className="flex items-center gap-3 px-2 py-3.5"
        >
          <Avatar name={item.user.name} email={item.user.email} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-ink-900 dark:text-ink-50">
              {item.user.name ?? item.user.email}
            </div>
            {item.user.name && (
              <div className="truncate text-xs text-ink-500 dark:text-ink-400">
                {item.user.email}
              </div>
            )}
          </div>
          <div className="hidden shrink-0 text-xs text-ink-500 sm:block dark:text-ink-400">
            {formatDate(item.createdAt)}
          </div>
          <div className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
            +{item.pointsAwarded} pts
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

function Avatar({ name, email }: { name: string | null; email: string }) {
  const initial = (name ?? email).charAt(0).toUpperCase();
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-medium text-white">
      {initial}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="relative mb-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-950">
          <Users className="h-6 w-6 text-ink-400" />
        </div>
        <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-brand-500" />
      </div>
      <div className="text-base font-medium text-ink-900 dark:text-ink-50">
        No referrals yet
      </div>
      <p className="mt-1 max-w-xs text-sm text-ink-500 dark:text-ink-400">
        Share your link above to start earning. Every new sign-up drops points
        into your account.
      </p>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
