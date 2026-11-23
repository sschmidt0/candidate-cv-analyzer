from app.models.candidate import CompetitivenessLevel, MatchScoreBreakdown
from app.services.candidate_analysis import _recalculate_match_score
from tests.conftest import fake_analysis


def _with_breakdown(scores: dict[str, int]):
    result = fake_analysis(0)
    result.matchScoreBreakdown = [
        MatchScoreBreakdown(category=category, score=score, comment="")
        for category, score in scores.items()
    ]
    return result


def test_match_score_is_weighted_average():
    result = _recalculate_match_score(_with_breakdown({
        "Experiencia relevante": 80,
        "Habilidades y tecnologías": 60,
        "Formación y certificaciones": 50,
        "Presentación y formato": 90,
    }))
    assert result.matchScore == round(80 * 0.3 + 60 * 0.3 + 50 * 0.2 + 90 * 0.2)


def test_pre_weighted_scores_are_scaled_back():
    result = _recalculate_match_score(_with_breakdown({
        "Experiencia relevante": 24,
        "Habilidades y tecnologías": 18,
        "Formación y certificaciones": 10,
        "Presentación y formato": 18,
    }))
    assert [item.score for item in result.matchScoreBreakdown] == [80, 60, 50, 90]


def test_high_competitiveness_lifts_score_to_65():
    result = _with_breakdown({"Experiencia relevante": 40})
    result.competitiveness = CompetitivenessLevel(level="alto", summary="")
    assert _recalculate_match_score(result).matchScore == 65
