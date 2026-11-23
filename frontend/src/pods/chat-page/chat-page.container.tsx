import type { AnalysisResult, ChatMessage } from '../../types';
import { ChatPageComponent } from './chat-page.component';

export interface ChatPageContainerProps {
  result: AnalysisResult | null;
  cvText: string;
  jobText: string;
  chatMessages: ChatMessage[];
  onChatMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export const ChatPageContainer: React.FC<ChatPageContainerProps> = ({ result, cvText, jobText, chatMessages, onChatMessagesChange }) => {
  return <ChatPageComponent result={result} cvText={cvText} jobText={jobText} chatMessages={chatMessages} onChatMessagesChange={onChatMessagesChange} />;
}
