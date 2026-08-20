"use client";

import type { FunctionArgs, FunctionReturnType } from "convex/server";
import { ConvexError } from "convex/values";
import { useCallback } from "react";
import type {
  AdminMutationName,
  AdminMutations,
} from "@/app/api/admin/mutate/route";

/**
 * Drop-in replacement for Convex's `useMutation` for admin writes.
 *
 * Instead of calling Convex straight from the browser, the call is posted to
 * /api/admin/mutate, which verifies the HttpOnly admin_session cookie before
 * forwarding it with the server-only admin key. Reads still go over the normal
 * Convex websocket, so `useQuery`/`usePaginatedQuery` stay live and update on
 * their own once the write lands.
 *
 * Failures are thrown as ConvexError so existing `toastConvexError` call sites
 * keep working unchanged.
 */

/** The caller's args, minus the key the proxy attaches server-side. */
type AdminArgs<K extends AdminMutationName> = Omit<
  FunctionArgs<AdminMutations[K]>,
  "adminKey"
>;

type AdminResult<K extends AdminMutationName> = FunctionReturnType<
  AdminMutations[K]
>;

export function useAdminMutation<K extends AdminMutationName>(fn: K) {
  return useCallback(
    async (args: AdminArgs<K>): Promise<AdminResult<K>> => {
      const res = await fetch("/api/admin/mutate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fn, args }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        result?: AdminResult<K>;
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 401) {
          // Session expired mid-session: send them back to the login screen.
          window.location.assign(
            `/admin/auth?redirect=${encodeURIComponent(window.location.pathname)}`,
          );
        }
        throw new ConvexError(payload.error || "Request failed");
      }

      return payload.result as AdminResult<K>;
    },
    [fn],
  );
}
