export type AssistantMode = 'business_advice' | 'writing_help';

export type AssistantMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export async function requestAssistantReply(
  mode: AssistantMode,
  messages: AssistantMessage[],
): Promise<string> {
  const response = await fetch('/.netlify/functions/ai-assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, messages }),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The AI service returned an invalid response.');
  }

  if (typeof payload !== 'object' || payload === null) {
    throw new Error('The AI service returned an invalid response.');
  }

  const result = payload as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(typeof result.error === 'string' ? result.error : 'The AI request failed.');
  }
  if (typeof result.reply !== 'string' || !result.reply.trim()) {
    throw new Error('The AI service did not return a reply.');
  }

  return result.reply;
}
