// ================================================================
//  FILE: app/api/explain/route.ts
//  PURPOSE: Student "Ask Me Anything" — Claude explains topics
//           in simple, child-friendly language
//  POST /api/explain  { query, grade }
// ================================================================

import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { query, grade = '5' } = await request.json()

    if (!query?.trim()) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'AI not configured' }, { status: 500 })
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 600,
        messages: [{
          role:    'user',
          content: `You are a friendly, encouraging tutor for Grade ${grade} students (age ~${parseInt(grade) + 5}).
A student asked: "${query}"

Explain this in the simplest, friendliest way possible. Use real-life examples the student can relate to.
Respond ONLY with valid JSON (no markdown, no backticks):
{
  "title":              "Topic name in simple words",
  "emoji":              "One relevant emoji",
  "simple_explanation": "2–3 sentences. Very simple English. Use everyday examples.",
  "real_life_example":  "One sentence: 'For example, when you…'",
  "remember_this":      "The single most important thing to remember (1 sentence)",
  "try_this":           "One fun activity or question the student can try right now"
}`,
        }],
      }),
    })

    if (!response.ok) {
      return NextResponse.json({ error: 'AI service unavailable' }, { status: 502 })
    }

    const data   = await response.json()
    const raw    = data.content?.map((b: { type: string; text?: string }) => b.text || '').join('').trim()
    const clean  = raw.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)

    return NextResponse.json(result)
  } catch (err) {
    console.error('Explain API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
