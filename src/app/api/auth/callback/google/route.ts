import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'interview_session_id';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get('code');
    const errorParam = searchParams.get('error');

    if (errorParam) {
      console.error('Google OAuth callback returned error:', errorParam);
      return NextResponse.redirect(new URL('/login?error=OAuthDenied', req.nextUrl.origin));
    }

    if (!code) {
      return NextResponse.redirect(new URL('/login?error=NoAuthCode', req.nextUrl.origin));
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const redirectUri = `${appUrl}/api/auth/callback/google`;

    if (!clientId || !clientSecret) {
      console.error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in environment.');
      return NextResponse.redirect(new URL('/login?error=ConfigError', req.nextUrl.origin));
    }

    // 1. Exchange auth code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('Error exchanging authorization code for tokens:', tokenData);
      return NextResponse.redirect(new URL('/login?error=TokenExchangeFailed', req.nextUrl.origin));
    }

    const { access_token } = tokenData;

    // 2. Fetch user profile from Google API
    const userinfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const profileData = await userinfoResponse.json();

    if (!userinfoResponse.ok) {
      console.error('Error fetching Google user profile:', profileData);
      return NextResponse.redirect(new URL('/login?error=ProfileFetchFailed', req.nextUrl.origin));
    }

    const { email, name } = profileData;

    if (!email) {
      console.error('Google account has no associated email address.');
      return NextResponse.redirect(new URL('/login?error=NoEmailFound', req.nextUrl.origin));
    }

    // 3. Upsert user in the database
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
    } else if (name && user.name !== name) {
      // Keep name synchronized if it changed
      user = await db.user.update({
        where: { id: user.id },
        data: { name },
      });
    }

    // 4. Set session cookie
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: '/',
    });

    // 5. Redirect to Dashboard
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl.origin));
  } catch (error) {
    console.error('Google OAuth callback exception:', error);
    return NextResponse.redirect(new URL('/login?error=OAuthException', req.nextUrl.origin));
  }
}
