const DEFAULTS = self.YTX_DEFAULTS;
const $ = (s) => document.querySelector(s);

async function init() {
  const cfg = await chrome.storage.sync.get(DEFAULTS);
  document.querySelectorAll('input[data-key]').forEach((el) => {
    el.checked = !!cfg[el.dataset.key];
    el.addEventListener('change', () => {
      chrome.storage.sync.set({ [el.dataset.key]: el.checked });
      if (el.dataset.key === 'speedByChannel') renderSpeeds(el.checked);
    });
  });
  renderSpeeds(cfg.speedByChannel);
}

async function renderSpeeds(on) {
  $('#speeds').hidden = !on;
  if (!on) return;

  const all = await chrome.storage.sync.get(null);
  const items = Object.entries(all)
    .filter(([k]) => k.startsWith('speed:'))
    .map(([k, v]) => ({ key: k, ...v }))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  let cur = null;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) cur = await chrome.tabs.sendMessage(tab.id, { type: 'getChannel' });
  } catch {}
  if (cur) {
    const saved = all['speed:' + cur.channelId];
    $('#now').innerHTML = '';
    $('#now').append('📺 ', bold(cur.channelName), ' → ', bold(saved ? saved.rate + 'x' : '1x (padrão)'));
  } else {
    $('#now').textContent = 'Abra um vídeo para ver o canal atual.';
  }

  $('#count').textContent = items.length;
  const ul = $('#list');
  ul.innerHTML = '';
  if (!items.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nenhum ainda. Mude a velocidade num vídeo.';
    ul.append(li);
  }
  for (const it of items) {
    const li = document.createElement('li');
    const n = Object.assign(document.createElement('span'), { className: 'n', textContent: it.name || it.key.slice(6) });
    const r = Object.assign(document.createElement('span'), { className: 'r', textContent: it.rate + 'x' });
    const b = Object.assign(document.createElement('button'), { textContent: '✕', title: 'Esquecer este canal' });
    b.onclick = async () => { await chrome.storage.sync.remove(it.key); renderSpeeds(true); };
    li.append(n, r, b);
    ul.append(li);
  }
}

function bold(t) { const b = document.createElement('b'); b.textContent = t; return b; }

init();
