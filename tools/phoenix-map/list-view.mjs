import {t,local} from './language.mjs?v=sort-1';
import {byId} from './catalog.mjs?v=fab-1';
import {segmentLabel,LAYERS,COLORS,hasPin} from './model.mjs?v=fab-1';
import {groupSites} from './sorting.mjs?v=sort-2';
import {stagesFor} from './status.mjs?v=explorer-1';
import {$,node,locationLabel,stageLabel} from './view-utils.mjs?v=fab-1';

function distanceLabel(row,km){
  if(!Number.isFinite(km))return '';
  if(row.id==='co:tsmc')return local('距離起點','Reference point','基準地点');
  const value=km.toFixed(1);
  return local('直線約 '+value+' 公里','~'+value+' km direct','直線で約'+value+' km');
}

function createGroup(key,count){
  const section=node('div',undefined,'result-section');
  const heading=node('h3',LAYERS[key]||segmentLabel(key),'result-group');
  heading.id='group-'+key;
  heading.append(node('span',String(count),'group-count'));
  section.setAttribute('role','group');
  section.setAttribute('aria-labelledby',heading.id);
  section.append(heading);
  return section;
}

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
    const grouped=state.filters.sort==='industry';
    const byDistance=state.filters.sort==='distance';
    const n=visible.length;
    $('count').textContent=String(n);
    $('count').setAttribute('aria-hidden','true'); // #result-label announces the same count.
    const positioned=visible.filter(hasPin).length;
    $('result-label').textContent=local(n+' 筆資料 · '+positioned+' 筆可定位',
      n+(n===1?' record':' records')+' · '+positioned+' mapped',n+'件 · 地図上'+positioned+'件');
    const fragment=document.createDocumentFragment();
    if(grouped){
      for(const [key,rows] of groupSites(visible)){
        const section=createGroup(key,rows.length);
        for(const row of rows)section.append(resultButton(row));
        fragment.append(section);
      }
    }else{
      for(const row of visible)fragment.append(resultButton(row));
    }
    if(!visible.length)fragment.append(node('p','沒有符合的據點。試試其他關鍵字，或清除篩選。','empty'));
    $('list').replaceChildren(fragment);

    function resultButton(r){
      const b=node('button',undefined,'result');
      b.dataset.id=r.id;
      const dot=node('span',undefined,'dot');b.style.setProperty('--pin',COLORS[r.layer]);dot.setAttribute('aria-hidden','true');
      const content=node('span');content.append(node('strong',r.name));
      const location=r.city||r.region;
      const category=t(r.segment?segmentLabel(r.segment):LAYERS[r.layer]);
      const distance=byDistance?distanceLabel(r,state.order.distance(r)):'';
      const precision=locationLabel(r);
      const detail=grouped?stagesFor(r).filter(s=>s!=='other').map(s=>stageLabel(r,s)):[category];
      const meta=[r.fabSupplier?.stockCode,precision,distance,location,...detail].filter(Boolean);
      content.append(node('small',meta.join(' · ')));
      b.setAttribute('aria-label',[local('查看 ','View ','詳細：')+t(r.name),grouped?category:'',...meta].filter(Boolean).join(' · '));
      b.tabIndex=r===visible[0]?0:-1;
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
      b.append(dot,content,node('span','↗','arrow'));
      b.addEventListener('click',()=>select(r.id));
      return b;
    }
  }

  $('list').addEventListener('keydown',e=>{
    if(!e.target.matches('.result'))return;
    const buttons=[...$('list').querySelectorAll('.result')];
    const index=buttons.indexOf(e.target);
    const navigation={ArrowUp:buttons[index-1],ArrowDown:buttons[index+1],Home:buttons[0],End:buttons.at(-1)};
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
