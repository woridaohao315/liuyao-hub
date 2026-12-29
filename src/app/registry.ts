import React, { lazy } from 'react';

export interface HubModuleMeta {
  id: string;
  label: string;
  shortLabel: string;
  seal: string;
  sealVariant: 'cinnabar' | 'verdigris' | 'bronze';
  accent: string;
  description: string;
  actionText: string;
  icon: 'coins' | 'cube' | 'scroll' | 'layers' | 'book';
  component: React.LazyExoticComponent<React.ComponentType>;
}

/**
 * 统一模块注册表 —— 后续新增模块只需新建 src/modules/<id>/index.tsx 并在此登记一项。
 * 每个模块通过 React.lazy 实现独立 chunk 按需懒加载（零 iframe / 零 srcdoc）。
 */
export const MODULE_REGISTRY: readonly HubModuleMeta[] = [
  {
    id: 'paipan',
    label: '排盘实战',
    shortLabel: '排盘',
    seal: '实战',
    sealVariant: 'cinnabar',
    accent: '#a9372b',
    description: '铜钱摇卦、手动选爻、时间起卦与 IndexedDB 卦例库持久化保存。',
    actionText: '进入排盘 →',
    icon: 'coins',
    component: lazy(() => import('../modules/paipan')),
  },
  {
    id: 'wangshuai',
    label: '旺衰图鉴',
    shortLabel: '图鉴',
    seal: '3D',
    sealVariant: 'verdigris',
    accent: '#386b5c',
    description: 'Three.js 乌木暖光舞台：空亡、月破、墓绝、合冲、五态战力全 3D。',
    actionText: '开启图鉴 →',
    icon: 'cube',
    component: lazy(() => import('../modules/wangshuai')),
  },
  {
    id: 'quiz',
    label: '题库闯关',
    shortLabel: '题库',
    seal: '60题',
    sealVariant: 'bronze',
    accent: '#8b6a3b',
    description: '六大类共 60 道巩固题，含刷未做、错题本、断点续答与解析。',
    actionText: '开始答题 →',
    icon: 'scroll',
    component: lazy(() => import('../modules/quiz')),
  },
  {
    id: 'model',
    label: '装卦模型',
    shortLabel: '装卦',
    seal: '图解',
    sealVariant: 'verdigris',
    accent: '#2e4c5e',
    description: '八宫演化、装卦流水线、纳甲地支环、五行六亲推导与小测验。',
    actionText: '推演装卦 →',
    icon: 'layers',
    component: lazy(() => import('../modules/model')),
  },
  {
    id: 'cases',
    label: '卦例研读',
    shortLabel: '研读',
    seal: '16例',
    sealVariant: 'cinnabar',
    accent: '#7a3e2e',
    description: '独立于卦例库，收录自断练习与《增删卜易》精读，支持遮断语自断。',
    actionText: '研读卦例 →',
    icon: 'book',
    component: lazy(() => import('../modules/cases')),
  },
  {
    id: 'jiexi',
    label: '完整解析',
    shortLabel: '解析',
    seal: '七块',
    sealVariant: 'cinnabar',
    accent: '#913026',
    description: '先看三处、力量账、神煞、飞伏、卦爻辞、焦氏易林与 30 日应期日历。',
    actionText: '展开解析 →',
    icon: 'scroll',
    component: lazy(() => import('../modules/jiexi')),
  },
];

export const MODULE_MAP: Record<string, HubModuleMeta> = Object.fromEntries(
  MODULE_REGISTRY.map((m) => [m.id, m]),
);
