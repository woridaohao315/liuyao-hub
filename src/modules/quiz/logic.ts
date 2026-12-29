import { CATEGORIES, QUESTIONS, STORAGE_KEY, type QuizQuestion } from './data';

export interface PreparedQuestion extends QuizQuestion {
  optionOrder: number[]; // 原选项索引在当前显示中的映射
  displayOptions: string[];
  displayAnswer: number;
}

export interface AnswerRecord {
  questionId: number;
  category: string;
  selectedDisplayIndex: number;
  selectedOriginalIndex: number;
  correctOriginalIndex: number;
  isCorrect: boolean;
  timestamp: number;
}

export interface QuizSession {
  mode: 'unseen' | 'random' | 'wrong' | 'category' | 'book';
  categoryId: string | null;
  modeLabel: string;
  sourceIds: number[];
  limit: number;
  questions: PreparedQuestion[];
  index: number;
  records: Array<AnswerRecord | null>;
  answeredCurrent: boolean;
}

export interface CategoryStat {
  answered: number;
  correct: number;
}

export interface QuizAppState {
  version: number;
  answeredIds: number[];
  wrongIds: number[];
  everWrongIds: number[];
  totalAnswered: number;
  totalCorrect: number;
  categoryStats: Record<string, CategoryStat>;
  savedSession: QuizSession | null;
  updatedAt: number;
}

export function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function prepareQuestion(q: QuizQuestion, rand: () => number = Math.random): PreparedQuestion {
  const order = shuffle([0, 1, 2, 3].slice(0, q.options.length), rand);
  return {
    ...q,
    optionOrder: order,
    displayOptions: order.map((idx) => q.options[idx]),
    displayAnswer: order.indexOf(q.answer),
  };
}

export function buildRound(
  sourceQuestions: readonly QuizQuestion[],
  limit = 20,
  rand: () => number = Math.random,
): PreparedQuestion[] {
  const picked = shuffle(sourceQuestions, rand).slice(0, Math.min(limit, sourceQuestions.length));
  return picked.map((q) => prepareQuestion(q, rand));
}

export function pickSmartRandomRound(
  sourceQuestions: readonly QuizQuestion[],
  state: QuizAppState,
  limit = 20,
  rand: () => number = Math.random,
): PreparedQuestion[] {
  const doneSet = new Set(state.answeredIds);
  const unseen = sourceQuestions.filter((q) => !doneSet.has(q.id));
  const seen = sourceQuestions.filter((q) => doneSet.has(q.id));
  const ordered = shuffle(unseen, rand).concat(shuffle(seen, rand));
  return ordered.slice(0, Math.min(limit, ordered.length)).map((q) => prepareQuestion(q, rand));
}

export function checkAnswer(pq: PreparedQuestion, selectedDisplayIndex: number): AnswerRecord {
  const selectedOriginalIndex = pq.optionOrder[selectedDisplayIndex];
  const isCorrect = selectedDisplayIndex === pq.displayAnswer;
  return {
    questionId: pq.id,
    category: pq.category,
    selectedDisplayIndex,
    selectedOriginalIndex,
    correctOriginalIndex: pq.answer,
    isCorrect,
    timestamp: Date.now(),
  };
}

export function createEmptyState(): QuizAppState {
  const categoryStats: Record<string, CategoryStat> = {};
  for (const cat of CATEGORIES) {
    categoryStats[cat.id] = { answered: 0, correct: 0 };
  }
  return {
    version: 1,
    answeredIds: [],
    wrongIds: [],
    everWrongIds: [],
    totalAnswered: 0,
    totalCorrect: 0,
    categoryStats,
    savedSession: null,
    updatedAt: Date.now(),
  };
}

export function normalizeState(raw: unknown): QuizAppState {
  const base = createEmptyState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<QuizAppState>;
  const validIds = new Set(QUESTIONS.map((q) => q.id));
  const dedupe = (arr: unknown) =>
    Array.isArray(arr)
      ? Array.from(new Set(arr.map((x) => Number(x)).filter((id) => validIds.has(id))))
      : [];

  base.answeredIds = dedupe(obj.answeredIds);
  base.wrongIds = dedupe(obj.wrongIds);
  base.everWrongIds = dedupe(obj.everWrongIds);
  base.totalAnswered = Number.isFinite(Number(obj.totalAnswered)) ? Math.max(0, Number(obj.totalAnswered)) : 0;
  base.totalCorrect = Number.isFinite(Number(obj.totalCorrect)) ? Math.max(0, Number(obj.totalCorrect)) : 0;

  if (obj.categoryStats && typeof obj.categoryStats === 'object') {
    for (const cat of CATEGORIES) {
      const s = obj.categoryStats[cat.id];
      if (s && typeof s === 'object') {
        base.categoryStats[cat.id] = {
          answered: Math.max(0, Number(s.answered) || 0),
          correct: Math.max(0, Number(s.correct) || 0),
        };
      }
    }
  }
  base.savedSession = obj.savedSession && Array.isArray(obj.savedSession.questions) ? obj.savedSession : null;
  base.updatedAt = Number(obj.updatedAt) || Date.now();
  return base;
}

export function getQuestionBuckets(state: QuizAppState, questions: readonly QuizQuestion[] = QUESTIONS) {
  const doneSet = new Set(state.answeredIds);
  const wrongSet = new Set(state.wrongIds);
  const doneIds: number[] = [];
  const unseenIds: number[] = [];
  const wrongIds: number[] = [];

  for (const q of questions) {
    if (doneSet.has(q.id)) doneIds.push(q.id);
    else unseenIds.push(q.id);
    if (wrongSet.has(q.id)) wrongIds.push(q.id);
  }
  return { total: questions.length, doneIds, unseenIds, wrongIds };
}

export function applyRecordToState(state: QuizAppState, record: AnswerRecord): QuizAppState {
  const answeredSet = new Set(state.answeredIds);
  answeredSet.add(record.questionId);

  const wrongSet = new Set(state.wrongIds);
  const everWrongSet = new Set(state.everWrongIds);
  if (record.isCorrect) {
    wrongSet.delete(record.questionId);
  } else {
    wrongSet.add(record.questionId);
    everWrongSet.add(record.questionId);
  }

  const prevCat = state.categoryStats[record.category] ?? { answered: 0, correct: 0 };
  return {
    ...state,
    answeredIds: Array.from(answeredSet),
    wrongIds: Array.from(wrongSet),
    everWrongIds: Array.from(everWrongSet),
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (record.isCorrect ? 1 : 0),
    categoryStats: {
      ...state.categoryStats,
      [record.category]: {
        answered: prevCat.answered + 1,
        correct: prevCat.correct + (record.isCorrect ? 1 : 0),
      },
    },
    updatedAt: Date.now(),
  };
}

export function loadQuizState(): { state: QuizAppState; storageAvailable: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: createEmptyState(), storageAvailable: true };
    return { state: normalizeState(JSON.parse(raw)), storageAvailable: true };
  } catch {
    return { state: createEmptyState(), storageAvailable: false };
  }
}

export function saveQuizState(state: QuizAppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function summarizeSession(session: QuizSession) {
  const total = session.questions.length;
  const answeredRecords = session.records.filter((r): r is AnswerRecord => r !== null);
  const correct = answeredRecords.filter((r) => r.isCorrect).length;
  const wrongRecords = answeredRecords.filter((r) => !r.isCorrect);
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const byCat: Record<string, { answered: number; correct: number }> = {};
  for (const r of answeredRecords) {
    byCat[r.category] = byCat[r.category] ?? { answered: 0, correct: 0 };
    byCat[r.category].answered += 1;
    if (r.isCorrect) byCat[r.category].correct += 1;
  }

  return { total, answered: answeredRecords.length, correct, wrongRecords, scorePct, byCat };
}
