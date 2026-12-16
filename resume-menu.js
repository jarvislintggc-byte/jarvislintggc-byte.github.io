(() => {
  const selector = 'a.framer-nnkAO';
  const panel = document.createElement('div');
  panel.id = 'resume-options';
  panel.hidden = true;
  panel.setAttribute('role','group');
  panel.innerHTML = `
    <a lang="en" href="/assets/resume/CV_Jarvis_Lin_EN.pdf" download>English</a>
    <a lang="zh-Hant" href="/assets/resume/CV_Jarvis_Lin_CN.pdf" download>中文</a>
    <span aria-disabled="true"><b lang="ja">日本語</b></span>`;
  const css = document.createElement('style');
  css.textContent = `
    #resume-options{position:fixed;z-index:2147483646;box-sizing:border-box;padding:3px 0;border:1.5px solid #111;border-radius:20px;background:var(--token-82178dec-395c-411b-b8b1-3ba67b8138b1,#ffb800);color:#080808;font:700 15px/1.25 system-ui,sans-serif;overflow:hidden;max-height:calc(100dvh - 24px)}
    #resume-options[data-side="below"]{border-radius:0 0 24px 24px;border-top:0}
    #resume-options[data-side="above"]{border-radius:24px 24px 0 0;border-bottom:0}
    a.framer-nnkAO[data-cv-side]{background:#ffb800!important;outline:none!important;box-shadow:inset 0 0 0 1px #111!important}
    a.framer-nnkAO[data-cv-side="below"]{border-radius:24px 24px 0 0!important}
    a.framer-nnkAO[data-cv-side="above"]{border-radius:0 0 24px 24px!important}
    a.framer-nnkAO[data-cv-side]::before{display:none!important}
    #resume-options[hidden]{display:none!important}
    #resume-options>a,#resume-options>span{display:flex;align-items:center;justify-content:center;padding:0 14px;height:41px;text-decoration:none;color:inherit;font:inherit}
    #resume-options>a:hover,#resume-options>a:focus-visible{background:#0001;outline:none}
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
      if (a.getAttribute('aria-controls') === panel.id) continue;
      a.setAttribute('aria-controls',panel.id);
      a.setAttribute('role','button');
      a.setAttribute('aria-expanded',String(a === trigger));
    }
  }
  prepare();
  new MutationObserver(prepare).observe(document.body,{childList:true,subtree:true});
  let motion;
  function slide(open) {
    const above = panel.dataset.side === 'above';
    const folded = {clipPath:above?'inset(100% 0 0 0)':'inset(0 0 100% 0)',transform:'translateY('+(above?1:-1)+'px)'};
    const full = {clipPath:'inset(0 0 0 0)',transform:'translateY(0)'};
    const from = motion ? {clipPath:getComputedStyle(panel).clipPath,transform:getComputedStyle(panel).transform} : open?folded:full;
    motion?.cancel();
    panel.style.pointerEvents = open?'auto':'none';
    motion = panel.animate([from,open?full:folded],{
      duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:open?290:190,
      easing:open?'cubic-bezier(.2,.75,.25,1)':'ease-in'
    });
    motion.onfinish=()=>{if(!open) panel.hidden=true;motion=null;};
  }
  function close(restore=false) {
    if (!trigger) return;
    slide(false);
    delete trigger.dataset.cvSide;
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
    trigger = null;
  }
  function position() {
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return close();
    panel.style.width = Math.min(r.width,innerWidth-24)+'px';
    const h = panel.offsetHeight;
    panel.style.left = Math.max(12,Math.min(innerWidth-panel.offsetWidth-12,r.left))+'px';
    const y = r.bottom+h+16 <= innerHeight ? r.bottom-1 : r.top-h+1;
    panel.dataset.side = y < r.top ? "above" : "below";
    trigger.dataset.cvSide = panel.dataset.side;
    panel.style.top = Math.max(12,Math.min(innerHeight-h-12,y))+'px';
  }
  function toggle(link,keyboard) {
    const same = trigger === link;
    close();
    if (same) return;
    trigger = link;
    const label = link.querySelector('p');
    if (label) panel.style.fontFamily = getComputedStyle(label).fontFamily;
    const lang = document.documentElement.lang.split('-')[0];
    panel.setAttribute('aria-label',({ja:'履歴書の言語',zh:'履歷語言'})[lang] || 'Résumé language');
    trigger.setAttribute('aria-expanded','true');
    panel.hidden = false;
    position();
    if (trigger) slide(true);
    if (keyboard) panel.querySelector('a').focus({preventScroll:true});
  }
  window.addEventListener('click', e=>{
    const link = e.target.closest?.(selector);
    if (link) {
      e.preventDefault();
      e.stopImmediatePropagation();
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
      items[(items.indexOf(e.target)+1)%2].focus();
    }
  });
  document.addEventListener('focusin',e=>{
    if (trigger && !trigger.contains(e.target) && !panel.contains(e.target)) close();
  });
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,true);
  window.addEventListener('pagehide',()=>close());
})();
