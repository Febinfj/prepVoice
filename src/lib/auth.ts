import { cookies } from 'next/headers';
import { db } from './db';

const COOKIE_NAME = 'interview_session_id';

export interface SessionUser {
  id: string;
  email: string | null;
  name: string | null;
  isGuest: boolean;
}

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value || null;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
    });
    return user;
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

export async function loginAsGuest(name?: string): Promise<SessionUser> {
  try {
    const guestUser = await db.user.create({
      data: {
        isGuest: true,
        name: name || `Guest_${Math.floor(1000 + Math.random() * 9000)}`,
      },
    });

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, guestUser.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return guestUser;
  } catch (error) {
    console.error('Failed to login as guest:', error);
    throw new Error('Could not create guest session');
  }
}

export async function loginWithEmail(email: string, name?: string): Promise<SessionUser> {
  try {
    let user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          isGuest: false,
        },
      });
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    return user;
  } catch (error) {
    console.error('Failed to login with email:', error);
    throw new Error('Authentication failed');
  }
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
