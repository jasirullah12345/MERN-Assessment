"use client";

import { toast as sonnerToast } from "sonner";

/**
 * Thin Zustand-adjacent bridge to Sonner. Kept as its own module so we can
 * swap the toast library later without touching callers, and so server
 * actions / api-client can fire toasts via a single import.
 *
 * Not a full Zustand store because Sonner already owns the queue state —
 * we just expose an imperative façade with the shape our app uses.
 */
export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, { description }),
  error: (message: string, description?: string) =>
    sonnerToast.error(message, { description }),
  info: (message: string, description?: string) =>
    sonnerToast.info(message, { description }),
  message: (message: string, description?: string) =>
    sonnerToast(message, { description }),
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),
};
