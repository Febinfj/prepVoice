import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/auth';
import { generateInterviewQuestions } from '@/lib/gemini';

// GET: List all sessions for current user
export async function GET() {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const interviews = await db.interview.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, interviews });
  } catch (error) {
    console.error('List interviews error:', error);
    return NextResponse.json({ error: 'Failed to fetch interviews' }, { status: 500 });
  }
}

// POST: Create a new interview session (generates question list first)
export async function POST(req: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { role, level, techStack, questionCount, persona } = body;

    if (!role || !level) {
      return NextResponse.json({ error: 'Missing required fields: role and level' }, { status: 400 });
    }

    const count = parseInt(questionCount) || 5;

    // 1. Generate questions using Gemini
    const questions = await generateInterviewQuestions({
      role,
      level,
      techStack: techStack || 'General programming',
      count,
    });

    // 2. Save interview to database
    const interview = await db.interview.create({
      data: {
        userId,
        role,
        level,
        techStack: techStack || 'General',
        questionCount: count,
        persona: persona || 'Technical',
        questions: JSON.stringify(questions),
        status: 'pending',
      },
    });

    return NextResponse.json({ success: true, interview });
  } catch (error) {
    console.error('Create interview error:', error);
    return NextResponse.json({ error: 'Failed to create interview session' }, { status: 500 });
  }
}
