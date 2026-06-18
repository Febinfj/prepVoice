'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Award, Check, AlertTriangle, Lightbulb, Play, ArrowLeft, Terminal, ShieldAlert, Cpu, Layers, MessageSquareCode } from 'lucide-react';

export default function FeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // Page states
  const [interview, setInterview] = useState<any>(null);
  const [feedback, setFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'transcript' | 'playground'>('overview');

  // Code Playground State
  const [userCode, setUserCode] = useState(`// Write your code solution here...\n\nfunction solveChallenge() {\n  // your code\n}`);
  const [codeReview, setCodeReview] = useState('');
  const [validatingCode, setValidatingCode] = useState(false);

  useEffect(() => {
    async function loadFeedback() {
      try {
        const res = await fetch(`/api/interviews/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load feedback');

        setInterview(data.interview);

        if (data.interview.status !== 'evaluated') {
          // Trigger evaluation if not done yet
          setStatusMessage('Evaluation incomplete. Compiling metrics...');
          const evalRes = await fetch(`/api/interviews/${id}/feedback`, {
            method: 'POST',
          });
          const evalData = await evalRes.json();
          if (!evalRes.ok) throw new Error(evalData.error || 'Failed to generate metrics');
          
          setInterview(evalData.interview);
          setFeedback(JSON.parse(evalData.interview.feedback));
        } else {
          setFeedback(JSON.parse(data.interview.feedback));
        }
      } catch (err: any) {
        setError(err.message || 'Error retrieving feedback evaluation.');
      } finally {
        setLoading(false);
      }
    }

    loadFeedback();
  }, [id]);

  const [statusMessage, setStatusMessage] = useState('Fetching session results...');

  // Handle Code Validation
  const handleValidateCode = async () => {
    if (!userCode.trim()) return;
    setValidatingCode(true);
    setCodeReview('');
    try {
      const exercisePrompt = feedback?.suggestions?.[0] || 'Write a Javascript function matching the interview requirements.';
      const res = await fetch(`/api/interviews/${id}/validate-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: userCode, exercisePrompt }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to evaluate code');

      setCodeReview(data.feedback);
    } catch (err: any) {
      setCodeReview(`Code review failed: ${err.message}`);
    } finally {
      setValidatingCode(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.05)',
          borderTopColor: 'var(--accent-cyan)',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{statusMessage}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <ShieldAlert size={48} style={{ color: 'var(--accent-rose)', marginBottom: '16px' }} />
        <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>Evaluation Failed</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', textAlign: 'center', maxWidth: '400px' }}>{error}</p>
        <Link href="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Calculate score radial coordinates
  const score = feedback?.score || 0;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Background element */}
      <div className="glow-blur" style={{ top: '5%', right: '5%', background: 'var(--accent-violet)', opacity: 0.1 }}></div>
      <div className="glow-blur" style={{ bottom: '5%', left: '5%', background: 'var(--accent-cyan)', opacity: 0.1 }}></div>

      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 5%',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
        zIndex: 10
      }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        
        <div style={{ textAlign: 'right' }}>
          <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '16px' }}>{interview?.role}</h2>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Persona: {interview?.persona} • Stack: {interview?.techStack}</span>
        </div>
      </header>

      {/* Inner Container */}
      <main style={{ flex: 1, padding: '40px 5%', maxWidth: '1200px', width: '100%', margin: '0 auto' }} className="animate-slide-up">
        
        {/* Banner with radial gauge */}
        <section className="glass-card" style={{
          padding: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '32px',
          marginBottom: '32px'
        }}>
          <div style={{ flex: '2 1 400px', display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* SVG Radial Progress */}
            <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
              <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke="rgba(255, 255, 255, 0.05)"
                  strokeWidth="8"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke="var(--accent-cyan)"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease-out', filter: 'drop-shadow(0px 0px 8px var(--accent-cyan))' }}
                />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-outfit)', color: 'var(--text-primary)' }}>{score}%</span>
                <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Score</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '28px' }}>Feedback Report</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '500px' }}>
                Excellent progress! The evaluation report highlights your technical communication depth and maps custom follow-up workouts to cover gaps.
              </p>
            </div>
          </div>

          {/* Rubrics rating list */}
          <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Skill Rubrics</h4>
            
            {[
              { label: 'Technical Depth', score: feedback?.rubrics?.technical || 0, color: 'var(--accent-cyan)' },
              { label: 'Communication Clarity', score: feedback?.rubrics?.communication || 0, color: 'var(--accent-violet)' },
              { label: 'Problem Solving', score: feedback?.rubrics?.problemSolving || 0, color: 'var(--accent-emerald)' }
            ].map((rub, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{rub.label}</span>
                  <span style={{ color: rub.color, fontWeight: 600 }}>{rub.score}/10</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${rub.score * 10}%`, height: '100%', background: rub.color, borderRadius: '3px' }}></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tab Selection */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '32px', gap: '8px' }}>
          {[
            { id: 'overview', label: 'Overall Evaluation', icon: <Layers size={14} /> },
            { id: 'transcript', label: 'Dialogue Q&A Analysis', icon: <MessageSquareCode size={14} /> },
            { id: 'playground', label: 'Practice Playground', icon: <Terminal size={14} /> }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: 'none',
                background: 'transparent',
                color: activeTab === t.id ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                borderBottom: activeTab === t.id ? '2px solid var(--accent-cyan)' : 'none',
                fontFamily: 'var(--font-outfit)',
                fontWeight: 500,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab contents */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
            {/* Strengths */}
            <div className="glass-card" style={{ padding: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-emerald)', marginBottom: '20px' }}>
                <Check size={20} />
                <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px' }}>Key Strengths</h3>
              </div>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '16px', listStyleType: 'none', padding: 0 }}>
                {feedback?.strengths?.map((str: string, index: number) => (
                  <li key={index} style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '10px' }}>
                    <span style={{ color: 'var(--accent-emerald)', fontWeight: 'bold' }}>✓</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="glass-card" style={{ padding: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-rose)', marginBottom: '20px' }}>
                <AlertTriangle size={20} />
                <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px' }}>Areas for Growth</h3>
              </div>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '16px', listStyleType: 'none', padding: 0 }}>
                {feedback?.weaknesses?.map((weak: string, index: number) => (
                  <li key={index} style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '10px' }}>
                    <span style={{ color: 'var(--accent-rose)', fontWeight: 'bold' }}>⚠</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggestions study card */}
            <div className="glass-card" style={{ padding: '32px', gridColumn: 'span 1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-amber)', marginBottom: '20px' }}>
                <Lightbulb size={20} />
                <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px' }}>Suggested Practice Exercises</h3>
              </div>
              <ol style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingLeft: '16px', margin: 0 }}>
                {feedback?.suggestions?.map((sug: string, index: number) => (
                  <li key={index} style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    <strong>Exercise {index + 1}:</strong> {sug}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {feedback?.questionEvaluations?.map((item: any, index: number) => (
              <div key={index} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    color: 'var(--accent-cyan)'
                  }}>
                    {index + 1}
                  </div>
                  <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-outfit)' }}>{item.question}</h3>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '20px',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '16px'
                }}>
                  {/* Your Answer */}
                  <div>
                    <h5 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>Your Response</h5>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontStyle: 'italic', minHeight: '60px' }}>
                      "{item.userAnswer || 'No response recorded.'}"
                    </p>
                  </div>

                  {/* Critique */}
                  <div>
                    <h5 style={{ fontSize: '11px', color: 'var(--accent-rose)', textTransform: 'uppercase', marginBottom: '6px' }}>AI Critique</h5>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', background: 'rgba(244, 63, 94, 0.02)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(244, 63, 94, 0.1)', minHeight: '60px' }}>
                      {item.analysis}
                    </p>
                  </div>

                  {/* Ideal Response */}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <h5 style={{ fontSize: '11px', color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '6px' }}>Ideal Alternative Answer</h5>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', background: 'rgba(16, 185, 129, 0.02)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                      {item.betterAlternative}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'playground' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '32px' }}>
            
            {/* Left: Playground Challenge */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', marginBottom: '16px' }}>
                  <Cpu size={18} />
                  <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '16px' }}>Practice Challenge</h3>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  Based on weaknesses in your mock interview, here is a customized coding task to strengthen your knowledge:
                </p>
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '16px',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  fontWeight: 500,
                  lineHeight: 1.5
                }}>
                  {feedback?.suggestions?.[0] || 'Write a scalable, clean helper function matching standard constraints.'}
                </div>
              </div>

              {/* Code Feedback Review Box */}
              {codeReview && (
                <div className="glass-card" style={{ padding: '24px', borderColor: 'var(--accent-emerald)', background: 'rgba(16, 185, 129, 0.02)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-emerald)', marginBottom: '12px' }}>
                    <Check size={18} />
                    <h4 style={{ fontFamily: 'var(--font-outfit)', fontSize: '15px' }}>AI Code Review Results</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                    {codeReview}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Code Sandbox Area */}
            <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Code Workspace (JavaScript / Python)</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Auto-saves locally</span>
              </div>

              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                style={{
                  flex: 1,
                  minHeight: '260px',
                  background: '#04060b',
                  color: 'var(--accent-cyan)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '16px',
                  fontFamily: 'Consolas, Monaco, monospace',
                  fontSize: '13px',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  outline: 'none'
                }}
                disabled={validatingCode}
              />

              <button
                onClick={handleValidateCode}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px', display: 'flex', justifyContent: 'center', gap: '8px' }}
                disabled={validatingCode || !userCode.trim()}
              >
                <Play size={14} fill="currentColor" />
                {validatingCode ? 'Running AI Code Review...' : 'Run AI Code Review'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
