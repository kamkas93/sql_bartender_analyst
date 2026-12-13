// Zbiera licencje bibliotek, które trafiają do gry (zależności produkcyjne),
// do public/THIRD_PARTY_LICENSES.txt. Uruchom po zmianie zależności:
//   node tools/third-party-licenses.mjs
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const dirs = execSync('npm ls --omit=dev --all --parseable', { encoding: 'utf8' })
  .split('\n')
  .slice(1)
  .filter(Boolean);
const seen = new Set();
const parts = [
  'Third-party software used in SQL Bartender Analyst.',
  'These components remain under their own licenses, reproduced below.',
  '',
];
for (const dir of dirs.sort()) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const id = `${pkg.name}@${pkg.version}`;
  if (seen.has(id)) continue;
  seen.add(id);
  const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\..*)?$/i.test(f));
  const text = file ? readFileSync(join(dir, file), 'utf8').trim() : `License: ${pkg.license ?? 'unknown'}`;
  parts.push('='.repeat(72), `${id} (${pkg.license ?? 'unknown'})`, '='.repeat(72), text, '');
}
mkdirSync('public', { recursive: true });
writeFileSync(join('public', 'THIRD_PARTY_LICENSES.txt'), parts.join('\n'));
console.log(`${basename('public/THIRD_PARTY_LICENSES.txt')}: ${seen.size} packages`);
