import { traditionalYaoName } from '../core/domains/liuyao/index.js';
import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';
import type { FullYaoInfo } from '../core/domains/shared/types.js';
import {
  changedNajiaGan,
  KONG_LABEL,
  LEVEL_LABEL,
  najiaGan,
  WANG_SHUAI_LABEL,
} from '../data/najia.js';
import { YaoBarSvg } from './YaoGlyph.js';

interface LineRowProps {
  result: LiuyaoOutput;
  yao: FullYaoInfo;
  isYongMain: boolean;
}

export function LineRow({ result, yao, isYongMain }: LineRowProps) {
  const hasAlert =
    (yao.movementLabel && yao.movementLabel !== '静') ||
    (yao.kongWangState && yao.kongWangState !== 'not_kong');

  const statusText =
    [
      yao.movementLabel !== '静' ? yao.movementLabel : '',
      yao.kongWangState && yao.kongWangState !== 'not_kong' ? KONG_LABEL[yao.kongWangState] : '',
    ]
      .filter(Boolean)
      .join('·') || '静';

  const moveMark = yao.isChanging ? (yao.type === 1 ? '○' : '×') : '';
  const rowCls = [
    yao.isChanging ? 'is-changing' : '',
    isYongMain ? 'is-yong-main' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <tr className={rowCls}>
      <td className="col-pos">{traditionalYaoName(yao.position, yao.type)}</td>
      <td className="col-shen">{yao.liuShen}</td>
      <td>
        <span className="lq-name">{yao.liuQin}</span>
        <span className="nj-gz">
          {najiaGan(result, yao.position)}
          {yao.naJia}
          {yao.wuXing}
        </span>
      </td>
      <td>
        <span className="yao-cell">
          <YaoBarSvg type={yao.type} isChanging={yao.isChanging} />
          <span className={`move-mark${moveMark ? '' : ' quiet'}`}>{moveMark || '○'}</span>
        </span>
      </td>
      <td>
        <span className="stamp-group">
          {yao.isShiYao && <span className="stamp shi" title="世爻">世</span>}
          {yao.isYingYao && <span className="stamp ying" title="应爻">应</span>}
          {isYongMain && <span className="stamp yong" title="主用神">用</span>}
        </span>
      </td>
      <td>
        <span className={`state-note${hasAlert ? ' is-alert' : ''}`}>{statusText}</span>
      </td>
      <td>
        <span className="strength-note">
          {WANG_SHUAI_LABEL[yao.strength.wangShuai] || ''}·{LEVEL_LABEL[yao.strength.level] || ''}
        </span>
      </td>
      <td>
        {yao.changedYao ? (
          <span className="changed-cell">
            <span className="changed-lead" aria-hidden="true" />
            {yao.changedYao.liuQin} {changedNajiaGan(result, yao.position)}
            {yao.changedYao.naJia}
            {yao.changedYao.wuXing}({yao.changedYao.relation})
          </span>
        ) : null}
      </td>
      <td>
        {yao.fuShen ? (
          <span className="fu-cell">
            伏{yao.fuShen.liuQin} {yao.fuShen.naJia}
            {yao.fuShen.wuXing}({yao.fuShen.relation})
          </span>
        ) : null}
      </td>
    </tr>
  );
}
