(() => {
  if (window.__jarvisGA4 || location.hostname !== 'jarvislintggc-byte.github.io') return;
  window.__jarvisGA4 = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-DEMTM27END', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-DEMTM27END';
  document.head.appendChild(tag);
})();

// Track the existing article reader and photo viewer without changing page_view totals.
(() => {
  if (!window.__jarvisGA4 || window.__portfolioEvents) return;
  window.__portfolioEvents = true;
  const query = selector => document.querySelector(selector);
  const emit = (name, params) => window.gtag('event', name, params);
  const language = element => (element?.closest('[lang]')?.lang || document.documentElement.lang || 'en').slice(0, 12);
  let article, photo, pageKey, frame, lastInput = performance.now();
  const clock = () => performance.now();

  function pause(item, now) {
    if (!item || item.start == null) return;
    item.ms += Math.max(0, Math.min(now, lastInput + 60000) - item.start);
    item.start = null;
  }
  function flush(item) {
    if (!item) return;
    pause(item, clock());
    const seconds = Math.floor(item.ms / 1000);
    if (seconds) {
      emit(item.kind + '_time', {...item.data, active_seconds: seconds});
      item.ms -= seconds * 1000;
    }
  }
  function tick(item, visible, now) {
    if (!item) return;
    if (!visible || now >= lastInput + 60000) return flush(item);
    if (item.start == null) item.start = now;
    if (now - item.start >= 30000) {
      flush(item);
      item.start = now;
    }
  }
  function update() {
    frame = 0;
    if (document.hidden) return;
    const now = clock();
    const section = query('#apex-full-article[data-article]');
    const story = query('#home-reflection[open]');
    const reader = story?.querySelector('article') || section?.querySelector('.apex-article-body:not([hidden])');
    const lang = language(story?.querySelector('article') || section);
    const id = story ? 'home-reflection' : section?.dataset.article;
    const name = story ? story.getAttribute('aria-label') : document.title.replace(/\s*\| Jarvis Lin$/, '');
    const data = {content_name: (id ? name || id : 'Home').slice(0,100), content_language: lang, content_id: id || 'home'};
    const key = id ? id + ':' + lang : '';
    if (!story && key !== pageKey) {
      pageKey = key;
      if (key) emit('article_view', data);
    }
    const rect = reader?.getBoundingClientRect();
    const open = rect?.height > 0 ? key : '';
    if ((article?.key || '') !== open) {
      flush(article);
      article = null;
      if (open) {
        article = {key, data, kind:'article', ms:0, depth:0};
        emit('article_open', data);
      }
    }
    const viewer = query('dialog.apex-photo-viewer[open]');
    const image = viewer?.querySelector('img');
    const src = image?.getAttribute('src');
    const path = src ? new URL(src, location.href).pathname : '';
    if ((photo?.path || '') !== path || (photo && photo.viewer !== viewer)) {
      flush(photo);
      photo = null;
      if (path) {
        const filename = path.split('/').pop();
        const label = (image.alt || '').trim().slice(0,45);
        const info = {...data, photo_name: (label ? label + ' · ' : '') + filename.slice(-50)};
        photo = {path, viewer, data:info, kind:'photo', ms:0};
        emit('photo_view', info);
      }
    }
    tick(photo, !!photo, now);
    const bottom = story ? Math.min(innerHeight, story.getBoundingClientRect().bottom) : innerHeight;
    const visible = !viewer && rect && rect.top < bottom && rect.bottom > Math.max(0,story?.getBoundingClientRect().top || 0);
    tick(article, visible, now);
    if (article && visible) {
      const percent = (bottom - rect.top + 1) * 100 / rect.height;
      for (const level of [25,50,75,100]) {
        if (level > article.depth && percent >= level) {
          article.depth = level;
          emit('article_depth_' + level, article.data);
        }
      }
    }
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(update);
  }
  function resume() {
    const now = clock();
    if (now >= lastInput + 60000) { flush(article); flush(photo); }
    lastInput = now;
    schedule();
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    flush(article);
    flush(photo);
  }
  for (const type of ['scroll','pointerdown','keydown','touchstart']) {
    document.addEventListener(type, resume, {capture:true, passive:true});
  }
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : resume());
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', resume);
  window.addEventListener('resize', schedule);
  new MutationObserver(schedule).observe(document.body, {
    subtree:true, childList:true, attributes:true, attributeFilter:['open','hidden','data-article','lang','src']
  });
  setInterval(schedule, 2000);
  schedule();
})();
