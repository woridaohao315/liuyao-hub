import { describe, expect, it } from 'vitest';
import {
  SIXTY_JIAZI,
  formatDatetimeLocal,
  getFourPillarsInfoFromDate,
  getFourPillarsInfoFromDatetimeLocal,
  getValidHourPillarsForDayGan,
  getValidMonthPillarsForYearGan,
  resolveDateFromFourPillars,
} from '../src/modules/paipan/utils/ganzhiTime';

describe('四期：日月干支与公历互转（排盘模块）', () => {
  it('六十甲子共 60 项且首为甲子末为癸亥', () => {
    expect(SIXTY_JIAZI).toHaveLength(60);
    expect(SIXTY_JIAZI[0]).toBe('甲子');
    expect(SIXTY_JIAZI[59]).toBe('癸亥');
  });

  it('四柱 → 公历 → 四柱往返一致（覆盖 4 组经典与近期日期，含旬空核对）', () => {
    const sampleDates = [
      { iso: '2026-12-28T12:00', expectedKong: '申酉', expectedXun: '甲戌旬' },
      { iso: '2026-12-29T10:30', expectedKong: '申酉', expectedXun: '甲戌旬' },
      { iso: '2026-06-15T14:30' },
      { iso: '2025-03-20T08:30' },
    ];

    for (const s of sampleDates) {
      const originInfo = getFourPillarsInfoFromDatetimeLocal(s.iso);
      expect(originInfo).not.toBeNull();
      const info = originInfo!;
      if (s.expectedKong) {
        expect(info.kongZhi.join('')).toBe(s.expectedKong);
        expect(info.xun).toBe(s.expectedXun);
      }

      const resolved = resolveDateFromFourPillars(
        { year: info.year, month: info.month, day: info.day, hour: info.hour },
        Number(s.iso.slice(0, 4)),
      );
      expect(resolved.ok).toBe(true);
      if (!resolved.ok) continue;

      const roundtrip = getFourPillarsInfoFromDate(resolved.date);
      expect(roundtrip.year).toBe(info.year);
      expect(roundtrip.month).toBe(info.month);
      expect(roundtrip.day).toBe(info.day);
      expect(roundtrip.hour).toBe(info.hour);
      expect(roundtrip.kongZhi).toEqual(info.kongZhi);
      expect(roundtrip.xun).toBe(info.xun);
      expect(resolved.castDate).toBe(formatDatetimeLocal(resolved.date));
    }
  });

  it('五虎遁 / 五鼠遁冲突组合给出明确中文提示而非静默出错', () => {
    // 丙午年，丙年正月为庚寅，若误选甲寅应拒绝
    const badMonth = resolveDateFromFourPillars(
      { year: '丙午', month: '甲寅', day: '丙子', hour: '甲午' },
      2026,
    );
    expect(badMonth.ok).toBe(false);
    if (!badMonth.ok) {
      expect(badMonth.reason).toContain('五虎遁');
    }

    // 丙子日，丙日子时为戊子，若误选甲子应拒绝
    const badHour = resolveDateFromFourPillars(
      { year: '丙午', month: '庚子', day: '丙子', hour: '甲子' },
      2026,
    );
    expect(badHour.ok).toBe(false);
    if (!badHour.ok) {
      expect(badHour.reason).toContain('五鼠遁');
    }
  });

  it('五虎遁与五鼠遁合法序列长度均为 12 且互不重复', () => {
    expect(new Set(getValidMonthPillarsForYearGan('丙')).size).toBe(12);
    expect(new Set(getValidHourPillarsForDayGan('丙')).size).toBe(12);
    expect(getValidMonthPillarsForYearGan('丙')[0]).toBe('庚寅');
    expect(getValidHourPillarsForDayGan('丙')[0]).toBe('戊子');
  });
});
