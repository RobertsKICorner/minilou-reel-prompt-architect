import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { buildSystemPrompt, buildUserPrompt, LLMInput } from '@/lib/buildLLMPrompt';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { input, apiKey: clientApiKey } = body as { input: LLMInput; apiKey?: string };

    const apiKey = clientApiKey || process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Kein DeepSeek API-Key konfiguriert. Bitte in den Einstellungen eingeben oder als DEEPSEEK_API_KEY Umgebungsvariable setzen.' },
        { status: 400 }
      );
    }

    const client = new OpenAI({
      baseURL: 'https://api.deepseek.com',
      apiKey,
    });

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(input);

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 8000,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: 'Keine Antwort von DeepSeek erhalten.' }, { status: 500 });
    }

    const parsed = JSON.parse(content);

    return NextResponse.json({
      result: parsed,
      usage: completion.usage,
      model: completion.model,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unbekannter Fehler';

    if (message.includes('401') || message.includes('Unauthorized')) {
      return NextResponse.json({ error: 'Ungültiger DeepSeek API-Key.' }, { status: 401 });
    }
    if (message.includes('429') || message.includes('rate')) {
      return NextResponse.json({ error: 'DeepSeek Rate-Limit erreicht. Bitte warte einen Moment.' }, { status: 429 });
    }
    if (message.includes('insufficient') || message.includes('balance')) {
      return NextResponse.json({ error: 'DeepSeek-Guthaben aufgebraucht. Bitte aufladen.' }, { status: 402 });
    }

    console.error('DeepSeek API error:', message);
    return NextResponse.json({ error: `DeepSeek Fehler: ${message}` }, { status: 500 });
  }
}
