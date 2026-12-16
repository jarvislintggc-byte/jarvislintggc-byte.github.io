(() => {
  const selector = 'a.framer-nnkAO';
  const panel = document.createElement('div');
  panel.id = 'resume-options';
  panel.hidden = true;
  panel.setAttribute('role','group');
  panel.innerHTML = `
    <a lang="en" href="/assets/resume/CV_Jarvis_Lin_EN.pdf?v=d5841b5a" download>English</a>
    <a lang="zh-Hant" href="/assets/resume/CV_Jarvis_Lin_CN.pdf" download>中文</a>
    <a lang="ja" href="/assets/resume/CV_Jarvis_Lin_JP.pdf" download>日本語</a>`;
  const css = document.createElement('style');
  css.textContent = `
    [data-cv-host],[data-framer-name="Download CV Button Container"]{overflow:visible!important}
    [data-cv-host]{isolation:isolate;--cv-motion:height 300ms cubic-bezier(.35,0,.2,1)}
    [data-cv-host]::before{content:"";position:absolute;top:0;right:0;width:100%;height:100%;border-radius:24px;background:#ffb800;box-shadow:inset 0 0 0 1px #111;pointer-events:none;transition:var(--cv-motion)}
    [data-cv-host][data-cv-up]::before{top:auto;bottom:0}
    [data-cv-host][data-cv-open]::before{height:calc(100% + 129px)}
    [data-cv-host] a.framer-nnkAO::before{display:none!important}
    a.framer-nnkAO[aria-controls="resume-options"]{position:relative;z-index:1;background:transparent!important;border-radius:0!important;border:0!important;outline:none!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent}
    a.framer-nnkAO[aria-controls="resume-options"]:focus-visible{text-decoration:underline!important;text-underline-offset:3px}
    a.framer-nnkAO.framer-v-r4zcmg[aria-controls="resume-options"] .framer-fiitsn{top:-50px!important;transition:none!important}
    #resume-options{position:absolute;top:0;right:0;width:100%;height:var(--cap);box-sizing:border-box;border-radius:24px;background:transparent;color:#080808;font:700 15px/1.25 system-ui,sans-serif;overflow:hidden;pointer-events:none;transition:var(--cv-motion)}
    #resume-options[data-open]{height:calc(var(--cap) + 129px);pointer-events:auto}
    #resume-options[data-side="above"]{top:auto;bottom:0}
    #resume-options>a:first-child{margin-top:calc(var(--cap) + 3px)}
    #resume-options[data-side="above"]>a:first-child{margin-top:3px}
    #resume-options>a,#resume-options>span{opacity:0;transition:opacity .12s ease-out}
    #resume-options[data-open]>a,#resume-options[data-open]>span{opacity:1;transition:opacity .17s ease-out .09s}
    @media(prefers-reduced-motion:reduce){[data-cv-host]::before,#resume-options,#resume-options>*{transition:none!important}}
    #resume-options[hidden]{display:none!important}
    #resume-options>a,#resume-options>span{display:flex;align-items:center;justify-content:center;padding:0 14px;height:41px;text-decoration:none;color:inherit;font:inherit}
    #resume-options>a:hover,#resume-options>a:focus-visible{text-decoration:underline;text-underline-offset:3px;outline:none}
    #resume-options span{color:rgba(0,0,0,.48)}
    #resume-options b{font-weight:inherit}
    a.framer-nnkAO[aria-controls="resume-options"]::after{content:"";width:6px;height:6px;border:solid #080808;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:-3px 2px 0 0;flex-shrink:0;transition:transform .22s ease}
    a.framer-nnkAO[aria-expanded="true"]::after{transform:rotate(225deg)}
    @media(prefers-reduced-motion:reduce){a.framer-nnkAO[aria-controls="resume-options"]::after{transition:none}}
  `;
  document.head.append(css);
  document.body.append(panel);
  let trigger;
  function prepare() {
    for (const a of document.querySelectorAll(selector)) {
      const host = a.closest('.framer-2k6xga-container') || a.parentElement;
      host.setAttribute('data-cv-host','');
      if (a.getAttribute('aria-controls') === panel.id) continue;
      a.setAttribute('aria-controls',panel.id);
      a.setAttribute('role','button');
      a.setAttribute('aria-expanded',String(a === trigger));
    }
  }
  prepare();
  new MutationObserver(prepare).observe(document.body,{childList:true,subtree:true});
  let owner;
  function finish() {
    if (trigger || !owner) return;
    owner = null;
    panel.hidden = true;
  }
  panel.addEventListener('transitionend',e=>{
    if (e.target===panel && e.propertyName==='height') finish();
  });
  let leaveTimer;
  const mouseHover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  function close(restore=false) {
    clearTimeout(leaveTimer);
    if (!trigger) return;
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
    trigger = null;
    panel.inert = true;
    panel.parentElement.removeAttribute('data-cv-open');
    panel.removeAttribute('data-open');
    if (!panel.getAnimations().length) finish();
  }
  function position() {
    if (!owner) return;
    const r = owner.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) { close(); finish(); return; }
    panel.style.setProperty('--cap',owner.offsetHeight+'px');
  }
  function expand(link) {
    const host = link.closest('.framer-2k6xga-container') || link.parentElement;
    host.setAttribute('data-cv-host','');
    if(panel.parentElement!==host) host.append(panel);
    owner = link;
    panel.inert = false;
    panel.hidden = false;
    const rect=link.getBoundingClientRect();
    panel.dataset.side = rect.bottom+135>innerHeight && rect.top>135 ? 'above':'below';
    host.toggleAttribute('data-cv-up',panel.dataset.side==='above');
    position();
    void panel.offsetHeight;
    host.setAttribute('data-cv-open','');
    panel.setAttribute('data-open','');
  }
  function toggle(link,keyboard) {
    const same = trigger === link;
    close();
    if (same) return;
    if (owner && owner!==link) finish();
    trigger = link;
    const label = link.querySelector('p');
    if (label) panel.style.fontFamily = getComputedStyle(label).fontFamily;
    const lang = document.documentElement.lang.split('-')[0];
    panel.setAttribute('aria-label',({ja:'履歴書の言語',zh:'履歷語言'})[lang] || 'Résumé language');
    trigger.setAttribute('aria-expanded','true');
    expand(link);
    if (keyboard) panel.querySelector('a').focus({preventScroll:true});
  }
  // The trigger and its dropdown share a hover boundary, including the rounded edge.
  document.addEventListener('pointerover', e=>{
    if (e.pointerType !== 'mouse' || !mouseHover.matches) return;
    const link = e.target.closest?.(selector);
    if (panel.contains(e.target) || link) clearTimeout(leaveTimer);
    if (link && link !== trigger) toggle(link,false);
  });
  document.addEventListener('pointerout', e=>{
    if (!trigger || e.pointerType !== 'mouse' || !mouseHover.matches) return;
    const host = panel.parentElement;
    if (!host.contains(e.target) || host.contains(e.relatedTarget)) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(()=>close(),100);
  });
  window.addEventListener('click', e=>{
    const link = e.target.closest?.(selector);
    if (link) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.detail && e.pointerType === 'mouse' && mouseHover.matches && trigger === link) return;
      toggle(link,!e.detail);
    } else if (panel.contains(e.target)) {
      if (e.target.closest('a')) close(true);
    } else close();
  },true);
  document.addEventListener('keydown',e=>{
    const link = e.target.closest?.(selector);
    if (e.key==='Escape' && trigger) { e.preventDefault(); close(true); }
    else if (link && [' ','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      if (!trigger) toggle(link,true); else panel.querySelector('a').focus();
    } else if (panel.contains(e.target) && ['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const items = [...panel.querySelectorAll('a')];
      items[(items.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus();
    }
  });
  document.addEventListener('focusin',e=>{
    if (trigger && !trigger.contains(e.target) && !panel.contains(e.target)) close();
  });
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,true);
  window.addEventListener('pagehide',()=>close());
})();
