import industry from './history-industry.mjs';
import expansion from './history-expansion.mjs';
import projects from './history-projects.mjs';
import community from './history-local.mjs';

import {japanHistories} from './japan.mjs';

export const histories = {...japanHistories, ...industry, ...expansion, ...projects, ...community};

// Preserve the document path, substantive query parameters and deep links.
export function sourceKey(href) {
  const url=new URL(href);
  url.hostname=url.hostname.replace(/^www\./,'');
  url.pathname=url.pathname.replace(/\/+$/,'');
  for(const key of [...url.searchParams.keys()]){
    if(/^(utm_|gclid$|fbclid$)/i.test(key))url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

function sourceLabel(url,date,local){
  const path=url.pathname.toLowerCase();
  if(url.hostname.endsWith('tok.co.jp')){
    if(path.endsWith('/20220520'))return local('合資公告','Joint venture','合弁会社設立');
    if(path.endsWith('/overseas'))return local('海外據點','Global offices','海外拠点');
  }
  if(path.endsWith('.pdf')){
    const page=url.hash.match(/page=(\d+)/)?.[1];
    const doc=path.includes('corporateprofile')?local('公司簡介','Company profile','会社案内'):'PDF';
    return page?doc+' · p. '+page:doc;
  }
  if(date==='listing')return local('據點名錄','Directory','拠点一覧');
  if(/history|milestone|chronology/.test(path))return local('公司沿革','History','社史');
  return '';
}

// Dates use YYYY, YYYY-MM or YYYY-MM-DD. Keep undated listings below dated events.
export function newestFirst(events) {
  return events.slice().sort(([a],[b])=>{
    if(a===b)return 0;
    if(a==='listing')return 1;
    if(b==='listing')return -1;
    return a>b ? -1 : 1;
  });
}

export function renderHistory(root, node, events, local) {
  const section=node('details',undefined,'campus-section');
  section.open=true;
  section.append(node('summary',local('發展歷程','Development history','沿革')));
  const list=node('dl');
  const cited=new Map();
  const ordered=newestFirst(events);
  const keys=ordered.map(e=>sourceKey(e[4]));
  const shared=new Set(keys.filter((key,i)=>keys.indexOf(key)!==i));
  for (const [date,zh,en,ja,href] of ordered) {
    const label=date==='listing' ? local('據點資料（未註日期）','Undated listing','拠点情報（日付記載なし）') : date;
    const entry=node('dd',local(zh,en,ja));
    const dateRow=node('dt',label,'event-date');
    const key=sourceKey(href);
    const url=new URL(href);
    const host=url.hostname.replace(/^www\./,'');
    const ref=shared.has(key)?'['+(keys.indexOf(key)+1)+'] ':'';
    if(cited.has(key)){
      const marker=node('span',ref.trim(),'event-repeat');
      marker.title=cited.get(key).textContent;
      dateRow.append(marker);
    }else{
      const detail=sourceLabel(url,date,local);
      const source=node('a',ref+[host,detail].filter(Boolean).join(' · ')+' ↗');
      Object.assign(source,{href,target:'_blank',rel:'noopener noreferrer'});
      cited.set(key,source);
      dateRow.append(source);
    }
    list.append(dateRow,entry);
  }
  section.append(list);
  root.append(section);
}
