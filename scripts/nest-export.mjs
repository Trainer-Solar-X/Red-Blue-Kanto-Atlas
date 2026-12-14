// next.config sets basePath to /pokemon-project, but a static export still
// writes files at the root of out/. Move them under out/pokemon-project/ so
// the paths in the HTML match real files on any static host.
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const out = 'out';
const nested = join(out, 'pokemon-project');
mkdirSync(nested, { recursive: true });
for (const entry of readdirSync(out)) {
  if (entry !== 'pokemon-project') renameSync(join(out, entry), join(nested, entry));
}
