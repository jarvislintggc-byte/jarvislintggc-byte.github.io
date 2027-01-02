import {renderPhotos} from './photos.mjs?v=cards-5';
import {renderHistory} from './history.mjs?v=history-1';
import {renderCampus} from './campus.mjs?v=card-1';
import {t,local} from './language.mjs?v=sort-1';
import {byId,companies,projects,coLocated} from './catalog.mjs?v=fab-1';
import {groups,statuses,stagesFor} from './status.mjs?v=explorer-1';
import {segmentLabel,hasPin} from './model.mjs?v=fab-1';
import {renderRelatedSites} from './insights.mjs?v=cards-2';
import {$,node,locationLabel,stageLabel,origins,districts,reveal} from './view-utils.mjs?v=fab-1';

function renderHeading(root,row,company){
  const heading=node('h2',row.name);
  if(company?.homepage){
    const link=node('a',row.name);
    const title=local('開啟官網（另開分頁）','Official website (opens in a new tab)','公式サイト（新しいタブで開く）');
    Object.assign(link,{href:company.homepage,title,target:'_blank',rel:'noopener noreferrer'});
    link.setAttribute('aria-label',link.textContent+' · '+title);
    heading.replaceChildren(link);
  }
  root.append(heading);
}

function renderContext(root,r,onSelect){
  const facts=node('div',undefined,'site-context');
  const notes=[];
  if(!hasPin(r)||r.historicAddress)notes.push(locationLabel(r));
  if(r.city==='Casa Grande')notes.push(local('圖面北移約 22 公里，請勿依畫面量距','Shown about 22 km north. Do not measure distances on the map.','地図上で約22 km北に移動しています。距離の計測には使えません。'));
  const count=coLocated(r).length;
  if(count>1)notes.push(local('同座標收錄 '+count+' 筆',count+' records at these coordinates','同じ座標に'+count+'件'));
  if(notes.length)facts.append(node('p',notes.join(' · ')));
  if(r.review){
    const link=node('a',local('核對來源','Review source','確認資料')+' ↗');
    Object.assign(link,{href:r.review.source,target:'_blank',rel:'noopener noreferrer'});
    const review=node('p',r.review.note);
    review.append(document.createElement('br'),r.review.date+' · ',link);
    facts.append(review);
  }
  renderRelatedSites(facts,r,{node,local,t,byId,companies,onSelect});
  if(facts.childElementCount)root.append(facts);
}

function renderBadges(root,row){
  const badges=node('div',undefined,'site-badges');
  if(row.segment)badges.append(node('span',segmentLabel(row.segment),'badge'));
  const {group,detail}=statuses[row.status]||{};
  if(!group)badges.append(node('span',detail||groups.other,'badge'));
  for(const key of stagesFor(row)){
    if(key==='other')continue;
    const badge=node('span',stageLabel(row,key),'badge stage');
    badge.dataset.stage=key;
    if(key===group&&detail){
      if(row.status==='open')badge.title=t(detail);
      else badge.append(' · '+t(detail));
    }
    badges.append(badge);
  }
  root.append(badges);
}

function renderOriginSources({checked,sources}){
  const links=node('div',undefined,'origin-sources');
  links.append(node('small',local('背景核對','Origin reviewed','背景の確認日')+' · '+checked));
  for(const {name,url} of sources){
    const link=node('a',name+' ↗');
    Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'});
    links.append(link);
  }
  return links;
}

function renderFacts(root,row,company){
  const dl=node('dl',undefined,'site-facts');
  const add=(title,value)=>dl.append(node('dt',title),node('dd',value));
  if(company){
    add(company.kind==='institution'?local('機構','Organization','機関'):local('企業或品牌','Company or brand','企業・ブランド'),company.name);
    if(row.fabSupplier){
      const {stockCode,usCompany,established}=row.fabSupplier;
      add(local('台股代號','Taiwan stock code','台湾の銘柄コード'),stockCode);
      add(local('美國子公司','US subsidiary','米国子会社'),usCompany);
      add(local('美國公司設立年','US incorporation year','米国法人設立年'),String(established));
    }
    const background=company.origins.map(o=>t(origins[o])).join(' / ')||t(origins.unknown);
    add(local('企業或機構背景','Origin','企業・機関の背景'),background);
    if(company.originBasis)dl.lastElementChild.append(node('small',company.originBasis,'origin-note'));
    if(company.originReview)dl.lastElementChild.append(renderOriginSources(company.originReview));
  }
  const names=(row.facilities||[]).filter(f=>f.name).map(f=>t(f.name));
  if(names.length)add(local('收錄設施','Listed facilities','掲載施設'),names.join(' · '));
  if(row.address){
    const title=hasPin(row)?locationLabel(row)||'地址':local('參考地址（非精確定位）','Reference address only','参考住所（位置未確定）');
    add(title,row.address);
  }else if(row.city||row.region)add(local('地區','Area','地域'),row.city||row.region);
  if(row.district)add(local('生活圈','District','エリア'),districts[row.district]||row.district);
  if(dl.childElementCount)root.append(dl);
}

// Keep the gallery, disclosures and reading position when switching languages.
export function showDetail(row,onSelect,{focus=false,translate=false}={}){
  const detail=$('detail'), root=$('detail-content');
  const expanded=translate?[...root.querySelectorAll('details')].map(d=>d.open):[];
  const top=translate?detail.scrollTop:0;
  const directory=document.body.classList.contains('directory-only');
  // ACA moved from 7th Avenue to Collier Center in August 2026.
  // https://www.azcommerce.com/about-us/contact-us/
  if(!directory&&row.id==='gov:0')row={...row,address:'201 E Washington St, Suite 1800, Phoenix, AZ 85004'};
  // YAHO's recruitment photo shows a different facade from 19601 N Black Canyon.
  const gallery=!directory&&row.id==='co:yaho-system-technology'
    ?{...row,photos:row.photos.filter(p=>p.file!=='az-co-yaho-system-technology.webp')}:row;
  const photo=translate?Number(root.querySelector('.site-photos')?.dataset.index||0):0;
  const company=companies.get(row.companyId);
  root.replaceChildren();
  renderHeading(root,row,company);
  renderPhotos(root,gallery,node,local,photo);
  renderBadges(root,row);
  root.append(node('p',row.description,'description'));
  renderCampus(root,row,{node,local,t,projects});
  if(row.events)renderHistory(root,node,row.events,local);
  renderContext(root,row,onSelect);
  renderFacts(root,row,company);
  detail.hidden=$('back-list').hidden=false;
  root.querySelectorAll('details').forEach((d,i)=>{if(i<expanded.length)d.open=expanded[i];});
  detail.scrollTop=top;
  $('explorer-panel').scrollTop=0;
  if(!translate)reveal(root,16);
  if(focus)$('back-list').focus({preventScroll:true});
}

export function closeDetail(){
  $('detail').hidden=$('back-list').hidden=true;
}
