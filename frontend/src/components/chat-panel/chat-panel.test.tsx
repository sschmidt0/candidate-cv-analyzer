import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalysisResult, ChatMessage } from '../../types';
import { ChatPanel } from './chat-panel';

vi.mock('../../api', () => ({
  streamChatMessage: vi.fn((_params, onToken) => {
    onToken('Respuesta ');
    onToken('simulada del ');
    onToken('asistente.');
    return Promise.resolve();
  }),
}));

const mockAnalysis: AnalysisResult = {
  summary: 'Perfil sólido en React.',
  strengths: ['React'],
  weaknesses: ['Testing'],
  matchScore: 70,
  matchScoreBreakdown: [
    { category: 'Experiencia relevante', score: 70, comment: 'Bien' },
    { category: 'Habilidades y tecnologías', score: 75, comment: 'Bien' },
    { category: 'Formación y certificaciones', score: 60, comment: 'Mejorable' },
    { category: 'Presentación y formato', score: 65, comment: 'Mejorable' },
  ],
  keywords: [{ word: 'React', found: true }],
  suggestions: ['Añade tests'],
  offerSuggestions: [],
  improvedBullets: [{ section: 'Experiencia', original: 'Trabajé en X', improved: 'Lideré X con impacto del 40%' }],
  interviewQuestions: ['¿Cuál fue tu mayor reto?'],
  sectionScores: [{ section: 'Experiencia', score: 7, comment: 'Bien' }],
  toneIssues: [{ original: 'Responsable de', issue: 'Verbo débil', suggestion: 'Lideré' }],
  atsChecklist: [{ label: 'Formato', passed: true, detail: 'OK' }],
  gapAnalysis: [],
  competitiveness: null,
};

const defaultProps = {
  cvText: 'Texto del CV de prueba',
  jobText: 'Texto de la oferta de prueba',
  analysis: mockAnalysis,
};

const INITIAL_MESSAGE: ChatMessage = {
  id: '1',
  role: 'assistant' as const,
  content:
    '¡Hola! He analizado tu CV. Puedes preguntarme cualquier cosa sobre cómo mejorarlo, adaptarlo a la oferta o prepararte para la entrevista.',
  timestamp: new Date(),
};

const ChatPanelWrapper: React.FC<typeof defaultProps> = (props) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  return <ChatPanel {...props} messages={messages} onMessagesChange={setMessages} />;
};

describe('ChatPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the header title', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    expect(screen.getByText('Chat sobre tu CV')).toBeInTheDocument();
  });

  it('renders contextual suggestions based on analysis', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    expect(screen.getByText(/¿Cómo puedo mejorar la sección de Experiencia/)).toBeInTheDocument();
    expect(screen.getByText(/Reescribe mi experiencia más relevante/)).toBeInTheDocument();
  });

  it('renders the initial assistant greeting', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    expect(screen.getByText(/He analizado tu CV/)).toBeInTheDocument();
  });

  it('renders the message input', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    expect(screen.getByPlaceholderText('Pregunta sobre tu CV...')).toBeInTheDocument();
  });

  it('sends a message when the form is submitted', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    const textarea = screen.getByPlaceholderText('Pregunta sobre tu CV...');
    fireEvent.change(textarea, { target: { value: 'hola' } });
    fireEvent.submit(textarea.closest('form')!);
    expect(screen.getByText('hola')).toBeInTheDocument();
  });

  it('clears the input after sending', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    const textarea = screen.getByPlaceholderText('Pregunta sobre tu CV...');
    fireEvent.change(textarea, { target: { value: 'hola' } });
    fireEvent.submit(textarea.closest('form')!);
    expect(textarea).toHaveValue('');
  });

  it('shows the API response after sending a message', async () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    const textarea = screen.getByPlaceholderText('Pregunta sobre tu CV...');
    fireEvent.change(textarea, { target: { value: 'mejora mi CV' } });
    fireEvent.submit(textarea.closest('form')!);
    await waitFor(() => {
      expect(screen.getByText('Respuesta simulada del asistente.')).toBeInTheDocument();
    });
  });

  it('sends a message when a suggestion button is clicked', () => {
    render(<ChatPanelWrapper {...defaultProps} />);
    const btn = screen.getByText(/¿Cómo puedo mejorar la sección de Experiencia/);
    fireEvent.click(btn);
    expect(screen.getAllByText(/¿Cómo puedo mejorar la sección de Experiencia/).length).toBeGreaterThan(1);
  });

  it('does not send a message when input is empty', () => {
    const { container } = render(<ChatPanelWrapper {...defaultProps} />);
    const form = screen.getByPlaceholderText('Pregunta sobre tu CV...').closest('form')!;
    const before = container.querySelectorAll('.chat-message').length;
    fireEvent.submit(form);
    expect(container.querySelectorAll('.chat-message').length).toBe(before);
  });

  it('shows an error message when the API call fails', async () => {
    const { streamChatMessage } = await import('../../api');
    vi.mocked(streamChatMessage).mockRejectedValueOnce(new Error('API error'));

    render(<ChatPanelWrapper {...defaultProps} />);
    const textarea = screen.getByPlaceholderText('Pregunta sobre tu CV...');
    fireEvent.change(textarea, { target: { value: 'pregunta' } });
    fireEvent.submit(textarea.closest('form')!);

    await waitFor(() => {
      expect(screen.getByText(/ha ocurrido un error/)).toBeInTheDocument();
    });
  });
});
