import type { LlmSettings } from '../types';

export async function generateBidWithLlm(
  masterPrompt: string,
  settings: LlmSettings
): Promise<string> {
  const apiKey = settings.apiKey.trim();
  if (!apiKey) {
    throw new Error('Add an API key in Settings & History to generate bids in-app.');
  }

  const model = settings.model.trim();
  if (!model) {
    throw new Error('Specify a model name in Settings & History (e.g., gemini-2.5-flash or gpt-4o-mini).');
  }

  if (settings.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: masterPrompt }] }],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const msg = data?.error?.message || `Gemini request failed (${response.status}).`;
      throw new Error(msg);
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('')
      .trim();

    if (!text) {
      throw new Error('Gemini returned an empty response. Try again or check your model name.');
    }
    return text;
  }

  // OpenAI-compatible endpoint (OpenAI, OpenRouter, Groq, Ollama, etc.)
  const baseUrl = (settings.baseUrl.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const endpoint = `${baseUrl}/chat/completions`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: masterPrompt,
        },
      ],
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const msg =
      data?.error?.message || `API request failed (${response.status}). Check your key, model, and base URL.`;
    throw new Error(msg);
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error('The model returned an empty response. Try again.');
  }
  return text;
}

