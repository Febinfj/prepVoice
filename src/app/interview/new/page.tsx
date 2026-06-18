'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, ArrowLeft, Wand2, ArrowRight, Settings2, ShieldCheck, Heart, User, CheckCircle2 } from 'lucide-react';

export default function NewInterviewPage() {
  const router = useRouter();

  // Form State
  const [role, setRole] = useState('Frontend Engineer');
  const [level, setLevel] = useState('Mid');
  const [techStack, setTechStack] = useState('React, TypeScript, CSS');
  const [questionCount, setQuestionCount] = useState(5);
  const [persona, setPersona] = useState('Technical');

  // AI Prompt Helper State
  const [aiPrompt, setAiPrompt] = useState('');
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handle AI Auto-fill
  const handleAutoFill = async () => {
    if (!aiPrompt.trim()) return;
    setParsing(true);
    setError('');
    try {
      const res = await fetch('/api/interviews/parse-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to parse prompt');

      if (data.success && data.data) {
        const parsed = data.data;
        if (parsed.role) setRole(parsed.role);
        if (parsed.level) setLevel(parsed.level);
        if (parsed.techStack) setTechStack(parsed.techStack);
        if (parsed.questionCount) setQuestionCount(parsed.questionCount);
        if (parsed.persona) setPersona(parsed.persona);
      }
    } catch (err: any) {
      setError('AI could not parse that clearly. Please fill in the details manually.');
      console.error(err);
    } finally {
      setParsing(false);
    }
  };

  // Submit interview creation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role.trim()) {
      setError('Job Role is required.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          level,
          techStack,
          questionCount,
          persona,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate questions');

      if (data.success && data.interview) {
        router.push(`/interview/${data.interview.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong while generating the questions.');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* Background Glows */}
      <div className="glow-blur" style={{ top: '-50px', right: '10%', background: 'var(--accent-cyan)' }}></div>
      <div className="glow-blur" style={{ bottom: '-50px', left: '10%', background: 'var(--accent-violet)' }}></div>

      <header style={{
        display: 'flex',
        alignItems: 'center',
        padding: '20px 5%',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </header>

      <main style={{ flex: 1, padding: '40px 5%', maxWidth: '800px', width: '100%', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontFamily: 'var(--font-outfit)', fontSize: '32px', marginBottom: '8px' }}>Configure Your Interview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Customize the AI interviewer to generate real-world role-specific challenges.</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.2)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '13px',
            color: 'var(--accent-rose)',
            marginBottom: '24px'
          }}>
            <span>{error}</span>
          </div>
        )}

        {/* AI Assisted Assistant */}
        <section className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-outfit)' }}>AI Auto-Fill Assistant</h3>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Type how you want to practice and we'll configure the fields below automatically.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="e.g., I want to practice for a Senior React Native role with a friendly HR interviewer"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="glass-input"
              style={{ flex: 1, minWidth: '250px' }}
              disabled={parsing || submitting}
            />
            <button
              type="button"
              onClick={handleAutoFill}
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              disabled={parsing || submitting || !aiPrompt.trim()}
            >
              <Wand2 size={16} style={{ color: 'var(--accent-cyan)' }} />
              {parsing ? 'Parsing...' : 'Auto-Fill'}
            </button>
          </div>
        </section>

        {/* Main Settings Form */}
        {submitting ? (
          <div className="glass-card" style={{ padding: '60px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <div style={{
              width: '50px',
              height: '50px',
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
            <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-outfit)' }}>Generating Mock Interview Questions...</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '400px' }}>
              PrepVoice AI is formulating {questionCount} specialized technical and behavioral questions based on your profile. This will take a few seconds.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {/* Role */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Target Job Role</label>
                <input
                  type="text"
                  placeholder="e.g., Senior Frontend Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              {/* Level */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Experience Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="glass-input"
                  style={{ appearance: 'none', background: 'rgba(15, 23, 42, 0.6) url("data:image/svg+xml;utf8,<svg fill=\'%23ffffff\' height=\'24\' viewBox=\'0 0 24 24\' width=\'24\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>") no-repeat right 12px center' }}
                >
                  <option value="Junior">Junior (0-2 years)</option>
                  <option value="Mid">Mid-Level (2-5 years)</option>
                  <option value="Senior">Senior (5-8 years)</option>
                  <option value="Lead">Lead / Staff (8+ years)</option>
                </select>
              </div>
            </div>

            {/* Tech Stack */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Key Technologies / Topics</label>
              <input
                type="text"
                placeholder="e.g., React, TypeScript, Next.js, Redux, Web Performance"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="glass-input"
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Comma separated. Helps focus questions on specific toolsets.</span>
            </div>

            {/* Question Count */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <label style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Number of Questions</label>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{questionCount} Questions</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: 'var(--accent-cyan)',
                  height: '6px',
                  borderRadius: '3px',
                  background: 'rgba(255,255,255,0.08)',
                  cursor: 'pointer',
                  margin: '10px 0'
                }}
              />
            </div>

            {/* Interviewer Persona */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Interviewer Persona & Tone</label>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
                {/* Persona Cards */}
                {[
                  { id: 'Friendly', icon: <Heart size={16} />, title: 'Friendly', desc: 'Encouraging, gives hints if stuck' },
                  { id: 'Strict', icon: <ShieldCheck size={16} />, title: 'Strict', desc: 'Probing, high-standards, challenging' },
                  { id: 'Technical', icon: <Settings2 size={16} />, title: 'Technical', desc: 'Direct, focused on system details' },
                  { id: 'HR', icon: <User size={16} />, title: 'HR / Behavioral', desc: 'Focuses on communication & culture' }
                ].map((p) => {
                  const isSelected = persona === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setPersona(p.id)}
                      className="glass-card"
                      style={{
                        padding: '16px',
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-color)',
                        background: isSelected ? 'rgba(0, 242, 254, 0.05)' : 'var(--bg-card)',
                        boxShadow: isSelected ? 'var(--shadow-glow)' : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>{p.icon}</span>
                        {isSelected && <CheckCircle2 size={14} style={{ color: 'var(--accent-cyan)' }} />}
                      </div>
                      <h4 style={{ fontSize: '14px', fontFamily: 'var(--font-outfit)' }}>{p.title}</h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.3 }}>{p.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '16px', marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '8px' }}
            >
              Start Practice Session <ArrowRight size={18} />
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
