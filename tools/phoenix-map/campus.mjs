import {statuses} from './status.mjs?v=explorer-1';

export function renderCampus(root,node,campus) {
  function section(title,{rows,sources},open) {
    const details=node('details',undefined,'campus-section');
    details.open=open;
    details.append(node('summary',title));
    const list=node('dl');
    for(const {label,value,status} of rows){
      const title=node('dt',label);
      const group=statuses[status]?.group;
      if(group)title.dataset.stage=group;
      list.append(title,node('dd',value));
    }
    details.append(list);
    for(const {label,url} of sources){
      const link=node('a',label);
      link.append(' ↗');
      Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'});
      details.append(link);
    }
    root.append(details);
  }
  root.append(node('h3','園區進度'),node('small',campus.updated));
  section('各廠進度與量產目標',campus.phases,true);
  section('美國投資計畫（歷次公布總額）',campus.investment,false);
}
