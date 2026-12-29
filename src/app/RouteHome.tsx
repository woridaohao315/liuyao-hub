import React from 'react';
import { SealStamp } from '../shared/SealStamp';
import { PIPELINE_STEPS, TEN_LESSONS } from './lessons';
import { MODULE_REGISTRY, type HubModuleMeta } from './registry';

interface RouteHomeProps {
  onNavigate: (id: string) => void;
}

const ModuleIcon: React.FC<{ icon: HubModuleMeta['icon'] }> = ({ icon }) => {
  if (icon === 'coins') {
    return (
      <svg className="hub-tool-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="13" cy="18" r="8" />
        <rect x="10.5" y="15.5" width="5" height="5" />
        <circle cx="24" cy="14" r="6" />
        <circle cx="25" cy="24" r="5" />
      </svg>
    );
  }
  if (icon === 'cube') {
    return (
      <svg className="hub-tool-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <polygon points="18,4 31,11.5 31,24.5 18,32 5,24.5 5,11.5" />
        <polyline points="5,11.5 18,19 31,11.5" />
        <line x1="18" y1="19" x2="18" y2="32" />
      </svg>
    );
  }
  if (icon === 'scroll') {
    return (
      <svg className="hub-tool-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="7" y="5" width="22" height="26" rx="2" />
        <line x1="12" y1="12" x2="24" y2="12" />
        <line x1="12" y1="18" x2="24" y2="18" />
        <polyline points="12,24 15.5,27 23,21" />
      </svg>
    );
  }
  if (icon === 'book') {
    return (
      <svg className="hub-tool-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M6 8.5C9 7 14 7 18 9.5C22 7 27 7 30 8.5V27.5C27 26 22 26 18 28.5C14 26 9 26 6 27.5V8.5Z" />
        <line x1="18" y1="9.5" x2="18" y2="28.5" />
      </svg>
    );
  }
  return (
    <svg className="hub-tool-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="6" y="7" width="24" height="4" rx="1" />
      <rect x="6" y="15" width="10" height="4" rx="1" />
      <rect x="20" y="15" width="10" height="4" rx="1" />
      <rect x="6" y="23" width="24" height="4" rx="1" />
    </svg>
  );
};

export const RouteHome: React.FC<RouteHomeProps> = ({ onNavigate }) => (
  <div className="hub-route-scroll">
    <div className="hub-route-inner">
      <div className="hub-route-hero">
        <div className="hub-route-kicker">工程化模块 · 五器合璧</div>
        <h1 className="hub-route-title">六爻学习工作台</h1>
        <p className="hub-route-lead">
          十课基础已全部通关。五个研习模块均为独立源码组件，按需分 chunk 懒加载；切换离开旺衰 3D 时自动卸载释放渲染资源。
        </p>
      </div>

      <div className="hub-sec-divider">
        <span className="hub-sec-divider-label">五大研习器具</span>
      </div>

      <div className="hub-tool-grid">
        {MODULE_REGISTRY.map((mod) => (
          <button
            key={mod.id}
            type="button"
            className="hub-tool-entry"
            style={{ '--hub-accent': mod.accent } as React.CSSProperties}
            onClick={() => onNavigate(mod.id)}
          >
            <div className="hub-tool-top">
              <ModuleIcon icon={mod.icon} />
              <SealStamp text={mod.seal} variant={mod.sealVariant} />
            </div>
            <h2 className="hub-tool-name">{mod.label}</h2>
            <p className="hub-tool-desc">{mod.description}</p>
            <span className="hub-tool-go">{mod.actionText}</span>
          </button>
        ))}
      </div>

      <div className="hub-sec-divider">
        <span className="hub-sec-divider-label">断卦八步流水线</span>
      </div>

      <div className="hub-pipeline-wrap" aria-label="断卦八步流水线">
        <div className="hub-pipeline-row">
          {PIPELINE_STEPS.map((st) => (
            <button
              key={st.num}
              type="button"
              className="hub-pipe-step"
              onClick={() => onNavigate(st.target)}
            >
              <span className="hub-pipe-num">{st.num}</span>
              <span className="hub-pipe-name">{st.name}</span>
              <span className="hub-pipe-tip">{st.tip}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="hub-sec-divider">
        <span className="hub-sec-divider-label">十课通关路线</span>
      </div>

      <div className="hub-lesson-list" role="list">
        {TEN_LESSONS.map((lesson) => (
          <div key={lesson.idx} className="hub-lesson-item" role="listitem">
            <span className="hub-lesson-idx">{lesson.idx}</span>
            <div>
              <h3 className="hub-lesson-title">{lesson.title}</h3>
              <p className="hub-lesson-point">{lesson.point}</p>
            </div>
            <SealStamp text="已通关" variant="verdigris" />
          </div>
        ))}
      </div>

      <footer className="hub-route-colophon">
        <span>六爻学习工作台 · Vite + React + TypeScript 工程化单页应用</span>
        <SealStamp text="宣纸墨朱砂铜绿制式" variant="bronze" />
      </footer>
    </div>
  </div>
);
