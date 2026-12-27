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
  if(url.hostname==='mops.twse.com.tw')return local('歷史重大訊息','Company filings','適時開示情報');
  if(url.hostname==='static.bizprofile.net'&&path.startsWith('/az/')&&path.endsWith('.pdf'))
    return local('州申報文件影本','State filing copy','州への届出の写し');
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
  return events.slice().sort(({date:a},{date:b})=>{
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
  const ordered=newestFirst(events.filter(e=>e.evidence!=='unverified'));
  const pending=events.length-ordered.length;
  // Several different filings use the same MOPS search page.
  const citationKey=e=>sourceKey(e.source)+(e.filing?'|'+e.filing.company+'|'+e.filing.date:'');
  const keys=ordered.map(citationKey);
  const shared=new Set(keys.filter((key,i)=>keys.indexOf(key)!==i));
  const labels={
    official:local('一手資料','Primary source','一次資料'),
    partial:local('部分佐證','Partially supported','一部確認'),
    secondary:local('二手資料','Secondary source','二次資料')
  };
  for (const record of ordered) {
    const {date,zh,en,ja,source:href,evidence,support,filing}=record;
    const label=date==='listing' ? local('據點資料（未註日期）','Undated listing','拠点情報（日付記載なし）') : date;
    const entry=node('dd',local(zh,en,ja));
    const dateRow=node('dt',undefined,'event-date');
    const heading=node('span',label);
    if(labels[evidence]){
      const tag=node('span',labels[evidence],'event-basis');
      tag.dataset.evidence=evidence;
      heading.append(tag);
    }
    dateRow.append(heading);
    const key=citationKey(record);
    const filingText=filing?' · '+filing.company+' · '+filing.date:'';
    const url=new URL(href);
    const host=url.hostname.replace(/^www\./,'');
    const ref=shared.has(key)?'['+(keys.indexOf(key)+1)+'] ':'';
    if(cited.has(key)){
      const marker=node('span',ref.trim(),'event-repeat');
      marker.title=cited.get(key).textContent;
      dateRow.append(marker);
    }else{
      const detail=sourceLabel(url,date,local);
      const source=node('a',ref+[host,detail].filter(Boolean).join(' · ')+(host==='mops.twse.com.tw'?filingText:'')+' ↗');
      Object.assign(source,{href,target:'_blank',rel:'noopener noreferrer'});
      cited.set(key,source);
      dateRow.append(source);
    }
    if(support && sourceKey(support)!==sourceKey(href)){
      const domain=new URL(support).hostname.replace(/^www\./,'');
      const extra=node('a',local('補充資料','Related source','補足資料')+' · '+domain+(domain==='mops.twse.com.tw'?filingText:'')+' ↗','event-support');
      Object.assign(extra,{href:support,target:'_blank',rel:'noopener noreferrer'});
      entry.append(extra);
    }
    list.append(dateRow,entry);
  }
  if(ordered.length)section.append(list);
  if(pending)section.append(node('p',local(
    '另有 '+pending+' 則紀錄尚缺佐證，暫不列入歷程。',
    pending+(pending===1?' entry is':' entries are')+' awaiting supporting evidence.',
    'ほかに裏付けを確認できていない記録が'+pending+'件あります。'
  ),'evidence-pending'));
  root.append(section);
}
