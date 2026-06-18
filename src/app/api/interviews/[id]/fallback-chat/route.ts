import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/auth';
import { getFallbackInterviewResponse } from '@/lib/gemini';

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
    const { transcript, currentQuestionIndex } = body;

    if (!transcript || typeof currentQuestionIndex !== 'number') {
      return NextResponse.json({ error: 'Missing transcript or currentQuestionIndex' }, { status: 400 });
    }

    const interview = await db.interview.findUnique({
      where: { id },
    });

    if (!interview || interview.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized or not found' }, { status: 401 });
    }

    const questions = JSON.parse(interview.questions);

    // Call Gemini to get the conversational interviewer reply
    const interviewerResponse = await getFallbackInterviewResponse(
      transcript,
      currentQuestionIndex,
      questions,
      interview.persona
    );

    return NextResponse.json({ success: true, interviewerResponse });
  } catch (error) {
    console.error('Fallback chat API error:', error);
    return NextResponse.json({ error: 'Failed to process chat response' }, { status: 500 });
  }
}
