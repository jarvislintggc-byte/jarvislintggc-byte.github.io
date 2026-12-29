import {local,t} from './language.mjs?v=sort-1';
import {hasPin} from './model.mjs?v=sort-1';
import {groups,stageFor} from './status.mjs?v=explorer-1';

export const $=id=>document.getElementById(id);
export const measure=event=>document.dispatchEvent(new CustomEvent('phoenixmetric',{detail:{event}}));

export function node(tag,text,className){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=t(text);
  if(className)el.className=className;
  return el;
}

const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
export function reveal(element,offset){
  element.getAnimations().filter(animation=>animation.id==='explorer-reveal').forEach(animation=>animation.cancel());
  if(reducedMotion.matches)return;
  const animation=element.animate(
    [{opacity:0,transform:`translateX(${offset}px)`},{opacity:1,transform:'translateX(0)'}],
    {duration:500,easing:'cubic-bezier(.22,1,.36,1)'}
  );
  animation.id='explorer-reveal';
}

export function stageLabel(row,key){
  const label=t(groups[key]);
  return key===stageFor(row)?label:local('部分設施','Facilities','一部の施設')+' · '+label;
}

export function locationLabel(row){
  if(row.historicAddress)return local('歷史地址','Historical address','過去の所在地');
  if(row.addressKind==='registered')return local('登記地址','Registered address','登記住所');
  if(row.addressKind==='lease')return local('租賃地址','Leased space','賃借物件');
  if(row.addressKind==='parcel')return local('土地位置','Land parcel','用地');
  if(hasPin(row))return '';
  return row.precision==='city'?local('城市示意','City only','都市のみ'):local('未定位','Unlocated','位置未確認');
}

export const origins={
  tw:{zh:'台灣',en:'Taiwan',ja:'台湾'},
  jp:{zh:'日本',en:'Japan',ja:'日本'},
  us:{zh:'美國',en:'United States',ja:'米国'},
  other:{zh:'其他',en:'Other',ja:'その他'},
  unknown:{zh:'未確認',en:'Unconfirmed',ja:'未確認'}
};

export const districts={
  dobson:{zh:'Dobson 沿線',en:'Dobson corridor',ja:'Dobson 周辺'},
  'west-north-phx':{zh:'鳳凰城西北生活圈',en:'Northwest Phoenix area',ja:'フェニックス北西部'}
};
