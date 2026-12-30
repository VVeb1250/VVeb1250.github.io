/**
 * Copies in the games that have a repo of their own, so they are served under /game/<id>/.
 * Their repo stays the only source: the copy is git-ignored and made again on every deploy (deploy.yml).
 * Locally: `npm run games` once, then `npm run dev` / `npm run build`.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const GAMES = [{ id: 'perfect-fried-egg', repo: 'https://github.com/VVeb1250/perfect-fried-egg', files: ['index.html'] }];

for (const g of GAMES) {
  const tmp = mkdtempSync(join(tmpdir(), 'game-'));
  execFileSync('git', ['clone', '--quiet', '--depth', '1', g.repo, join(tmp, 'r')], { stdio: 'inherit' });
  const out = join('public', 'game', g.id);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const f of g.files) {
    if (!existsSync(join(tmp, 'r', f))) throw new Error(`[games] ${g.repo} has no ${f}`);
    cpSync(join(tmp, 'r', f), join(out, f), { recursive: true });
  }
  rmSync(tmp, { recursive: true, force: true });
  console.log(`[games] ${g.id} → ${out}`);
}
