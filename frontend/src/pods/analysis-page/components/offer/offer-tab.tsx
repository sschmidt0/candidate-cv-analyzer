import {
    AlertTriangle,
    Briefcase,
    CheckCircle2,
    Lightbulb,
    MessageSquare,
    Search,
    Shield,
    Tag,
    XCircle,
} from 'lucide-react';
import type { AnalysisResult } from '../../../../types';
import '../analysis-view.css';

const WEIGHT_LABELS: Record<string, string> = {
    'Experiencia relevante': '30%',
    'Habilidades y tecnologías': '30%',
    'Formación y certificaciones': '20%',
    'Presentación y formato': '20%',
};

export interface OfferTabProps {
    result: AnalysisResult;
    jobText: string;
}

export const OfferTab: React.FC<OfferTabProps> = ({ result, jobText }) => {
    const hasOffer = jobText.trim().length > 0;

    return (
        <>
            {!hasOffer && (
                <div className="analysis__no-offer-note">
                    <Briefcase size={18} />
                    <p>No se proporcionó oferta de empleo. La puntuación refleja la solidez general del CV.</p>
                </div>
            )}

            {/* Score Breakdown */}
            {result.matchScoreBreakdown.length > 0 && (
                <section id="desglose" className="analysis__anchor">
                <div className="analysis__card">
                    <div className="analysis__card-header">
                        <Briefcase size={20} />
                        <h3>Desglose de la puntuación</h3>
                    </div>
                    <div className="analysis__score-breakdown">
                        {result.matchScoreBreakdown.map((item) => (
                            <div key={item.category} className="analysis__breakdown-item">
                                <div className="analysis__breakdown-header">
                                    <span className="analysis__breakdown-name">
                                        {item.category}
                                        <span className="analysis__breakdown-weight">{WEIGHT_LABELS[item.category]}</span>
                                    </span>
                                    <span className="analysis__breakdown-value">{item.score}/100</span>
                                </div>
                                <div className="analysis__breakdown-bar">
                                    <div
                                        className={`analysis__breakdown-fill ${item.score >= 70 ? 'analysis__breakdown-fill--high' : item.score >= 40 ? 'analysis__breakdown-fill--mid' : 'analysis__breakdown-fill--low'}`}
                                        style={{ width: `${item.score}%` }}
                                    />
                                </div>
                                <p className="analysis__breakdown-comment">{item.comment}</p>
                            </div>
                        ))}
                    </div>
                </div>
                </section>
            )}

            {/* Keywords */}
            <section id="palabras-clave" className="analysis__anchor">
            <div className="analysis__card">
                <div className="analysis__card-header">
                    <Tag size={20} />
                    <h3>{hasOffer ? 'Palabras clave de la oferta' : 'Palabras clave del CV'}</h3>
                </div>
                {hasOffer && (
                    <p className="analysis__keywords-legend">
                        <CheckCircle2 size={13} className="analysis__icon--success" /> Presente en tu CV &nbsp;·&nbsp;
                        <XCircle size={13} className="analysis__icon--danger" /> Ausente en tu CV
                    </p>
                )}
                <div className="analysis__keywords">
                    {result.keywords.map((kw) => (
                        <span
                            key={kw.word}
                            className={`analysis__keyword ${kw.found ? 'analysis__keyword--found' : 'analysis__keyword--missing'}`}
                        >
                            {kw.found ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                            {kw.word}
                        </span>
                    ))}
                </div>
            </div>
            </section>

            {/* Competitiveness Level */}
            {hasOffer && result.competitiveness && (
                <section id="competitividad" className="analysis__anchor">
                <div className={`analysis__card analysis__competitiveness analysis__competitiveness--${result.competitiveness.level}`}>
                    <div className="analysis__card-header">
                        <Shield size={20} />
                        <h3>Nivel de competitividad</h3>
                        <span className={`analysis__competitiveness-badge analysis__competitiveness-badge--${result.competitiveness.level}`}>
                            {result.competitiveness.level === 'alto' ? 'Alto' : result.competitiveness.level === 'medio' ? 'Medio' : 'Bajo'}
                        </span>
                    </div>
                    <p className="analysis__competitiveness-summary">{result.competitiveness.summary}</p>
                </div>
                </section>
            )}

            {/* Gap Analysis */}
            {hasOffer && result.gapAnalysis.length > 0 && (
                <section id="brechas" className="analysis__anchor">
                <div className="analysis__card">
                    <div className="analysis__card-header">
                        <Search size={20} />
                        <h3>Análisis de brechas</h3>
                    </div>
                    <p className="analysis__gap-legend">
                        <CheckCircle2 size={13} className="analysis__icon--success" /> Cumple &nbsp;·&nbsp;
                        <AlertTriangle size={13} className="analysis__icon--warning" /> Parcial &nbsp;·&nbsp;
                        <XCircle size={13} className="analysis__icon--danger" /> No cumple
                    </p>
                    <div className="analysis__gap-list">
                        {result.gapAnalysis.map((gap, i) => (
                            <div key={i} className={`analysis__gap-item analysis__gap-item--${gap.status === 'cumple' ? 'met' : gap.status === 'parcial' ? 'partial' : 'unmet'}`}>
                                <div className="analysis__gap-header">
                                    {gap.status === 'cumple' ? <CheckCircle2 size={16} className="analysis__icon--success" /> : gap.status === 'parcial' ? <AlertTriangle size={16} className="analysis__icon--warning" /> : <XCircle size={16} className="analysis__icon--danger" />}
                                    <strong>{gap.requirement}</strong>
                                </div>
                                <p className="analysis__gap-detail">{gap.detail}</p>
                                <p className="analysis__gap-advice">
                                    <Lightbulb size={13} />
                                    {gap.advice}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
                </section>
            )}

            {/* Offer Suggestions */}
            {hasOffer && result.offerSuggestions.length > 0 && (
                <section id="adaptar" className="analysis__anchor">
                <div className="analysis__card">
                    <div className="analysis__card-header">
                        <Lightbulb size={20} />
                        <h3>Cómo adaptar tu CV a esta oferta</h3>
                    </div>
                    <ol className="analysis__suggestions">
                        {result.offerSuggestions.map((s, i) => (
                            <li key={i}>{s}</li>
                        ))}
                    </ol>
                </div>
                </section>
            )}

            {/* Interview Questions */}
            <section id="entrevista" className="analysis__anchor">
            <div className="analysis__card">
                <div className="analysis__card-header">
                    <MessageSquare size={20} />
                    <h3>Posibles preguntas de entrevista</h3>
                </div>
                <ol className="analysis__questions">
                    {result.interviewQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                    ))}
                </ol>
            </div>
            </section>
        </>
    )
}
