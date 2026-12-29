import React, { useCallback, useRef, useState } from 'react';
import { HeChongModule } from './components/HeChongModule';
import { KongWangModule } from './components/KongWangModule';
import { MuJueModule } from './components/MuJueModule';
import { SealStamp } from './components/SealStamp';
import { WangShuaiModule } from './components/WangShuaiModule';
import { YuePoModule } from './components/YuePoModule';

type ModuleKey = 'kongwang' | 'yuepo' | 'mujue' | 'hechong' | 'wangshuai';

interface TabItem {
  key: ModuleKey;
  label: string;
  sub: string;
}

const TABS: readonly TabItem[] = [
  { key: 'kongwang', label: '空亡', sub: '幽灵石座' },
  { key: 'yuepo', label: '月破', sub: '光束裂台' },
  { key: 'mujue', label: '墓绝', sub: '石门枯灯' },
  { key: 'hechong', label: '合冲', sub: '推拉爻碑' },
  { key: 'wangshuai', label: '旺衰', sub: '战力石柱' },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ModuleKey>('kongwang');
  const [motionEnabled, setMotionEnabled] = useState<boolean>(true);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
      let nextIdx: number | null = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
      if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
      if (e.key === 'Home') nextIdx = 0;
      if (e.key === 'End') nextIdx = TABS.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        setActiveTab(TABS[nextIdx].key);
        tabRefs.current[nextIdx]?.focus();
      }
    },
    [],
  );

  return (
    <div className={motionEnabled ? 'atlas-root' : 'atlas-root motion-off'}>
      <div className="atlas-shell">
        <header className="masthead">
          <div className="masthead-brand">
            <h1 className="masthead-title">六爻旺衰图鉴</h1>
            <span className="masthead-subtitle">三境曜影 · 乌木暖光 3D 典藏</span>
          </div>
          <div className="masthead-right">
            <button
              type="button"
              className="motion-toggle"
              aria-pressed={motionEnabled}
              onClick={() => setMotionEnabled((v) => !v)}
              title="切换场景动效"
            >
              <span className="motion-dot" aria-hidden="true" />
              <span>{motionEnabled ? '动效开' : '静览'}</span>
            </button>
            <SealStamp text="3D版" variant="cinnabar" size="sm" />
          </div>
        </header>

        <nav className="chapter-nav" role="tablist" aria-label="旺衰 3D 图鉴模块切换">
          {TABS.map((tab, idx) => (
            <button
              key={tab.key}
              id={`tab-${tab.key}`}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              aria-controls={`panel-${tab.key}`}
              tabIndex={activeTab === tab.key ? 0 : -1}
              className="chapter-tab"
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <span className="chapter-tab-main">{tab.label}</span>
              <span className="chapter-tab-sub">{tab.sub}</span>
            </button>
          ))}
        </nav>

        <main id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
          {activeTab === 'kongwang' && <KongWangModule motionEnabled={motionEnabled} />}
          {activeTab === 'yuepo' && <YuePoModule motionEnabled={motionEnabled} />}
          {activeTab === 'mujue' && <MuJueModule motionEnabled={motionEnabled} />}
          {activeTab === 'hechong' && <HeChongModule motionEnabled={motionEnabled} />}
          {activeTab === 'wangshuai' && <WangShuaiModule motionEnabled={motionEnabled} />}
        </main>

        <footer className="colophon">
          <span>六爻第7课旺衰细化 · Three.js 离线单文件 3D 图鉴</span>
          <span className="colophon-seal">
            <span>乌木暖金朱砂铜绿制式</span>
            <SealStamp text="二期" variant="verdigris" size="sm" hollow />
          </span>
        </footer>
      </div>
    </div>
  );
};

export default App;
