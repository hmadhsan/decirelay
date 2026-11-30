import { NextRequest } from "next/server";
import { requireSession, apiError, apiResponse, ApiError } from "@/lib/session";
import { db, ensureDb } from "@/db";
import { meetings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { investigateMeeting } from "@/ai/investigate";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ meetingId: string }> }
): Promise<Response> {
  try {
    const session = await requireSession(req);
    await ensureDb();
    const { meetingId } = await params;

    const [meeting] = await db
      .select()
      .from(meetings)
      .where(and(eq(meetings.id, meetingId), eq(meetings.workspaceId, session.workspaceId)))
      .limit(1);
    if (!meeting) throw new ApiError(404, "Meeting not found.");

    const result = await investigateMeeting({
      meetingTitle: meeting.title,
      attendeeCount: meeting.attendeeCount,
      minutesPerWeek: meeting.originalMinutesPerWeek,
    });

    return apiResponse({ investigation: result });
  } catch (err) {
    return apiError(err);
  }
}
