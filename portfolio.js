'use strict';
(function installExperience({articles, featured, additional, labelSets, paragraphSets, images}) {
  const partTime = location.pathname.match(/^\/projects\/part-time-experiences\/(en|ja|zh-Hant)(?:\/index\.html|\/)?$/);
  const isHome = location.pathname === '/' || location.pathname === '/index.html';
  const requested = partTime?.[1] ?? new URLSearchParams(location.search).get('lang');
  const locale = ['en','ja','zh-Hant'].includes(requested) ? requested : 'zh-Hant';
  const local = (zh, en, ja) => locale === 'ja' ? ja : locale === 'en' ? en : zh;
  const setLanguage = () => {
    if (document.documentElement.lang !== locale) document.documentElement.lang = locale;
  };
  setLanguage();
  new MutationObserver(setLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  articles = articles.map(article => ({ ...article, ...(locale === 'ja' ? article.ja : locale === 'zh-Hant' ? article.zh : {}) }));
  const experienceLocations = new Map([
    ['2026/5- Present', 'Greater Phoenix, USA'],
    ['2026/01~2026/05', 'Tempe, USA'],
    ['2019/12 - 2023/04', 'Tokyo, Japan'],
    ['2019/08 - 2024/04', local('東京／台灣遠端', 'Tokyo / Remote from Taiwan', '東京・台湾からリモート')],
    ['2022/10 - 2023/03', 'Tokyo, Japan'],
    ['2019/08-2021/03', 'Tokyo, Japan']
  ]);
  const paragraphs = paragraphSets[locale] ?? {};
  const paragraphKeys = new Map(Object.entries(paragraphSets.en).map(([key, value]) =>
    [value.replace(/\s+/g, ' ').trim(), key]));
  const uiLabels = labelSets[locale] ?? {'JarvisLin':'Jarvis Lin'};
  const byId = new Map(articles.map(article => [article.id, article]));
  const byRoute = new Map(articles.filter(article => !article.textOnly).map(article => [article.url, article]));
  const labels = new Map(Object.entries(uiLabels).map(([text, value]) => [text.toLowerCase(), value]));
  const sectionNames = ['Home', 'Summary', 'Experience', 'Skills', 'Links'];
  const experienceUrl = localUrl('/#section-3');

  const titleSelector = '.framer-1qaro66 strong, .framer-1qaro66 p:not(:has(strong))';
  const subtitleSelector = '.framer-12ulhsm p';

  function setText(element, text) {
    if (!element || element.textContent === text) return;
    // Preserve the captured page's managed text nodes and link elements.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const first = walker.nextNode();
    if (!first) {
      element.append(text);
      return;
    }
    first.data = text;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) node.data = '';
  }

  function localUrl(path, language = locale) {
    if (path === '/projects/pixel-pathway?article=part-time-experiences') {
      return '/projects/part-time-experiences/' + language + '/';
    }
    const url = new URL(path, location.origin);
    url.searchParams.set('lang', language);
    return url.pathname + url.search + url.hash;
  }

  function label(text) {
    return labels.get(text.toLowerCase()) ?? text;
  }

  function translateCopy(root) {
    for (const element of root.querySelectorAll('h1, h2, h3, p, .framer-1vl1ve1 a')) {
      const text = element.textContent.replace(/\s+/g, ' ').trim();
      const direct = labels.get(text.toLowerCase());
      const paragraphKey = paragraphKeys.get(text);
      const translation = direct ?? paragraphs[paragraphKey];
      if (!translation) continue;
      let target = element;
      while (target.childElementCount === 1 && target.firstElementChild.textContent === target.textContent) {
        target = target.firstElementChild;
      }
      setText(target, translation);
      if (paragraphKey === 'Having lived in Taiwan' && !target.querySelector('.apex-scholarship')) {
        target.style.whiteSpace = 'pre-line';
        const phrase = local('連續三年獲得獎學金', 'earned scholarships for three consecutive years', '3年連続で総額100万円の奨学金を受給');
        const start = translation.indexOf(phrase);
        if (start < 0) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'apex-scholarship';
        button.setAttribute('popovertarget', 'apex-degree-scholarship');
        button.setAttribute('aria-haspopup', 'dialog');
        button.textContent = phrase;
        target.replaceChildren(translation.slice(0, start), button, translation.slice(start + phrase.length));
      }
    }
  }

  function addExperienceLocations(root) {
    for (const date of root.querySelectorAll('#section-3 p:not(:has(.apex-experience-location))')) {
      const place = experienceLocations.get(date.textContent.trim().replace(/\s+/g, ' '));
      if (!place) continue;
      const location = document.createElement('span');
      location.className = 'apex-experience-location';
      location.textContent = place;
      date.append(location);
    }
  }

  function updateCard(card, article) {
    const url = localUrl(article.url);
    if (card.getAttribute('href') !== url) card.setAttribute('href', url);
    card.dataset.apexArticle = article.id;
    card.querySelectorAll('[vulucggl1]').forEach(node => {
      if (node.getAttribute('vulucggl1') !== article.url) node.setAttribute('vulucggl1', article.url);
    });
    card.querySelectorAll(titleSelector).forEach(node => setText(node, article.title));
    card.querySelectorAll(subtitleSelector).forEach(node => setText(node, article.subtitle));
    card.querySelectorAll('[data-framer-name="Project Image"] img').forEach(image => updateCover(image, article));
    if (card.getAttribute('aria-label') !== article.title) card.setAttribute('aria-label', article.title);
  }

  function updateCover(image, article) {
    const { src, fit, background } = article.cover;
    if (image.hasAttribute('srcset')) image.removeAttribute('srcset');
    if (image.hasAttribute('sizes')) image.removeAttribute('sizes');
    if (image.getAttribute('src') !== src) image.src = src;
    if (image.alt !== '') image.alt = '';
    const fill = background ?? '#111';
    if (image.style.objectFit !== fit) image.style.objectFit = fit;
    if (image.style.getPropertyValue('--apex-cover-fill') !== fill) image.style.setProperty('--apex-cover-fill', fill);
    image.classList.add('apex-project-cover');
  }

  const tiltMedia = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let activePhoto, photoFrame = 0, photoX, photoY;
  function clearPhoto() {
    cancelAnimationFrame(photoFrame);
    photoFrame = 0;
    activePhoto?.classList.remove('apex-tilting');
    activePhoto = null;
  }

  function registerPhotos() {
    for (const image of document.querySelectorAll('#main img, .apex-degree-viewer img')) {
      if (image.closest('.framer-1cbw161, .apex-tilt-photo')) continue;
      const surface = image.closest('a[data-apex-article], .apex-photo-frame, .apex-figure-photo, .framer-12640pj')
        ?? image.parentElement;
      surface.classList.add('apex-tilt-photo');
    }
  }

  document.addEventListener('pointermove', event => {
    if (!tiltMedia.matches || event.pointerType === 'touch') return;
    let surface = event.target.closest('.apex-tilt-photo');
    if (!surface) {
      const card = event.target.closest('a[data-apex-article]');
      surface = card?.querySelector('.apex-tilt-photo');
    }
    if (surface !== activePhoto) clearPhoto();
    if (!surface) return;
    activePhoto = surface;
    photoX = event.clientX;
    photoY = event.clientY;
    if (photoFrame) return;
    photoFrame = requestAnimationFrame(() => {
      photoFrame = 0;
      const r = surface.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = Math.max(0, Math.min(1, (photoX-r.left)/r.width));
      const y = Math.max(0, Math.min(1, (photoY-r.top)/r.height));
      const strength = 14;
      surface.style.setProperty('--tilt-x', (0.5-y)*strength+'deg');
      surface.style.setProperty('--tilt-y', (x-0.5)*strength+'deg');
      surface.style.setProperty('--shine-x', x*100+'%');
      surface.style.setProperty('--shine-y', y*100+'%');
      surface.classList.add('apex-tilting');
    });
  }, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearPhoto(); });
  window.addEventListener('blur', clearPhoto);
  window.addEventListener('scroll', clearPhoto, true);
  tiltMedia.addEventListener('change', clearPhoto);

  function textCard(article) {
    const card = document.createElement('a');
    card.className = 'apex-text-card';
    card.href = localUrl(article.url);
    card.dataset.apexArticle = article.id;
    const arrow = document.createElement('span');
    arrow.className = 'apex-card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    const title = document.createElement('strong');
    title.textContent = article.title;
    const subtitle = document.createElement('span');
    subtitle.textContent = article.subtitle;
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    updateCover(image, article);
    card.append(image, arrow, title, subtitle);
    return card;
  }

  function bindLanguageControl(control) {
    const button = control.querySelector('button');
    const options = control.querySelector('ul');
    const expand = open => {
      if (open === control.hasAttribute('data-expanded')) return;
      if (open) {
        const room = document.documentElement.clientWidth - control.getBoundingClientRect().left - 8;
        control.style.setProperty('--language-offset', Math.min(0, room - parseFloat(getComputedStyle(control).getPropertyValue('--language-open-width'))) + 'px');
      }
      control.toggleAttribute('data-expanded', open);
      button.setAttribute('aria-expanded', String(open));
      options.inert = !open;
    };
    control.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') expand(true); });
    control.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') expand(false); });
    button.addEventListener('click', event => expand(event.pointerType === 'mouse' || options.inert));
    control.addEventListener('focusout', event => { if (!control.contains(event.relatedTarget)) expand(false); });
    control.addEventListener('keydown', event => {
      if (event.key === 'Escape') { expand(false); button.focus(); }
    });
    document.addEventListener('pointerdown', event => { if (!control.contains(event.target)) expand(false); });
    control.dataset.bound = '';
  }

  const control = document.getElementById('apex-dock-language');
  function updateLanguageLinks() {
    for (const link of control.querySelectorAll('a[hreflang]')) {
      link.href = localUrl(partTime ? '/projects/pixel-pathway?article=part-time-experiences' : '/#section-1', link.hreflang);
      if (link.hreflang === locale) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  bindLanguageControl(control);
  control.querySelector('button').setAttribute('aria-label', label('Language options'));
  control.querySelector('ul').setAttribute('aria-label', label('Languages'));
  updateLanguageLinks();

  let entranceFrame = 0;
  let entranceDock;
  function followDockEntrance(wrapper) {
    if (entranceDock === wrapper) return;
    cancelAnimationFrame(entranceFrame);
    entranceDock = wrapper;
    control.classList.remove('apex-dock-ready');
    function waitForDock() {
      if (!wrapper.isConnected || !wrapper.offsetHeight || !isHome) {
        entranceDock = null;
        return;
      }
      const style = getComputedStyle(wrapper);
      const destination = document.documentElement.clientHeight - parseFloat(style.bottom);
      if (Math.abs(wrapper.getBoundingClientRect().bottom - destination) > 1 || Number(style.opacity) < .99) {
        entranceFrame = requestAnimationFrame(waitForDock);
        return;
      }
      control.classList.add('apex-dock-ready');
    }
    entranceFrame = requestAnimationFrame(waitForDock);
  }

  function updateDock(main) {
    const home = isHome;
    control.classList.toggle('apex-article-language', !home);
    if (!home || !main) {
      cancelAnimationFrame(entranceFrame);
      entranceDock = null;
      control.classList.remove('apex-dock-ready');
      return;
    }
    for (const dock of main.querySelectorAll('.framer-19ty9tu-container nav')) {
      const wrapper = dock.closest('.framer-19ty9tu-container');
      wrapper.classList.add('apex-language-dock');
      if (!wrapper.offsetWidth || !wrapper.offsetHeight) continue;
      const style = getComputedStyle(wrapper);
      const shift = parseFloat(style.translate) || 0;
      followDockEntrance(wrapper);
      const right = wrapper.offsetLeft + wrapper.offsetWidth / 2 + shift;
      control.style.setProperty('--dock-language-left', Math.min(right + 6, document.documentElement.clientWidth - 46) + 'px');
      control.style.setProperty('--dock-language-bottom', parseFloat(style.bottom) + wrapper.offsetHeight / 2 + 'px');
      for (const link of dock.querySelectorAll('a[href]')) {
        const match = new URL(link.href).hash.match(/^#section-([1-5])$/);
        if (match) link.setAttribute('aria-label', label(sectionNames[Number(match[1]) - 1]));
      }
    }
  }
  const positionDock = () => updateDock(document.getElementById('main'));
  window.addEventListener('resize', positionDock);
  window.addEventListener('pageshow', event => {
    if (event.persisted) entranceDock = null;
    positionDock();
  });
  document.addEventListener('framer:pageview', positionDock);
  document.addEventListener('animationend', positionDock);
  document.addEventListener('transitionend', positionDock);
  positionDock();

  const mouseHover = matchMedia('(hover: hover) and (pointer: fine)');
  let rimFrame = 0;
  let pointerX, pointerY;
  const rimButtons = () => document.querySelectorAll('.apex-language-trigger');
  function clearRims() {
    cancelAnimationFrame(rimFrame);
    rimFrame = 0;
    for (const button of rimButtons()) button.style.setProperty('--rim-strength', '0');
  }
  function paintRims() {
    rimFrame = 0;
    for (const button of rimButtons()) {
      const rect = button.getBoundingClientRect();
      if (!rect.width) continue;
      const dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right);
      const dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom);
      const strength = Math.max(0, 1 - Math.hypot(dx, dy) / 115);
      const angle = Math.atan2(pointerY - rect.top - rect.height / 2, pointerX - rect.left - rect.width / 2);
      button.style.setProperty('--rim-strength', strength.toFixed(3));
      button.style.setProperty('--rim-angle', (angle * 180 / Math.PI + 90).toFixed(1) + 'deg');
    }
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !mouseHover.matches) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!rimFrame) rimFrame = requestAnimationFrame(paintRims);
  }, { passive: true });
  window.addEventListener('blur', clearRims);
  mouseHover.addEventListener('change', clearRims);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearRims(); });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearRims(); });

  const softwareIcons = Object.entries(portfolioContent.tools);

  function updateSoftware(main) {
    for (const grid of main.querySelectorAll('#section-4 .framer-1sbg7t8')) {
      if (grid.children.length < 8) continue;
      softwareIcons.forEach(([name, src], index) => {
        const card = grid.children[4 + index] ?? grid.appendChild(grid.children[7].cloneNode(true));
        const caption = card.querySelector('p');
        const image = card.querySelector('img');
        if (!caption || !image || (card.dataset.software === name && caption.textContent === name)) return;
        setText(caption, name);
        image.removeAttribute('srcset');
        image.src = src;
        image.style.objectFit = 'contain';
        card.dataset.software = name;
      });
    }
  }

  function updateEducation(main) {
    for (const viewer of document.querySelectorAll('.apex-degree-viewer')) {
      setText(viewer.querySelector('button'), local('關閉', 'Close', '閉じる'));
      const caption = viewer.querySelector('figcaption');
      if (locale !== 'zh-Hant') setText(caption, caption.dataset[locale]);
    }
    for (const link of main.querySelectorAll(':is(#section-3,#section-4) a[href*="linkedin.com/"]')) {
      link.replaceWith(...link.childNodes);
    }
    for (const [selector, degree, name] of [
      ['.framer-1q78gab', 'masters', local('查看供應鏈管理理學碩士學位證書','View master’s degree certificate','修士の学位記を見る')],
      ['.framer-1oncrx5', 'bachelors', local('查看企業管理學士學位證書','View bachelor’s degree certificate','学士の学位記を見る')],
    ]) {
      for (const row of main.querySelectorAll('#section-4 ' + selector)) {
        if (row.querySelector('.apex-degree')) continue;
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'apex-degree';
        trigger.setAttribute('aria-label', name);
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('popovertarget', 'apex-degree-' + degree);
        row.append(trigger);
      }
    }
  }

  function openPhoto(button) {
    const album = button.closest('.apex-photos, .apex-article-body');
    const clicked = button.querySelector('img');
    const originals = album.querySelectorAll('.apex-photo-sequence:first-child img, .apex-figure-photo img');
    const photos = [...new Map(Array.from(originals, photo => [photo.src, photo])).values()];
    let index = photos.findIndex(photo => photo.src === clicked.src);
    if (index < 0) index = photos.push(clicked) - 1;

    const dialog = document.createElement('dialog');
    dialog.className = 'apex-photo-viewer';
    dialog.setAttribute('aria-label', local('照片', 'Photos', '写真'));
    const surface = document.createElement('div');
    surface.className = 'apex-viewer-image apex-tilt-photo';
    const image = document.createElement('img');
    surface.append(image);
    const controls = document.createElement('div');
    controls.className = 'apex-viewer-controls';
    const counter = document.createElement('output');
    counter.setAttribute('aria-live', 'polite');

    function show(step) {
      clearPhoto();
      index = (index + step + photos.length) % photos.length;
      image.alt = photos[index].alt;
      image.src = photos[index].src;
      counter.textContent = (index + 1) + '/' + photos.length;
    }
    function action(symbol, name, handler) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = symbol;
      element.setAttribute('aria-label', name);
      element.onclick = handler;
      return element;
    }
    const previous = action('←', local('上一張', 'Previous photo', '前の写真'), () => show(-1));
    const next = action('→', local('下一張', 'Next photo', '次の写真'), () => show(1));
    previous.disabled = next.disabled = photos.length === 1;
    controls.append(previous, counter, next);
    const close = action('×', local('關閉', 'Close', '閉じる'), () => dialog.close());
    close.className = 'apex-viewer-close';
    dialog.append(close, surface, controls);
    let touchStart;
    surface.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      touchStart = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    });
    surface.addEventListener('pointercancel', () => { touchStart = null; });
    surface.addEventListener('pointerup', event => {
      if (!touchStart || event.pointerType !== 'touch') return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? 1 : -1);
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      clearPhoto();
      dialog.remove();
      button.focus({ preventScroll: true });
    }, { once: true });
    document.body.append(dialog);
    show(0);
    dialog.showModal();
  }

  function bindPhotoScrolling(track) {
    const row = track.parentElement;
    let pointer = null;
    let lastX = 0;
    let startY = 0;
    let dragged = false;

    function scrollByPixels(distance) {
      const cycle = track.firstElementChild.getBoundingClientRect().width;
      const marquee = track.getAnimations().find(animation => animation.animationName === 'apex-photo-marquee');
      if (!marquee || !cycle) {
        const before = row.scrollLeft;
        row.scrollLeft += distance;
        return row.scrollLeft !== before;
      }
      const timing = marquee.effect.getTiming();
      const sign = timing.direction === 'reverse' ? -1 : 1;
      const time = marquee.currentTime + sign * distance / cycle * timing.duration;
      marquee.currentTime = ((time % timing.duration) + timing.duration) % timing.duration;
      return true;
    }
    row.addEventListener('wheel', event => {
      if (event.ctrlKey) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? row.clientWidth : 1;
      if (delta && scrollByPixels(delta * unit)) event.preventDefault();
    }, { passive: false });
    row.addEventListener('dragstart', event => event.preventDefault());
    row.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = event.pointerId;
      lastX = event.clientX;
      startY = event.clientY;
      dragged = false;
    });
    row.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer || !(event.buttons & 1)) return;
      const distance = lastX - event.clientX;
      if (!dragged && (Math.abs(distance) < 5 || Math.abs(distance) < Math.abs(event.clientY - startY))) return;
      if (!dragged) row.setPointerCapture(pointer);
      dragged = true;
      row.classList.add('apex-dragging');
      scrollByPixels(distance);
      lastX = event.clientX;
    });
    const finish = () => {
      pointer = null;
      row.classList.remove('apex-dragging');
    };
    row.addEventListener('pointerup', finish);
    row.addEventListener('pointercancel', finish);
    row.addEventListener('lostpointercapture', event => { if (event.target === row) finish(); });
    row.addEventListener('click', event => {
      if (dragged && event.detail) {
        event.stopPropagation();
        event.preventDefault();
      }
      dragged = false;
    }, true);
  }

  function startPhotoGallery(gallery) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    for (const track of gallery.querySelectorAll('.apex-photo-track')) {
      const repeat = track.firstElementChild.cloneNode(true);
      repeat.setAttribute('aria-hidden', 'true');
      repeat.querySelectorAll('button').forEach(button => { button.tabIndex = -1; });
      track.append(repeat);
      bindPhotoScrolling(track);
    }
    const observer = new IntersectionObserver(([entry]) => {
      gallery.classList.toggle('in-view', entry.isIntersecting);
    });
    observer.observe(gallery);
    gallery.addEventListener('click', event => {
      const button = event.target.closest('.apex-photo-frame');
      if (!button) return;
      openPhoto(button);
    });
    gallery.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible') || reduced.matches) return;
      gallery.classList.add('keyboard-gallery');
      event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    gallery.addEventListener('focusout', event => {
      if (!gallery.contains(event.relatedTarget)) gallery.classList.remove('keyboard-gallery');
    });
  }

  function updateLanguageLevels(main) {
    const section = main.querySelector('#languages');
    if (!section || section.querySelector('.apex-language-levels')) return;
    const levels = [
      [local('中文', 'Chinese', '中国語'), local('土生土長台灣人', 'Born and raised in Taiwan', '台湾生まれ、台湾育ち')],
      [local('英文', 'English', '英語'), 'IELTS 6.5'],
      [local('日文', 'Japanese', '日本語'), 'JLPT N1']
    ];
    const list = document.createElement('ul');
    list.className = 'apex-language-levels';
    for (const [language, detail] of levels) {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = language;
      const track = document.createElement('span');
      track.className = 'apex-level-track';
      track.setAttribute('aria-hidden', 'true');
      const qualification = document.createElement('span');
      qualification.className = 'apex-level-detail';
      qualification.textContent = detail;
      row.append(name, track, qualification);
      list.append(row);
    }
    section.append(list);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        list.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: .35 });
    observer.observe(list);
  }

  function updateHome(main) {
    updateLanguageLevels(main);
    updateEducation(main);
    updateSoftware(main);
    const gallery = document.getElementById('apex-home-photos');
    const links = main.querySelector('#section-5 [data-framer-name="Links"]');
    if (gallery && links && !links.querySelector('.apex-photos')) {
      links.prepend(gallery.content.cloneNode(true));
      {
        links.querySelectorAll('.apex-photo-row').forEach((row, index) => row.setAttribute('aria-label', local('照片，第 '+(index+1)+' 列','Photos, row '+(index+1),'写真、第'+(index+1)+'列')));
        links.querySelectorAll('.apex-photo-row img').forEach((image, index) => { image.alt = local('作品集照片 ','Portfolio photo ','ポートフォリオ写真 ')+(index+1); });
        startPhotoGallery(links.querySelector('.apex-photos'));
      }
    }

    const experience = main.querySelector('#section-3 [data-framer-name="Work Experience"]');
    if (!experience) return;
    const partTime = experience.querySelector('[data-framer-name="Part-Time Experience"] [data-framer-name="Description"]');
    if (partTime && !partTime.parentElement.querySelector('[data-apex-article="part-time-experiences"]')) {
      const card = textCard(byId.get('part-time-experiences'));
      card.classList.add('apex-part-time-card');
      partTime.after(card);
    }

    const selected = experience.querySelectorAll('[data-framer-name="Selected Projects"]');
    if (selected.length !== featured.length) return;
    let specialCard;
    selected.forEach((section, index) => {
      const grid = section.lastElementChild;
      const cards = [...grid.children].filter(child => child.matches('a:not(.apex-text-card)'));
      featured[index].forEach((id, position) => {
        if (cards[position]) updateCard(cards[position], byId.get(id));
        else if (!grid.querySelector(`[data-apex-article="${id}"]`)) grid.append(textCard(byId.get(id)));
      });
      if (index === 1 && cards[1]) {
        specialCard = cards[1];
        specialCard.remove();
      }
    });

    if (!experience.querySelector(':scope > [data-apex-more]')) {
      const more = document.createElement('div');
      more.dataset.apexMore = '';
      additional.forEach(({ title, ids }) => {
        const group = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = label(title);
        const grid = document.createElement('div');
        grid.className = 'apex-card-grid';
        ids.forEach(id => {
          const article = byId.get(id);
          if (id === 'verdeclean-tsmc-rfp-translation' && specialCard) {
            const card = specialCard;
            card.classList.add('apex-existing-card');
            updateCard(card, article);
            grid.append(card);
          } else {
            grid.append(textCard(article));
          }
        });
        group.append(heading, grid);
        more.append(group);
      });
      experience.append(more);
    }
  }

  function updateDetail(main, active) {
    if (!active) return;
    const details = main.querySelector('.framer-1b0n5fl');
    if (!details) return;
    setText(details.querySelector('.framer-b70hgy h2'), active.title);
    setText(details.querySelector('.framer-1h3vfg5 p'), active.category);
    const about = detailParagraph(details.querySelector('.framer-rzjrs3'));
    setText(about, active.about);
    const attribution = about.parentElement.querySelector('.apex-framework-source');
    if (active.id === 'ecosystem-study' && !attribution) {
      const source = document.createElement('p');
      source.className = 'apex-framework-source framer-text';
      const link = document.createElement('a');
      link.href = 'https://bme.engineering.arizona.edu/person/steve-hsu';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = local('架構來源：亞利桑那貿易投資處處長 徐竹先 ↗', 'Framework shared by Steve Hsu, Arizona Trade & Investment Office – Taiwan ↗', '枠組みの出典：アリゾナ州貿易・投資事務所（台湾）の徐竹先氏 ↗');
      source.append(link);
      about.after(source);
    } else if (active.id !== 'ecosystem-study') {
      attribution?.remove();
    }
    const achievement = detailParagraph(details.querySelector('.framer-ebeb9p'));
    let strong = achievement.firstElementChild;
    if (strong?.tagName !== 'STRONG' || achievement.childNodes.length !== 1) {
      strong = document.createElement('strong');
      strong.className = 'framer-text';
      achievement.replaceChildren(strong);
    }
    setText(strong, active.achievement);
    const covers = [...details.parentElement.children].filter(node =>
      node.matches('.framer-12640pj, .ssr-variant:has(.framer-12640pj)'));
    for (const cover of covers) {
      const isAcjCover = active.id === 'arizona-chip-journey';
      cover.classList.toggle('acj-detail-cover', isAcjCover);
      const imageArticle = isAcjCover
        ? { ...active, cover: { ...active.cover, src: '/assets/experience/acj-detail-cover-no-text.png', fit: 'contain' } }
        : active;
      cover.querySelectorAll('img').forEach(image => updateCover(image, imageArticle));
    }
    updateArticleReading(details, active);
    if (document.title !== `${active.title} | Jarvis Lin`) document.title = `${active.title} | Jarvis Lin`;

    const related = main.querySelector('.framer-q1fycs');
    if (related && related.dataset.apexRelated !== active.id) {
      related.dataset.apexRelated = active.id;
      related.classList.add('apex-card-grid');
      related.replaceChildren(...articles.filter(article => article.id !== active.id).map(textCard));
    }
    for (const card of main.querySelectorAll('.framer-q1fycs a:not(.apex-text-card)')) {
      card.classList.add('apex-related-card');
      const article = byRoute.get(new URL(card.href).pathname);
      card.hidden = article?.id === active.id;
      if (article) updateCard(card, article);
    }

    const back = main.querySelector('.framer-15jz59f a');
    if (back) {
      if (back.getAttribute('href') !== experienceUrl) back.href = experienceUrl;
      setText(back, label('Back to Experience'));
    }
  }

  function updateArticleReading(details, article) {
    const legacyAction = details.querySelector('.framer-1wmfxcy');
    if (legacyAction) legacyAction.hidden = true;
    const layout = details.parentElement;
    layout.classList.add('apex-project-layout');
    let readingBlock = details.querySelector('#apex-full-article');
    const needsReadingBlock = readingBlock?.dataset.article !== article.id;
    if (needsReadingBlock) {
      readingBlock?.remove();
      readingBlock = articleSection(article, details);
      readingBlock.id = 'apex-full-article';
      readingBlock.dataset.article = article.id;
      details.insertBefore(readingBlock, legacyAction);
    }
    const previousAction = layout.querySelector(':scope > .apex-project-action');
    const adjusting = ['arizona-chip-journey', 'ecosystem-study'].includes(article.id);
    if (!adjusting && !article.resource) {
      previousAction?.remove();
      return;
    }
    if (previousAction) {
      if (!needsReadingBlock && previousAction.dataset.article === article.id) {
        if (previousAction.nextElementSibling !== details) details.before(previousAction);
        return;
      }
      previousAction.remove();
    }
    if (adjusting) {
      const status = document.createElement('span');
      status.className = 'apex-project-action apex-project-status';
      status.dataset.article = article.id;
      status.textContent = local('目前調整中', 'Currently being updated', '現在調整中');
      details.before(status);
      return;
    }
    const action = document.createElement('a');
    action.className = 'apex-project-action';
    action.dataset.article = article.id;
    action.textContent = article.id === 'arizona-innovation-map' ? local('開啟地圖 · 逐步更新中', 'Open map · Updated in stages', '地図を開く · 順次更新中') : label('Live Project');
    action.href = article.resource;
    action.target = '_blank';
    action.rel = 'noopener noreferrer';
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    action.append(arrow);
    details.before(action);
  }

  function articleSection(article, details) {
    const section = document.createElement('section');
    section.className = 'framer-58v0yv apex-article-section';
    section.tabIndex = -1;
    section.setAttribute('aria-labelledby', 'apex-article-heading');
    const heading = details.querySelector('.framer-16p9p7i').cloneNode(true);
    const title = heading.querySelector('p');
    title.id = 'apex-article-heading';
    title.textContent = local('內文', 'Article', '本文');
    title.setAttribute('role', 'heading');
    title.setAttribute('aria-level', '3');
    section.append(heading, articleBody(article));
    if (article.id === 'ecosystem-study') {
      section.hidden = true;
    } else {
      const body = section.querySelector('.apex-article-body');
      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'apex-inline-preview';
      preview.textContent = article.body.filter(([tag]) => tag === 'p').map(([, text]) => text).join(' ');
      body.hidden = true;
      preview.setAttribute('aria-label', local('展開內文', 'Read full article', '本文を読む'));
      preview.setAttribute('aria-expanded', 'false');
      section.insertBefore(preview, body);
    }
    return section;
  }

  function articleBody(article) {
    const body = document.createElement('div');
    body.className = 'apex-article-body';
    let list;
    let gallery;
    for (const [tag, text] of article.body) {
      if (tag === 'figure') {
        list = undefined;
        if (!gallery) {
          gallery = document.createElement('div');
          gallery.className = 'apex-article-gallery';
          body.append(gallery);
        }
        gallery.append(articleFigure(text));
        continue;
      }
      gallery = undefined;
      if (tag === 'li') {
        if (!list) {
          list = document.createElement('ul');
          body.append(list);
        }
        const item = document.createElement('li');
        item.textContent = text;
        list.append(item);
      } else {
        list = undefined;
        const block = document.createElement(tag === 'p' ? 'p' : 'h3');
        if (tag === 'p') block.className = 'framer-text framer-styles-preset-11u1l4t';
        block.textContent = text;
        body.append(block);
      }
    }
    return body;
  }

  function articleFigure({ path, alt, caption, width, height }) {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = path.includes('/verdeclean-rfp-feedback-')
      ? '/assets/experience/verdeclean-rfp-feedback.png?v=6c71367ace7b'
      : (images[path] || path) + (path.includes('/verdeclean-rfp-') ? '?v=original-2' : '');
    image.alt = alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    if (width && height) {
      image.width = width;
      image.height = height;
    }
    const surface = document.createElement('button');
    surface.type = 'button';
    surface.setAttribute('aria-haspopup', 'dialog');
    surface.addEventListener('click', () => openPhoto(surface));
    surface.className = 'apex-figure-photo';
    surface.append(image);
    figure.append(surface);
    if (caption) {
      const description = document.createElement('figcaption');
      description.textContent = caption;
      figure.append(description);
    }
    return figure;
  }

  function detailParagraph(container) {
    const existing = container.querySelector('p');
    if (existing) return existing;
    const paragraph = document.createElement('p');
    paragraph.className = 'framer-text framer-styles-preset-11u1l4t';
    container.append(paragraph);
    return paragraph;
  }

  function render() {
    const main = document.getElementById('main');
    if (main) {
      main.querySelectorAll('a[href="https://instagram.com"], a[href="https://www.instagram.com/"]').forEach(link => link.remove());
      for (const image of main.querySelectorAll('.framer-12yx6jv img, .framer-1cbw161 img')) image.remove();
      for (const link of main.querySelectorAll('#section-5 a[href]')) {
        const href = link.getAttribute('href');
        if (href.startsWith('mailto:')) {
          link.href = 'mailto:jarvislintggc@gmail.com';
          setText(link, 'jarvislintggc@gmail.com');
        } else if (href.startsWith('tel:')) {
          link.href = 'tel:+886981246124';
          setText(link, '+886 981-246-124');
        } else if (/^https?:\/\/(www\.)?(dribbble\.com|x\.com|behance\.net)\/?$/.test(href)) {
          link.remove();
        } else if (link.href.includes('linkedin.com')) {
          link.href = 'https://www.linkedin.com/in/jarvis-lin-42071b344/';
          link.removeAttribute('aria-hidden');
          link.setAttribute('aria-label', 'LinkedIn');
        }
      }
      for (const link of main.querySelectorAll('a.framer-nnkAO')) {
        const file = locale === 'ja' ? 'CV_Jarvis_Lin_JP.pdf' : locale === 'zh-Hant' ? 'CV_Jarvis_Lin_CN.pdf' : 'CV_Jarvis_Lin_EN.pdf?v=d5841b5a';
        const url = '/assets/resume/' + file;
        if (link.getAttribute('href') !== url) link.setAttribute('href', url);
        if (!link.hasAttribute('aria-controls')) {
          link.setAttribute('aria-controls','resume-options');
          link.setAttribute('aria-expanded','false');
          link.setAttribute('role','button');
        }
      }
      if (isHome) updateHome(main);
      else {
        const active = partTime ? byId.get('part-time-experiences') : byId.get(new URLSearchParams(location.search).get('article')) ?? byRoute.get(location.pathname.replace(/\/$/, ''));
        updateDetail(main, active);
      }
      addExperienceLocations(main);
      translateCopy(main);
      updateDock(main);
      registerPhotos();
      if (isHome) document.documentElement.classList.add('portfolio-ready');
    }
  }

  let scheduled = false;
  let ready = false;
  function scheduleRender() {
    if (!ready || scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      render();
    });
  }
  const main = document.getElementById('main');
  const contentObserver = new MutationObserver(scheduleRender);
  contentObserver.observe(main, { childList: true, subtree: true });
  new MutationObserver(() => {
    const current = document.getElementById('main');
    if (current && current !== observedMain) {
      contentObserver.disconnect();
      contentObserver.observe(current, { childList: true, subtree: true });
      observedMain = current;
      scheduleRender();
    }
  }).observe(main.parentElement, { childList: true });
  let observedMain = main;
  window.addEventListener('popstate', scheduleRender);
  window.addEventListener('hashchange', scheduleRender);
  document.addEventListener('framer:pageview', scheduleRender);

  function startAfterFramer() {
    const deadline = performance.now() + 3000;
    function waitForHydration() {
      const root = main.querySelector('[data-framer-root]');
      const hydrated = root && Object.keys(root).some(key => key.startsWith('__reactFiber$'));
      if (!hydrated && performance.now() < deadline) {
        requestAnimationFrame(waitForHydration);
        return;
      }
      ready = true;
      scheduleRender();
    }
    requestAnimationFrame(waitForHydration);
  }
  startAfterFramer();

  // Use saved page HTML for article navigation instead of Framer's original CMS routing.
  window.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target instanceof Element) {
      const preview = event.target.closest('button.apex-inline-preview');
      if (preview) {
        const body = preview.nextElementSibling;
        if (body?.classList.contains('apex-article-body')) {
          event.stopImmediatePropagation();
          body.hidden = false;
          preview.remove();
        }
        return;
      }
      const sectionLink = event.target.closest('nav[data-framer-name="Desktop 1"] a, nav[data-framer-name="Mobile 1"] a');
      const hash = sectionLink?.href && new URL(sectionLink.href).hash;
      if (hash && /^#section-[1-5]$/.test(hash)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        location.hash = hash;
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    const link = event.target.closest('a[data-apex-article], .framer-15jz59f a');
    if (!link || link.target || !link.href.startsWith(location.origin + '/')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(link.matches('.framer-15jz59f a') ? experienceUrl : link.href);
  }, true);
})(portfolioContent);
