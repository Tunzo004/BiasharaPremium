const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  },
  body: JSON.stringify(body),
});

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '');
  } catch {
    return jsonResponse(400, { error: 'Request body must be valid JSON.' });
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return jsonResponse(400, { error: 'Request body must be a JSON object.' });
  }

  const { mode, messages } = payload;
  if (!['business_advice', 'writing_help'].includes(mode)) {
    return jsonResponse(400, { error: 'Unsupported assistant mode.' });
  }
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    return jsonResponse(400, { error: 'Provide between 1 and 20 conversation messages.' });
  }

  const validMessages = messages.every((message) => (
    message
    && typeof message === 'object'
    && ['user', 'assistant'].includes(message.role)
    && typeof message.content === 'string'
    && message.content.trim().length > 0
    && message.content.length <= 4000
  ));
  if (!validMessages) {
    return jsonResponse(400, { error: 'Each message must contain a role and text under 4000 characters.' });
  }

  if (!process.env.AI_PROVIDER_URL || !process.env.AI_API_KEY) {
    return jsonResponse(503, { error: 'The AI provider is not configured yet.' });
  }

  return jsonResponse(501, { error: 'The AI provider adapter has not been connected yet.' });
}
