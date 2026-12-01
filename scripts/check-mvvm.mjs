// Fronteiras MVVM (seção 5.2 do PRD), verificadas sem dependências:
// - View: não chama fetch nem importa services ou o cliente HTTP.
// - ViewModel: não importa Views e não contém JSX.
// - Model: não depende de React nem de Next.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const files = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = path.join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(p)) files.push(p);
  }
};
walk('src');

const imports = (src) => [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
const problems = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const imp = imports(src);
  const layer = f.match(/\/(models|services|viewmodels|views)\//)?.[1];
  if (layer === 'views' || (f.startsWith(path.join('src', 'shared', 'ui')) && !f.endsWith('.ts'))) {
    if (imp.some((i) => /\/services\//.test(i) || i === '@/shared/lib/http' || i === '@/shared/lib/server-http'))
      problems.push(`${f}: View não pode importar services nem o cliente HTTP`);
    if (/\bfetch\(/.test(src)) problems.push(`${f}: View não pode chamar fetch`);
  }
  if (layer === 'viewmodels') {
    if (imp.some((i) => /\/views\//.test(i))) problems.push(`${f}: ViewModel não pode importar Views`);
    if (f.endsWith('.tsx')) problems.push(`${f}: ViewModel não deve conter JSX (use .ts)`);
  }
  if (layer === 'models' && imp.some((i) => i === 'react' || i.startsWith('next'))) {
    problems.push(`${f}: Model não pode depender de React/Next`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`MVVM ok (${files.length} arquivos)`);
