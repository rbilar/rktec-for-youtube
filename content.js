(() => {
  const DEFAULTS = self.YTX_DEFAULTS;
  const root = document.documentElement;
  let cfg = { ...DEFAULTS };
  let current = null;          // { channelId, channelName, videoId }
  let ignoreRateUntil = 0;     // skips the ratechange this script causes itself

  const isWatch = () => location.pathname === '/watch';
  const resize = () => window.dispatchEvent(new Event('resize'));
  const toMain = (msg) => window.postMessage({ source: 'ytx-content', ...msg }, '*');

  const MAX_STYLE_ID = 'ytx-max-video';
  const MAX_CSS = `
#full-bleed-container{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-height:none!important;z-index:9999!important;background:#000!important}
#masthead-container{display:none!important}
#panels-full-bleed-container{display:none!important}
#player-full-bleed-container{width:100%!important;height:100%!important;max-width:none!important}
`;
  // After an extension update the old copy of this script is orphaned and must stop acting.
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  let maxTimer = null;

  function setMax(on) {
    clearTimeout(maxTimer);
    const applied = document.getElementById(MAX_STYLE_ID);
    if (on && applied) return;
    if (!on) {
      if (applied) { applied.remove(); resize(); }
      return;
    }
    const flexy = document.querySelector('ytd-watch-flexy');
    const btn = document.querySelector('.ytp-size-button');
    if (!flexy || !btn) { maxTimer = setTimeout(() => setMax(cfg.max && isWatch()), 300); return; }
    if (!flexy.hasAttribute('theater')) btn.click();
    maxTimer = setTimeout(() => {
      if (!(cfg.max && isWatch())) return;
      const s = document.createElement('style');
      s.id = MAX_STYLE_ID;
      s.textContent = MAX_CSS;
      document.head.appendChild(s);
      resize();
    }, 800);
  }

  function applyClasses() {
    if (!alive()) return;
    root.classList.toggle('ytx-no-shorts', cfg.noShorts);
    root.classList.toggle('ytx-no-recs', cfg.noRecs);
    toMain({ type: 'lockShorts', on: !!cfg.lockShorts });
    setMax(cfg.max && isWatch());
  }

  async function applySpeed() {
    if (!cfg.speedByChannel || !current || !alive()) return;
    const key = 'speed:' + current.channelId;
    const saved = (await chrome.storage.sync.get(key))[key];
    const rate = saved?.rate ?? 1;
    ignoreRateUntil = Date.now() + 1500;
    toMain({ type: 'setRate', rate });
  }

  let lastUserInput = 0;
  let saveTimer = null;
  const markInput = (e) => { if (e.isTrusted) lastUserInput = Date.now(); };
  document.addEventListener('keydown', markInput, true);
  document.addEventListener('pointerdown', markInput, true);
  const adShowing = () => !!document.getElementById('movie_player')?.classList.contains('ad-showing');

  function onRateChange(e) {
    const v = e.target;
    if (!cfg.speedByChannel || !current || !isWatch() || !alive()) return;
    if (!v.classList?.contains('html5-main-video')) return;
    if (Date.now() < ignoreRateUntil) return;
    // Ads and YouTube itself also reset the rate: only a change right after the user's input counts.
    if (Date.now() - lastUserInput > 1500 || adShowing()) return;
    const key = 'speed:' + current.channelId;
    const rate = v.playbackRate, name = current.channelName;
    // storage.sync allows 120 writes a minute; holding Shift+> fires one ratechange per step.
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const write = rate === 1
        ? chrome.storage.sync.remove(key)
        : chrome.storage.sync.set({ [key]: { rate, name } });
      write.catch((err) => console.warn('ytx: speed not saved', err));
    }, 500);
  }
  document.addEventListener('ratechange', onRateChange, true);

  // Esc leaves the max view only outside real fullscreen, whose own Esc must keep working.
  document.addEventListener('keydown', (e) => {
    if (!isWatch() || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target;
    if (t?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName)) return;

    if (!alive()) return;
    if (e.key === 'Escape' && cfg.max && !document.fullscreenElement) {
      chrome.storage.sync.set({ max: false });
    }
  }, true);

  window.addEventListener('message', (e) => {
    if (e.source !== window || e.data?.source !== 'ytx-main') return;
    // Any page script can post here, so the channel id must look like one before it reaches storage.
    if (e.data.type === 'channel' && /^UC[\w-]{22}$/.test(e.data.channelId)) {
      const channelName = String(e.data.channelName ?? '').slice(0, 100);
      current = { channelId: e.data.channelId, channelName, videoId: e.data.videoId };
      applySpeed();
    }
  });

  chrome.runtime.onMessage.addListener((msg, _s, reply) => {
    if (msg?.type === 'getChannel') reply(isWatch() ? current : null);
  });

  chrome.storage.sync.get(DEFAULTS).then((c) => {
    cfg = c;
    applyClasses();
    if (isWatch()) toMain({ type: 'getChannel' });
  });

  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'sync') return;
    let touched = false;
    for (const k of Object.keys(DEFAULTS)) if (c[k]) { cfg[k] = c[k].newValue; touched = true; }
    if (touched) applyClasses();
    if (c.speedByChannel?.newValue) applySpeed();
  });

  // Until the new video reports its channel, a speed change must not land on the previous one.
  document.addEventListener('yt-navigate-start', () => { current = null; });
  document.addEventListener('yt-navigate-finish', () => {
    if (!isWatch()) current = null;
    applyClasses();
  });
})();
