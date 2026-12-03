import { useState, type FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { requestAssistantReply, type AssistantMessage, type AssistantMode } from '../lib/aiAssistant';

export default function AssistantPanel({ enabled }: { enabled: boolean }) {
  const [mode, setMode] = useState<AssistantMode>('business_advice');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitPrompt = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = draft.trim();
    if (!enabled || loading || !prompt) return;

    const conversation = [...messages, { role: 'user' as const, content: prompt }];
    setMessages(conversation);
    setDraft('');
    setError('');
    setLoading(true);

    try {
      const reply = await requestAssistantReply(mode, conversation);
      setMessages([...conversation, { role: 'assistant', content: reply }]);
    } catch (requestError) {
      setMessages(messages);
      setDraft(prompt);
      setError(requestError instanceof Error ? requestError.message : 'The AI request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="liquid-card rounded-3xl p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={19} className="text-blue-700" />
        <div>
          <h3 className="font-bold text-[#102b55]">Tanzanite AI Assistant</h3>
          <p className="text-sm text-slate-500">Writing help and business advice</p>
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-sm text-slate-600">
        The assistant only receives the messages you send here. It cannot access sales, inventory, customer, or subscription data.
      </p>

      {!enabled && (
        <p role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          AI is not connected yet. Your draft stays in this page and is not sent anywhere. A server-side provider adapter must be implemented after the AI API is selected.
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Assistant mode">
        <button
          type="button"
          className={`rounded-xl px-3 py-2 text-sm font-semibold ${mode === 'business_advice' ? 'bg-[#102b55] text-white' : 'bg-slate-100 text-slate-600'}`}
          onClick={() => setMode('business_advice')}
        >
          Business advice
        </button>
        <button
          type="button"
          className={`rounded-xl px-3 py-2 text-sm font-semibold ${mode === 'writing_help' ? 'bg-[#102b55] text-white' : 'bg-slate-100 text-slate-600'}`}
          onClick={() => setMode('writing_help')}
        >
          Writing help
        </button>
      </div>

      {messages.length > 0 && (
        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto rounded-2xl bg-slate-50 p-4" aria-live="polite">
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`rounded-xl p-3 text-sm ${message.role === 'user' ? 'ml-6 bg-blue-100 text-blue-950' : 'mr-6 bg-white text-slate-700 shadow-sm'}`}>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {message.role === 'user' ? 'You' : 'Assistant'}
              </p>
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          ))}
        </div>
      )}

      <form className="mt-4 space-y-3" onSubmit={submitPrompt}>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-600">
            {mode === 'writing_help' ? 'What would you like help writing?' : 'What business question can I help with?'}
          </span>
          <textarea
            className="sheet-input min-h-32 w-full resize-y rounded-xl px-3 py-2.5 text-sm"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={mode === 'writing_help' ? 'Describe the message, offer, or document you need...' : 'Ask for general business advice...'}
            maxLength={4000}
          />
        </label>

        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">{draft.length}/4000 characters</p>
          <button type="submit" className="primary-button" disabled={!enabled || loading || !draft.trim()}>
            <Send size={16} />
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  );
}
