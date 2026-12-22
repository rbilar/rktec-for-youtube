// Runs in the page's own world, the only one that reaches YouTube's player API and elements.
(() => {
  if (window.__ytxMain) return; window.__ytxMain = true;
  const SRC = 'ytx-main', TO = 'ytx-content';
  let lockShorts = false;
  const player = () => document.getElementById('movie_player');

  function channelInfo() {
    const p = player();
    try {
      const vd = p?.getPlayerResponse?.()?.videoDetails;
      if (vd?.channelId) return { channelId: vd.channelId, channelName: vd.author, videoId: vd.videoId };
    } catch {}
    return null;
  }

  function report() {
    // The player gets the new video's data a few moments after navigation.
    let n = 0;
    const urlId = new URL(location.href).searchParams.get('v');
    const tick = () => {
      const info = channelInfo();
      if (info && (!urlId || info.videoId === urlId)) {
        window.postMessage({ source: SRC, type: 'channel', ...info }, '*');
      } else if (n++ < 40) setTimeout(tick, 250);
    };
    tick();
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window || e.data?.source !== TO) return;
    if (e.data.type === 'setRate') {
      const p = player(), v = document.querySelector('video.html5-main-video');
      const r = e.data.rate;
      try { p?.setPlaybackRate?.(r); } catch {}
      if (v && v.playbackRate !== r) v.playbackRate = r; // YouTube's own list stops at 2x
    }
    if (e.data.type === 'getChannel') report();
    if (e.data.type === 'lockShorts') lockShorts = !!e.data.on;
  });

  document.addEventListener('yt-navigate-finish', () => {
    if (location.pathname === '/watch') report();
  });

  // Chrome re-snaps the Shorts list on resize, but YouTube's next scroll handler divides the new
  // scrollTop by the item height measured before the resize, and lands on another Short.
  window.addEventListener('resize', (e) => {
    if (!lockShorts || !e.isTrusted || !location.pathname.startsWith('/shorts/')) return;
    try { document.querySelector('ytd-shorts')?.updateItemHeight?.(); } catch {}
  });
})();
