// ================================================================
//  FILE: app/api/ai-search/route.ts
//  PURPOSE: Server API — Teacher searches a topic, Claude returns
//           a full teaching brief with concepts, activities, YouTube
//  POST /api/ai-search  { query, board?, grade? }
// ================================================================

import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { query, board = 'CBSE', grade = '5' } = await request.json()

    if (!query?.trim()) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 })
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
        max_tokens: 1024,
        messages: [{
          role:    'user',
          content: `You are an expert curriculum designer for Indian schools covering ${board} Board, Grade ${grade}.
A teacher searched for: "${query}"

Respond ONLY with a valid JSON object (no markdown, no backticks):
{
  "topic":              "Exact curriculum topic name",
  "grade_suggestion":   "Best suited grade range e.g. Grade 4–6",
  "board":              "Applicable boards e.g. CBSE, ICSE",
  "lesson_summary":     "2–3 sentence overview of the topic for the teacher",
  "learning_objective": "Students will be able to… (one sentence)",
  "key_concepts":       ["concept 1", "concept 2", "concept 3", "concept 4"],
  "activity_ideas":     ["activity 1", "activity 2", "activity 3"],
  "youtube_keywords":   "Best YouTube search query for this topic (5–8 words)",
  "common_mistakes":    ["mistake students commonly make 1", "mistake 2"],
  "assessment_ideas":   ["quick assessment idea 1", "idea 2"]
}`,
        }],
      }),
    })

    if (!response.ok) {
      return NextResponse.json({ error: 'AI service error' }, { status: 502 })
    }

    const data   = await response.json()
    const raw    = data.content?.map((b: { type: string; text?: string }) => b.text || '').join('').trim()
    const clean  = raw.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)

    return NextResponse.json(result)
  } catch (err) {
    console.error('AI search error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
