import {relatedSites} from './relationships.mjs?v=cards-2';

function sourceLink(event,local,name,node){
  const basis={
    official:local('一手資料','Primary source','一次資料'),
    partial:local('部分佐證','Partially supported','一部確認'),
    secondary:local('二手資料','Secondary source','二次資料')
  };
  const domain=new URL(event.source).hostname.replace(/^www\./,'');
  const filing=event.filing?' · '+event.filing.company+' · '+event.filing.date:'';
  const link=node('a',basis[event.evidence]+' · '+domain+filing+' ↗');
  link.setAttribute('aria-label',name+' · '+link.textContent);
  return Object.assign(link,{href:event.source,target:'_blank',rel:'noopener noreferrer'});
}

export function renderRelatedSites(root,row,{node,local,t,byId,companies,onSelect}){
  const links=relatedSites(row,byId,companies);
  if(!links.length)return;
  const title=local('同品牌或組織的其他據點與計畫','Other sites & projects in this group','同じブランド・組織のほかの拠点と計画');
  const details=node('details',undefined,'connection-section related-sites');
  const list=node('ul');
  for(const {kind,target,event,note} of links){
    const entry=node('li');
    const label=t(target.name);
    const button=node('button',label);
    button.type='button';
    button.dataset.siteId=target.id;
    button.setAttribute('aria-label',local('查看 '+label,'View '+label,label+'の詳細を表示'));
    button.addEventListener('click',()=>onSelect(target.id));
    const role=kind==='project'?local('計畫','Project','計画'):local('據點','Site','拠点');
    const date=event&&event.date!=='listing'?' · '+event.date:'';
    entry.append(node('span',role+date),button,node('p',note));
    if(event)entry.append(sourceLink(event,local,label,node));
    list.append(entry);
  }
  details.append(node('summary',title+' · '+links.length),list);
  root.append(details);
}
