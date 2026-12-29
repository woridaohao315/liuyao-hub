import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from '../shared/ErrorBoundary';
import { SealStamp } from '../shared/SealStamp';
import { RouteHome } from './RouteHome';
import { MODULE_MAP, MODULE_REGISTRY, type HubModuleMeta } from './registry';

const VALID_ROUTES = new Set(['route', ...MODULE_REGISTRY.map((m) => m.id)]);

function parseHash(): string {
  const h = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
  return VALID_ROUTES.has(h) ? h : 'route';
}

const MobileNavIcon: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'route') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 11.5L12 4l8 7.5" />
        <path d="M6.5 10.5V20h11v-9.5" />
      </svg>
    );
  }
  if (id === 'paipan') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="9.5" cy="12" r="5.5" />
        <rect x="8" y="10.5" width="3" height="3" />
        <circle cx="17" cy="9" r="3.5" />
      </svg>
    );
  }
  if (id === 'wangshuai') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
        <polyline points="4,7.5 12,12 20,7.5" />
        <line x1="12" y1="12" x2="12" y2="21" />
      </svg>
    );
  }
  if (id === 'quiz') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="5" y="4" width="14" height="16" rx="1.5" />
        <line x1="8.5" y1="9" x2="15.5" y2="9" />
        <polyline points="8.5,14.5 11,17 15.5,12.5" />
      </svg>
    );
  }
  if (id === 'cases') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 6C6.5 5 9.5 5 12 6.8C14.5 5 17.5 5 20 6V18.5C17.5 17.5 14.5 17.5 12 19.2C9.5 17.5 6.5 17.5 4 18.5V6Z" />
        <line x1="12" y1="6.8" x2="12" y2="19.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="5.5" width="16" height="2.6" rx="0.6" />
      <rect x="4" y="10.7" width="6.5" height="2.6" rx="0.6" />
      <rect x="13.5" y="10.7" width="6.5" height="2.6" rx="0.6" />
      <rect x="4" y="15.9" width="16" height="2.6" rx="0.6" />
    </svg>
  );
};

export const App: React.FC = () => {
  const [route, setRoute] = useState<string>(() => parseHash());

  const navigate = useCallback((target: string) => {
    const next = VALID_ROUTES.has(target) ? target : 'route';
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    } else {
      setRoute(next);
    }
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const activeMod: HubModuleMeta | undefined = MODULE_MAP[route];

  useEffect(() => {
    document.title = activeMod ? `${activeMod.label} · 六爻学习工作台` : '六爻学习工作台 · 学习路线';
  }, [activeMod]);

  const ActiveComponent = activeMod?.component;

  return (
    <div className="hub-app">
      <header className="hub-topbar">
        <button type="button" className="hub-brand" onClick={() => navigate('route')} aria-label="返回学习路线首页">
          <svg className="hub-brand-mark" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="1.5" y="1.5" width="29" height="29" rx="3" fill="#a9372b" stroke="#7f251c" strokeWidth="1" />
            <rect x="7" y="8" width="18" height="3" rx="1" fill="#faf5eb" />
            <rect x="7" y="14.5" width="7.5" height="3" rx="1" fill="#faf5eb" />
            <rect x="17.5" y="14.5" width="7.5" height="3" rx="1" fill="#faf5eb" />
            <rect x="7" y="21" width="18" height="3" rx="1" fill="#faf5eb" />
          </svg>
          <span className="hub-brand-title">六爻学习工作台</span>
          <SealStamp text="十课" variant="cinnabar" />
        </button>

        <nav className="hub-nav-desktop" aria-label="工作台主导航">
          <button
            type="button"
            className="hub-nav-btn"
            aria-current={route === 'route' ? 'page' : undefined}
            onClick={() => navigate('route')}
          >
            学习路线
          </button>
          {MODULE_REGISTRY.map((mod) => (
            <button
              key={mod.id}
              type="button"
              className="hub-nav-btn"
              aria-current={route === mod.id ? 'page' : undefined}
              onClick={() => navigate(mod.id)}
            >
              {mod.label}
            </button>
          ))}
        </nav>

        <div className="hub-tools-right">
          <span
            className="hub-3d-chip"
            data-state={route === 'wangshuai' ? 'active' : 'unloaded'}
            title="模块按需懒加载，切离 3D 模块自动卸载释放 WebGL"
          >
            <span className="hub-3d-dot" aria-hidden="true" />
            <span>{route === 'wangshuai' ? '3D 运行中' : '3D 已释放'}</span>
          </span>
        </div>
      </header>

      <main className="hub-stage">
        {route === 'route' || !ActiveComponent || !activeMod ? (
          <RouteHome onNavigate={navigate} />
        ) : (
          <div className="hub-module-scroll">
            <ErrorBoundary key={activeMod.id} moduleName={activeMod.label}>
              <Suspense
                fallback={
                  <div className="hub-loading" role="status">
                    正在按需加载「{activeMod.label}」模块…
                  </div>
                }
              >
                <ActiveComponent />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
      </main>

      <nav className="hub-nav-mobile" aria-label="移动端主导航">
        <button
          type="button"
          className="hub-mob-btn"
          aria-current={route === 'route' ? 'page' : undefined}
          onClick={() => navigate('route')}
        >
          <MobileNavIcon id="route" />
          <span>路线</span>
        </button>
        {MODULE_REGISTRY.map((mod) => (
          <button
            key={mod.id}
            type="button"
            className="hub-mob-btn"
            aria-current={route === mod.id ? 'page' : undefined}
            onClick={() => navigate(mod.id)}
          >
            <MobileNavIcon id={mod.id} />
            <span>{mod.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
