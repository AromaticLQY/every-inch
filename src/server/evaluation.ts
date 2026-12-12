import type { CandidateSummary, EvaluationReport, EvaluationRun, EvaluationSuite } from '../lib/domain.ts';
import { publicAssetValid } from './assets.ts';
import { db, parse } from './db.ts';
import { assert } from './errors.ts';
import { getSuite, hash } from './repository.ts';
import { publicRun, publicSuite } from './publication.ts';
export function validateWeights(suite: EvaluationSuite) { assert(suite.dimensions.length > 0 && new Set(suite.dimensions.map(d => d.id)).size === suite.dimensions.length, 422, 'INVALID_DIMENSIONS', '评分维度不能为空或重复。'); assert(suite.dimensions.every(d => Number.isFinite(d.weight) && d.weight > 0) && Math.abs(suite.dimensions.reduce((sum, d) => sum + d.weight, 0) - 100) < .0001, 422, 'INVALID_WEIGHTS', '权重须为正数且合计 100%。'); }
export function scoreRun(suite: EvaluationSuite, run: EvaluationRun): {
    score: number | null;
    coverage: number;
    reason: string;
} { validateWeights(suite); if (run.executionStatus !== 'succeeded')
    return { score: null, coverage: 0, reason: 'execution_not_successful' }; if (run.suiteId !== suite.id || run.suiteVersion !== suite.version)
    return { score: null, coverage: 0, reason: 'protocol_mismatch' }; const dimensions = suite.dimensions; let covered = 0, total = 0; for (const d of dimensions) {
    const s = run.scores[d.id];
    if (s?.value !== null && s?.value !== undefined && Number.isFinite(s.value) && s.value >= 0 && s.value <= 5 && s.evidence.trim().length >= 3) {
        covered += d.weight;
        total += s.value / 5 * d.weight;
    }
} if (run.gateStatus === 'fail')
    return { score: null, coverage: covered, reason: 'hard_gate_failed' }; if (run.gateStatus !== 'pass' || suite.gates.some(g => run.gates[g.id] !== 'pass'))
    return { score: null, coverage: covered, reason: 'gates_unconfirmed' }; if (Math.abs(covered - 100) > .0001)
    return { score: null, coverage: covered, reason: 'missing_scores' }; if (run.cost !== null && run.cost > suite.maxCost)
    return { score: null, coverage: covered, reason: 'budget_exceeded' }; if (run.elapsedMs !== null && run.elapsedMs > suite.maxMinutes * 60000)
    return { score: null, coverage: covered, reason: 'time_limit_exceeded' }; if (run.reviewStatus !== 'confirmed')
    return { score: null, coverage: covered, reason: 'awaiting_review' }; if (!run.evidenceIds.length)
    return { score: null, coverage: covered, reason: 'missing_evidence' }; return { score: Math.round(total * 100) / 100, coverage: covered, reason: 'complete' }; }
export function summarizeCandidate(suite: EvaluationSuite, candidateId: string, runs: EvaluationRun[], environment: 'live' | 'fixture' = 'live'): CandidateSummary { const rows = runs.filter(r => r.suiteId === suite.id && r.suiteVersion === suite.version && r.candidateId === candidateId && r.environment === environment && (environment === 'fixture' ? r.origin === 'demo_fixture' : r.origin === 'first_party_test')); const reviewed = rows.filter(r => r.reviewStatus === 'confirmed'); const scored = reviewed.map(r => scoreRun(suite, r)); const uniqueCases = new Set(reviewed.map(r => r.caseId)).size; const fullyCovered = suite.cases.every(c => new Set(reviewed.filter(r => r.caseId === c.id).map(r => r.repetition)).size >= suite.repetitions); const gate = reviewed.some(r => r.gateStatus === 'fail') ? 'fail' : reviewed.length && reviewed.every(r => r.gateStatus === 'pass') ? 'pass' : 'unknown'; const allScores = reviewed.length > 0 && scored.every(s => s.score !== null); let reason = 'not_tested'; if (rows.length && !reviewed.length)
    reason = 'awaiting_review';
else if (gate === 'fail')
    reason = 'hard_gate_failed';
else if (reviewed.length && !fullyCovered)
    reason = 'insufficient_cases_or_repetitions';
else if (reviewed.length && !allScores)
    reason = scored.find(s => s.score === null)?.reason ?? 'missing_scores';
else if (reviewed.length && allScores)
    reason = 'complete'; const totalScore = reason === 'complete' ? Math.round(scored.reduce((sum, s) => sum + s.score!, 0) / scored.length * 100) / 100 : null; return { candidateId, uniqueCases, validRuns: reviewed.length, totalRuns: rows.length, passedRuns: reviewed.filter(r => r.gateStatus === 'pass').length, gateStatus: gate, reviewStatus: reviewed.length === rows.length && rows.length > 0 ? 'confirmed' : 'pending', scoreCoverage: scored.length ? Math.min(...scored.map(s => s.coverage)) : 0, totalScore, evidenceOrigin: rows.length ? rows[0].origin : null, evidenceIds: [...new Set(reviewed.flatMap(r => r.evidenceIds))], reason }; }
export function getEvaluationReport(id: string, environment: 'live' | 'fixture' = 'live'): EvaluationReport {
    const suite = getSuite(id);
    assert(suite, 404, 'NOT_FOUND', '评测协议不存在。');
    validateWeights(suite);
    const all = db().prepare('SELECT body FROM eval_runs WHERE suite_id=? AND suite_version=? AND environment=?').all(suite.id, suite.version, environment).map(r => parse<EvaluationRun>(r)!).filter(r => r.reviewStatus !== 'rejected' && (environment === 'fixture' ? r.origin === 'demo_fixture' : r.origin === 'first_party_test'));
    const runs = all.filter(r => r.reviewStatus === 'confirmed' && r.evidenceIds.length > 0 && r.evidenceIds.every(publicAssetValid));
    const publicIds = new Set(runs.map(r => r.id));
    // Counts can say "awaiting review" without exposing drafts, outputs, private asset IDs or operator identities.
    const pendingCounts = all.filter(r => r.reviewStatus === 'pending').map(r => ({...r, output:'',scores:{},evidenceIds:[],operatorId:'private',reviewerId:null}));
    const candidates = suite.candidates.map(c => summarizeCandidate(suite, c.id, [...runs,...pendingCounts], environment));
    for(const candidate of candidates) if(all.some(r => r.candidateId === candidate.candidateId && r.reviewStatus === 'confirmed' && !publicIds.has(r.id))) {
        candidate.totalScore=null; candidate.reason='evidence_unavailable'; candidate.gateStatus='unknown';
    }
    const comparable = candidates.filter(c => c.totalScore !== null).length >= 2;
    return { suite:publicSuite(suite), protocolHash: hash(suite), candidates, runs: runs.map(publicRun), comparable, reason: comparable ? 'same_protocol' : 'insufficient_evidence' };
}

export function compareReport(id: string, ids: string[], environment: 'live' | 'fixture' = 'live') { assert(ids.length >= 2 && ids.length <= 4 && new Set(ids).size === ids.length, 422, 'TARGET_COUNT', '请选择同一协议下二至四个不同对象。'); const report = getEvaluationReport(id, environment); assert(ids.every(id => report.suite.candidates.some(c => c.id === id)), 422, 'PROTOCOL_MISMATCH', '参评对象不属于同一评测协议。'); return { ...report, candidates: report.candidates.filter(c => ids.includes(c.candidateId)), runs: report.runs.filter(r => ids.includes(r.candidateId)), comparable: ids.every(id => report.candidates.find(c => c.candidateId === id)?.totalScore !== null) }; }
