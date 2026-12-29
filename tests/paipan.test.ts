import { describe, it } from 'vitest';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('./paipan/', import.meta.url));
const cryptoShim = fileURLToPath(
  new URL('../src/modules/paipan/core/shims/crypto.ts', import.meta.url),
);

async function runPaipanBundle(entryFile: string) {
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

describe('排盘模块迁入测试（核心算法 + 数据层）', () => {
  it('assert.ts 核心算法断言全部通过', async () => {
    await runPaipanBundle('assert.ts');
  });

  it('data-layer-check.ts 数据层与皮肤测试全部通过', async () => {
    await runPaipanBundle('data-layer-check.ts');
  });
});
