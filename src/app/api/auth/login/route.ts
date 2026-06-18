import { NextRequest, NextResponse } from 'next/server';
import { loginAsGuest, loginWithEmail } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, isGuest } = body;

    let user;
    if (isGuest) {
      user = await loginAsGuest(name);
    } else {
      if (!email) {
        return NextResponse.json(
          { error: 'Email is required for standard login' },
          { status: 400 }
        );
      }
      user = await loginWithEmail(email, name);
    }

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error('Authentication API error:', error);
    return NextResponse.json(
      { error: error.message || 'Authentication failed' },
      { status: 500 }
    );
  }
}
