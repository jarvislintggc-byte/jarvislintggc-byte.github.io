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
    return expand;
  }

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

import {copy} from './map-copy.mjs?v=explorer-1';

const control=document.getElementById('apex-dock-language');
const expand=bindLanguageControl(control);
const choices=[...control.querySelectorAll('a')];
const url=new URL(location.href);
let saved;
try { saved=localStorage.getItem('phoenix-language'); } catch {}
const requested=url.searchParams.get('lang') || saved;
export let locale=['en','ja'].includes(requested) ? requested : 'zh-Hant';
export function t(text){
  if(text && typeof text==='object')return text[locale]||text.zh;
  if (!text || locale==='zh-Hant') return text;
  if (text.endsWith(' ↗')) return t(text.slice(0,-2))+' ↗';
  return copy[text.trim()]?.[locale] || text;
}
export const local=(zh,en,ja)=>locale==='en'?en:locale==='ja'?ja:zh;
const bindings=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
  const node=walker.currentNode;
  if(control.contains(node) || !node.data.trim())continue;
  const original=node.data;
  bindings.push(()=>{node.data=t(original);});
}
for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')){
  if(control.contains(el))continue;
  for(const attr of ['title','aria-label','placeholder']){
    const original=el.getAttribute(attr);
    if(original) bindings.push(()=>el.setAttribute(attr,t(original)));
  }
}
function updateLinks(){
  for(const link of choices){
    const target=new URL(location.href);
    target.searchParams.set('lang',link.hreflang);
    link.href=target.href;
    if(link.hreflang===locale)link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
}
document.addEventListener('mapurl',updateLinks);
function apply(){
  document.documentElement.lang=locale;
  document.title=t('鳳凰城・創新地景')+' | Arizona Innovation Map';
  for(const update of bindings)update();
  control.querySelector('button').setAttribute('aria-label',local('切換語言','Language options','言語を切り替える'));
  control.querySelector('ul').setAttribute('aria-label',local('語言','Languages','言語'));
  updateLinks();
}
for(const link of choices)link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  locale=link.hreflang;
  const target=new URL(location.href);
  target.searchParams.set('lang',locale);
  history.replaceState(history.state,'',target);
  try {localStorage.setItem('phoenix-language',locale);} catch {}
  expand(false);
  control.querySelector('button').focus({preventScroll:true});
  apply();
  document.dispatchEvent(new Event('maplanguage'));
});
apply();
