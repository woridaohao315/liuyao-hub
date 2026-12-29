import { describe, expect, it } from 'vitest';
import { CATEGORIES, QUESTIONS, REFERENCE_DATA } from '../src/modules/quiz/data';
import {
  applyRecordToState,
  buildRound,
  checkAnswer,
  createEmptyState,
  getQuestionBuckets,
  normalizeState,
  pickSmartRandomRound,
  prepareQuestion,
  summarizeSession,
} from '../src/modules/quiz/logic';

describe('题库数据与结构（60 题六类各 10 题）', () => {
  it('含 6 个分类与 60 道不重复题目，每类恰好 10 题', () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(QUESTIONS).toHaveLength(60);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(60);

    for (const cat of CATEGORIES) {
      const list = QUESTIONS.filter((q) => q.category === cat.id);
      expect(list).toHaveLength(10);
    }
  });

  it('每道题含 4 个非空选项、合法答案索引与解析', () => {
    for (const q of QUESTIONS) {
      expect(q.question.trim().length).toBeGreaterThan(0);
      expect(q.options).toHaveLength(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
    }
    expect(REFERENCE_DATA.dishanqian.palace).toBe('兑宫五世');
  });
});

describe('题库判分、组卷与状态逻辑', () => {
  it('prepareQuestion 洗牌后 displayAnswer 仍指向原正解文本', () => {
    const q = QUESTIONS[0];
    const pq = prepareQuestion(q, () => 0.37);
    expect(pq.displayOptions[pq.displayAnswer]).toBe(q.options[q.answer]);
  });

  it('checkAnswer 与 applyRecordToState 正确维护已做/错题/分类统计', () => {
    const q = QUESTIONS[0];
    const pq = prepareQuestion(q, () => 0.1);
    const wrongIdx = (pq.displayAnswer + 1) % 4;
    const wrongRec = checkAnswer(pq, wrongIdx);
    expect(wrongRec.isCorrect).toBe(false);

    let state = applyRecordToState(createEmptyState(), wrongRec);
    let b = getQuestionBuckets(state);
    expect(b.doneIds).toContain(q.id);
    expect(b.wrongIds).toContain(q.id);

    const okRec = checkAnswer(pq, pq.displayAnswer);
    expect(okRec.isCorrect).toBe(true);
    state = applyRecordToState(state, okRec);
    b = getQuestionBuckets(state);
    expect(b.wrongIds).not.toContain(q.id);
    expect(state.everWrongIds).toContain(q.id);
    expect(state.totalAnswered).toBe(2);
    expect(state.totalCorrect).toBe(1);
  });

  it('buildRound / pickSmartRandomRound 优先未做题且长度准确', () => {
    const round = buildRound(QUESTIONS, 20, () => 0.5);
    expect(round).toHaveLength(20);

    const state = normalizeState({ answeredIds: QUESTIONS.slice(0, 50).map((q) => q.id) });
    const smart = pickSmartRandomRound(QUESTIONS, state, 10, () => 0.2);
    expect(smart).toHaveLength(10);
    const answeredSet = new Set(state.answeredIds);
    expect(smart.every((q) => !answeredSet.has(q.id))).toBe(true);

    const summary = summarizeSession({
      mode: 'random',
      categoryId: null,
      modeLabel: '测试',
      sourceIds: smart.map((q) => q.id),
      limit: 10,
      questions: smart,
      index: 0,
      records: smart.map((q) => checkAnswer(q, q.displayAnswer)),
      answeredCurrent: true,
    });
    expect(summary.scorePct).toBe(100);
  });
});
