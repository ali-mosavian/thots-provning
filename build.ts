// Builds the game into dist/: the page and its styles as they are, the code as one module and the parts it loads on demand.
// With --with-tests the browser tests are built beside it, in dist/test/.
import { build, type BuildOptions } from 'esbuild';
import { cp, rm } from 'node:fs/promises';

const shared: BuildOptions = {
  bundle: true,
  format: 'esm',
  splitting: true,
  target: 'es2022',
  sourcemap: true,
};

await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
await build({ ...shared, entryPoints: ['src/main.ts'], outdir: 'dist', minify: true });

if (process.argv.includes('--with-tests')) {
  await cp('test/browser/index.html', 'dist/test/index.html');
  await build({ ...shared, entryPoints: ['test/browser/runner.ts'], outdir: 'dist/test' });
}
