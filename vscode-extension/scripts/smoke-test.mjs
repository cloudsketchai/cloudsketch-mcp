// Starts the bundled server over stdio, sends initialize + tools/list +
// list_diagram_types, and checks the answers. Uses no token and no network.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const env = { ...process.env };
delete env.CLOUDSKETCH_API_TOKEN;
const child = spawn(process.execPath, [join(here, '..', 'server', 'server.mjs')], { env, stdio: ['pipe', 'pipe', 'pipe'] });

const replies = new Map();
let buf = '';
child.stdout.on('data', (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i); buf = buf.slice(i + 1);
    if (line.trim()) { const m = JSON.parse(line); replies.set(m.id, m); }
  }
});
let stderr = '';
child.stderr.on('data', (d) => { stderr += d; });

const send = (m) => child.stdin.write(JSON.stringify(m) + '\n');
send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } } });
send({ jsonrpc: '2.0', method: 'notifications/initialized' });
send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'list_diagram_types', arguments: {} } });
send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'generate_diagram', arguments: { description: 'A web app with an API and a database for testing.', diagram_type: 'flowchart' } } });
child.stdin.end();

child.on('exit', (code) => {
  const fail = (msg) => { console.error('FAIL:', msg); process.exit(1); };
  const init = replies.get(1);
  if (!init?.result?.serverInfo) fail('no initialize result');
  const tools = replies.get(2)?.result?.tools?.map((t) => t.name) ?? [];
  for (const t of ['generate_diagram', 'open_in_cloudsketch', 'check_credits', 'list_diagram_types']) if (!tools.includes(t)) fail(`missing tool ${t}`);
  const types = replies.get(3)?.result?.content?.[0]?.text ?? '';
  if (!types.includes('c4')) fail('list_diagram_types gave no C4 entry');
  const gen = replies.get(4)?.result;
  if (!gen?.isError) fail('generate_diagram without a token should ask for one');
  console.log(`OK: server ${init.result.serverInfo.name} ${init.result.serverInfo.version}, protocol ${init.result.protocolVersion}, exit ${code}`);
  console.log(`Tools: ${tools.join(', ')}`);
  console.log(`No-token message: ${gen.content[0].text.slice(0, 80)}…`);
  console.log(`Server stderr: ${stderr.trim()}`);
});

