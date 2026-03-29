// ================================================================
//  FILE: app/api/generate/route.ts
//  PURPOSE: Server-side API route that calls Anthropic Claude
//           to generate a lesson plan.
//           POST /api/generate
//  WHY SERVER-SIDE: Keeps API key secret (not exposed in browser)
// ================================================================

import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { board, grade, subject, topic } = body

    // ── Validate
    if (!topic || !subject || !grade || !board) {
      return NextResponse.json(
        { error: 'Missing required fields: board, grade, subject, topic' },
        { status: 400 }
      )
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY is not set in .env.local' },
        { status: 500 }
      )
    }

    // ── Call Anthropic Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [
          {
            role:    'user',
            content: `You are an expert curriculum designer for Indian schools.
Generate a detailed lesson plan for:
- Board: ${board}
- Grade: ${grade}
- Subject: ${subject}
- Topic: ${topic}

Respond ONLY with a valid JSON object (no markdown, no backticks, no explanation):
{
  "learning_objective": "Students will be able to… (one clear sentence)",
  "key_points": ["point 1", "point 2", "point 3", "point 4"],
  "activity": "One hands-on classroom activity description (2–3 sentences)",
  "homework": "A short homework suggestion (1 sentence)",
  "fun_fact": "An interesting fun fact related to this topic (1 sentence)"
}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Anthropic API error:', errText)
      return NextResponse.json(
        { error: 'AI service unavailable. Please try again.' },
        { status: 502 }
      )
    }

    const data = await response.json()

    // ── Extract text from response
    const rawText = data.content
      ?.map((block: { type: string; text?: string }) =>
        block.type === 'text' ? block.text : ''
      )
      .join('')
      .trim()

    if (!rawText) {
      return NextResponse.json({ error: 'Empty response from AI' }, { status: 502 })
    }

    // ── Parse JSON (strip any accidental backticks)
    const cleanJson = rawText.replace(/```json|```/g, '').trim()
    const lessonPlan = JSON.parse(cleanJson)

    return NextResponse.json(lessonPlan, { status: 200 })
  } catch (err) {
    console.error('API route error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
