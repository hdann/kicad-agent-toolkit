import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const project = join(root, '.projects', randomUUID());
const origin = 'http://127.0.0.1:8765';
const token = randomUUID();
const model = process.env.KICAD_STUDIO_MODEL || 'gpt-6.1-terra';
const files = new Map([['/', ['index.html', 'text/html']], ['/app.js', ['app.js', 'text/javascript']], ['/style.css', ['style.css', 'text/css']]]);
let session;
let active;
let stopped = false;
const messages = [];
const record = (type, text) => messages.push({ type, text: String(text).slice(0, 24000) });

async function artifacts() {
  const entries = await readdir(project, { recursive: true, withFileTypes: true });
  return entries.filter(entry => entry.isFile() && /\.(kicad_sch|kicad_pcb|kicad_pro|json|svg|pdf|md)$/i.test(entry.name) && entry.name !== 'AGENTS.md')
    .map(entry => join(entry.parentPath ?? entry.path, entry.name).slice(project.length + 1));
}

function start(prompt) {
  const args = ['-c', 'sandbox_mode="workspace-write"', '-a', 'never', 'exec', '--model', model, '--skip-git-repo-check', '--json'];
  if (session) args.push('resume', session);
  args.push('-');
  record('user', prompt);
  stopped = false;
  const child = spawn('codex', args, { cwd: project, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  active = child;
  let pending = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    const lines = (pending + chunk).split('\n');
    pending = lines.pop();
    for (const line of lines) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      if (event.type === 'thread.started' && /^[\da-f-]{36}$/i.test(event.thread_id)) session = event.thread_id;
      if (event.type === 'item.completed' && event.item?.type === 'agent_message') record('agent', event.item.text);
      if (event.type === 'error' || event.type === 'turn.failed') record('error', event.message ?? event.error?.message ?? 'Lượt chạy gặp lỗi.');
    }
  });
  child.stderr.on('data', chunk => { if (!stopped && /(^|\n)error:/i.test(String(chunk))) record('error', chunk); });
  child.on('error', error => record('error', error.message));
  child.stdin.on('error', () => {});
  child.on('close', code => {
    if (stopped) record('status', 'Đã dừng lượt chạy.');
    else if (code !== 0) record('error', `Codex kết thúc với mã ${code}.`);
    active = undefined;
  });
  child.stdin.end(session ? prompt : `Đọc AGENTS.md trong thư mục này. Chỉ ghi file vào thư mục dự án hiện tại. Bạn đang làm việc qua giao diện thiết kế KiCad. Lưu các đầu ra dưới dạng file, báo các thông tin còn thiếu và kiểm ERC bằng kicad-cli khi đã có schematic. Thực hiện yêu cầu sau:\n\n${prompt}`);
}

async function readPrompt(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 64000) throw new Error('Yêu cầu quá dài.');
  }
  const { prompt } = JSON.parse(body);
  if (typeof prompt !== 'string' || !prompt.trim()) throw new Error('Nhập yêu cầu thiết kế.');
  return prompt.trim();
}

const reply = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
};

await mkdir(project, { recursive: true });
await copyFile(join(root, 'AGENTS.md'), join(project, 'AGENTS.md'));
const server = createServer(async (req, res) => {
  try {
    if (req.headers.host !== '127.0.0.1:8765') return reply(res, 403, { error: 'Máy chủ chỉ nhận kết nối cục bộ.' });
    const asset = files.get(req.url);
    if (req.method === 'GET' && asset) {
      const content = await readFile(join(root, asset[0]), 'utf8');
      res.writeHead(200, { 'Content-Type': `${asset[1]}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' });
      return res.end(req.url === '/' ? content.replace('__SESSION_TOKEN__', token) : content);
    }
    if (req.headers['x-toolkit-token'] !== token || (req.method === 'POST' && req.headers.origin !== origin)) return reply(res, 403, { error: 'Phiên giao diện không hợp lệ.' });
    if (req.method === 'GET' && req.url === '/state') return reply(res, 200, { busy: Boolean(active), messages, project, files: await artifacts() });
    if (req.method === 'GET' && req.url.startsWith('/artifact?')) {
      const file = new URL(req.url, origin).searchParams.get('file');
      if (!(await artifacts()).includes(file)) return reply(res, 404, { error: 'Không tìm thấy tệp.' });
      const target = await realpath(join(project, file));
      const projectRoot = await realpath(project);
      if (!target.startsWith(projectRoot + sep)) return reply(res, 403, { error: 'Tệp ở ngoài dự án.' });
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
      return res.end(await readFile(target));
    }
    if (req.method === 'POST' && req.url === '/run') {
      const prompt = await readPrompt(req);
      if (active) return reply(res, 409, { error: 'Một lượt thiết kế đang chạy.' });
      start(prompt);
      return reply(res, 202, { ok: true });
    }
    if (req.method === 'POST' && req.url === '/stop') {
      if (active) {
        stopped = true;
        if (process.platform === 'win32' && active.pid) {
          const killer = spawn('taskkill.exe', ['/PID', String(active.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
          killer.on('error', () => active?.kill());
        } else active.kill();
      }
      return reply(res, 200, { ok: true });
    }
    reply(res, 404, { error: 'Không tìm thấy yêu cầu.' });
  } catch (error) {
    reply(res, 400, { error: error.message });
  }
});
server.listen(8765, '127.0.0.1', () => console.log(`Mở ${origin}\nDự án: ${project}`));

