import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/auth';
import { generateFeedback } from '@/lib/gemini';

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

    const interview = await db.interview.findUnique({
      where: { id },
    });

    if (!interview || interview.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized or not found' }, { status: 401 });
    }

    // Parse questions and transcript
    const questions = JSON.parse(interview.questions);
    const transcript = interview.transcript ? JSON.parse(interview.transcript) : [];

    if (transcript.length === 0) {
      return NextResponse.json(
        { error: 'Cannot evaluate an interview with no conversation record' },
        { status: 400 }
      );
    }

    // 1. Generate feedback via Gemini API
    const evaluation = await generateFeedback(
      interview.role,
      interview.level,
      interview.techStack,
      questions,
      transcript
    );

    // 2. Save feedback and mark status as evaluated
    const updated = await db.interview.update({
      where: { id },
      data: {
        score: evaluation.score,
        feedback: JSON.stringify(evaluation),
        status: 'evaluated',
      },
    });

    return NextResponse.json({ success: true, interview: updated });
  } catch (error) {
    console.error('Evaluate interview feedback error:', error);
    return NextResponse.json({ error: 'Failed to generate feedback evaluation' }, { status: 500 });
  }
}
