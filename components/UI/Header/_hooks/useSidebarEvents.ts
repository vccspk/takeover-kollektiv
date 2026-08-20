import { useQuery } from "convex-helpers/react/cache";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { isEventPast } from "@/lib/date-utils";

const hasConvex = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);

export const useSidebarEvents = () => {
  // Always call the hook; "skip" is Convex's way to opt out of a subscription.
  const eventsData = useQuery(api.admin.listEvents, hasConvex ? {} : "skip");

  const byDateAsc = (a: Doc<"events">, b: Doc<"events">) =>
    new Date(a.date).getTime() - new Date(b.date).getTime();

  // Copy before sorting — the query result is shared, cached state.
  const upcomingEvents = eventsData
    ? [...eventsData]
        .filter((event) => !isEventPast(event.date, event.startAt))
        .sort(byDateAsc)
        .slice(0, 5)
    : [];

  const allEvents = eventsData
    ? [...eventsData].sort((a, b) => byDateAsc(b, a)).slice(0, 5)
    : [];

  const eventsToShow = upcomingEvents.length > 0 ? upcomingEvents : allEvents;

  return {
    isLoading: hasConvex && eventsData === undefined,
    eventsToShow,
    hasEvents: eventsToShow.length > 0,
  };
};
