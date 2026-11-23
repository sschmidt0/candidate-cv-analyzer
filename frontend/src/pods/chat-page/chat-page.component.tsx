import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { ChatPanel } from '../../components';
import type { AnalysisResult, ChatMessage } from '../../types';
import './chat-page.css';


export interface ChatPageComponentProps {
  result: AnalysisResult | null;
  cvText: string;
  jobText: string;
  chatMessages: ChatMessage[];
  onChatMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export const ChatPageComponent: React.FC<ChatPageComponentProps> = ({ result, cvText, jobText, chatMessages, onChatMessagesChange }) => {
  const navigate = useNavigate();

  if (!result) {
    return (
      <div className="chat-page__empty">
        <h2>Primero analiza tu CV</h2>
        <p>Sube tu CV y ejecuta el análisis para poder conversar sobre él.</p>
        <button className="chat-page__back-btn" onClick={() => navigate('/busco-trabajo')}>
          <ArrowLeft size={18} />
          Ir a subir CV
        </button>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="chat-page__header">
        <button className="chat-page__back" onClick={() => navigate('/analysis')}>
          <ArrowLeft size={18} />
          Ver análisis
        </button>
        <h1>Conversa sobre tu CV</h1>
        <p>Pregunta cualquier cosa: mejoras, preparación de entrevista, adaptación a ofertas...</p>
      </div>
      <ChatPanel cvText={cvText} jobText={jobText} analysis={result} messages={chatMessages} onMessagesChange={onChatMessagesChange} />
    </div>
  );
}
