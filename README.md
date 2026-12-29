# 六爻学习工作台（工程化模块化单页应用）

基于 **Vite + React 19 + TypeScript + Three.js** 的工程化学习工作台。四个核心模块均以源码级组件集成，通过统一模块注册表与 `React.lazy` 实现按模块分 chunk 懒加载，后续新增模块或迭代现有模块互不耦合。

## 目录架构
```text
liuyao-hub/
├── package.json / tsconfig.json / vite.config.ts
├── index.html                        # SPA 入口（仅挂载 #root）
├── .github/workflows/deploy.yml      # GitHub Actions 自动测试、构建与部署 Pages
├── PRD/                              # 需求与设计文档
├── src/
│   ├── main.tsx                      # 应用入口
│   ├── shared/                       # 全局宣纸墨朱砂铜绿 tokens、方印组件、ErrorBoundary
│   ├── app/                          # 外壳：导航、Hash 路由、学习路线首页、模块注册表 registry.ts
│   └── modules/
│       ├── paipan/                   # 排盘实战（迁自 liuyao-paipan-ui/src）
│       ├── wangshuai/                # 旺衰图鉴 3D（迁自 liuyao-wangshuai-visual/src）
│       ├── quiz/                     # 题库 60 题（自 liuyao-quiz 拆解为 data/logic/css/index）
│       ├── model/                    # 装卦模型（自 liuyao-model 拆解为 data/logic/css/index）
│       ├── cases/                    # 卦例研读（自断 4 例 + 《增删卜易》12 例）
│       └── jiexi/                    # 完整解析（七块：三处/力量账/神煞/飞伏/卦爻辞/焦氏易林/30日应期）
└── tests/                            # 各模块自动化测试（Vitest 一键运行）
```

## 模块来源（源项目只读迁入，未修改原项目）
- **排盘实战**：`F:\hk\liuyao-paipan-ui\src` 与 `tests/`（保持 IndexedDB 库名 `liuyao-case-library-db` 不变）
- **旺衰图鉴 3D**：`F:\hk\liuyao-wangshuai-visual\src` 与 `liuyao.test.ts`（默认甲戌旬空申酉、切离自动卸载释放 WebGL）
- **题库闯关**：`F:\hk\liuyao-quiz\index.html`（拆解为独立 `data.ts`、`logic.ts`、`quiz.css`、`index.tsx`）
- **装卦模型**：`F:\hk\liuyao-model\index.html`（拆解为独立 `data.ts`、`logic.ts`、`model.css`、`index.tsx`）
- **完整解析**：原创自建 `src/modules/jiexi/`，复用 `paipan` 排盘核心与 `GUA_CI`/`XIANG_CI`/`YAO_CI` 公版《周易》原文；神煞 9 表按日干/日支通行口径自建并注明派别差异；解读与 64 卦白话提示全部原创撰写。《焦氏易林》采用四库全书本公版原文（维基文库固定修订转录），已收录默认首卦「谦林」61 条洁净条目（`谦之益`/`丰`/`既济` 含未转录缺字暂略）及 `乾之乾`、`坤之坤` 共 63 条；**其余条目（全本 4096 条）待分批补录**，未收录条目界面明确提示待补、不作编造。

## 如何新增模块
1. 新建 `src/modules/<id>/index.tsx` 并默认导出 React 组件（样式建议包裹在 `.mod-<id>` 作用域下）。
2. 在 [src/app/registry.ts](./src/app/registry.ts) 的 `MODULE_REGISTRY` 数组中新增一条记录。
导航栏、移动端底部 Tab、Hash 路由、首页入口与独立分 chunk 懒加载将自动生效。

## 本地运行、测试与构建
```bash
npm install      # 安装统一依赖
npm run dev      # 启动开发服务器
npm test         # 运行全部四模块 Vitest 自动化测试
npm run build    # TypeScript 检查 + Vite 分 chunk 构建（产出 dist/）
npm run preview  # 本地预览 /liuyao-hub/ 子路径构建产物
```

## 部署（GitHub Pages）
`vite.config.ts` 已配置 `base: '/liuyao-hub/'`。仓库推至 GitHub 并将 **Settings → Pages → Source** 设为 **GitHub Actions** 后，每次推送 `main` 分支，[.github/workflows/deploy.yml](./.github/workflows/deploy.yml) 将自动执行 `npm ci` → `npm test` → `npm run build` → 部署至 GitHub Pages。
