import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { analyzeCV } from './api';
import { Navbar } from './components';
import AnalysisPage from './pages/analysis-page';
import SamplePage from './pages/sample-page';
import PrivacyPage from './pages/privacy-page';
import ChatPage from './pages/chat-page';
import UploadPage from './pages/upload-page';
import type { AnalysisResult, ChatMessage, UploadedFile } from './types';

const INITIAL_MESSAGE: ChatMessage = {
  id: '1',
  role: 'assistant',
  content:
    '¡Hola! He analizado tu CV. Puedes preguntarme cualquier cosa sobre cómo mejorarlo, adaptarlo a la oferta o prepararte para la entrevista.',
  timestamp: new Date(),
};

export const App: React.FC = () => {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [cvFiles, setCvFiles] = useState<UploadedFile[]>([]);
  const [jobText, setJobText] = useState('');
  const [cvText, setCvText] = useState('');
  const [cvWarnings, setCvWarnings] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

  const handleAnalyze = async (cvFiles: UploadedFile[], jobText: string): Promise<void> => {
    const { cv_text, result, warnings } = await analyzeCV(cvFiles[0].file, jobText);
    setCvText(cv_text);
    setCvWarnings(warnings);
    setAnalysisResult(result);
    setChatMessages([INITIAL_MESSAGE]);
  };

  return (
    <>
      <Navbar hasAnalysis={analysisResult !== null} />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/busco-trabajo" replace />} />
          <Route path="/busco-trabajo" element={<UploadPage onAnalyze={handleAnalyze} cvFiles={cvFiles} onCvFilesChange={setCvFiles} jobText={jobText} onJobTextChange={setJobText} />} />
          <Route path="/analysis" element={<AnalysisPage result={analysisResult} jobText={jobText} warnings={cvWarnings} />} />
          <Route path="/chat" element={<ChatPage result={analysisResult} cvText={cvText} jobText={jobText} chatMessages={chatMessages} onChatMessagesChange={setChatMessages} />} />
          <Route path="/ejemplo" element={<SamplePage />} />
          <Route path="/privacidad" element={<PrivacyPage />} />
        </Routes>
      </main>
    </>
  );
}
