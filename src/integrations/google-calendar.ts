/**
 * Google Calendar integration boundary.
 * NOT YET CONNECTED — returns mock data when credentials are absent.
 * See docs/INTEGRATIONS.md for credential requirements.
 */

export interface CalendarEvent {
  id: string;
  title: string;
  minutesPerWeek: number;
  attendeeCount: number;
  isRecurring: boolean;
  isInternal: boolean;
}

export async function scanRecurringMeetings(
  _accessToken: string | null
): Promise<CalendarEvent[]> {
  if (!_accessToken) {
    // Return realistic demo data — clearly not from a real calendar.
    return DEMO_MEETINGS;
  }
  // Real implementation requires GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
  // and a valid OAuth access token with calendar.readonly scope.
  throw new Error(
    "Google Calendar integration not yet configured. See docs/INTEGRATIONS.md."
  );
}

const DEMO_MEETINGS: CalendarEvent[] = [
  {
    id: "demo-m1",
    title: "Weekly All-Hands",
    minutesPerWeek: 60,
    attendeeCount: 18,
    isRecurring: true,
    isInternal: true,
  },
  {
    id: "demo-m2",
    title: "Product Sync",
    minutesPerWeek: 45,
    attendeeCount: 7,
    isRecurring: true,
    isInternal: true,
  },
  {
    id: "demo-m3",
    title: "1:1s (Manager/IC)",
    minutesPerWeek: 30,
    attendeeCount: 2,
    isRecurring: true,
    isInternal: true,
  },
  {
    id: "demo-m4",
    title: "Status Update",
    minutesPerWeek: 30,
    attendeeCount: 9,
    isRecurring: true,
    isInternal: true,
  },
  {
    id: "demo-m5",
    title: "Sprint Retrospective",
    minutesPerWeek: 15,
    attendeeCount: 8,
    isRecurring: true,
    isInternal: true,
  },
];
