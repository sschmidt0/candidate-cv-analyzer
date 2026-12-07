import { AlertTriangle, Bot, Send, Sparkles, User } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SafeMarkdown } from './safe-markdown';
import { streamChatMessage } from '../../api';
import type { AnalysisResult, ChatMessage } from '../../types';
import './chat-panel.css';

interface ChatPanelProps {
  cvText: string;
  jobText?: string;
  analysis: AnalysisResult | null;
  messages: ChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const FALLBACK_SUGGESTIONS = [
  '¿Qué habilidades debería destacar más?',
  '¿Cómo puedo mejorar mi resumen profesional?',
  '¿Qué experiencia es más relevante para esta oferta?',
  'Reescribe mi experiencia más relevante con más impacto',
];

function buildSuggestions(analysis: AnalysisResult | null): string[] {
  if (!analysis || analysis.sectionScores.length === 0) return FALLBACK_SUGGESTIONS;

  const weakest = [...analysis.sectionScores].sort((a, b) => a.score - b.score)[0];
  const suggestions: string[] = [];

  if (weakest) {
    suggestions.push(`¿Cómo puedo mejorar la sección de ${weakest.section}?`);
  }
  if (analysis.weaknesses.length > 0) {
    const short = analysis.weaknesses[0].length > 70
      ? analysis.weaknesses[0].substring(0, 70) + '…'
      : analysis.weaknesses[0];
    suggestions.push(`¿Cómo soluciono esto? "${short}"`);
  }
  suggestions.push('Reescribe mi experiencia más relevante con más impacto');
  suggestions.push('Ayúdame a preparar la entrevista para esta oferta');

  return suggestions;
}

function createMessage(role: ChatMessage['role'], content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content, timestamp: new Date() };
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ cvText, jobText = '', analysis, messages, onMessagesChange }) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestions = useMemo(() => buildSuggestions(analysis), [analysis]);

  useEffect(() => {
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    messagesEndRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages]);

  const sendMessage = (text?: string) => {
    const content = text ?? input.trim();
    if (!content || isTyping) return;

    const userMsg = createMessage('user', content);
    const botPlaceholder = createMessage('assistant', '');
    const botMsgId = botPlaceholder.id;

    onMessagesChange((prev) => [...prev, userMsg, botPlaceholder]);
    setInput('');
    setIsTyping(true);

    streamChatMessage(
      {
        message: content,
        cvText,
        jobText,
        analysis,
        history: messages,
      },
      (token) => {
        onMessagesChange((prev) =>
          prev.map((m) =>
            m.id === botMsgId ? { ...m, content: m.content + token } : m,
          ),
        );
      },
    )
      .catch(() => {
        onMessagesChange((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? { ...m, content: 'Lo siento, ha ocurrido un error. Por favor, inténtalo de nuevo.', isError: true }
              : m,
          ),
        );
      })
      .finally(() => {
        setIsTyping(false);
      });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-panel__header">
        <Sparkles size={20} />
        <span>Chat sobre tu CV</span>
      </div>

      <div className="chat-panel__suggestions">
        {suggestions.map((s) => (
          <button
            key={s}
            className="chat-panel__suggestion"
            onClick={() => sendMessage(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="chat-panel__messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message chat-message--${msg.role}${msg.isError ? ' chat-message--error' : ''}`}
          >
            <div className="chat-message__avatar">
              {msg.isError ? (
                <AlertTriangle size={18} />
              ) : msg.role === 'assistant' ? (
                <Bot size={18} />
              ) : (
                <User size={18} />
              )}
            </div>
            <div className="chat-message__bubble">
              {msg.role === 'assistant' ? (
                <SafeMarkdown>{msg.content}</SafeMarkdown>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {isTyping && messages[messages.length - 1]?.content === '' && (
          <div className="chat-message chat-message--assistant">
            <div className="chat-message__avatar">
              <Bot size={18} />
            </div>
            <div className="chat-message__bubble chat-message__typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        className="chat-panel__input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pregunta sobre tu CV..."
          rows={1}
          className="chat-panel__textarea"
        />
        <button
          type="submit"
          className="chat-panel__send"
          disabled={!input.trim() || isTyping}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
