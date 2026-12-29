import { DI_ZHI, TIAN_GAN } from '../core/data/ganzhi.js';
import { calculateGanZhiTime, getKongWang } from '../core/domains/liuyao/calculate.js';
import type { DiZhi, TianGan } from '../core/domains/shared/types.js';

export interface FourPillarsStrings {
  year: string;
  month: string;
  day: string;
  hour: string;
}

export interface FourPillarsInfo extends FourPillarsStrings {
  xun: string;
  kongZhi: [DiZhi, DiZhi];
  summary: string; // 例如：丙午年 · 庚子月 · 丙子日 · 甲午时
  kongSummary: string; // 例如：甲戌旬 空申酉
}

export type ResolveResult =
  | { ok: true; castDate: string; date: Date; info: FourPillarsInfo }
  | { ok: false; reason: string };

/** 六十甲子完整有序列表 */
export const SIXTY_JIAZI: readonly string[] = Array.from({ length: 60 }, (_, i) => {
  return `${TIAN_GAN[i % 10]}${DI_ZHI[i % 12]}`;
});

/** 时辰地支对应代表时刻（避开整点交界） */
const HOUR_ZHI_TO_REP_HOUR: Record<DiZhi, number> = {
  子: 0,
  丑: 2,
  寅: 4,
  卯: 6,
  辰: 8,
  巳: 10,
  午: 12,
  未: 14,
  申: 16,
  酉: 18,
  戌: 20,
  亥: 22,
};

/** 月支对应公历近似月份（1-indexed） */
const MONTH_ZHI_TO_APPROX_MONTH: Record<DiZhi, number> = {
  寅: 2,
  卯: 3,
  辰: 4,
  巳: 5,
  午: 6,
  未: 7,
  申: 8,
  酉: 9,
  戌: 10,
  亥: 11,
  子: 12,
  丑: 1,
};

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDatetimeLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** 解析 datetime-local 字符串为本地 Date */
export function parseDatetimeLocal(str: string): Date | null {
  if (!str) return null;
  const m = str.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] || '0'));
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/** 从公历 Date 计算完整四柱与日旬空（直接复用排盘核心 calculateGanZhiTime） */
export function getFourPillarsInfoFromDate(date: Date): FourPillarsInfo {
  const gz = calculateGanZhiTime(date);
  const kw = getKongWang(gz.day.gan, gz.day.zhi);
  const year = `${gz.year.gan}${gz.year.zhi}`;
  const month = `${gz.month.gan}${gz.month.zhi}`;
  const day = `${gz.day.gan}${gz.day.zhi}`;
  const hour = `${gz.hour.gan}${gz.hour.zhi}`;
  return {
    year,
    month,
    day,
    hour,
    xun: kw.xun,
    kongZhi: kw.kongDizhi,
    summary: `${year} · ${month} · ${day} · ${hour}`,
    kongSummary: `${kw.xun} 空${kw.kongDizhi[0]}${kw.kongDizhi[1]}`,
  };
}

/** 从 datetime-local 字符串计算四柱与旬空 */
export function getFourPillarsInfoFromDatetimeLocal(str: string): FourPillarsInfo | null {
  const d = parseDatetimeLocal(str);
  if (!d) return null;
  try {
    return getFourPillarsInfoFromDate(d);
  } catch {
    return null;
  }
}

/** 五虎遁：根据年干推算该年 12 个合法月干支（寅月起至丑月） */
export function getValidMonthPillarsForYearGan(yearGan: string): string[] {
  const yIdx = TIAN_GAN.indexOf(yearGan as TianGan);
  if (yIdx < 0) return [...SIXTY_JIAZI];
  // 甲己丙作首，乙庚戊为头，丙辛寻庚起，丁壬壬位流，戊癸甲寅求
  const startGanIdx = ((yIdx % 5) * 2 + 2) % 10;
  const orderZhi: DiZhi[] = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];
  return orderZhi.map((z, offset) => `${TIAN_GAN[(startGanIdx + offset) % 10]}${z}`);
}

/** 五鼠遁：根据日干推算该日 12 个合法时干支（子时起至亥时） */
export function getValidHourPillarsForDayGan(dayGan: string): string[] {
  const dIdx = TIAN_GAN.indexOf(dayGan as TianGan);
  if (dIdx < 0) return [...SIXTY_JIAZI];
  // 甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸何方发，壬子是真途
  const startGanIdx = ((dIdx % 5) * 2) % 10;
  return DI_ZHI.map((z, offset) => `${TIAN_GAN[(startGanIdx + offset) % 10]}${z}`);
}

/**
 * 四柱干支反查公历时刻：
 * 严格使用排盘核心 calculateGanZhiTime(date) 逐项比对，
 * 默认以 preferredYear 为中心在 ±65 年范围内搜索最近匹配。
 */
export function resolveDateFromFourPillars(
  pillars: FourPillarsStrings,
  preferredYear: number = new Date().getFullYear(),
): ResolveResult {
  const { year, month, day, hour } = pillars;
  if (
    !SIXTY_JIAZI.includes(year) ||
    !SIXTY_JIAZI.includes(month) ||
    !SIXTY_JIAZI.includes(day) ||
    !SIXTY_JIAZI.includes(hour)
  ) {
    return { ok: false, reason: '请完整选择合法的六十甲子年、月、日、时干支。' };
  }

  // 快速给出明确的遁法冲突提示
  const validMonths = getValidMonthPillarsForYearGan(year[0]);
  if (!validMonths.includes(month)) {
    return {
      ok: false,
      reason: `「${year}年」配「${month}月」不合五虎遁（${year}年该月应为${validMonths.find((p) => p[1] === month[1]) ?? '其他干支'}），请核对年月干支。`,
    };
  }
  const validHours = getValidHourPillarsForDayGan(day[0]);
  if (!validHours.includes(hour)) {
    return {
      ok: false,
      reason: `「${day}日」配「${hour}时」不合五鼠遁（${day}日${hour[1]}时应为${validHours.find((p) => p[1] === hour[1]) ?? '其他干支'}），请核对日时干支。`,
    };
  }

  const targetMonthZhi = month[1] as DiZhi;
  const targetHourZhi = hour[1] as DiZhi;
  const repHour = HOUR_ZHI_TO_REP_HOUR[targetHourZhi];
  const approxMonth = MONTH_ZHI_TO_APPROX_MONTH[targetMonthZhi];

  // 生成距离 preferredYear 由近及远的偏移序列
  const maxSpan = 65;
  const offsets: number[] = [0];
  for (let d = 1; d <= maxSpan; d++) {
    offsets.push(-d, d);
  }

  for (const off of offsets) {
    const y = preferredYear + off;
    // 用年中（6 月 15 日）粗筛年干支是否吻合（避免立春前误判）
    const midCheck = calculateGanZhiTime(new Date(y, 5, 15, 12, 0, 0));
    if (`${midCheck.year.gan}${midCheck.year.zhi}` !== year) continue;

    // 丑月落在公历次年 1 月（需兼容公历跨年）
    const baseYear = targetMonthZhi === '丑' ? y + 1 : y;
    const center = new Date(baseYear, approxMonth - 1, 15, repHour, 30, 0);

    // 扫描前后各 26 天窗口（足够完整覆盖节气交替与 30/31 天月）
    for (let delta = -26; delta <= 26; delta++) {
      const candidate = new Date(
        center.getFullYear(),
        center.getMonth(),
        center.getDate() + delta,
        repHour,
        30,
        0,
      );
      const gz = calculateGanZhiTime(candidate);
      if (
        `${gz.year.gan}${gz.year.zhi}` === year &&
        `${gz.month.gan}${gz.month.zhi}` === month &&
        `${gz.day.gan}${gz.day.zhi}` === day &&
        `${gz.hour.gan}${gz.hour.zhi}` === hour
      ) {
        return {
          ok: true,
          castDate: formatDatetimeLocal(candidate),
          date: candidate,
          info: getFourPillarsInfoFromDate(candidate),
        };
      }
    }
  }

  return {
    ok: false,
    reason: `在 ${preferredYear - maxSpan}～${preferredYear + maxSpan} 年间未找到与「${year} ${month} ${day} ${hour}」完全匹配的公历时刻（可能是该年该月不含此日干支，请调整日干支）。`,
  };
}
