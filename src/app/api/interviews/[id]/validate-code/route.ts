import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getSessionUserId } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { code, exercisePrompt } = body;

    if (!code || !exercisePrompt) {
      return NextResponse.json({ error: 'Missing code or exercisePrompt' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        feedback: 'Excellent start! Your solution utilizes correct loop logic. (Note: Gemini API key is missing. This is a local mock feedback.)',
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are a code review assistant evaluating a candidate's answer to a customized practice exercise.
Practice Challenge:
${exercisePrompt}

Candidate's Code Submission:
\`\`\`
${code}
\`\`\`

Task:
Evaluate the candidate's code. Provide a concise, constructive code review (max 150 words).
1. State if the solution is logically correct.
2. Identify any syntax bugs or edge cases.
3. Suggest a quick complexity improvement if applicable (e.g. time/space optimization).
Do not output markdown code blocks. Keep the tone professional, helpful, and direct.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return NextResponse.json({ success: true, feedback: response.text || 'Unable to analyze code.' });
  } catch (error) {
    console.error('Validate code solution error:', error);
    return NextResponse.json({ error: 'Failed to evaluate code solution' }, { status: 500 });
  }
}
