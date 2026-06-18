import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Plus, Mic, History, Calendar, Trophy, BarChart2, LogOut, ArrowRight, UserCheck } from 'lucide-react';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  // If not logged in, redirect to login page
  if (!user) {
    redirect('/login');
  }

  // Fetch user's interviews
  const interviews = await db.interview.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  // Calculate statistics
  const totalInterviews = interviews.length;
  const evaluatedInterviews = interviews.filter(i => i.status === 'evaluated' && i.score !== null);
  const averageScore = evaluatedInterviews.length > 0
    ? Math.round(evaluatedInterviews.reduce((acc, curr) => acc + (curr.score || 0), 0) / evaluatedInterviews.length)
    : 0;

  // Find the highest score
  const highestScore = evaluatedInterviews.length > 0
    ? Math.max(...evaluatedInterviews.map(i => i.score || 0))
    : 0;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Dashboard Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 5%',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              background: 'var(--gradient-primary)',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#060813',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              P
            </div>
            <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px', fontWeight: 700 }}>
              PrepVoice <span style={{ color: 'var(--accent-cyan)' }}>AI</span>
            </span>
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <UserCheck size={16} style={{ color: 'var(--accent-cyan)' }} />
            <span>Logged in as <strong>{user.name}</strong> {user.isGuest && <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>Guest</span>}</span>
          </div>

          <form action="/api/auth/logout" method="POST" style={{ display: 'inline' }}>
            <button
              type="submit"
              className="btn btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: '13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </form>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main style={{ flex: 1, padding: '40px 5%', maxWidth: '1200px', width: '100%', margin: '0 auto' }} className="animate-slide-up">
        {/* Banner Grid */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: '32px', marginBottom: '4px' }}>Candidate Workspace</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Create customized mock sessions, converse in real-time, and get AI feedback.</p>
          </div>

          <Link href="/interview/new" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '15px' }}>
            <Plus size={18} /> Start New Interview
          </Link>
        </div>

        {/* Stats Blocks */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px',
          marginBottom: '40px'
        }}>
          <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent-cyan)' }}>
              <History size={24} />
            </div>
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total Practice Runs</p>
              <h3 style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-outfit)', marginTop: '4px' }}>{totalInterviews}</h3>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-emerald)' }}>
              <Trophy size={24} />
            </div>
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Average Evaluation</p>
              <h3 style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-outfit)', marginTop: '4px' }}>
                {averageScore > 0 ? `${averageScore}%` : 'N/A'}
              </h3>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.1)', color: 'var(--accent-violet)' }}>
              <BarChart2 size={24} />
            </div>
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Highest Score</p>
              <h3 style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-outfit)', marginTop: '4px' }}>
                {highestScore > 0 ? `${highestScore}%` : 'N/A'}
              </h3>
            </div>
          </div>
        </section>

        {/* History List */}
        <section>
          <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '22px', marginBottom: '20px' }}>Session History</h2>

          {interviews.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px 24px', textAlign: 'center' }}>
              <Mic size={40} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
              <h3 style={{ fontSize: '18px', marginBottom: '8px', color: 'var(--text-primary)' }}>No sessions found</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '400px', margin: '0 auto 24px' }}>
                You haven't run any mock interviews yet. Create your first interview session to start practicing with the voice AI coach.
              </p>
              <Link href="/interview/new" className="btn btn-primary">
                Create First Session
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {interviews.map((interview) => {
                const dateString = new Date(interview.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                });

                // Status configuration
                let statusColor = 'var(--text-muted)';
                let statusBg = 'rgba(255,255,255,0.05)';
                let statusText = 'Pending Setup';

                if (interview.status === 'pending') {
                  statusText = 'Ready to Start';
                  statusColor = 'var(--accent-cyan)';
                  statusBg = 'rgba(0, 242, 254, 0.1)';
                } else if (interview.status === 'completed') {
                  statusText = 'Needs Evaluation';
                  statusColor = 'var(--accent-amber)';
                  statusBg = 'rgba(245, 158, 11, 0.1)';
                } else if (interview.status === 'evaluated') {
                  statusText = 'Evaluated';
                  statusColor = 'var(--accent-emerald)';
                  statusBg = 'rgba(16, 185, 129, 0.1)';
                }

                // Score styling
                const score = interview.score;
                let scoreColor = 'var(--text-secondary)';
                if (score !== null) {
                  if (score >= 80) scoreColor = 'var(--accent-emerald)';
                  else if (score >= 60) scoreColor = 'var(--accent-amber)';
                  else scoreColor = 'var(--accent-rose)';
                }

                return (
                  <div key={interview.id} className="glass-card" style={{
                    padding: '24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '20px'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-outfit)' }}>
                          {interview.role}
                        </h3>
                        <span style={{
                          fontSize: '11px',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: 'rgba(255,255,255,0.08)',
                          color: 'var(--text-secondary)'
                        }}>
                          {interview.level}
                        </span>
                        <span style={{
                          fontSize: '11px',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: statusBg,
                          color: statusColor,
                          fontWeight: 500
                        }}>
                          {statusText}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Calendar size={14} />
                          <span>{dateString}</span>
                        </div>
                        <div>•</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>Tech Stack: <strong>{interview.techStack}</strong></span>
                        </div>
                        <div>•</div>
                        <div>
                          <span>Interviewer: <strong>{interview.persona}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      {score !== null && (
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Score</p>
                          <h4 style={{ fontSize: '24px', fontWeight: 700, color: scoreColor, fontFamily: 'var(--font-outfit)' }}>
                            {score}%
                          </h4>
                        </div>
                      )}

                      <div>
                        {interview.status === 'pending' && (
                          <Link href={`/interview/${interview.id}`} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                            Start Session <ArrowRight size={14} />
                          </Link>
                        )}
                        {interview.status === 'completed' && (
                          <Link href={`/interview/${interview.id}`} className="btn btn-accent" style={{ padding: '8px 16px', fontSize: '13px' }}>
                            Evaluate Session <ArrowRight size={14} />
                          </Link>
                        )}
                        {interview.status === 'evaluated' && (
                          <Link href={`/interview/${interview.id}/feedback`} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                            View Feedback
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
