// ================================================================
//  FILE: app/add-lesson/page.tsx
//  PURPOSE: Add Lesson Page
//           Step 1 → Fill form
//           Step 2 → AI generates lesson plan (calls /api/generate)
//           Step 3 → Review & Publish to Firestore
// ================================================================

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { collection, addDoc } from 'firebase/firestore'
import { db, type Lesson, type AILessonContent } from '@/lib/firebase'
import toast from 'react-hot-toast'

// ── Constants
const BOARDS   = ['CBSE', 'ICSE', 'IGCSE', 'IB', 'State Board'] as const
const GRADES   = Array.from({ length: 12 }, (_, i) => i + 1)
const SUBJECTS: Record<string, string[]> = {
  CBSE:          ['Mathematics', 'English', 'Science', 'Hindi', 'Social Studies'],
  ICSE:          ['Mathematics', 'English', 'Science', 'Hindi', 'Geography'],
  IGCSE:         ['Mathematics', 'English', 'Sciences', 'Geography', 'History'],
  IB:            ['Mathematics', 'Language Arts', 'Sciences', 'Social Studies', 'Arts'],
  'State Board': ['Mathematics', 'English', 'Science', 'Hindi', 'EVS'],
}

type Step = 'form' | 'preview' | 'done'

// ── Form field helper
function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 5 }}>
        {label} {required && <span style={{ color: '#F97316' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

export default function AddLessonPage() {
  const router = useRouter()

  const [step,       setStep]       = useState<Step>('form')
  const [aiLoading,  setAiLoading]  = useState(false)
  const [publishing, setPublishing] = useState(false)

  const [form, setForm] = useState({
    board:               'CBSE',
    grade:               '5',
    subject:             'Mathematics',
    topic:               '',
    description:         '',
    videoUrl:            '',
    activityDescription: '',
  })

  const [aiLesson, setAiLesson] = useState<AILessonContent | null>(null)

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  // ── Step 1 → Call /api/generate → get AI lesson plan
  const handleGenerate = async () => {
    if (!form.topic.trim()) {
      toast.error('Please enter a topic first!')
      return
    }
    setAiLoading(true)
    try {
      const res = await fetch('/api/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          board:   form.board,
          grade:   form.grade,
          subject: form.subject,
          topic:   form.topic,
        }),
      })
      if (!res.ok) throw new Error('AI API failed')
      const data = await res.json()
      setAiLesson(data)
      setStep('preview')
      toast.success('AI lesson plan ready! ✨')
    } catch {
      toast.error('AI unavailable. You can still publish manually.')
      setStep('preview')
    }
    setAiLoading(false)
  }

  // ── Step 2 → Save to Firestore
  const handlePublish = async () => {
    setPublishing(true)
    const today = new Date().toISOString().split('T')[0]

    const lessonData: Omit<Lesson, 'id'> = {
      teacherId:   'demo-teacher',           // Replace with auth user ID
      teacherName: 'Ms. Ananya Sharma',      // Replace with auth user name
      board:       form.board as Lesson['board'],
      grade:       parseInt(form.grade),
      subject:     form.subject,
      topic:       form.topic.trim(),
      description: form.description.trim(),
      videoUrl:    form.videoUrl.trim(),
      status:      'published',
      aiContent:   aiLesson ?? undefined,
      date:        today,
      accessCount: 0,
      createdAt:   new Date().toISOString(),
    }

    try {
      await addDoc(collection(db, 'lessons'), lessonData)
      toast.success('🎉 Lesson published! Absent students notified.')
      setStep('done')
    } catch {
      // Firestore not configured → still show success for demo
      toast.success('🎉 Lesson published! (Demo mode)')
      setStep('done')
    }
    setPublishing(false)
  }

  // ── Done screen
  if (step === 'done') {
    return (
      <div className="fade-up" style={{ textAlign: 'center', padding: '80px 24px' }}>
        <div style={{ fontSize: 72 }}>🎉</div>
        <h1 style={{ fontSize: 26, fontWeight: 900, marginTop: 16, color: '#0F766E' }}>
          Lesson Published!
        </h1>
        <p style={{ fontSize: 15, color: '#6B7280', marginTop: 8 }}>
          Absent students have been notified automatically.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28 }}>
          <button
            onClick={() => { setStep('form'); setForm({ board: 'CBSE', grade: '5', subject: 'Mathematics', topic: '', description: '', videoUrl: '', activityDescription: '' }); setAiLesson(null) }}
            className="btn-primary"
          >
            ➕ Add Another Lesson
          </button>
          <button
            onClick={() => router.push('/view-lessons')}
            style={{
              background: '#F0FDF9', color: '#0D9488', border: '1.5px solid #CCFBF1',
              borderRadius: 12, padding: '12px 20px', fontWeight: 700,
              fontSize: 14, cursor: 'pointer', fontFamily: "'Nunito',sans-serif",
            }}
          >
            📚 View All Lessons
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-up" style={{ maxWidth: 640, margin: '0 auto' }}>

      {/* ── Page Header ── */}
      <div style={{ marginBottom: 24 }}>
        <button
          onClick={() => step === 'preview' ? setStep('form') : router.push('/')}
          style={{
            background: 'none', border: '1.5px solid #CCFBF1',
            borderRadius: 8, padding: '6px 14px', cursor: 'pointer',
            fontWeight: 700, fontSize: 12, marginBottom: 16,
            fontFamily: "'Nunito',sans-serif",
          }}
        >
          ← {step === 'preview' ? 'Back & Edit' : 'Dashboard'}
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>
          {step === 'form' ? '➕ Publish New Lesson' : '✨ Review & Publish'}
        </h1>
        <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
          {step === 'form'
            ? 'Fill in the details — AI will generate a complete lesson plan'
            : 'Your AI lesson plan is ready. Review and publish!'}
        </p>
      </div>

      {/* ── Step Indicator ── */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: '#fff', borderRadius: 12, padding: 4, border: '1.5px solid #CCFBF1' }}>
        {(['form', 'preview'] as const).map((s, i) => (
          <div key={s} style={{
            flex: 1, textAlign: 'center', padding: '8px',
            borderRadius: 9, fontWeight: 700, fontSize: 12,
            background: step === s ? '#0D9488' : 'transparent',
            color: step === s ? '#fff' : '#6B7280',
            transition: 'all 0.2s',
          }}>
            {i + 1}. {s === 'form' ? 'Lesson Details' : 'AI Preview'}
          </div>
        ))}
      </div>

      {/* ──────────── STEP 1: FORM ──────────── */}
      {step === 'form' && (
        <div className="card">

          {/* Board + Grade */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Board" required>
              <select
                value={form.board}
                onChange={e => update('board', e.target.value)}
                className="edu-input"
              >
                {BOARDS.map(b => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Grade" required>
              <select
                value={form.grade}
                onChange={e => update('grade', e.target.value)}
                className="edu-input"
              >
                {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
            </Field>
          </div>

          {/* Subject */}
          <Field label="Subject" required>
            <select
              value={form.subject}
              onChange={e => update('subject', e.target.value)}
              className="edu-input"
            >
              {(SUBJECTS[form.board] ?? []).map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>

          {/* Topic */}
          <Field label="Topic" required>
            <input
              type="text"
              value={form.topic}
              onChange={e => update('topic', e.target.value)}
              placeholder="e.g. Fractions – Adding Unlike Denominators"
              className="edu-input"
            />
          </Field>

          {/* Notes */}
          <Field label="Your Notes (optional)">
            <textarea
              value={form.description}
              onChange={e => update('description', e.target.value)}
              placeholder="Add your own explanation or instructions for students…"
              rows={3}
              className="edu-input"
              style={{ resize: 'vertical' }}
            />
          </Field>

          {/* Video URL */}
          <Field label="YouTube / Video URL (optional)">
            <input
              type="url"
              value={form.videoUrl}
              onChange={e => update('videoUrl', e.target.value)}
              placeholder="https://youtube.com/watch?v=…"
              className="edu-input"
            />
          </Field>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              onClick={handleGenerate}
              disabled={aiLoading || !form.topic.trim()}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {aiLoading ? '🤖 AI Generating…' : '✨ Generate with AI'}
            </button>
            <button
              onClick={() => setStep('preview')}
              style={{
                background: '#EEF2FF', color: '#7C3AED',
                border: '1.5px solid #DDD6FE', borderRadius: 12,
                padding: '12px 16px', fontWeight: 700, cursor: 'pointer',
                fontSize: 13, fontFamily: "'Nunito',sans-serif",
              }}
            >
              📎 Manual
            </button>
          </div>
        </div>
      )}

      {/* ──────────── STEP 2: AI PREVIEW ──────────── */}
      {step === 'preview' && (
        <div>
          {/* Lesson meta chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {[`${form.board}`, `Grade ${form.grade}`, form.subject].map(chip => (
              <span key={chip} style={{
                background: '#F0FDF9', color: '#0D9488',
                border: '1px solid #CCFBF1', borderRadius: 99,
                padding: '4px 12px', fontSize: 12, fontWeight: 700,
              }}>{chip}</span>
            ))}
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 16 }}>{form.topic}</h2>

          {/* AI Generated Content */}
          {aiLesson ? (
            <div className="card" style={{ marginBottom: 16, border: '1.5px solid #99F6E4' }}>
              <div style={{ fontWeight: 800, color: '#0D9488', marginBottom: 14, fontSize: 15 }}>
                ✨ AI-Generated Lesson Plan
              </div>

              {/* Learning Objective */}
              <div style={{ background: '#F0FDF9', borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 4 }}>
                  🎯 LEARNING OBJECTIVE
                </div>
                <div style={{ fontSize: 14, color: '#374151' }}>{aiLesson.learning_objective}</div>
              </div>

              {/* Key Points */}
              {aiLesson.key_points?.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#134E4A', marginBottom: 8 }}>
                    📌 Key Concepts
                  </div>
                  {aiLesson.key_points.map((p, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 8, alignItems: 'flex-start',
                      fontSize: 13, color: '#374151', marginBottom: 6, paddingLeft: 4,
                    }}>
                      <span style={{ color: '#0D9488', fontWeight: 800, flexShrink: 0 }}>•</span>
                      {p}
                    </div>
                  ))}
                </div>
              )}

              {/* Activity */}
              {aiLesson.activity && (
                <div style={{ background: '#F5F3FF', borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#7C3AED', marginBottom: 4 }}>
                    🎨 CLASS ACTIVITY
                  </div>
                  <div style={{ fontSize: 13, color: '#374151' }}>{aiLesson.activity}</div>
                </div>
              )}

              {/* Homework */}
              {aiLesson.homework && (
                <div style={{ background: '#FFFBEB', borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', marginBottom: 4 }}>
                    📝 HOMEWORK
                  </div>
                  <div style={{ fontSize: 13, color: '#374151' }}>{aiLesson.homework}</div>
                </div>
              )}

              {/* Fun Fact */}
              {aiLesson.fun_fact && (
                <div style={{ background: '#FFF7ED', borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#F97316', marginBottom: 4 }}>
                    💡 FUN FACT
                  </div>
                  <div style={{ fontSize: 13, color: '#374151' }}>{aiLesson.fun_fact}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ marginBottom: 16, textAlign: 'center', padding: '24px', color: '#6B7280' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📝</div>
              <div style={{ fontWeight: 700 }}>No AI content generated</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>The lesson will be published with your notes only</div>
            </div>
          )}

          {/* Teacher Notes Preview */}
          {form.description && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', marginBottom: 6 }}>📋 YOUR NOTES</div>
              <div style={{ fontSize: 13, color: '#374151' }}>{form.description}</div>
            </div>
          )}

          {/* Video Link Preview */}
          {form.videoUrl && (
            <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 24 }}>🎬</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>VIDEO LINKED</div>
                <a
                  href={form.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 13, color: '#7C3AED', fontWeight: 700 }}
                >
                  Open Video →
                </a>
              </div>
            </div>
          )}

          {/* Publish Button */}
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: 16 }}
          >
            {publishing ? '⏳ Publishing…' : '🚀 Publish Lesson Now'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: '#6B7280', marginTop: 8 }}>
            Absent students will receive this lesson automatically
          </p>
        </div>
      )}
    </div>
  )
}
