import { calculateLiuyao } from '../../src/modules/paipan/core/domains/liuyao/index.js';
import { createHash } from '../../src/modules/paipan/core/shims/crypto.js';

function eq(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) {
    throw new Error(`FAIL ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
  console.log(`ok ${label} = ${JSON.stringify(actual)}`);
}

// SHA-256 shim 与 Node crypto 等价（标准测试向量）
eq(createHash('sha256').update('abc').digest('hex'),
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256 shim abc');
eq(createHash('sha256').update('').digest('hex'),
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'sha256 shim empty');

// 卦1：用户首卦 2026-12-28，yaoValues 初→上 [8,6,7,8,8,8]，用神父母
const r1 = await calculateLiuyao({
  question: '我能坚持学六爻吗', yongShenTargets: ['父母'], method: 'coins',
  yaoValues: [8, 6, 7, 8, 8, 8], date: '2026-12-28T12:00', timezone: 'Asia/Shanghai',
});
eq(r1.hexagramName, '地山谦', '首卦本卦');
eq(r1.changedHexagramName, '地风升', '首卦变卦');
eq(r1.hexagramGong, '兑', '首卦宫');
eq(r1.fullYaos.find((y) => y.isShiYao)?.position, 5, '首卦世爻位');
eq(r1.fullYaos.find((y) => y.isYingYao)?.position, 2, '首卦应爻位');
eq(r1.yongShen[0].selected.position, 4, '父母主用爻位');
eq(r1.yongShen[0].selected.naJia, '丑', '父母主用纳甲');
eq(r1.yongShen[0].candidates[0]?.position, 1, '父母同类爻位');
eq(r1.yongShen[0].candidates[0]?.naJia, '辰', '父母同类纳甲');
console.log('首卦取用判据:', r1.yongShen[0].selectionNote);
console.log('首卦干支:', JSON.stringify(r1.ganZhiTime), '旬空:', r1.kongWang.kongDizhi.join(''));
console.log('首卦应期:', JSON.stringify(r1.timeRecommendations));

// 卦2：全静卦 乾为天
const r2 = await calculateLiuyao({
  question: '测试静卦', yongShenTargets: ['官鬼'], method: 'coins',
  yaoValues: [7, 7, 7, 7, 7, 7], date: '2026-12-29T09:00', timezone: 'Asia/Shanghai',
});
eq(r2.hexagramName, '乾为天', '静卦本卦');
eq(r2.changedHexagramName ?? null, null, '静卦无变卦');
eq(r2.fullYaos.some((y) => y.isChanging), false, '静卦无动爻');

// 卦3：多动爻（六爻全动）水泽节 → 火山旅
const r3 = await calculateLiuyao({
  question: '测试多动', yongShenTargets: ['妻财'], method: 'coins',
  yaoValues: [9, 9, 6, 6, 9, 6], date: '2026-12-29T09:00', timezone: 'Asia/Shanghai',
});
eq(r3.hexagramName, '水泽节', '多动本卦');
eq(r3.changedHexagramName, '火山旅', '多动变卦');
eq(r3.fullYaos.filter((y) => y.isChanging).length, 6, '多动动爻数');

// 时间起卦不报错
const r4 = await calculateLiuyao({
  question: '测试时间起卦', yongShenTargets: ['子孙'], method: 'time',
  date: '2026-12-29T09:08', timezone: 'Asia/Shanghai',
});
console.log('ok 时间起卦 =', r4.hexagramName, '→', r4.changedHexagramName || '静卦');

console.log('ALL CORE TESTS PASSED');
