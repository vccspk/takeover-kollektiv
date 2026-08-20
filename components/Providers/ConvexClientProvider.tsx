"use client";

import { ConvexQueryCacheProvider } from "convex-helpers/react/cache/provider";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexError } from "convex/values";
import { ReactNode } from "react";
import { toast } from "sonner";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!convexUrl && process.env.NODE_ENV !== "production") {
  console.warn(
    "[convex] NEXT_PUBLIC_CONVEX_URL is not set. Run `npx convex dev` to " +
      "provision a deployment — until then all queries stay in their loading state.",
  );
}

/**
 * The providers must mount even without a configured deployment: components
 * throughout the tree call the cached `useQuery`, which throws outright if
 * ConvexQueryCacheProvider is missing, and that breaks `next build`. Falling
 * back to an unreachable URL keeps the context present and leaves queries
 * pending instead, so pages render their normal loading state.
 */
const convex = new ConvexReactClient(
  convexUrl ?? "https://placeholder.convex.cloud",
);

export default function ConvexClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ConvexProvider client={convex}>
      <ConvexQueryCacheProvider>{children}</ConvexQueryCacheProvider>
    </ConvexProvider>
  );
}

export function toastConvexError(
  err: unknown,
  onFieldErrors?: (fields: string[]) => void,
) {
  try {
    const errorFields: string[] = [];

    const fieldNameMap: Record<string, string> = {
      imageKitId: "Image",
      startAt: "Start time",
      doorsAt: "Doors time",
      musicGenres: "Music genres",
      ticketUrl: "Ticket URL",
      minAge: "Minimum age",
      dressCode: "Dress code",
      "socialMedia.facebook": "Facebook URL",
      "socialMedia.instagram": "Instagram URL",
      "socialMedia.twitter": "Twitter URL",
      "socialMedia.youtube": "YouTube URL",
      "socialMedia.tiktok": "TikTok URL",
      "socialMedia.twitch": "Twitch URL",
      "socialMedia.discord": "Discord URL",
      "socialMedia.telegram": "Telegram URL",
      "socialMedia.whatsapp": "WhatsApp URL",
      title: "Title",
      date: "Date",
      name: "Name",
      phone: "Phone",
      email: "Email",
      body: "Content",
      question: "Question",
      answer: "Answer",
      role: "Role",
      priceFrom: "Price From",
      currency: "Currency",
      description: "Description",
    };

    const getUserFriendlyFieldName = (path: string) => {
      return fieldNameMap[path] || path.charAt(0).toUpperCase() + path.slice(1);
    };

    let message = "Something went wrong";

    if (err instanceof ConvexError) {
      if (typeof err.data === "string") {
        message = err.data;
      } else if (
        err.data?.issues &&
        Array.isArray(err.data.issues) &&
        err.data.issues.length > 0
      ) {
        // Collect error fields and show all validation errors with user-friendly field names
        const errors = err.data.issues.map(
          (issue: { path: string[]; message: string }) => {
            const fieldPath =
              Array.isArray(issue.path) && issue.path.length > 0
                ? issue.path.join(".")
                : "field";

            // Add to error fields for highlighting
            errorFields.push(fieldPath);

            const friendlyName = getUserFriendlyFieldName(fieldPath);
            return `${friendlyName}: ${issue.message}`;
          },
        );
        message = errors.join(", ");
      } else if (typeof err.data?.message === "string") {
        message = err.data.message;
      }
    } else if (err && typeof err === "string") {
      message = err;

      // Clean up ArgumentValidationError messages
      if (message.includes("Object is missing the required field")) {
        const match = message.match(
          /Object is missing the required field `([^`]+)`/,
        );
        if (match) {
          const fieldPath = match[1];
          errorFields.push(fieldPath);
          const friendlyName = getUserFriendlyFieldName(fieldPath);
          message = `${friendlyName} is required`;
        }
      } else if (message.includes("Consider wrapping the field validator")) {
        message = message.split(".").slice(0, 1).join(".");
      }
    }

    // Call the callback with error fields if provided
    if (onFieldErrors && errorFields.length > 0) {
      onFieldErrors(errorFields);
    }

    toast.error(message);
  } catch {
    toast.error("Something went wrong");
  }
}
