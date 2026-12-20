import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, ArrowUpRight } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  '2 & 3 BHK prices & carpet area?',
  'MahaRERA & possession date?',
  'What is special about Sky Duplex?',
  'Metro Line 3 & Hinjewadi distance?'
];

export default function GeminiConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Welcome to Mantra Meridian Riverside, Balewadi (MahaRERA P52100045688). Ask me about pricing, floor plans, Mivan construction, or Metro connectivity.'
    }
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener('open-gemini-concierge', handler);
    return () => window.removeEventListener('open-gemini-concierge', handler);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const updatedHistory: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory.slice(-6),
          route: typeof window !== 'undefined' ? window.location.pathname : '/'
        })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: data?.reply || 'Please connect on WhatsApp (+91 77440 09295) for instant assistance.'
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Unable to reach the concierge right now. Please call or WhatsApp +91 77440 09295.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openPresentation = () => {
    setIsOpen(false);
    window.dispatchEvent(
      new CustomEvent('open-private-presentation', {
        detail: { config: 'All Configurations', intent: 'AI CONCIERGE PRESENTATION' }
      })
    );
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 hidden md:block font-sans">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Meridian AI Concierge"
          className="flex items-center gap-2.5 px-4 py-2.5 bg-obsidian-card/95 backdrop-blur-xl border border-champagne/40 text-architectural-white shadow-[0_12px_35px_rgba(0,0,0,0.28)] hover:border-champagne transition-all rounded-full text-xs font-mono tracking-wider uppercase cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-champagne" />
          <span>MERIDIAN AI</span>
        </button>
      ) : (
        <div className="w-[370px] max-w-[92vw] bg-obsidian-card/98 backdrop-blur-2xl border border-champagne/40 shadow-[0_25px_70px_rgba(0,0,0,0.45)] rounded-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-obsidian-surface">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-champagne" />
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-champagne font-semibold">
                  Meridian AI Concierge
                </div>
                <div className="text-[10px] text-concrete/70">Powered by Gemini • MahaRERA P52100045688</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Meridian AI Concierge"
              className="p-1.5 text-concrete hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="p-4 space-y-3 max-h-[320px] overflow-y-auto text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl whitespace-pre-line leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-champagne/15 border border-champagne/30 text-architectural-white ml-6'
                    : 'bg-obsidian-surface border border-white/10 text-concrete mr-4'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="p-3 rounded-xl bg-obsidian-surface border border-white/10 text-champagne/80 mr-4 font-mono text-[11px]">
                Checking verified project dossier...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 hover:border-champagne/40 text-concrete hover:text-champagne transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input + CTA */}
          <div className="p-3 border-t border-white/10 space-y-2 bg-obsidian-surface">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about price, RERA, plans..."
                className="flex-1 bg-obsidian-card border border-white/15 rounded-lg px-3 py-2 text-xs text-architectural-white placeholder-concrete/50 focus:outline-none focus:border-champagne"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="p-2 rounded-lg bg-champagne text-obsidian hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            <button
              type="button"
              onClick={openPresentation}
              className="w-full py-1.5 text-[10px] font-mono uppercase tracking-wider text-champagne hover:underline flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Request Official Cost Sheet &amp; Tour</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
