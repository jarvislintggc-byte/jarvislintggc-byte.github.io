(()=>{const articles={"taiwan-chip-journey":{"title":"台灣晶片之旅","event":"點閱文章_台灣晶片之旅"},"arizona-innovation-map":{"title":"亞利桑那創新地圖","event":"點閱文章_亞利桑那創新地圖"},"verdeclean-tsmc-rfp-translation":{"title":"與 VerdeClean 台積電 AZ 廠的 RFP 翻譯合作","event":"點閱文章_與_VerdeClean_台積電_AZ_廠的_RFP_翻譯合作"},"industry-learning":{"title":"產業學習","event":"點閱文章_產業學習"},"moses-lake-capstone":{"title":"Moses Lake Capstone 專案","event":"點閱文章_Moses_Lake_Capstone_專案"},"yuki-personal-pc-studio":{"title":"Yuki Personal PC Studio","event":"點閱文章_Yuki_Personal_PC_Studio"},"alt":{"title":"AYT","event":"點閱文章_AYT"},"mrs-angel":{"title":"Mrs.Angel 台灣珍珠奶茶專賣店","event":"點閱文章_Mrs_Angel_台灣珍珠奶茶專賣店"},"taiwan-devil-chicken":{"title":"台灣惡魔雞排經堂店","event":"點閱文章_台灣惡魔雞排經堂店"},"crispy-chicken-tomato-kokushikan":{"title":"CRISPY CHICKEN n' TOMATO｜國士館大學店","event":"點閱文章_CRISPY_CHICKEN_n_TOMATO_國士館大學店"},"yan-jian-yu-cha":{"title":"妍見語茶","event":"點閱文章_妍見語茶"},"part-time-experiences":{"title":"餐飲打工與家教經歷","event":"點閱文章_餐飲打工與家教經歷"},"arizona-networking-memoir":{"title":"Arizona networking 回憶錄","event":"點閱文章_Arizona_networking_回憶錄"},"milk-tea-supply-chain":{"title":"奶茶店供應鏈","event":"點閱文章_奶茶店供應鏈"},"black-smith-case-study":{"title":"Black Smith 個案研究","event":"點閱文章_Black_Smith_個案研究"},"on-running":{"title":"On Running 專案","event":"點閱文章_On_Running_專案"},"cosic-inventory-control":{"title":"Cosic 庫存控制與實際產業研究","event":"點閱文章_Cosic_庫存控制與實際產業研究"},"fleet-carbon-profitability":{"title":"CMA CGM","event":"點閱文章_CMA_CGM"},"pelican-stores":{"title":"Pelican Stores","event":"點閱文章_Pelican_Stores"},"tony-chocolonely":{"title":"Tony Chocolonely","event":"點閱文章_Tony_Chocolonely"}};
(() => {
  if (window.__jarvisGA4 || location.hostname !== 'jarvislintggc-byte.github.io') return;
  const portfolio = JSON.parse(document.getElementById('portfolio-data')?.textContent || 'null');
  const isMap = location.pathname.startsWith('/tools/phoenix-map/');
  const requested = new URLSearchParams(location.search).get('lang');
  if (portfolio && requested && requested !== portfolio.locale &&
      [...document.querySelectorAll('link[hreflang]')].some(a => a.hreflang === requested)) return;
  const group = isMap ? '3D 地圖' : portfolio?.active ? '文章' : '首頁';
  const title = isMap ? '鳳凰城創新地圖' : articles[portfolio?.activeId]?.title || '作品集首頁';
  const pageTitle = group + '｜' + title;
  window.__jarvisGA4 = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-DEMTM27END', {
    page_title: pageTitle,
    content_group: group,
    ...(!isMap && portfolio ? {content_language: portfolio.locale} : {}),
    // Keep the map's deep link, query string and referrer out of page metadata.
    ...(isMap ? {page_location:'https://jarvislintggc-byte.github.io/tools/phoenix-map/', page_referrer:''} : {}),
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-DEMTM27END';
  document.head.appendChild(tag);

  // Count each milestone once per page. A retry, resize or BFCache restoration
  // must not count a second load or turn time spent reading into load latency.
  function mapEvent(name, timing = false) {
    const lang = document.documentElement.lang;
    window.gtag('event', 'phoenix_' + name, {
      map_mode: document.body.classList.contains('directory-only') ? 'directory' : '3d',
      map_language: ['zh-Hant','ja','en'].includes(lang) ? lang : 'other',
      ...(timing ? {load_ms:Math.round(performance.now())} : {})
    });
  }
  if (isMap) {
    const milestones = new Set(['directory_ready','directory_error','map_ready','map_fallback','tile_failure']);
    let initialMap = false;
    document.addEventListener('phoenixmetric', e => {
      const name = e.detail?.event;
      if (!milestones.delete(name)) return;
      if (name === 'directory_ready') initialMap = !document.body.classList.contains('directory-only');
      if (name === 'map_fallback') initialMap = false;
      mapEvent(name, name === 'directory_ready' || (name === 'map_ready' && initialMap));
    });
  }

  // A journey is limited to one tab and ends after 30 minutes without a tracked
  // interaction. No personal data, URL, persistent identifier or click history.
  const journeyKey = 'portfolio.journey.v1';
  let memory = {};
  function journey(action) {
    const now = Date.now();
    let data = memory;
    try { data = JSON.parse(sessionStorage.getItem(journeyKey)) || data; } catch {}
    if (!Number.isFinite(data.at) || now < data.at || now - data.at >= 1800000) data = {};
    const id = portfolio?.activeId;
    const current = id && Object.hasOwn(articles, id) ? id : null;
    const previous = data.last;
    if (current) data.last = current;
    const project = data.last && Object.hasOwn(articles, data.last) ? data.last : null;
    const info = project ? {content_id:project, content_name:articles[project].title} : {content_id:'home', content_name:title};
    if (current && previous && previous !== current && !data.explored) {
      data.explored = true;
      window.gtag('event','project_explorer',info);
    }
    if (action) {
      window.gtag('event',action,{...info, placement:current ? '文章' : '首頁'});
      if (project && !data.intent) {
        data.intent = true;
        window.gtag('event','portfolio_high_intent',info);
      }
    }
    data.at = now;
    memory = data;
    try { sessionStorage.setItem(journeyKey, JSON.stringify(data)); } catch {}
  }
  if (portfolio && !isMap) {
    journey();
    window.addEventListener('pageshow', e => { if (e.persisted) journey(); });
  }

  // Use readable names for new actions. A click is not proof of a completed download or message.
  const clicked = link => {
    const id = link.dataset.apexArticle;
    const item = articles[id];
    if (!item?.event) return;
    window.gtag('event',item.event,{
      content_id:id, content_name:item.title,
      placement:portfolio?.activeId ? '相關文章' : '首頁', source_title:title
    });
  };
  document.addEventListener('portfolio:article',event=>clicked(event.detail));
  function handleClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const send = name => window.gtag('event', name, {content_name:title});
    if (isMap && link.matches('#detail-content a[href]') && link.protocol === 'https:' && link.origin !== location.origin) {
      mapEvent('source_click');
    } else if (link.matches('#resume-options a[download]')) {
      const cv = {en:'CV_English','zh-Hant':'CV_中文',ja:'CV_日本語'}[link.lang];
      if (cv) journey(cv);
    } else if (link.matches('#apex-dock-language a[hreflang]')) {
      if (link.hreflang !== document.documentElement.lang) send('切換語言');
    } else if (link.matches('a[data-apex-article]')) {
      clicked(link);
    } else if (link.pathname === '/tools/phoenix-map/') {
      send('點選鳳凰城地圖');
    } else if (link.matches('.project-launch')) {
      send('點選作品外部連結');
    } else if (link.protocol === 'mailto:') journey('點選電子郵件');
    else if (link.protocol === 'tel:') journey('點選電話');
    else if (/(^|\.)linkedin\.com$/i.test(link.hostname)) journey('點選LinkedIn');
  }
  document.addEventListener('click',handleClick,true);
  document.addEventListener('auxclick',event=>{if(event.button===1)handleClick(event)},true);
})();

// Track the existing article reader and photo viewer without changing page_view totals.
(() => {
  if (!window.__jarvisGA4 || window.__portfolioEvents || location.pathname.startsWith('/tools/phoenix-map/')) return;
  window.__portfolioEvents = true;
  const query = selector => document.querySelector(selector);
  const emit = (name, params) => window.gtag('event', name, params);
  let article, photo, pageKey, frame, lastInput = performance.now();
  const clock = () => performance.now();
  function checkReading(item, now) {
    if (item.kind !== 'article' || item.deep || item.depth < 75) return;
    const running = item.start == null ? 0 : Math.max(0, Math.min(now,lastInput+60000)-item.start);
    if (item.reported + item.ms + running >= 30000) {
      item.deep = true;
      emit('article_deep_read', item.data);
    }
  }

  function pause(item, now) {
    if (!item || item.start == null) return;
    item.ms += Math.max(0, Math.min(now, lastInput + 60000) - item.start);
    item.start = null;
  }
  function flush(item) {
    if (!item) return;
    pause(item, clock());
    checkReading(item, clock());
    const seconds = Math.floor(item.ms / 1000);
    if (seconds) {
      emit(item.kind + '_time', {...item.data, active_seconds: seconds});
      item.ms -= seconds * 1000;
      if (item.kind === 'article') item.reported += seconds * 1000;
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
    const reader = story?.querySelector('article') || section?.querySelector('.apex-article-body:not([inert])');
    const id = story ? 'home-reflection' : section?.dataset.article;
    const name = story ? '我的故事' : articles[id]?.title || '作品集首頁';
    const data = {content_name: name, content_id: id || 'home'};
    const key = id || '';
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
        article = {key, data, kind:'article', ms:0, reported:0, depth:0};
        emit('article_open', data);
      }
    }
    const viewer = query('dialog.apex-photo-viewer[open], photo-strip dialog[open]');
    const number = viewer?.dataset.photoNumber;
    const image = viewer?.querySelector('img');
    const src = image?.getAttribute('src');
    const path = number ? 'strip/' + number : src ? new URL(src, location.href).pathname : '';
    if ((photo?.path || '') !== path || (photo && photo.viewer !== viewer)) {
      flush(photo);
      photo = null;
      if (path) {
        const position = viewer.querySelector('output')?.textContent.split('/')[0];
        const info = {...data, photo_name: number ? 'Nº ' + number : '文章照片 ' + (position || '')};
        photo = {path, viewer, data:info, kind:'photo', ms:0};
        emit('photo_view', info);
      }
    }
    tick(photo, !!photo, now);
    const bottom = story ? Math.min(innerHeight, story.getBoundingClientRect().bottom) : innerHeight;
    const visible = !viewer && rect && rect.top < bottom && rect.bottom > Math.max(0,story?.getBoundingClientRect().top || 0);
    tick(article, visible, now);
    if (article && visible && !viewer) {
      let percent = (bottom - rect.top + 1) * 100 / rect.height;
      if (story) {
        // Each chapter is one part of the story, even when its text fits without scrolling.
        const chapters = [...reader.querySelectorAll('.story-chapter')];
        const current = chapters.findIndex(chapter => !chapter.hidden);
        const fraction = Math.min(1, (reader.scrollTop + reader.clientHeight + 1) / reader.scrollHeight);
        if (current >= 0) percent = (current + fraction) * 100 / chapters.length;
      }
      for (const level of [25,50,75,100]) {
        if (level > article.depth && percent >= level) {
          article.depth = level;
          emit('article_depth_' + level, {...article.data, reading_percent:level});
        }
      }
      checkReading(article, now);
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
    subtree:true, childList:true, attributes:true, attributeFilter:['open','hidden','data-article','lang','src','data-photo-number']
  });
  setInterval(schedule, 2000);
  schedule();
})();

})();