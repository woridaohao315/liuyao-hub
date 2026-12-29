import { calculateLiuyao, toLiuyaoCanonicalText } from '../../src/modules/paipan/core/domains/liuyao/index.js';

const r = await calculateLiuyao({
  question: '我能坚持学六爻吗',
  yongShenTargets: ['父母'],
  method: 'coins',
  yaoValues: [8, 6, 7, 8, 8, 8],
  date: '2026-12-28T12:00',
  timezone: 'Asia/Shanghai',
});
console.log(JSON.stringify({
  hexagramName: r.hexagramName, gong: r.hexagramGong, element: r.hexagramElement,
  changed: r.changedHexagramName, changedGong: r.changedHexagramGong,
  ganZhi: r.ganZhiTime, kongWang: r.kongWang,
  yaos: r.fullYaos.map(y => ({
    pos: y.position, type: y.type, changing: y.isChanging, liuShen: y.liuShen,
    liuQin: y.liuQin, naJia: y.naJia, wuXing: y.wuXing, shi: y.isShiYao, ying: y.isYingYao,
    movement: y.movementLabel, kong: y.kongWangState, strength: y.strength,
    changed: y.changedYao, fuShen: y.fuShen, shenSha: y.shenSha,
  })),
  yongShen: r.yongShen,
  timeRecs: r.timeRecommendations,
  nuclear: r.nuclearHexagram?.name, opposite: r.oppositeHexagram?.name, reversed: r.reversedHexagram?.name,
  warnings: r.warnings,
}, null, 1));
console.log('===== canonical text =====');
console.log(toLiuyaoCanonicalText(r));
