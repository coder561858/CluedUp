/**
 * Shared provider-agnostic AI JSON client.
 * Priority: Google Gemini (free tier) -> Groq (free tier) -> OpenAI / custom compatible.
 */
export function getAiProviderConfigs() {
  const configs = [];

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    configs.push({
      provider: 'gemini',
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash'
    });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    configs.push({
      provider: 'groq',
      apiKey: groqKey,
      baseUrl: process.env.AI_BASE_URL?.trim() || 'https://api.groq.com/openai/v1',
      model: process.env.GROQ_MODEL?.trim() || process.env.AI_MODEL?.trim() || 'llama-3.3-70b-versatile'
    });
  }

  const openAiKey = process.env.OPENAI_API_KEY?.trim() || process.env.AI_API_KEY?.trim();
  if (openAiKey) {
    configs.push({
      provider: 'openai',
      apiKey: openAiKey,
      baseUrl: process.env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1',
      model: process.env.AI_MODEL?.trim() || 'gpt-4o-mini'
    });
  }

  return configs;
}

export function getAiProviderConfig() {
  return getAiProviderConfigs()[0] || null;
}

export function isAiConfigured() {
  return !!getAiProviderConfig();
}

export function extractJsonObject(rawText = '') {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    throw new Error('Empty AI response.');
  }

  const fenceStripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(fenceStripped);
  } catch {
    const firstBrace = fenceStripped.indexOf('{');
    const lastBrace = fenceStripped.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(fenceStripped.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('AI response was not valid JSON.');
  }
}

let cachedFallbackGeminiModel = null;

function formatApiError(providerLabel, status, rawBody) {
  try {
    const parsed = JSON.parse(rawBody);
    const msg = parsed?.error?.message || parsed?.message;
    if (msg) return `${providerLabel} API error (${status}): ${msg}`;
  } catch {
    // ignore non-JSON errors
  }
  return `${providerLabel} API error (${status}): ${String(rawBody || '').slice(0, 240)}`;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isRetryableGeminiError(err) {
  return (
    err?.status === 503 ||
    err?.status === 429 ||
    err?.name === 'TimeoutError' ||
    err?.name === 'AbortError' ||
    /timeout|aborted/i.test(err?.message || '')
  );
}

async function discoverLiveGeminiModels(apiKey, excludedModels = new Set()) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, {
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return [];
    const data = await res.json();
    const candidates = (data?.models || [])
      .filter(m =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        m.name &&
        !/tts|image|audio|robotics|computer-use|embedding|aqa|veo|imagen|deep-research/i.test(m.name)
      )
      .map(m => m.name.replace(/^models\//, ''))
      .filter(name => !excludedModels.has(name));

    const liteFlash = candidates.filter(n => /flash/i.test(n) && /lite|8b/i.test(n));
    const standardFlash = candidates.filter(n => /flash/i.test(n) && !/lite|8b|thinking/i.test(n));
    const nonProOthers = candidates.filter(n => !/flash|pro|thinking/i.test(n));
    const proOrThinking = candidates.filter(n => /pro|thinking/i.test(n) && !/flash/i.test(n));

    return [...liteFlash, ...standardFlash, ...nonProOthers, ...proOrThinking];
  } catch {
    return [];
  }
}

async function sendGeminiRequest(apiKey, model, systemPrompt, userPrompt, temperature = 0.4, timeoutMs = 25000) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }]
        }
      ],
      generationConfig: {
        temperature,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    const err = new Error(formatApiError('Gemini', res.status, errBody));
    err.status = res.status;
    err.rawBody = errBody;
    throw err;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned no content.');
  }
  return text;
}

async function callGemini(config, systemPrompt, userPrompt, temperature = 0.4) {
  const activeModel = cachedFallbackGeminiModel || config.model;
  let lastError;

  try {
    return await sendGeminiRequest(config.apiKey, activeModel, systemPrompt, userPrompt, temperature, 25000);
  } catch (err) {
    lastError = err;

    if (isRetryableGeminiError(err)) {
      const altModels = await discoverLiveGeminiModels(config.apiKey, new Set([activeModel]));
      for (const altModel of altModels.slice(0, 3)) {
        try {
          return await sendGeminiRequest(config.apiKey, altModel, systemPrompt, userPrompt, temperature, 20000);
        } catch (altErr) {
          lastError = altErr;
          if (!isRetryableGeminiError(altErr) && altErr.status !== 404) {
            throw altErr;
          }
        }
      }

      await sleep(800);
      try {
        return await sendGeminiRequest(config.apiKey, activeModel, systemPrompt, userPrompt, temperature, 25000);
      } catch (retryErr) {
        lastError = retryErr;
        throw lastError;
      }
    }

    if (err.status !== 404) {
      throw err;
    }

    const suggestedMatch = String(err.rawBody || err.message || '').match(/models\/([a-z0-9._-]+)/gi);
    const suggested = (suggestedMatch || [])
      .map(s => s.replace(/^models\//i, ''))
      .filter(m => m !== activeModel);

    const discovered = await discoverLiveGeminiModels(config.apiKey, new Set([activeModel, ...suggested]));
    const fallbackQueue = [...new Set([...suggested, ...discovered])].slice(0, 3);

    for (const fallbackModel of fallbackQueue) {
      try {
        const result = await sendGeminiRequest(config.apiKey, fallbackModel, systemPrompt, userPrompt, temperature, 25000);
        cachedFallbackGeminiModel = fallbackModel;
        return result;
      } catch (fbErr) {
        lastError = fbErr;
        if (fbErr.status !== 404 && !isRetryableGeminiError(fbErr)) {
          throw fbErr;
        }
      }
    }

    throw lastError;
  }
}

async function callOpenAiCompatible(config, systemPrompt, userPrompt, temperature = 0.4) {
  const endpoint = `${config.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`
    },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model: config.model,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(formatApiError(config.provider, res.status, errBody));
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error(`${config.provider} returned no content.`);
  }
  return text;
}

/**
 * Calls configured AI providers in order and parses a JSON object response.
 * Returns { data, provider }.
 */
export async function requestAiJson({ systemPrompt, userPrompt, temperature = 0.4 }) {
  const configs = getAiProviderConfigs();
  if (configs.length === 0) {
    throw new Error('No AI API key configured. Add GEMINI_API_KEY or GROQ_API_KEY to server/.env.');
  }

  let lastError = null;
  for (const config of configs) {
    try {
      const rawText = config.provider === 'gemini'
        ? await callGemini(config, systemPrompt, userPrompt, temperature)
        : await callOpenAiCompatible(config, systemPrompt, userPrompt, temperature);

      return {
        data: extractJsonObject(rawText),
        provider: config.provider
      };
    } catch (err) {
      lastError = err;
      console.error(`AI request failed (${config.provider}):`, err.message);
    }
  }

  throw lastError || new Error('AI request failed.');
}
