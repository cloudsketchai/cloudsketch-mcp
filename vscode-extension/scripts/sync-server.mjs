// Copies the MCP server (server.mjs + lib.mjs) into ./server so the extension
// ships the same code as the npm package. Run from the extension folder:
//   npm run sync-server             (copies from the repo root, ../)
//   npm run sync-server -- /path/to/cloudsketch-mcp
import { copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const from = resolve(process.argv[2] || '..');
const to = resolve('server');
for (const f of ['server.mjs', 'lib.mjs']) {
  const src = join(from, f);
  if (!existsSync(src)) {
    console.error(`Not found: ${src}. Pass the cloudsketch-mcp folder as an argument.`);
    process.exit(1);
  }
  copyFileSync(src, join(to, f));
  console.log(`Copied ${src} -> ${join(to, f)}`);
}

