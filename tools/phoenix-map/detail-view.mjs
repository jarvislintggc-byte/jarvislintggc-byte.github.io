import {renderPhotos,renderPhotoSources} from './photos.mjs?v=gallery-1';
import {renderHistory} from './history.mjs?v=history-1';
import {renderCampus} from './campus.mjs?v=explorer-1';
import {t,local} from './language.mjs?v=explorer-1';
import {byId,companies,projects,coLocated} from './catalog.mjs?v=az-local-1';
import {groups,statuses,stagesFor} from './status.mjs?v=explorer-1';
import {segmentLabel,hasPin} from './model.mjs?v=explorer-1';
import {renderConnections} from './insights.mjs?v=locations-1';
import {$,node,locationLabel,origins,districts,reveal} from './view-utils.mjs?v=locations-1';

function renderContext(root,r){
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
  if(r.historyChecked){
    const verified=r.events.filter(e=>e.evidence==='official').length;
    facts.append(node('p',local('歷程核對','History reviewed','沿革の確認日')+' · '+r.historyChecked));
    if(verified!==r.events.length){
      facts.append(node('p',local('一手資料可佐證 '+verified+'／'+r.events.length+' 則，其他事件另註來源。',
        'Primary sources support '+verified+' of '+r.events.length+' entries. See the source labels below.',
        '全'+r.events.length+'件のうち'+verified+'件は一次資料で確認。その他の出典は各項目に記載しています。')));
    }
    if(!r.review)facts.append(node('p',local('歷程僅反映記載當時的情況。','Events describe conditions at the time.','各記録は当時の状況を示しています。')));
  }
  if(facts.childElementCount)root.append(facts);
}

function renderBadges(root,row){
  if(row.japanese)root.append(node('span',local('日商','Japanese company','日系企業'),'badge'));
  if(row.segment)root.append(node('span',segmentLabel(row.segment),'badge'));
  const {group,detail}=statuses[row.status]||{};
  if(!group)root.append(node('span',detail||groups.other,'badge'));
  for(const key of stagesFor(row)){
    if(key==='other')continue;
    const label=key===group?t(groups[key]):local('部分設施','Facilities','一部の施設')+' · '+t(groups[key]);
    const badge=node('span',label,'badge stage');
    badge.dataset.stage=key;
    if(row.status==='open'&&key===group)badge.title=t(detail);
    root.append(badge);
  }
  if(group&&detail&&row.status!=='open')root.append(node('p',detail,'site-progress'));
}

function renderProjects(root,row){
  if(!row.projects?.length)return;
  const details=node('details',undefined,'campus-section');
  details.open=true;
  details.append(node('summary',local('各廠進度','Facility status','施設別の進捗')));
  const dl=node('dl');
  for(const {id} of row.projects){
    const project=projects.get(id);
    const group=statuses[project.status]?.group;
    const dt=node('dt',t(project.label)+' · '+t(groups[group]||groups.other));
    if(group)dt.dataset.stage=group;
    const source=node('a',project.eventDate+' · '+local('資料來源','Source','出典')+' ↗');
    Object.assign(source,{href:project.sources[0],target:'_blank',rel:'noopener noreferrer'});
    const dd=node('dd');
    dd.append(source);
    dl.append(dt,dd);
  }
  details.append(dl);
  root.append(details);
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

function renderFacts(root,row){
  const dl=node('dl',undefined,'site-facts');
  const add=(title,value)=>dl.append(node('dt',title),node('dd',value));
  const company=companies.get(row.companyId);
  if(company){
    add(company.kind==='institution'?local('機構','Organization','機関'):local('企業或品牌','Company or brand','企業・ブランド'),company.name);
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
  const photo=translate?Number(root.querySelector('.site-photos')?.dataset.index||0):0;
  root.replaceChildren();
  renderPhotos(root,row,node,local,photo);
  renderBadges(root,row);
  root.append(node('p',row.description,'description'));
  renderContext(root,row);
  renderConnections(root,row,{local,t,byId,companies,onSelect});
  renderProjects(root,row);
  if(row.campus)renderCampus(root,node,row.campus);
  else if(row.events)renderHistory(root,node,row.events,local);
  renderFacts(root,row);
  renderPhotoSources(root,row,node,local);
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
