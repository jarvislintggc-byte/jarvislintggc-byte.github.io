import {LAYERS,hasPin,segmentLabel} from './model.mjs?v=sort-1';
import {groupKey,compareGroups} from './sorting.mjs?v=sort-2';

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
    const key=groupKey(row);
    categories.set(key,(categories.get(key)||0)+1);
    const level=hasPin(row)?(row.addressKind==='parcel'?'parcel':'address'):row.precision==='city'?'city':'unknown';
    precision[level]++;
  }
  return {
    records:ids.size,organizations:organizations.size,precision,
    categories:[...categories].sort(([a],[b])=>compareGroups(a,b))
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
