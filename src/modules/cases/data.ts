export type CaseSource = '自断练习' | '增删卜易';
export type CaseStudyStatus = '待验' | '已验' | '研读';

export interface StudyCaseItem {
  id: string;
  code: string; // 如 001 / 002
  source: CaseSource;
  question: string;
  /** 公历 datetime-local 格式（用于调用核心排盘算法计算） */
  castDate: string;
  /** 可选干支或补充时间描述 */
  timeNote?: string;
  /** 初爻 → 上爻（6老阴 7少阳 8少阴 9老阳） */
  yaoValues: [number, number, number, number, number, number];
  yongShen: string;
  verdict: string;
  commentary: string;
  criteria: string;
  status: CaseStudyStatus;
  tags: readonly string[];
}

export const CASE_SOURCES: readonly CaseSource[] = ['自断练习', '增删卜易'];
export const CASE_STATUSES: readonly CaseStudyStatus[] = ['待验', '已验', '研读'];

/**
 * 卦例研读数据（后续《增删卜易》每日三卦直接在此数组追加即可）
 */
export const STUDY_CASES: readonly StudyCaseItem[] = [
  {
    id: 'case-001',
    code: '001',
    source: '自断练习',
    question: '学六爻能不能坚持',
    castDate: '2026-12-28T12:00',
    yaoValues: [8, 6, 7, 8, 8, 8],
    yongShen: '父母',
    verdict: '靠兴趣不靠压力，2027-03-28三月验证',
    commentary: '兑宫五世，世在五爻应在二爻。父母两现（初爻辰土、四爻丑土），取有气之四爻丑土为主用；兴趣引动则持久，压力硬逼反而易懈。',
    criteria: '以 2027-03-28（满三个月）时是否仍在持续学习与复盘卦例为准。',
    status: '待验',
    tags: ['首卦', '父母两现', '学习复盘'],
  },
  {
    id: 'case-002',
    code: '002',
    source: '自断练习',
    question: '为什么这个人要开车撞人行横道的行人（练习卦）',
    castDate: '2026-12-28T14:47',
    yaoValues: [8, 7, 9, 7, 9, 9],
    yongShen: '官鬼',
    verdict: '象意偏失控祸端；动机类为六爻弱项，练习断不作事实。',
    commentary: '应爻官鬼午火临白虎、月破日冲，象意偏失控祸端；外卦伏吟主纠结想不开。真实原因以警方通报为准。',
    criteria: '以官方警方通报为准，仅作象意解读练习，不作事实定性。',
    status: '待验',
    tags: ['月破日冲', '白虎', '外卦伏吟'],
  },
  {
    id: 'case-003',
    code: '003',
    source: '自断练习',
    question: '明年几月份会被裁员（实战练习）',
    castDate: '2026-12-29T10:00',
    yaoValues: [7, 7, 7, 8, 8, 7],
    yongShen: '官鬼',
    verdict: '近期无裁员象职位稳，压力窗口在2027申酉月。',
    commentary: '官鬼寅木持世相旺无空破，原神妻财子水两现当旺，忌神子孙金不上卦且旬空。练习断不作现实决策依据。',
    criteria: '关注 2027 年申酉月（农历七、八月）职场变动与压力窗口，届时复盘验证。',
    status: '待验',
    tags: ['静卦', '官鬼持世', '职场应期'],
  },
  {
    id: 'case-004',
    code: '004',
    source: '自断练习',
    question: '我是不是A型血（练习）',
    castDate: '2026-12-29T14:00',
    yaoValues: [6, 7, 7, 8, 6, 7],
    yongShen: '官鬼',
    verdict: '生泄并存倾向是A型但把握低，待查体检报告验证。',
    commentary: '世爻官鬼酉金休假空，原神丑土动生金但力弱，子水旺动泄金化火回头克。血型无标准分类占法，未实证不算应验。',
    criteria: '以体检报告或献血证记载的真实血型结果核验，未实证前记为待验。',
    status: '待验',
    tags: ['假空', '生泄并存', '回头克'],
  },
];
