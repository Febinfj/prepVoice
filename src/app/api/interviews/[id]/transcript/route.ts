import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { transcript } = body; // Array of TranscriptItem

    if (!transcript) {
      return NextResponse.json({ error: 'Missing transcript' }, { status: 400 });
    }

    // Check ownership
    const interview = await db.interview.findUnique({
      where: { id },
    });

    if (!interview || interview.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized or not found' }, { status: 401 });
    }

    // Update the transcript and status
    const updated = await db.interview.update({
      where: { id },
      data: {
        transcript: JSON.stringify(transcript),
        status: 'completed',
      },
    });

    return NextResponse.json({ success: true, interview: updated });
  } catch (error) {
    console.error('Save transcript error:', error);
    return NextResponse.json({ error: 'Failed to save transcript' }, { status: 500 });
  }
}
