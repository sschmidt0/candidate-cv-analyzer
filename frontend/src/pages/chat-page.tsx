import { ChatPageContainer } from '../pods/chat-page';
import type { AnalysisResult, ChatMessage } from '../types';

interface ChatPageProps {
  result: AnalysisResult | null;
  cvText: string;
  jobText: string;
  chatMessages: ChatMessage[];
  onChatMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export default function ChatPage({ result, cvText, jobText, chatMessages, onChatMessagesChange }: ChatPageProps) {
  return <ChatPageContainer result={result} cvText={cvText} jobText={jobText} chatMessages={chatMessages} onChatMessagesChange={onChatMessagesChange} />;
}
