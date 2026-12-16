(() => {
  const selector = 'a.framer-nnkAO';
  const panel = document.createElement('div');
  panel.id = 'resume-options';
  panel.hidden = true;
  panel.setAttribute('role','group');
  panel.innerHTML = `
    <a lang="en" href="/assets/resume/CV_Jarvis_Lin_EN.pdf" download>English <small>PDF ↓</small></a>
    <a lang="zh-Hant" href="/assets/resume/CV_Jarvis_Lin_CN.pdf" download>中文 <small>PDF ↓</small></a>
    <span aria-disabled="true"><b lang="ja">日本語</b><small></small></span>`;
  const css = document.createElement('style');
  css.textContent = `
    #resume-options{position:fixed;z-index:2147483646;box-sizing:border-box;width:min(216px,calc(100vw - 24px));padding:6px;border:1px solid #dfdbd3;border-radius:17px;background:#fffefa;color:#24211d;box-shadow:0 10px 35px #271e1526;font:500 15px/1.4 system-ui,sans-serif;overflow:auto;max-height:calc(100dvh - 24px)}
    #resume-options[hidden]{display:none!important}
    #resume-options>a,#resume-options>span{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;border-radius:11px;text-decoration:none;color:inherit;font:inherit}
    #resume-options>a:hover,#resume-options>a:focus-visible{background:#f1ede4;color:#664610}
    #resume-options small{font:500 12px system-ui;color:#84662e}
    #resume-options span,#resume-options span small{color:#76736d}
    #resume-options b{font-weight:500}
    a.framer-nnkAO[aria-controls="resume-options"]::after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:-3px 2px 0 0;flex-shrink:0}
    a.framer-nnkAO[aria-expanded="true"]::after{transform:rotate(225deg);margin-top:3px}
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
  function close(restore=false) {
    if (!trigger) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
    trigger = null;
  }
  function position() {
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return close();
    const h = panel.offsetHeight;
    panel.style.left = Math.max(12,Math.min(innerWidth-panel.offsetWidth-12,r.right-panel.offsetWidth))+'px';
    const y = r.bottom+h+20 <= innerHeight ? r.bottom+8 : r.top-h-8;
    panel.style.top = Math.max(12,Math.min(innerHeight-h-12,y))+'px';
  }
  function toggle(link,keyboard) {
    const same = trigger === link;
    close();
    if (same) return;
    trigger = link;
    const lang = document.documentElement.lang.split('-')[0];
    panel.setAttribute('aria-label',({ja:'履歴書の言語',zh:'履歷語言'})[lang] || 'Résumé language');
    panel.querySelector('span small').textContent = ({ja:'準備中',zh:'準備中'})[lang] || 'Coming soon';
    trigger.setAttribute('aria-expanded','true');
    panel.hidden = false;
    position();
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
