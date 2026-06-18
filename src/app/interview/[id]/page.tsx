'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Play, Square, Mic, MicOff, Volume2, VolumeX, MessageSquare, ArrowRight, Settings, Loader2, RefreshCw } from 'lucide-react';

interface TranscriptItem {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
}

export default function ActiveInterviewRoom() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // Interview Metadata
  const [interview, setInterview] = useState<any>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Voice Engine State
  const [voiceEngine, setVoiceEngine] = useState<'browser' | 'vapi'>('browser');
  const [hasVapiKeys, setHasVapiKeys] = useState(false);

  // Conversation/Call State
  const [callStatus, setCallStatus] = useState<'idle' | 'greeting' | 'speaking' | 'listening' | 'thinking' | 'completed'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [statusMessage, setStatusMessage] = useState('Click "Start Session" to begin');
  
  // Refs for audio APIs
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vapiRef = useRef<any>(null);
  
  // Web Audio for listening animation
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Fetch Interview Configuration on Mount
  useEffect(() => {
    async function loadInterview() {
      try {
        const res = await fetch(`/api/interviews/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load session');
        
        setInterview(data.interview);
        setQuestions(JSON.parse(data.interview.questions));
        
        if (data.interview.transcript) {
          const savedTranscript = JSON.parse(data.interview.transcript);
          setTranscript(savedTranscript);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch interview details.');
      } finally {
        setLoading(false);
      }
    }

    // Check Vapi Keys
    const vapiPublic = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    const vapiAssistant = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
    if (vapiPublic && vapiAssistant) {
      setHasVapiKeys(true);
      setVoiceEngine('vapi');
    }

    loadInterview();
    
    // Cleanup synth on unmount
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      stopListeningStream();
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [id]);

  // Audio Visualizer Loop
  useEffect(() => {
    if (loading || error) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    
    const draw = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Draw according to status
      if (callStatus === 'idle' || callStatus === 'completed') {
        // Flat quiet wave
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } 
      else if (callStatus === 'greeting' || callStatus === 'speaking') {
        // Active sine wave for AI voice
        phase += 0.15;
        ctx.lineWidth = 3;
        
        // Draw 3 layered waves
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          const amp = 15 - w * 4;
          const freq = 0.01 + w * 0.005;
          ctx.strokeStyle = w === 0 
            ? 'rgba(0, 242, 254, 0.8)' 
            : w === 1 ? 'rgba(168, 85, 247, 0.5)' : 'rgba(56, 189, 248, 0.2)';
            
          for (let x = 0; x < width; x++) {
            const y = centerY + Math.sin(x * freq + phase) * amp * Math.sin(x * Math.PI / width);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } 
      else if (callStatus === 'listening') {
        // Response wave to microphone volume
        let volume = 5;
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          volume = Math.max(5, average * 0.7); // Amplified scale
        } else {
          // Simulated mic pulse if no audio context
          volume = 5 + Math.random() * 12;
        }

        phase += 0.2;
        ctx.lineWidth = 3;

        for (let w = 0; w < 2; w++) {
          ctx.beginPath();
          const amp = volume - w * 3;
          const freq = 0.02 + w * 0.01;
          ctx.strokeStyle = w === 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(0, 242, 254, 0.3)';
          
          for (let x = 0; x < width; x++) {
            const y = centerY + Math.sin(x * freq + phase) * amp * Math.sin(x * Math.PI / width);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } 
      else if (callStatus === 'thinking') {
        // Slow pulsing indicator wave
        phase += 0.05;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
        ctx.lineWidth = 2;
        
        for (let x = 0; x < width; x++) {
          const y = centerY + Math.sin(x * 0.02 + phase) * 6 * Math.sin(x * Math.PI / width);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animationFrameIdRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [callStatus, loading, error]);

  // Audio Stream helper for Waveform visualizer
  const startListeningStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;
      
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
    } catch (err) {
      console.warn('Microphone permission denied for visualizer. Falling back to simulated waves.', err);
    }
  };

  const stopListeningStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
  };

  // Browser Text-To-Speech Speaker
  const speakTextBrowser = (text: string, onEndCallback: () => void) => {
    if (!window.speechSynthesis) {
      setStatusMessage('Speech synthesis not supported in this browser.');
      return;
    }

    // Cancel any active speech
    window.speechSynthesis.cancel();
    
    synthRef.current = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Try to find a high-quality English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => 
      voice.lang.startsWith('en-US') && voice.name.includes('Google')
    ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.rate = 1.05; // Slightly faster for conversational natural vibe
    utterance.pitch = 1.0;
    
    utterance.onstart = () => {
      setCallStatus('speaking');
      setStatusMessage('AI Interviewer is speaking...');
    };

    utterance.onend = () => {
      onEndCallback();
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      onEndCallback(); // Try to progress even if speech errors
    };

    window.speechSynthesis.speak(utterance);
  };

  // Browser Speech-To-Text Listener
  const startListeningBrowser = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setStatusMessage('Speech recognition not supported in this browser.');
      return;
    }

    if (isMuted) {
      setStatusMessage('Microphone is muted. Unmute to speak.');
      return;
    }

    const rec = new SpeechRecognitionClass();
    recognitionRef.current = rec;
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setCallStatus('listening');
      setStatusMessage('Listening... Answer the question now.');
      startListeningStream();
    };

    rec.onresult = async (event: any) => {
      const resultText = event.results[0][0].transcript;
      if (!resultText.trim()) return;

      // Stop visualizer stream
      stopListeningStream();
      setCallStatus('thinking');
      setStatusMessage('AI is thinking...');

      // 1. Add User transcript
      const userBubble: TranscriptItem = {
        role: 'candidate',
        text: resultText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      const updatedTranscript = [...transcript, userBubble];
      setTranscript(updatedTranscript);

      // 2. Fetch AI response
      try {
        const res = await fetch(`/api/interviews/${id}/fallback-chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: updatedTranscript,
            currentQuestionIndex
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        const aiResponse = data.interviewerResponse;
        
        // 3. Add AI response transcript
        const aiBubble: TranscriptItem = {
          role: 'interviewer',
          text: aiResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        setTranscript(prev => [...prev, aiBubble]);
        
        // 4. Update index and Speak
        const nextIndex = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIndex);

        speakTextBrowser(aiResponse, () => {
          if (nextIndex < questions.length) {
            startListeningBrowser();
          } else {
            setCallStatus('completed');
            setStatusMessage('Interview completed. Click "End & Evaluate Session"');
          }
        });

      } catch (err: any) {
        console.error('Chat routing error:', err);
        setStatusMessage('Connection error. Retrying listening...');
        setTimeout(() => startListeningBrowser(), 2000);
      }
    };

    rec.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      stopListeningStream();
      if (event.error === 'no-speech') {
        setStatusMessage('No speech detected. Re-listening...');
        rec.start();
      } else {
        setStatusMessage('Microphone disconnected or error. Restarting...');
        setCallStatus('idle');
      }
    };

    rec.onend = () => {
      stopListeningStream();
    };

    rec.start();
  };

  // Start Call Handler
  const startInterviewSession = () => {
    if (questions.length === 0) return;
    
    setError('');
    
    if (voiceEngine === 'vapi') {
      // Vapi Integration
      if (!hasVapiKeys) {
        setError('Vapi keys are not configured correctly in env.');
        return;
      }
      // Initialize Vapi client if needed
      // (For this project, client-side browser mode is the primary local flow, Vapi acts as secondary setup)
      // If Vapi keys are set, we import Vapi and launch the assistant.
      import('@vapi-ai/web').then(({ default: Vapi }) => {
        const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || '');
        vapiRef.current = vapi;
        
        vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || '', {
          variableValues: {
            role: interview?.role || '',
            techStack: interview?.techStack || '',
            questions: questions.join('\n'),
          },
        });

        vapi.on('call-start', () => {
          setCallStatus('speaking');
          setStatusMessage('Vapi Call connected. Conversing live...');
        });

        vapi.on('message', (msg: any) => {
          if (msg.type === 'transcript' && msg.transcriptType === 'final') {
            const bubble: TranscriptItem = {
              role: msg.role === 'assistant' ? 'interviewer' : 'candidate',
              text: msg.transcript,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setTranscript(prev => [...prev, bubble]);
          }
        });

        vapi.on('call-end', () => {
          setCallStatus('completed');
          setStatusMessage('Vapi session ended.');
        });

        vapi.on('error', (err: any) => {
          console.error(err);
          setError('Vapi connection error.');
        });
      });
    } 
    else {
      // Browser voice mode flow
      setCallStatus('greeting');
      setStatusMessage('Preparing initial question...');
      
      const greeting = `Hello! I am your PrepVoice AI mock interviewer. I will guide you through your mock session for the ${interview?.role} position. Here is your first question: ${questions[0]}`;
      
      // Save greeting to transcript
      const initialBubble: TranscriptItem = {
        role: 'interviewer',
        text: greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setTranscript([initialBubble]);

      // Speak greeting and then listen
      speakTextBrowser(greeting, () => {
        startListeningBrowser();
      });
    }
  };

  // End Call & Evaluate
  const handleEndInterview = async () => {
    // Stop any speech
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    stopListeningStream();

    if (vapiRef.current) {
      vapiRef.current.stop();
    }

    setCallStatus('completed');
    setLoading(true);
    setStatusMessage('Saving transcript and evaluating...');

    try {
      // 1. Save transcript
      const saveRes = await fetch(`/api/interviews/${id}/transcript`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });

      if (!saveRes.ok) throw new Error('Failed to save session transcript');

      // 2. Trigger feedback generation
      const feedbackRes = await fetch(`/api/interviews/${id}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const feedbackData = await feedbackRes.json();
      if (!feedbackRes.ok) throw new Error(feedbackData.error || 'Evaluation failed');

      // Redirect to feedback page
      router.push(`/interview/${id}/feedback`);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Error compiling interview feedback.');
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      stopListeningStream();
      setCallStatus('idle');
      setStatusMessage('Microphone muted. Unmute to resume.');
    } else {
      if (callStatus === 'idle' && transcript.length > 0) {
        startListeningBrowser();
      }
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <Loader2 size={40} className="animate-spin" style={{ color: 'var(--accent-cyan)' }} />
        <style>{`
          .animate-spin {
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading mock interview space...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Background elements */}
      <div className="glow-blur" style={{ top: '10%', left: '10%', background: 'var(--accent-cyan)', opacity: 0.1 }}></div>
      <div className="glow-blur" style={{ bottom: '10%', right: '10%', background: 'var(--accent-violet)', opacity: 0.1 }}></div>

      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 5%',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px', fontWeight: 700 }}>
              {interview?.role}
            </span>
            <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
              {interview?.level}
            </span>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Focus: {interview?.techStack}</span>
        </div>

        {/* Engine Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {hasVapiKeys ? (
            <div className="glass-card" style={{ display: 'flex', padding: '4px', gap: '4px', borderRadius: '8px' }}>
              <button
                onClick={() => setVoiceEngine('browser')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  background: voiceEngine === 'browser' ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: voiceEngine === 'browser' ? 'var(--text-primary)' : 'var(--text-muted)'
                }}
              >
                Local Speech
              </button>
              <button
                onClick={() => setVoiceEngine('vapi')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  background: voiceEngine === 'vapi' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                  color: voiceEngine === 'vapi' ? 'var(--accent-cyan)' : 'var(--text-muted)'
                }}
              >
                Vapi live
              </button>
            </div>
          ) : (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Engine: <strong>Local Speech Synth</strong>
            </span>
          )}
        </div>
      </header>

      {/* Workspace Grid */}
      <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', overflow: 'hidden' }}>
        
        {/* Left Hand: Voice Visualizer */}
        <div style={{
          flex: '2 1 500px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          borderRight: '1px solid var(--border-color)',
          textAlign: 'center',
          position: 'relative'
        }}>
          {error && (
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '5%',
              right: '5%',
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: 'var(--accent-rose)',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '13px',
              zIndex: 20
            }}>
              {error}
            </div>
          )}

          {/* Glowing Ring containing the Orb canvas */}
          <div style={{
            position: 'relative',
            width: '260px',
            height: '260px',
            borderRadius: '50%',
            background: callStatus === 'speaking' 
              ? 'radial-gradient(circle, rgba(0, 242, 254, 0.05) 0%, transparent 70%)'
              : callStatus === 'listening' 
                ? 'radial-gradient(circle, rgba(16, 185, 129, 0.05) 0%, transparent 70%)'
                : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '32px'
          }}>
            {/* Visualizer canvas */}
            <canvas
              ref={canvasRef}
              width={350}
              height={150}
              style={{
                position: 'absolute',
                width: '100%',
                maxWidth: '350px',
                height: 'auto',
                pointerEvents: 'none'
              }}
            />

            {/* Simulated Center Orb */}
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: 'rgba(15, 23, 42, 0.7)',
              border: '2px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: callStatus === 'speaking'
                ? '0 0 30px rgba(0, 242, 254, 0.25)'
                : callStatus === 'listening'
                  ? '0 0 30px rgba(16, 185, 129, 0.25)'
                  : callStatus === 'thinking'
                    ? '0 0 30px rgba(245, 158, 11, 0.25)'
                    : 'none',
              animation: (callStatus === 'speaking' || callStatus === 'listening') 
                ? 'pulseGlow 2s infinite' 
                : 'none',
              transition: 'all 0.5s ease'
            }}>
              <Mic size={32} style={{
                color: callStatus === 'listening' 
                  ? 'var(--accent-emerald)' 
                  : callStatus === 'speaking' 
                    ? 'var(--accent-cyan)' 
                    : callStatus === 'thinking'
                      ? 'var(--accent-amber)'
                      : 'var(--text-muted)',
                opacity: isMuted ? 0.3 : 1
              }} />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '20px', marginBottom: '8px' }}>
              Interviewer Tone: <span style={{ color: 'var(--accent-cyan)' }}>{interview?.persona}</span>
            </h3>
            <p style={{
              fontSize: '14px',
              color: callStatus === 'listening' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
              fontWeight: callStatus === 'listening' ? 500 : 400
            }}>
              {statusMessage}
            </p>
          </div>

          {/* Current Question Badge */}
          {callStatus !== 'idle' && callStatus !== 'completed' && questions.length > 0 && (
            <div className="glass-card" style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Question <strong>{Math.min(currentQuestionIndex + 1, questions.length)}</strong> of <strong>{questions.length}</strong>
            </div>
          )}
        </div>

        {/* Right Hand: Transcript Dialogue Panel */}
        {showTranscript && (
          <div style={{
            flex: '1 1 350px',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid var(--border-color)',
            background: 'rgba(6, 8, 19, 0.3)',
            height: 'calc(100vh - 73px - 90px)' // subtract header and footer height
          }}>
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '15px' }}>Live Session Logs</h3>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Auto-scrolling</span>
            </div>

            <div style={{
              flex: 1,
              padding: '24px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              {transcript.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', margin: 'auto' }}>
                  No messages generated. Start the session to begin dialogue log.
                </div>
              ) : (
                transcript.map((item, index) => {
                  const isAI = item.role === 'interviewer';
                  return (
                    <div
                      key={index}
                      style={{
                        alignSelf: isAI ? 'flex-start' : 'flex-end',
                        maxWidth: '85%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isAI ? 'flex-start' : 'flex-end',
                        gap: '4px'
                      }}
                    >
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {isAI ? 'AI Interviewer' : 'Candidate'} • {item.timestamp}
                      </span>
                      <div
                        className="glass-card"
                        style={{
                          padding: '12px 16px',
                          borderRadius: isAI ? '12px 12px 12px 2px' : '12px 12px 2px 12px',
                          background: isAI ? 'var(--bg-card)' : 'rgba(0, 242, 254, 0.05)',
                          borderColor: isAI ? 'var(--border-color)' : 'rgba(0, 242, 254, 0.2)',
                          fontSize: '13px',
                          lineHeight: '1.5',
                          textAlign: 'left'
                        }}
                      >
                        {item.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Call Control Footer */}
      <footer style={{
        padding: '20px 5%',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(6, 8, 19, 0.8)',
        zIndex: 10
      }}>
        <div>
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="btn btn-secondary"
            style={{
              padding: '10px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <MessageSquare size={16} />
            {showTranscript ? 'Hide Logs' : 'Show Logs'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {callStatus === 'idle' ? (
            <button
              onClick={startInterviewSession}
              className="btn btn-primary"
              style={{ padding: '12px 24px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Play size={16} /> Start Session
            </button>
          ) : (
            <>
              {/* Mute Button */}
              {voiceEngine === 'browser' && (
                <button
                  onClick={toggleMute}
                  className={isMuted ? 'btn btn-accent' : 'btn btn-secondary'}
                  style={{ width: '42px', height: '42px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              )}

              {/* End Call */}
              <button
                onClick={handleEndInterview}
                className="btn btn-danger"
                style={{ padding: '12px 24px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Square size={14} /> End & Evaluate
              </button>
            </>
          )}
        </div>

        {/* Next Question Skip (useful if browser recognition lags) */}
        <div>
          {callStatus !== 'idle' && callStatus !== 'completed' && voiceEngine === 'browser' && (
            <button
              onClick={() => {
                if (currentQuestionIndex < questions.length - 1) {
                  const nextIndex = currentQuestionIndex + 1;
                  setCurrentQuestionIndex(nextIndex);
                  
                  const skipQuestion = questions[nextIndex];
                  const bubble: TranscriptItem = {
                    role: 'interviewer',
                    text: `Skipped. Let's move to question ${nextIndex + 1}: ${skipQuestion}`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  };
                  setTranscript(prev => [...prev, bubble]);
                  
                  speakTextBrowser(bubble.text, () => {
                    startListeningBrowser();
                  });
                } else {
                  setCallStatus('completed');
                  setStatusMessage('All questions completed.');
                }
              }}
              className="btn btn-secondary"
              style={{
                padding: '10px 16px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              Skip Question <ArrowRight size={14} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
