import {LAYERS,hasPin,segmentLabel} from './model.mjs?v=explorer-1';
import {connectionsFor,relatedSites} from './relationships.mjs?v=explorer-1';

// Each result contributes to one category and one precision level, even if
// several facilities or phases appear in the same record.
export function summarize(rows){
  const ids=new Set(), organizations=new Set();
  const categories=new Map();
  const precision={address:0,parcel:0,city:0,unknown:0};
  for(const row of rows){
    if(ids.has(row.id))continue;
    ids.add(row.id);
    if(row.companyId)organizations.add(row.companyId);
    const key=row.segment||row.layer;
    categories.set(key,(categories.get(key)||0)+1);
    const level=hasPin(row)?(row.addressKind==='parcel'?'parcel':'address'):row.precision==='city'?'city':'unknown';
    precision[level]++;
  }
  return {
    records:ids.size,organizations:organizations.size,precision,
    categories:[...categories].sort((a,b)=>b[1]-a[1])
  };
}

function element(tag,text,className){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(className)el.className=className;
  return el;
}

function breakdown(className,counts,label,total){
  const list=element('dl',undefined,className);
  for(const [key,value] of counts){
    if(!value)continue;
    const item=element('div');
    if(total)item.style.setProperty('--share',100*value/total+'%');
    item.append(element('dt',label(key)),element('dd',value));
    list.append(item);
  }
  return list;
}

export function renderInsights(root,rows,{local,t}){
  const {records,organizations:n,categories,precision}=summarize(rows);
  // Retain the disclosure itself so filters and language changes preserve
  // its open state and any toggle listeners installed by the panel.
  let details=root.querySelector('details');
  if(!details){
    details=element('details');
    details.append(element('summary'),element('div',undefined,'insight-body'));
    root.replaceChildren(details);
  }
  root.hidden=!records;
  const title=local('結果分析','Breakdown','集計');
  const count=local('企業與機構 '+n+' 家',n+(n===1?' organization':' organizations'),'企業・団体 '+n+'件');
  details.querySelector('summary').replaceChildren(title,element('span',count));
  const body=details.querySelector('.insight-body');
  body.tabIndex=0;
  body.setAttribute('role','region');
  body.setAttribute('aria-label',title);
  const levels={
    address:local('地址定位','Address','住所単位'),
    parcel:local('土地定位','Parcel','用地'),
    city:local('僅知城市','City only','都市のみ'),
    unknown:local('未定位','Unlocated','位置未確認')
  };
  const positions=breakdown('insight-precision',Object.entries(precision),key=>levels[key]);
  positions.setAttribute('aria-label',local('定位精度','Location precision','位置情報の精度'));
  body.replaceChildren(positions,element('h3',local('各類別筆數','Records by category','分類別の件数')),
    breakdown('insight-categories',categories,key=>t(LAYERS[key]||segmentLabel(key)),records));
}

function roleLabel({kind,side},local){
  const from=side==='from';
  switch(kind){
    case 'engineering':return from?local('工程參與方','Project participant','工事参加企業'):local('工程地點','Project site','工事現場');
    case 'contract':return from?local('承包商','Contractor','請負業者'):local('工程地點','Project site','工事現場');
    case 'equity':return from?local('出資方','Shareholder','出資企業'):local('合資企業','Joint venture','合弁会社');
    case 'collaboration':return from?local('合作機構','Partner organization','協力機関'):local('合作計畫','Joint initiative','共同事業');
    case 'project':return local('計畫','Project','計画');
    case 'site':return local('據點','Site','拠点');
  }
}

function sourceLink(event,local,name){
  const basis={
    official:local('一手資料','Primary source','一次資料'),
    partial:local('部分佐證','Partially supported','一部確認'),
    secondary:local('二手資料','Secondary source','二次資料')
  };
  const domain=new URL(event.source).hostname.replace(/^www\./,'');
  const filing=event.filing?' · '+event.filing.company+' · '+event.filing.date:'';
  const link=element('a',basis[event.evidence]+' · '+domain+filing+' ↗');
  link.setAttribute('aria-label',name+' · '+link.textContent);
  return Object.assign(link,{href:event.source,target:'_blank',rel:'noopener noreferrer'});
}

export function renderConnections(root,row,{local,t,byId,companies,onSelect}){
  function section(name,title,links){
    if(!links.length)return;
    const details=element('details',undefined,'connection-section '+name);
    const list=element('ul');
    for(const item of links){
      const {target,event,note}=item;
      const entry=element('li');
      const label=[t(target.name),item.participant].filter(Boolean).join(' · ');
      const button=element('button',label);
      button.type='button';
      button.dataset.siteId=target.id;
      button.setAttribute('aria-label',local('查看 '+label,'View '+label,label+'の詳細を表示'));
      button.addEventListener('click',()=>onSelect(target.id));
      const date=!item.side && event && event.date!=='listing'?' · '+event.date:'';
      entry.append(element('span',roleLabel(item,local)+date),button,element('p',t(note)));
      if(event)entry.append(sourceLink(event,local,label));
      list.append(entry);
    }
    details.append(element('summary',title+' · '+links.length),list);
    root.append(details);
  }
  section('site-connections',local('供應鏈與合作關係','Supply chain & partnerships','サプライチェーン・提携関係'),
    connectionsFor(row,byId));
  section('related-sites',local('同品牌或組織的其他據點與計畫','Other sites & projects in this group','同じブランド・組織のほかの拠点と計画'),
    relatedSites(row,byId,companies));
}
