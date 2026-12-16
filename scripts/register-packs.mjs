import { readdir, readFile, writeFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = new URL('../js/data/packs/',import.meta.url);
const registry = new URL('../js/data/pack-registry.js',import.meta.url);

async function generate() {
  const names = (await readdir(dir)).filter(n=>/^pack_[a-z0-9_]+\.js$/.test(n)).sort();
  const source = [
    '// 由 scripts/register-packs.mjs 自动生成',
    ...names.map((name,i)=>`import * as pack${i} from './packs/${name}';`),
    `export const packs = [${names.map((_,i)=>'pack'+i).join(', ')}];`, ''
  ].join('\n');
  const old = await readFile(registry,'utf8').catch(()=>null);
  if (old===source) return;
  if (process.argv.includes('--check')) throw Error('请运行 node scripts/register-packs.mjs');
  await writeFile(registry,source);
}
await generate();
if (process.argv.includes('--watch')) watch(fileURLToPath(dir),generate);
