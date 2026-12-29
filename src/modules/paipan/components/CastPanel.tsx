import type { CastMethod, CoinSkinId } from '../types/case.js';
import type { CoinPose } from '../hooks/useShakeRitual.js';
import {
  SIXTY_JIAZI,
  getFourPillarsInfoFromDatetimeLocal,
  getValidHourPillarsForDayGan,
  getValidMonthPillarsForYearGan,
  type FourPillarsStrings,
  type ResolveResult,
} from '../utils/ganzhiTime.js';
import { CoinStage } from './CoinStage.js';

export type TimeInputMode = 'solar' | 'ganzhi';

interface CastPanelProps {
  method: CastMethod;
  onChangeMethod: (m: CastMethod) => void;
  skinId: CoinSkinId;
  onSelectSkin: (id: CoinSkinId) => void;
  shaken: number[];
  faces: [boolean, boolean, boolean];
  poses: [CoinPose, CoinPose, CoinPose];
  isTossing: boolean;
  tossSeq: number;
  verdict: { text: string; mark: string } | null;
  onShakeOne: () => void;
  onSkipToss: () => void;
  onShakeAll: () => void;
  onResetShake: () => void;
  manualValues: number[];
  onChangeManualValue: (index: number, value: number) => void;
  question: string;
  onChangeQuestion: (val: string) => void;
  yongShen: string;
  onChangeYongShen: (val: string) => void;
  castDate: string;
  onChangeCastDate: (val: string) => void;
  timeMode: TimeInputMode;
  onChangeTimeMode: (mode: TimeInputMode) => void;
  ganzhiInput: FourPillarsStrings;
  onChangeGanzhiInput: (patch: Partial<FourPillarsStrings>) => void;
  ganzhiResolve: ResolveResult;
  onCast: () => void;
  error: string;
  casting: boolean;
}

const MANUAL_POS = [
  { idx: 5, label: '上爻' },
  { idx: 4, label: '五爻' },
  { idx: 3, label: '四爻' },
  { idx: 2, label: '三爻' },
  { idx: 1, label: '二爻' },
  { idx: 0, label: '初爻' },
];

export function CastPanel(props: CastPanelProps) {
  const solarPillars = getFourPillarsInfoFromDatetimeLocal(props.castDate);
  const validMonths = getValidMonthPillarsForYearGan(props.ganzhiInput.year[0]);
  const validHours = getValidHourPillarsForDayGan(props.ganzhiInput.day[0]);
  const otherMonths = SIXTY_JIAZI.filter((gz) => !validMonths.includes(gz));
  const otherHours = SIXTY_JIAZI.filter((gz) => !validHours.includes(gz));

  const castDisabled =
    props.casting || (props.method === 'time' && props.timeMode === 'ganzhi' && !props.ganzhiResolve.ok);

  return (
    <section className="stage-col">
      <div className="folio">
        <div className="folio-title-row">
          <span className="folio-kicker">起卦仪轨</span>
          <span className="folio-rule-hint">初爻至上爻 · 自下而上</span>
        </div>

        <div className="tabs" role="tablist" aria-label="起卦方式">
          {([
            ['shake', '摇卦'],
            ['manual', '手动选爻'],
            ['time', '时间起卦'],
          ] as Array<[CastMethod, string]>).map(([m, label]) => (
            <button
              key={m}
              type="button"
              className={`tab${props.method === m ? ' active' : ''}`}
              data-method={m}
              role="tab"
              aria-selected={props.method === m}
              onClick={() => props.onChangeMethod(m)}
            >
              {label}
            </button>
          ))}
        </div>

        {props.method === 'shake' && (
          <CoinStage
            skinId={props.skinId}
            onSelectSkin={props.onSelectSkin}
            shaken={props.shaken}
            faces={props.faces}
            poses={props.poses}
            isTossing={props.isTossing}
            tossSeq={props.tossSeq}
            verdict={props.verdict}
            onShakeOne={props.onShakeOne}
            onSkipToss={props.onSkipToss}
            onShakeAll={props.onShakeAll}
            onReset={props.onResetShake}
          />
        )}

        {props.method === 'manual' && (
          <div>
            <p className="ritual-guide">依次指定六爻阴阳老少</p>
            <div className="manual-grid">
              {MANUAL_POS.map(({ idx, label }) => (
                <div key={idx} className="manual-row">
                  <label htmlFor={`manual-${idx + 1}`}>{label}</label>
                  <select
                    id={`manual-${idx + 1}`}
                    value={props.manualValues[idx]}
                    onChange={(e) => props.onChangeManualValue(idx, Number(e.target.value))}
                  >
                    <option value={6}>6 老阴 ×（动）</option>
                    <option value={7}>7 少阳</option>
                    <option value={8}>8 少阴</option>
                    <option value={9}>9 老阳 ○（动）</option>
                  </select>
                </div>
              ))}
            </div>
            <p className="rule-footnote">自下而上为初爻至上爻；6、9 为动爻，7、8 为静爻。</p>
          </div>
        )}

        {props.method === 'time' && (
          <div className="time-note-box">
            <p className="time-note-title">以时立象</p>
            <p className="rule-footnote">支持「公历时间」与「干支时间」双模式；干支模式自动反查匹配公历时刻后排盘。</p>
          </div>
        )}

        <div className="form-block">
          <label htmlFor="question">所问之事</label>
          <input
            type="text"
            id="question"
            placeholder="例如：学六爻能不能坚持"
            value={props.question}
            onChange={(e) => props.onChangeQuestion(e.target.value)}
          />

          <div className="row">
            <div>
              <label htmlFor="yongshen">用神</label>
              <select
                id="yongshen"
                value={props.yongShen}
                onChange={(e) => props.onChangeYongShen(e.target.value)}
              >
                <option value="">不选（默认世爻）</option>
                <option value="父母">父母</option>
                <option value="官鬼">官鬼</option>
                <option value="妻财">妻财</option>
                <option value="子孙">子孙</option>
                <option value="兄弟">兄弟</option>
                <option value="世爻">世爻</option>
                <option value="应爻">应爻</option>
              </select>
            </div>

            <div>
              <div className="cast-time-head">
                <label htmlFor="cast-date">起卦时间</label>
                {props.method === 'time' && (
                  <div className="time-mode-switch" role="group" aria-label="起卦时间输入模式">
                    <button
                      type="button"
                      className={`tm-btn${props.timeMode === 'solar' ? ' active' : ''}`}
                      aria-pressed={props.timeMode === 'solar'}
                      onClick={() => props.onChangeTimeMode('solar')}
                    >
                      公历时间
                    </button>
                    <button
                      type="button"
                      className={`tm-btn${props.timeMode === 'ganzhi' ? ' active' : ''}`}
                      aria-pressed={props.timeMode === 'ganzhi'}
                      onClick={() => props.onChangeTimeMode('ganzhi')}
                    >
                      干支时间
                    </button>
                  </div>
                )}
              </div>

              {(props.method !== 'time' || props.timeMode === 'solar') && (
                <input
                  type="datetime-local"
                  id="cast-date"
                  value={props.castDate}
                  onChange={(e) => props.onChangeCastDate(e.target.value)}
                />
              )}
            </div>
          </div>

          {/* 干支时间四柱选择器 */}
          {props.method === 'time' && props.timeMode === 'ganzhi' && (
            <div className="ganzhi-picker" role="group" aria-label="四柱干支选择">
              <div className="ganzhi-grid">
                <div className="gz-field">
                  <label htmlFor="gz-year">年干支</label>
                  <select
                    id="gz-year"
                    value={props.ganzhiInput.year}
                    onChange={(e) => props.onChangeGanzhiInput({ year: e.target.value })}
                  >
                    {SIXTY_JIAZI.map((gz) => (
                      <option key={gz} value={gz}>
                        {gz}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="gz-field">
                  <label htmlFor="gz-month">月干支</label>
                  <select
                    id="gz-month"
                    value={props.ganzhiInput.month}
                    onChange={(e) => props.onChangeGanzhiInput({ month: e.target.value })}
                  >
                    <optgroup label="五虎遁合法月柱">
                      {validMonths.map((gz) => (
                        <option key={gz} value={gz}>
                          {gz}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="其他甲子（供校验）">
                      {otherMonths.map((gz) => (
                        <option key={gz} value={gz}>
                          {gz}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="gz-field">
                  <label htmlFor="gz-day">日干支</label>
                  <select
                    id="gz-day"
                    value={props.ganzhiInput.day}
                    onChange={(e) => props.onChangeGanzhiInput({ day: e.target.value })}
                  >
                    {SIXTY_JIAZI.map((gz) => (
                      <option key={gz} value={gz}>
                        {gz}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="gz-field">
                  <label htmlFor="gz-hour">时干支</label>
                  <select
                    id="gz-hour"
                    value={props.ganzhiInput.hour}
                    onChange={(e) => props.onChangeGanzhiInput({ hour: e.target.value })}
                  >
                    <optgroup label="五鼠遁合法时柱">
                      {validHours.map((gz) => (
                        <option key={gz} value={gz}>
                          {gz}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="其他甲子（供校验）">
                      {otherHours.map((gz) => (
                        <option key={gz} value={gz}>
                          {gz}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              {props.ganzhiResolve.ok ? (
                <div className="gz-resolve-ok" aria-live="polite">
                  <span className="gz-badge">已换算公历</span>
                  <strong>{props.ganzhiResolve.castDate.replace('T', ' ')}</strong>
                  <span className="gz-kong">{props.ganzhiResolve.info.kongSummary}</span>
                </div>
              ) : (
                <div className="gz-resolve-err" role="alert">
                  {props.ganzhiResolve.reason}
                </div>
              )}
            </div>
          )}

          {/* 公历模式 / 摇卦 / 手动选爻 实时四柱干支信息行 */}
          {(props.method !== 'time' || props.timeMode === 'solar') && solarPillars && (
            <div className="ganzhi-info-row" aria-live="polite">
              <span className="gz-row-label">四柱</span>
              <span className="gz-row-pillars">
                {solarPillars.year}年 · {solarPillars.month}月 · {solarPillars.day}日 · {solarPillars.hour}时
              </span>
              <span className="gz-row-kong">{solarPillars.kongSummary}</span>
            </div>
          )}

          <button type="button" id="cast-btn" className="btn-cast" disabled={castDisabled} onClick={props.onCast}>
            {props.casting ? '推演中' : '排盘'}
          </button>
          <div id="error" className="form-error" role="alert">{props.error}</div>
        </div>
      </div>
    </section>
  );
}
