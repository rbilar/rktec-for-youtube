importScripts('defaults.js');
const DEFAULTS = self.YTX_DEFAULTS;

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  // Version 1.0 kept its only setting in storage.local.
  const old = await chrome.storage.local.get('enabled');
  const cur = await chrome.storage.sync.get(DEFAULTS);
  if (old.enabled !== undefined) {
    cur.max = old.enabled;
    await chrome.storage.local.remove('enabled');
  }
  await chrome.storage.sync.set(cur);
  updateBadge(cur.max);
  // A Chrome update keeps the tabs' scripts alive: injecting again would run everything twice.
  if (reason === 'install' || reason === 'update') injectIntoOpenTabs();
});

// YouTube tabs opened before an install or update do not get the content scripts on their own.
async function injectIntoOpenTabs() {
  const tabs = await chrome.tabs.query({ url: 'https://www.youtube.com/*' });
  for (const t of tabs) {
    try {
      await chrome.scripting.insertCSS({ target: { tabId: t.id }, files: ['max.css'] });
      await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['main.js'], world: 'MAIN' });
      await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['defaults.js', 'content.js'] });
    } catch (e) { console.warn('ytx inject', t.url, e); }
  }
}
chrome.runtime.onStartup.addListener(async () => {
  const { max } = await chrome.storage.sync.get(DEFAULTS);
  updateBadge(max);
});

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'toggle-max') return;
  const { max } = await chrome.storage.sync.get(DEFAULTS);
  await chrome.storage.sync.set({ max: !max });
});

chrome.storage.onChanged.addListener((c, area) => {
  if (area === 'sync' && c.max) updateBadge(c.max.newValue);
});

function updateBadge(on) {
  chrome.action.setBadgeText({ text: on ? 'ON' : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#cc0000' });
}
