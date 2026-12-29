import { EmptyTaijiSvg } from './YaoGlyph.js';

interface EmptyPlateProps {
  onLoadDemo: () => void;
}

export function EmptyPlate({ onLoadDemo }: EmptyPlateProps) {
  return (
    <div id="result" className="empty-plate">
      <EmptyTaijiSvg />
      <h2>虚席待卦</h2>
      <p>
        静心默念所问之事，于左侧铜钱盘中逐爻抛投三钱，或切换手动选爻、时间起卦。排盘结果自动存入卦例库。
      </p>
      <button type="button" className="empty-demo-btn" id="load-demo-btn" onClick={onLoadDemo}>
        观览首卦示例 · 地山谦 → 地风升
      </button>
    </div>
  );
}
