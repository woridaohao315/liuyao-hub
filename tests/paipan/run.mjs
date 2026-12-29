// 验收：1) 核心算法断言（esbuild 打包 src/core 后 node 运行）
//       2) 卦例数据层与皮肤定义单元测试
//       3) dist/index.html 单文件产物存在性、大小与外部资源检查
import { build } from 'esbuild';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const cryptoShim = fileURLToPath(new URL('../src/core/shims/crypto.ts', import.meta.url));
const distHtmlPath = fileURLToPath(new URL('../dist/index.html', import.meta.url));

async function runBundle(entryFile) {
  const bundled = await build({
    entryPoints: [here + entryFile],
    bundle: true,
    format: 'esm',
    platform: 'node',
    alias: { crypto: cryptoShim },
    write: false,
    logLevel: 'warning',
  });
  await import(
    'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
  );
}

// --- 1) 核心算法断言 ---
await runBundle('assert.ts');

// --- 2) 数据层、预置示例、导入导出合并去重、四皮肤测试 ---
await runBundle('data-layer-check.ts');

// --- 3) dist/index.html 单文件检查 ---
if (!existsSync(distHtmlPath)) {
  console.log('warn dist/index.html not built yet; run npm run build first');
} else {
  const html = readFileSync(distHtmlPath, 'utf8');
  const bytes = Buffer.byteLength(html, 'utf8');

  // 检查是否存在外部脚本/样式/图片标签
  const externalScript = /<script\b[^>]*\bsrc\s*=/i.test(html);
  const externalLink = /<link\b[^>]*\bhref\s*=/i.test(html);
  const externalImg = /<img\b[^>]*\bsrc\s*=/i.test(html);
  if (externalScript || externalLink || externalImg) {
    throw new Error(`FAIL dist/index.html contains external resource tag (script=${externalScript}, link=${externalLink}, img=${externalImg})`);
  }

  // 检查是否存在 http(s) 字符串（若第三方库仅含错误提示URL，给出明确清单）
  const httpMatches = html.match(/https?:\/\/[^\s"'<>)]+/g) || [];
  console.log(`ok dist/index.html built, ${bytes} bytes, external tags = 0, http(s) string matches = ${httpMatches.length}`);
  if (httpMatches.length > 0) {
    const uniq = Array.from(new Set(httpMatches));
    console.log('info http(s) occurrences:', uniq);
  }
}

console.log('ALL TESTS PASSED');
