import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface SupportChatDrawerProps {
  isOnline: boolean;
}

const LANGUAGES = [
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Bengali',
  'Marathi',
  'Gujarati',
  'Japanese',
  'French',
  'Spanish',
];

export const SupportChatDrawer: React.FC<SupportChatDrawerProps> = ({ isOnline }) => {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('English');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Namaste! Welcome to Happy Darshan Tour Travel Ayodhya 24/7 Support. Ask me about Sugam Darshan timings, locker rules, wheelchair access, Saryu Aarti, or your booking.',
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setInput('');

    if (!isOnline) {
      setMessages([
        ...nextHistory,
        {
          role: 'assistant',
          text: 'You are currently offline. Key reminder: Ram Janmabhoomi Darshan runs 06:30–22:00, phones must be kept in free lockers at Gate 2/3, and our 24/7 desk is reachable at +91 5278 224 900.',
        },
      ]);
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          history: nextHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Support unavailable');
      setMessages([...nextHistory, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setMessages([
        ...nextHistory,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? `Support notice: ${err.message}`
              : 'Unable to reach live concierge right now. Call +91 5278 224 900 for immediate help.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open 24/7 Multilingual Support Chat"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 min-h-[48px] inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs sm:text-sm font-semibold shadow-lg transition-transform active:scale-95 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="whitespace-nowrap">24/7 Support</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="24/7 Multilingual Yatra Concierge"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161B22] shadow-2xl flex flex-col overflow-hidden max-h-[72vh]"
        >
          <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 bg-stone-50 dark:bg-stone-900">
            <div>
              <p className="text-xs font-semibold text-stone-900 dark:text-white">
                24/7 Multilingual Concierge
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Happy Darshan Ayodhya Helpdesk
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Chat language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#161B22] px-2 py-1 text-xs text-stone-900 dark:text-white"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-amber-700 text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <p className="text-[11px] text-stone-400">Concierge is typing...</p>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-stone-200 dark:border-stone-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask in ${language}...`}
              className="flex-1 min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 text-xs text-stone-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-amber-700 hover:bg-amber-800 text-white cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
