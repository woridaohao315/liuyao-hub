export interface LessonItem {
  idx: string;
  title: string;
  point: string;
}

export interface PipelineStep {
  num: string;
  name: string;
  tip: string;
  target: string;
}

export const PIPELINE_STEPS: readonly PipelineStep[] = [
  { num: '第一步', name: '起卦', tip: '排盘实战', target: 'paipan' },
  { num: '第二步', name: '定宫纳甲', tip: '装卦模型', target: 'model' },
  { num: '第三步', name: '六亲世应', tip: '装卦模型', target: 'model' },
  { num: '第四步', name: '取用神', tip: '排盘实战', target: 'paipan' },
  { num: '第五步', name: '旺衰', tip: '3D 图鉴', target: 'wangshuai' },
  { num: '第六步', name: '动变', tip: '合冲推拉', target: 'wangshuai' },
  { num: '第七步', name: '六神', tip: '排盘象意', target: 'paipan' },
  { num: '第八步', name: '应期', tip: '题库复盘', target: 'quiz' },
];

export const TEN_LESSONS: readonly LessonItem[] = [
  { idx: '一课', title: '阴阳八卦', point: '乾坤震巽坎离艮兑，阴阳消长立卦象基石。' },
  { idx: '二课', title: '起卦动变', point: '三钱摇卦定老少，老阴老阳发动化出变卦。' },
  { idx: '三课', title: '五行六亲', point: '以卦宫五行为我，生克排定父母兄孙财官。' },
  { idx: '四课', title: '干支合冲', point: '十干十二支相生相克，六合拉住、六冲推开。' },
  { idx: '五课', title: '旺衰基础', point: '依月建定四时令气，辨旺相休囚死五级强弱。' },
  { idx: '六课', title: '纳甲世应八宫与用神', point: '定八宫安世应纳干支，按所问之事锚定用神。' },
  { idx: '七课', title: '旺衰细化（空亡月破墓绝合冲）', point: '辨真空假空、月破真破、入墓开库绝地与暗动合绊。' },
  { idx: '八课', title: '动变生克（原忌仇回头化进退）', point: '厘清原神忌神仇神，察回头生克与化进化退之势。' },
  { idx: '九课', title: '六神', point: '随日干配青龙朱雀勾陈腾蛇白虎玄武，增补象意。' },
  { idx: '十课', title: '应期与实战复盘', point: '值临冲合出空开库断应期，沉淀卦例复盘校验。' },
];
