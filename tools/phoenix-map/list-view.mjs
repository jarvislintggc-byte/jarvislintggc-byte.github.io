import {t,local} from './language.mjs?v=explorer-1';
import {byId} from './catalog.mjs?v=origins-1';
import {segmentLabel,LAYERS,COLORS,campusDistanceKm,hasPin} from './model.mjs?v=explorer-1';
import {$,node,locationLabel} from './view-utils.mjs?v=explorer-1';

export function createList({select,onPreview}){
  let previewButton;
  function previewResult(button){
    if(button===previewButton)return;
    previewButton?.classList.remove('is-preview');
    previewButton=button;
    button?.classList.add('is-preview');
    onPreview(button ? byId.get(button.dataset.id) : null);
  }
  function render(state){
    previewResult(null);
    const visible=state.visible;
    const origin=state.filters.nearCampus && state.records.find(r=>r.id==='co:tsmc')?.position;
    const n=visible.length;
    $('count').textContent=String(n);
    $('count').setAttribute('aria-hidden','true'); // #result-label announces the same count.
    const positioned=visible.filter(hasPin).length;
    $('result-label').textContent=local(n+' 筆資料 · '+positioned+' 筆可定位至地址',
      n+(n===1?' record':' records')+' · '+positioned+' address-level',n+'件 · 住所単位 '+positioned+'件');
    if(origin)$('result-label').textContent=local(n+' 處 · 依距台積電園區遠近排列',n+' sites · nearest TSMC first',n+'件 · TSMCに近い順');
    const fragment=document.createDocumentFragment();
    for(const r of visible){
      const b=node('button',undefined,'result');
      b.dataset.id=r.id;
      const dot=node('span',undefined,'dot');b.style.setProperty('--pin',COLORS[r.layer]);dot.setAttribute('aria-hidden','true');
      const content=node('span');content.append(node('strong',r.name));
      const category = r.segment ? segmentLabel(r.segment) : LAYERS[r.layer];
      const location=r.city||r.region;
      const km=origin && campusDistanceKm(origin,r.position).toFixed(1);
      const distance=origin ? local('直線約 '+km+' 公里','~'+km+' km direct','直線で約'+km+' km') : '';
      const precision=locationLabel(r);
      content.append(node('small', [precision,category,location,distance].filter(Boolean).map(t).join(' · ')));
      b.setAttribute('aria-label',[local('查看 ','View ','詳細：')+t(r.name),precision,t(category),location].filter(Boolean).join(' · '));
      b.tabIndex=fragment.childElementCount ? -1 : 0;
      b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')previewResult(b);});
      b.addEventListener('pointerleave',e=>{
        if(previewButton===b && !e.relatedTarget?.closest?.('.result'))previewResult(null);
      });
      b.addEventListener('focus',()=>{
        const previous=$('list').querySelector('.result[tabindex="0"]');
        if(previous)previous.tabIndex=-1;
        b.tabIndex=0;
        if(b.matches(':focus-visible'))previewResult(b);
      });
      b.addEventListener('blur',()=>{if(previewButton===b)previewResult(null);});
      b.append(dot,content,node('span','↗','arrow'));b.addEventListener('click',()=>{select(r.id);});fragment.append(b);
    }
    if(!visible.length)fragment.append(node('p','沒有符合的據點。試試其他關鍵字，或清除篩選。','empty'));
    $('list').replaceChildren(fragment);
  }

  $('list').addEventListener('keydown',e=>{
    if(!e.target.matches('.result'))return;
    const navigation={ArrowUp:e.target.previousElementSibling,ArrowDown:e.target.nextElementSibling,Home:$('list').firstElementChild,End:$('list').lastElementChild};
    if(!Object.hasOwn(navigation,e.key))return;
    e.preventDefault();navigation[e.key]?.focus();
  });
  addEventListener('blur',()=>previewResult(null));
  return {
    render,
    clearPreview:()=>previewResult(null),
    focus(id){
      const target=id && $('list').querySelector('[data-id="'+CSS.escape(id)+'"]');
      (target||$('search')).focus();
    }
  };
}
