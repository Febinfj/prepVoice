import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PrepVoice AI Voice Interview Coach',
  description: 'Practice live, voice-based interviews with a real-time AI coach, track your history, and get actionable feedback to ace your next job interview.',
  keywords: 'AI Interview, Mock Interview, Voice Coach, Career Practice, Tech Interview, Job Interview',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
