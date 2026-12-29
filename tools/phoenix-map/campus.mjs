import {groups,stageFor} from './status.mjs?v=explorer-1';

export function renderCampus(root,row,{node,local,t,projects}) {
  const {campus}=row;
  if(!campus&&!row.projects?.length)return;

  function source(label,url){
    const link=node('a',label);
    link.append(' ↗');
    return Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'});
  }
  function section(title,rows,sources=[],open=false) {
    const details=node('details',undefined,'campus-section');
    details.open=open;
    details.append(node('summary',title));
    const list=node('dl');
    for(const {label,value,status,eventDate,sources:references} of rows){
      const group=stageFor({status});
      const heading=node('dt',label);
      if(status)heading.dataset.stage=group;
      const description=node('dd',value);
      if(eventDate){
        heading.append(' · '+t(groups[group]));
        description.append(source(eventDate+' · '+local('資料來源','Source','出典'),references[0]));
      }
      list.append(heading,description);
    }
    details.append(list);
    for(const {label,url} of sources)details.append(source(label,url));
    root.append(details);
  }
  const phases=[...(campus?.phases.rows||[]),...(row.projects||[])].map(({id})=>projects.get(id));
  section(local('各廠進度','Facility status','施設別の進捗'),phases,campus?.phases.sources,true);
  if(campus?.investment)section('美國投資計畫（歷次公布總額）',campus.investment.rows,campus.investment.sources);
}
