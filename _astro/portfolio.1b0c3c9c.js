(function mountPortfolio(){
  const {locale,activeId,active,tools,paragraphs,emphasis,uiLabels,dates,resume,experienceUrl,sectionNames,contact}=JSON.parse(document.getElementById('portfolio-data').textContent);
  const local = (zh, en, ja) => locale === 'ja' ? ja : locale === 'en' ? en : zh;
  const setLanguage = () => {
    if (document.documentElement.lang !== locale) document.documentElement.lang = locale;
  };
  setLanguage();
  new MutationObserver(setLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const experienceLocations = new Map(dates);
  const labels = new Map(Object.entries(uiLabels).map(([text, value]) => [text.toLowerCase(), value]));


  labels.set("links", sectionNames[4]);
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

  function label(text) {
    return labels.get(text.toLowerCase()) ?? text;
  }

  const paragraphKeys = new Map(Object.entries(paragraphs).map(([key, text]) => [text.replace(/\s+/g, ' ').trim(), key]));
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
      const parts = emphasis?.[paragraphKey];
      if (parts && !target.querySelector('strong')) {
        target.replaceChildren(...parts.map((part, index) => {
          if (index % 2 === 0) return part;
          const strong = document.createElement('strong');
          strong.textContent = part;
          return strong;
        }));
      }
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
      const entry = experienceLocations.get(date.textContent.trim().replace(/\s+/g, ' '));
      if (!entry) continue;
      const [period, place] = entry;
      if (period) setText(date, period);
      if (!place) continue;
      const location = document.createElement('span');
      location.className = 'apex-experience-location';
      location.textContent = place;
      date.append(location);
    }
  }

  // Only the layout belongs to Framer. Mount complete Astro groups after hydration.
  const projectGroups = [...document.querySelectorAll('template[data-project-group]')];
  function mountCards(grid, template) {
    if (!grid || !template) return;
    if (grid.hasAttribute('data-projects-mounted') && grid.childElementCount === template.content.childElementCount &&
        (!grid.childElementCount || grid.firstElementChild.hasAttribute('data-apex-article'))) return;
    grid.replaceChildren(template.content.cloneNode(true));
    grid.dataset.projectsMounted = '';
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

  // Both glass menus use the same hover, touch, keyboard and hint behavior.
  function bindDockMenu(control) {
    const button = control.querySelector('button');
    const options = control.querySelector('ul');
    const expand = open => {
      if (open === control.hasAttribute('data-expanded')) return;
      if (open) {
        dismissDockHints();
        if (control.id === 'apex-dock-language') {
          const room = document.documentElement.clientWidth - control.getBoundingClientRect().left - 8;
          const width = parseFloat(getComputedStyle(control).getPropertyValue('--language-open-width'));
          control.style.setProperty('--language-offset', Math.min(0, room - width) + 'px');
        }
      }
      control.toggleAttribute('data-expanded', open);
      button.setAttribute('aria-expanded', String(open));
      options.inert = !open;
    };
    control.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') expand(true); });
    control.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') expand(false); });
    button.addEventListener('click', event => expand(event.pointerType === 'mouse' || options.inert));
    options.addEventListener('click', event => {
      if (!event.target.closest('button')) return;
      if (options.contains(document.activeElement)) button.focus({preventScroll:true});
      expand(false);
    });
    control.addEventListener('focusout', event => { if (!control.contains(event.relatedTarget)) expand(false); });
    control.addEventListener('keydown', event => {
      if (event.key === 'Escape') { expand(false); button.focus(); }
    });
    document.addEventListener('pointerdown', event => { if (!control.contains(event.target)) expand(false); });
    control.dataset.bound = '';
  }

  const control = document.getElementById('apex-dock-language');
  const winterMenu = document.getElementById('winter-switch');
  const dockMenus = [control, winterMenu].filter(Boolean);
  let hintScheduled = false;
  let hintTimer;
  function dismissDockHints() {
    clearTimeout(hintTimer);
    dockMenus.forEach(menu => menu.removeAttribute('data-hint'));
    document.removeEventListener('keydown', onHintKey);
  }
  function onHintKey(event) {
    if (event.key === 'Escape') dismissDockHints();
  }
  function showDockHints() {
    if (hintScheduled || activeId || document.hidden) return;
    hintScheduled = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    hintTimer = setTimeout(() => {
      if (document.hidden) { hintScheduled = false; return; }
      if (dockMenus.some(menu => menu.hasAttribute('data-expanded'))) return;
      dockMenus.forEach(menu => menu.setAttribute('data-hint', ''));
      document.addEventListener('keydown', onHintKey);
      hintTimer = setTimeout(dismissDockHints, 4000);
    }, reduced ? 0 : 1015);
  }
  // Replay on each visit, including restores from the back/forward cache.
  window.addEventListener('pagehide', () => {
    dismissDockHints();
    hintScheduled = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && control.classList.contains('apex-dock-ready')) showDockHints();
  });
  dockMenus.forEach(bindDockMenu);

  let entranceFrame = 0;
  let entranceDock;
  function followDockEntrance(wrapper) {
    if (entranceDock === wrapper) return;
    cancelAnimationFrame(entranceFrame);
    entranceDock = wrapper;
    control.classList.remove('apex-dock-ready');
    function waitForDock() {
      if (!wrapper.isConnected || !wrapper.offsetHeight || activeId) {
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
      showDockHints();
    }
    entranceFrame = requestAnimationFrame(waitForDock);
  }

  // Set the SVG itself so mobile browsers need no CSS path support.
  const cameraPath = 'M44 66H80L98 38H158L176 66H212Q232 66 232 86V198Q232 218 212 218H44Q24 218 24 198V86Q24 66 44 66Z M170 141A42 42 0 1 1 86 141A42 42 0 1 1 170 141Z';
  function updateDock(main) {
    const home = !activeId;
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
      control.style.setProperty('--dock-language-left', Math.min(right + 6, document.documentElement.clientWidth - control.offsetWidth - 4) + 'px');
      control.style.setProperty('--dock-language-bottom', parseFloat(style.bottom) + wrapper.offsetHeight / 2 + 'px');
      // The selected desktop item loses its href while Framer switches variants.
      dock.querySelectorAll('a').forEach((link, index) => {
        if (sectionNames[index] && link.getAttribute('aria-label') !== sectionNames[index]) link.setAttribute('aria-label', sectionNames[index]);
        link.toggleAttribute('data-life-nav', index === 4);
        if (index === 4) {
          for (const path of link.querySelectorAll('[data-framer-name="Icon"] svg path')) {
            if (path.getAttribute('d') !== cameraPath) path.setAttribute('d', cameraPath);
          }
        }
      });
    }
  }
  const positionDock = () => updateDock(document.getElementById('main'));
  window.addEventListener('resize', positionDock);
  window.addEventListener('pageshow', event => {
    if (event.persisted) entranceDock = null;
    positionDock();
  });
  document.addEventListener('framer:pageview', positionDock);
  // Letter flips and unrelated transitions don't change the dock's geometry.
  const dockSize = new ResizeObserver(positionDock);
  if (!activeId) document.querySelectorAll('.framer-19ty9tu-container').forEach(el => dockSize.observe(el));
  positionDock();

  const mouseHover = matchMedia('(hover: hover) and (pointer: fine)');
  let rimFrame = 0, rimActive = false;
  let pointerX, pointerY;
  const rimButtons = () => document.querySelectorAll('[data-magnetic], .project-launch, .project-pending');
  function clearRims() {
    cancelAnimationFrame(rimFrame);
    rimFrame = 0;
    if (!rimActive) return;
    rimActive = false;
    for (const button of rimButtons()) button.style.setProperty('--rim-strength', '0');
  }
  function paintRims() {
    rimFrame = 0;
    rimActive = true;
    for (const button of rimButtons()) {
      // Measure the stationary wrapper so the magnetic pull cannot feed back into itself.
      const magnetic = button.hasAttribute('data-magnetic');
      const rect = (magnetic ? button.parentElement : button).getBoundingClientRect();
      if (!rect.width) continue;
      const dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right);
      const dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom);
      const strength = Math.max(0, 1 - Math.hypot(dx, dy) / 115);
      button.style.setProperty('--rim-strength', strength.toFixed(3));
      if (!strength) continue;
      const x = pointerX - rect.left - rect.width / 2;
      const y = pointerY - rect.top - rect.height / 2;
      button.style.setProperty('--rim-angle', (Math.atan2(y, x) * 180 / Math.PI + 90).toFixed(1) + 'deg');
      if (magnetic) {
        const pull = 6 / Math.max(54, Math.hypot(x, y));
        button.style.setProperty('--pull-x', (x * pull).toFixed(2) + 'px');
        button.style.setProperty('--pull-y', (y * pull).toFixed(2) + 'px');
      }
    }
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !mouseHover.matches) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!rimFrame) rimFrame = requestAnimationFrame(paintRims);
  }, { passive: true });
  window.addEventListener('blur', clearRims);
  window.addEventListener('scroll', clearRims, {passive:true});
  mouseHover.addEventListener('change', clearRims);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearRims(); });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearRims(); });

  const softwareIcons = Object.entries(tools ?? {});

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
    const album = button.closest('.apex-article-body');
    const clicked = button.querySelector('img');
    const originals = album.querySelectorAll('.apex-figure-photo img');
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
    let touchStart, dragged = false;
    surface.style.cursor = photos.length > 1 ? 'pointer' : 'default';
    surface.addEventListener('click', () => {
      if (!dragged && photos.length > 1) show(1);
    });
    surface.addEventListener('pointerdown', event => {
      dragged = !event.isPrimary;
      if (event.pointerType !== 'touch') return;
      touchStart = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    });
    surface.addEventListener('pointercancel', () => { touchStart = null; dragged = true; });
    surface.addEventListener('pointerup', event => {
      if (!touchStart || event.pointerType !== 'touch') return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      dragged = Math.max(Math.abs(dx), Math.abs(dy)) > 8;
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

  function updateLanguageLevels(main) {
    const section = main.querySelector('#languages');
    if (!section || section.querySelector('.apex-language-levels')) return;
    const list = document.getElementById('language-levels').content.firstElementChild.cloneNode(true);
    section.append(list);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        list.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: .35 });
    observer.observe(list);
  }

  // Paint four short-lived strips instead of compositing one layer per glyph.
  // The original translated links remain in the document for input and focus.
  function turnContactLetters(group) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const rows = [];
    const ratio = Math.min(devicePixelRatio, 2);
    for (const paragraph of group.querySelectorAll('p')) {
      const text = paragraph.querySelector('a') || paragraph;
      const label = text.textContent;
      const letters = Array.from(label);
      if (!letters.length) continue;
      const style = getComputedStyle(text);
      const {width, height} = paragraph.getBoundingClientRect();
      if (!width || !height) continue;
      const layer = document.createElement('canvas');
      layer.className = 'contact-turn';
      layer.setAttribute('aria-hidden', 'true');
      layer.width = Math.ceil(width * ratio);
      layer.height = Math.ceil(height * ratio);
      const ctx = layer.getContext('2d');
      if (!ctx) return;
      const bitmap = document.createElement('canvas');
      bitmap.width = layer.width;
      bitmap.height = layer.height;
      const ink = bitmap.getContext('2d');
      if (!ink) return;
      ink.scale(ratio, ratio);
      ink.font = style.font;
      ink.fillStyle = style.color;
      const metrics = ink.measureText(label);
      const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
      const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
      const baseline = (height + ascent - descent) / 2;
      ink.fillText(label, 0, baseline);
      const step = Math.min(72, 1240 / letters.length);
      // Each boundary includes the preceding letters' kerning.
      const edges = [0];
      let prefix = '';
      for (const letter of letters) {
        prefix += letter;
        edges.push(Math.round(ink.measureText(prefix).width * ratio));
      }
      rows.push({paragraph, layer, ctx, bitmap, edges, step});
    }
    for (const {paragraph, layer} of rows) paragraph.after(layer);
    const start = performance.now();
    const duration = 560;
    function draw(now) {
      const elapsed = Math.max(0, now - start);
      for (let i = rows.length - 1; i >= 0; i--) {
        const {layer, ctx, bitmap, edges, step} = rows[i];
        const count = edges.length - 1;
        if (elapsed >= (count - 1) * step + duration || motion.matches ||
            !layer.isConnected || group.dataset.contactMotion === 'hidden') {
          layer.remove();
          rows.splice(i, 1);
          continue;
        }
        // Copy finished text in one pass, then scale the moving letters individually.
        const first = Math.max(0, Math.ceil((elapsed - duration) / step));
        const last = Math.min(count - 1, Math.floor(elapsed / step));
        ctx.clearRect(0, 0, layer.width, layer.height);
        ctx.globalAlpha = 1;
        const h = layer.height;
        if (first) ctx.drawImage(bitmap, 0, 0, edges[first], h, 0, 0, edges[first], h);
        for (let j = first; j <= last; j++) {
          const t = (elapsed - j * step) / duration;
          const eased = 1 - (1 - t) ** 4;
          const width = edges[j + 1] - edges[j];
          const visible = width * Math.sin(eased * Math.PI / 2);
          const x = edges[j] + (width - visible) / 2;
          ctx.globalAlpha = eased;
          ctx.drawImage(bitmap, edges[j], 0, width, h, x, 0, visible, h);
        }
      }
      if (rows.length) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  let contacts;
  const mobileContacts = matchMedia('(max-width:809px)');
  const scrollingContacts = matchMedia('(max-width:809px), (max-height:620px)');
  let bubbleObserver;
  let contactVisibility;
  function mountContacts(main) {
    const group = main.querySelector('#section-1 [data-framer-name="links"]');
    const bubble = document.querySelector('.home-bubble-trigger');
    if (!group || !bubble || contacts === group) return;
    bubbleObserver?.disconnect();
    contactVisibility?.disconnect();
    contacts = group;
    const linkedin = group.querySelector('a[href*="linkedin.com/"]');
    const fullLabel = linkedin?.textContent;
    let inView = false;
    function syncContacts() {
      if (group !== contacts) return;
      const show = scrollingContacts.matches ? inView : !bubble.hasAttribute('data-blurring');
      group.dataset.contactMotion = show ? 'shown' : 'hidden';
      if (show && !group.hasAttribute('data-contact-entered')) {
        group.setAttribute('data-contact-entered', '');
        turnContactLetters(group);
      }
    }
    function adaptLayout() {
      setText(linkedin, mobileContacts.matches ? 'LinkedIn · ' + contact.name : fullLabel);
      syncContacts();
    }
    mobileContacts.onchange = adaptLayout;
    scrollingContacts.onchange = syncContacts;
    // On phones and in short windows, the name scrolls away before the links.
    contactVisibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (scrollingContacts.matches) syncContacts();
    }, {rootMargin:'0px 0px -84px 0px'});
    // Paint the translated layout before starting the staggered compositor animations.
    group.dataset.contactMotion = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!group.isConnected || contacts !== group) return;
      bubbleObserver = new MutationObserver(syncContacts);
      bubbleObserver.observe(bubble, {attributeFilter:['data-blurring']});
      contactVisibility.observe(group);
      adaptLayout();
    }));
  }

  function updateHome(main) {
    updateLanguageLevels(main);
    updateEducation(main);
    updateSoftware(main);
    const section = main.querySelector('#section-5');
    const gallery = document.getElementById('apex-home-photos');
    if (gallery && section && !section.querySelector('photo-strip')) {
      section.append(gallery.content.cloneNode(true));
    }

    const experience = main.querySelector('#section-3 [data-framer-name="Work Experience"]');
    if (!experience) return;
    const selected = experience.querySelectorAll('[data-framer-name="Selected Projects"]');
    selected.forEach((section, index) => mountCards(section.lastElementChild, projectGroups[index]));
    const partTime = experience.querySelector('[data-framer-name="Part-Time Experience"] [data-framer-name="Description"]');
    if (partTime && !partTime.parentElement.querySelector('[data-apex-article]')) {
      partTime.after(projectGroups.at(-1).content.cloneNode(true));
    }
    if (!experience.querySelector(':scope > [data-apex-more]')) {
      experience.append(document.getElementById('additional-projects').content.cloneNode(true));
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
    if (active.id === 'industry-learning' && !attribution) {
      const source = document.createElement('p');
      source.className = 'apex-framework-source framer-text';
      const link = document.createElement('a');
      link.href = 'https://bme.engineering.arizona.edu/person/steve-hsu';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = local('架構來源：亞利桑那貿易投資處處長 徐竹先 ↗', 'Framework shared by Steve Hsu, Arizona Trade & Investment Office – Taiwan ↗', '枠組みの出典：アリゾナ州貿易・投資事務所（台湾）の徐竹先氏 ↗');
      source.append(link);
      about.after(source);
    } else if (active.id !== 'industry-learning') {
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
    const action = document.getElementById('project-cover-action');
    for (const cover of covers) {
      const frame = cover.querySelector('.framer-12640pj') ?? cover;
      if (action && !frame.querySelector('.project-launch, .project-pending')) {
        const content = action.content.cloneNode(true);
        const launch = content.querySelector('.project-launch');
        frame.append(content);
        // Start once per cover so expanding the article won't restart the timer.
        if (launch) setTimeout(() => launch.setAttribute('data-resting', ''), 5000);
      }
      const isTaiwanCover = active.id === 'taiwan-chip-journey';
      cover.classList.toggle('tcj-detail-cover', isTaiwanCover);
      const imageArticle = isTaiwanCover
        ? { ...active, cover: { ...active.cover, fit: 'contain' } }
        : active;
      cover.querySelectorAll('img').forEach(image => updateCover(image, imageArticle));
    }
    mountArticle(details);
    if (document.title !== `${active.title} | Jarvis Lin`) document.title = `${active.title} | Jarvis Lin`;

    const related = main.querySelector('.framer-q1fycs');
    related?.classList.add('apex-card-grid');
    mountCards(related, document.getElementById('related-projects'));

    const header = main.querySelector('.framer-fiwg7f');
    if (header && !header.querySelector('.project-status')) {
      const status = document.createElement('p');
      status.className = 'project-status framer-text framer-styles-preset-4mnsbq';
      status.textContent = label('Open to work');
      header.append(status);
    }
    for (const link of main.querySelectorAll('.framer-895cer > a')) {
      link.setAttribute('href', experienceUrl);
      link.setAttribute('aria-label', label('Back to Experience'));
    }
    const back = main.querySelector('.framer-15jz59f a');
    if (back) {
      if (back.getAttribute('href') !== experienceUrl) back.href = experienceUrl;
      setText(back, label('Back to Experience'));
    }
  }

  function mountArticle(details) {
    if (details.querySelector('#apex-full-article')) return;
    const legacy = details.querySelector('.framer-1wmfxcy');
    if (legacy) legacy.hidden = true;
    details.parentElement.classList.add('apex-project-layout');
    const panel = document.getElementById('project-reading').content.cloneNode(true);
    const intro = panel.querySelector('.apex-about-details');
    const outcome = panel.querySelector('.apex-achievement-details');
    if (intro) details.querySelector('.framer-rzjrs3').after(intro);
    if (outcome) details.querySelector('.framer-ebeb9p').after(outcome);
    details.insertBefore(panel, legacy);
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
          link.href = 'mailto:'+contact.email;
          setText(link, contact.email);
        } else if (href.startsWith('tel:')) {
          link.href = 'tel:'+contact.phone.replace(/[ -]/g,'');
          setText(link, contact.phone);
        } else if (/^https?:\/\/(www\.)?(dribbble\.com|x\.com|behance\.net)\/?$/.test(href)) {
          link.remove();
        } else if (link.href.includes('linkedin.com')) {
          link.href = contact.linkedin;
          link.removeAttribute('aria-hidden');
          link.setAttribute('aria-label', 'LinkedIn');
        }
      }
      for (const link of main.querySelectorAll('a.framer-nnkAO')) {
        link.href = resume;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.removeAttribute('download');
        link.setAttribute('aria-label',label('Download CV'));
      }
      if (!activeId) updateHome(main);
      else updateDetail(main, active);
      addExperienceLocations(main);
      translateCopy(main);
      // The letter animation snapshots the translated contact text.
      if (!activeId) mountContacts(main);
      updateDock(main);
      registerPhotos();
      if (!activeId && !document.documentElement.classList.contains('portfolio-ready')) {
        const root = document.documentElement;
        root.classList.add('portfolio-ready');
        if (matchMedia('screen and (forced-colors: none) and (prefers-reduced-motion: no-preference)').matches) {
          // Share the heading's image request so slow connections don't shorten the writing time.
          const signature = new Image();
          root.classList.add('signature-loading');
          signature.onload = () => root.classList.replace('signature-loading', 'signature-ready');
          signature.onerror = () => root.classList.remove('signature-loading');
          signature.src = '/assets/brand/jarvis-lin-signature.svg#write';
        }
      }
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
  const contentObserver = new MutationObserver(records => {
    // The temporary letter overlays don't change the page content.
    if (records.some(record => [...record.addedNodes, ...record.removedNodes]
      .some(node => !node.classList?.contains('contact-turn')))) scheduleRender();
  });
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

  // A fragment is initially positioned against the unlocalized Framer markup.
  // Align again once the final content and fonts determine the section offsets.
  const initialSection = !activeId && /^#section-[1-5]$/.test(location.hash)
    && performance.getEntriesByType('navigation')[0]?.type === 'navigate' ? location.hash : '';
  function alignInitialSection() {
    if (!initialSection) return;
    const cancel = new AbortController();
    for (const type of ['wheel','touchstart','pointerdown','keydown']) {
      window.addEventListener(type, () => cancel.abort(), { once: true, passive: true, signal: cancel.signal });
    }
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!cancel.signal.aborted && location.hash === initialSection) {
        document.querySelector(initialSection)?.scrollIntoView({ behavior: 'instant' });
      }
      cancel.abort();
    }));
  }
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
      requestAnimationFrame(alignInitialSection);
    }
    requestAnimationFrame(waitForHydration);
  }
  startAfterFramer();

  async function revealContent(button, body, keyboard) {
    if (button.getAttribute('aria-expanded') === 'true') return;
    button.setAttribute('aria-expanded', 'true');
    const frame = body.parentElement;
    const start = frame.offsetHeight;
    const end = body.offsetHeight;
    if (end > start && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Keep the first screen at a readable speed, even on long photo essays.
      const middle = start + Math.min(360, (end - start) * 0.6);
      const slide = frame.animate([
        {height: start + 'px', easing: 'cubic-bezier(.32,0,.68,.58)'},
        {height: middle + 'px', '--article-fade': '104px', offset: .58, easing: 'cubic-bezier(.45,.1,.35,1)'},
        {height: end + 'px', '--article-fade': '0px'}
      ], {duration: 820, fill: 'forwards'});
      await slide.finished.catch(() => {});
      slide.cancel();
    }
    frame.classList.remove('is-folded');
    body.inert = false;
    button.remove();
    if (keyboard) body.closest('section').focus({preventScroll: true});
  }

  // Use saved page HTML for article navigation instead of Framer's original CMS routing.
  window.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target instanceof Element) {
      const photo = event.target.closest('button.apex-figure-photo');
      if (photo) { openPhoto(photo); return; }
      const preview = event.target.closest('button.apex-inline-preview');
      if (preview) {
        const body = document.getElementById(preview.getAttribute('aria-controls'));
        if (body?.matches('.apex-article-body, #supply-projects')) {
          event.stopImmediatePropagation();
          revealContent(preview, body, event.detail === 0);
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
    const link = event.target.closest('a[data-apex-article], .framer-15jz59f a, .framer-895cer > a');
    if (!link || link.target || !link.href.startsWith(location.origin + '/')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    // This handler stops the normal click before it reaches the document.
    if(link.dataset.apexArticle)document.dispatchEvent(new CustomEvent('portfolio:article',{detail:link}))
    location.assign(link.matches('.framer-15jz59f a') ? experienceUrl : link.href);
  }, true);

})();
