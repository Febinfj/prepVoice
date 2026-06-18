import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { Sparkles, Mic, History, Award, CheckCircle, ArrowRight } from 'lucide-react';

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* Background Glows */}
      <div className="glow-blur" style={{ top: '-100px', left: '-50px', background: 'var(--accent-violet)' }}></div>
      <div className="glow-blur" style={{ bottom: '-100px', right: '-50px', background: 'var(--accent-cyan)' }}></div>

      {/* Header Navigation */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '24px 5%',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            background: 'var(--gradient-primary)',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#060813',
            fontWeight: 'bold'
          }}>
            P
          </div>
          <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.5px' }}>
            PrepVoice <span style={{ color: 'var(--accent-cyan)' }}>AI</span>
          </span>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <a href="#features" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Features</a>
          <a href="#how-it-works" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>How it Works</a>
          {user ? (
            <Link href="/dashboard" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
              Dashboard
            </Link>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href="/login" style={{ display: 'flex', alignItems: 'center', fontSize: '14px', padding: '8px 16px', color: 'var(--text-primary)' }}>
                Sign In
              </Link>
              <Link href="/login?guest=true" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                Try Free (Guest)
              </Link>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main style={{ flex: 1, padding: '80px 5% 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="glass-card animate-slide-up" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '99px',
          fontSize: '13px',
          marginBottom: '24px',
          border: '1px solid rgba(0, 242, 254, 0.2)',
          background: 'rgba(0, 242, 254, 0.05)',
          color: 'var(--accent-cyan)'
        }}>
          <Sparkles size={14} />
          <span>Real-time voice agent with interruption handling</span>
        </div>

        <h1 className="animate-slide-up" style={{
          fontFamily: 'var(--font-outfit)',
          fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
          lineHeight: 1.1,
          fontWeight: 800,
          maxWidth: '900px',
          marginBottom: '24px',
          background: 'linear-gradient(to right, #ffffff, #94a3b8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Ace Your Next Interview with <br />
          <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Real-Time AI Voice Coaching
          </span>
        </h1>

        <p className="animate-slide-up" style={{
          fontSize: 'clamp(1rem, 1.5vw, 1.25rem)',
          color: 'var(--text-secondary)',
          maxWidth: '700px',
          marginBottom: '40px',
          lineHeight: 1.6
        }}>
          Practice live, voice-based technical & behavioral interviews. Get instant, granular feedback on your communication skills, technical accuracy, and weaknesses.
        </p>

        <div className="animate-slide-up" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {user ? (
            <Link href="/dashboard" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '16px' }}>
              Go to Candidate Dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '16px' }}>
                Get Started Now <ArrowRight size={18} />
              </Link>
              <Link href="/login?guest=true" className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '16px' }}>
                Try Guest Mode
              </Link>
            </>
          )}
        </div>

        {/* Feature Cards Section */}
        <section id="features" style={{ width: '100%', padding: '100px 0 40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', textAlign: 'left' }}>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{
              background: 'rgba(0, 242, 254, 0.1)',
              border: '1px solid rgba(0, 242, 254, 0.2)',
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)',
              marginBottom: '24px'
            }}>
              <Mic size={24} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', fontFamily: 'var(--font-outfit)' }}>Real-Time Voice Call</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Talk to a responsive voice agent that listens, responds, and allows interruption just like a real human interviewer.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{
              background: 'rgba(168, 85, 247, 0.1)',
              border: '1px solid rgba(168, 85, 247, 0.2)',
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-violet)',
              marginBottom: '24px'
            }}>
              <Sparkles size={24} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', fontFamily: 'var(--font-outfit)' }}>Tailored Interview Flows</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Generate custom questions based on job description, seniority levels (junior, mid, senior), and your target tech stack.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-emerald)',
              marginBottom: '24px'
            }}>
              <Award size={24} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', fontFamily: 'var(--font-outfit)' }}>Actionable Evaluation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Receive detailed score breakdown, strengths, weaknesses, exact ideal answers, and suggested coding exercises.
            </p>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" style={{ width: '100%', padding: '60px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', marginTop: '40px' }}>
          <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '32px', marginBottom: '16px' }}>How it Works</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '48px' }}>Three simple steps to prepare for your next developer role</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '16px' }}>1</div>
              <h4 style={{ fontSize: '18px', marginBottom: '8px' }}>Configure Persona</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '280px' }}>Enter your stack, choose a friendly/strict interviewer, and let the AI generate customized questions.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '16px' }}>2</div>
              <h4 style={{ fontSize: '18px', marginBottom: '8px' }}>Simulate Voice Call</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '280px' }}>Conduct a real voice session. Answer questions naturally; interrupt or take time as needed.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '16px' }}>3</div>
              <h4 style={{ fontSize: '18px', marginBottom: '8px' }}>Receive Feedback</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '280px' }}>Get graded across technical depth, communication, and logical reasoning, with customized coding playgrounds.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '32px 5%',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '13px'
      }}>
        <p>&copy; {new Date().getFullYear()} PrepVoice AI Voice Interview Coach. Built with Gemini & Next.js.</p>
      </footer>
    </div>
  );
}
