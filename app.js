const get = id => document.getElementById(id);
const token = document.querySelector('meta[name="toolkit-session"]').content;
const status = get('status');
let shown = 0;
let sending = false;

async function request(path, body) {
  const response = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'X-Toolkit-Token': token, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

async function refresh() {
  try {
    const state = await request('/state');
    status.textContent = state.busy ? 'Agent đang làm việc' : 'Sẵn sàng';
    get('send').disabled = sending || state.busy;
    get('stop').disabled = !state.busy;
    get('project').textContent = state.project;
    const log = get('conversation');
    if (shown === 0 && state.messages.length) log.replaceChildren();
    for (const message of state.messages.slice(shown)) {
      const card = document.createElement('article');
      const title = document.createElement('strong');
      title.textContent = { user: 'Bạn', agent: 'Agent', status: 'Trạng thái', error: 'Lỗi' }[message.type];
      const paragraph = document.createElement('p');
      paragraph.textContent = message.text;
      card.append(title, paragraph);
      log.append(card);
      log.scrollTop = log.scrollHeight;
    }
    shown = state.messages.length;
    get('files').replaceChildren(...state.files.map(file => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = file;
      button.addEventListener('click', async () => {
        try {
          const response = await fetch('/artifact?file=' + encodeURIComponent(file), { headers: { 'X-Toolkit-Token': token } });
          if (!response.ok) throw new Error('Không tải được tệp.');
          const url = URL.createObjectURL(await response.blob());
          const link = document.createElement('a');
          link.href = url;
          link.download = file.split(/[\\/]/).pop();
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (error) { get('error').textContent = error.message; }
      });
      item.append(button);
      return item;
    }));
  } catch {
    status.textContent = 'Mất kết nối cục bộ';
    get('send').disabled = true;
  } finally {
    setTimeout(refresh, 900);
  }
}

get('composer').addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  sending = true;
  get('send').disabled = true;
  get('error').textContent = '';
  try {
    await request('/run', { prompt: get('prompt').value });
    get('prompt').value = '';
  } catch (error) {
    get('error').textContent = error.message;
  } finally { sending = false; }
});
get('stop').addEventListener('click', async () => {
  try { await request('/stop', {}); }
  catch (error) { get('error').textContent = error.message; }
});
if (token === '__SESSION_TOKEN__') {
  get('launcher').hidden = false;
  status.textContent = 'Cần kết nối cục bộ';
} else {
  get('studio').hidden = false;
  refresh();
}
