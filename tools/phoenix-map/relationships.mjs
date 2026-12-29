import {compareSites} from './sorting.mjs?v=sort-2';

// Only these named project relationships appear on both records. The citation
// belongs to one endpoint's chronology. Keep its original URL and evidence level.
const text=(zh,en,ja)=>({zh,en,ja});
export const relationships=[
  {
    from:'co:uis',to:'co:tsmc',kind:'engineering',
    cite:'from',date:'2020',phrase:'joined TSMC’s Fab 21 project',
    note:text('漢唐美國公司參與台積電 Fab 21 建設。',
      'UIS USA helped build Fab 21 for TSMC.',
      '漢唐の米国法人はTSMCのFab 21建設に参加しました。')
  },
  {
    from:'tw:propersys',to:'co:tsmc',kind:'engineering',participant:'Propersys',
    cite:'from',date:'2024',phrase:'Propersys supported campus pipeline design',
    note:text('Propersys 參與台積電亞利桑那園區的管線設計與安裝監造。',
      'Propersys helped design pipelines for TSMC Arizona and supervised installation.',
      'PropersysはTSMCアリゾナの構内配管の設計と施工監理に携わりました。')
  },
  {
    from:'tw:welmade',to:'co:tsmc',kind:'contract',participant:'Welmade',
    cite:'from',date:'2025-02-05',phrase:'Welmade, a contractor at TSMC’s north Phoenix site',
    note:text('NAI Horizon 在租賃公告中列出 Welmade 為台積電北鳳凰城廠的承包商。',
      'NAI Horizon identified Welmade as a contractor at the TSMC site in north Phoenix.',
      'NAI Horizonは、WelmadeがTSMCのフェニックス北部の工場で工事を請け負ったと公表しました。')
  },
  {
    from:'co:chang-chun',to:'jp:tokccaz',kind:'equity',
    cite:'to',date:'2022-05-20',phrase:'TOK America and Chang Chun formed TOKCCAZ',
    note:text('長春美國與東京應化美國合資成立 TOKCCAZ，分別出資 49% 與 51%。',
      'Chang Chun and TOK America formed TOKCCAZ with stakes of 49% and 51%, respectively.',
      '長春の米国法人が49%、東京応化工業の米国法人が51%を出資し、TOKCCAZを設立しました。')
  },
  {
    from:'co:kppc',to:'tw:kanto-jv',kind:'equity',
    cite:'to',date:'2025',phrase:'KPPC, which holds 51% of the venture',
    note:text('KPPC 持有 KPCT 51% 股權。Chemtrade 在 2025 年報中將合資硫酸廠列為暫緩。',
      'KPPC held 51% of KPCT. Chemtrade’s 2025 annual report listed the joint venture’s sulfuric acid plant as on hold.',
      'KPPCのKPCTへの出資比率は51%。Chemtradeの2025年次報告書では合弁の硫酸工場計画は保留中でした。')
  },
  {
    from:'gov:0',to:'tw:smart-health',kind:'collaboration',
    cite:'to',date:'2025-10-09',phrase:'signed a declaration to establish the center',
    note:text('亞利桑那州商務局與亞利桑那州立大學、鳳凰城市府及台灣數位健康產業發展協會簽署合作宣言，共同設立展示中心。',
      'The Arizona Commerce Authority, ASU, Phoenix and Taiwan’s Digital Health Industry Development Association signed a declaration to establish the center.',
      'アリゾナ州商務局は州立大学、フェニックス市、台湾のデジタルヘルス産業団体と展示センター設立に向けた協力宣言に署名しました。')
  }
];

function citation(row,date,phrase=''){
  // Several events can share a date and even a URL. Reject ambiguous matches.
  const matches=row?.events?.filter(e=>e.date===date && e.en?.includes(phrase));
  if(matches?.length!==1)return;
  const event=matches[0];
  if(!['official','secondary','partial'].includes(event.evidence))return;
  if(!URL.canParse(event.source)||new URL(event.source).protocol!=='https:')return;
  return event;
}

export function connectionsFor(row,byId){
  const links=[];
  for(const edge of relationships){
    if(edge.from!==row.id && edge.to!==row.id)continue;
    const side=edge.from===row.id?'to':'from';
    const target=byId.get(edge[side]);
    if(!target)continue;
    const event=citation(byId.get(edge[edge.cite]),edge.date,edge.phrase);
    if(event?.evidence!=='official')continue;
    const participant=side==='from'?edge.participant:undefined;
    links.push({target,side,kind:edge.kind,note:edge.note,event,participant});
  }
  return links;
}

// Show the sibling's own directory entry or an event about that location.
// A group's newest announcement can concern an entirely different project.
const siteEvents={
  'co:topco':'2025-08','tw:topco-phoenix':'2023',
  'tw:propersys':'2021-03-12','tw:propersys-project':'2026-11-10',
  'tw:aidc-hq':'2024','tw:aidc-engine':'2024-08-12',
  'tw:trusval':'2026-05','tw:trusval-scottsdale':'2023',
  'jp:jx-advanced-metals':'2024-11-20','jp:jx-chandler':'2026',
  'jp:fujifilm-electronic-materials':'2022','jp:fujifilm-warehouse':'2026-04-12',
  'jp:renesas-tempe':'2026-07-12','jp:renesas-chandler':'2026-07-17',
  'asu:0':'1981','asu:1':'2006-08','asu:2':'2023-10-19','asu:3':'1996',
  'brand:0':'2022-12-22','brand:1':'2025-02-07','brand:2':'2026-07',
  'brand:3':'2021-10-26','brand:4':'2026-01-05',
  'brand:10':'2024-06','brand:11':'2024-12-04','brand:13':'2026-11-08',
  'brand:18':'2019-12-27','brand:19':'2026-09-14','brand:23':'2025-08'
};

export function relatedSites(row,byId,companies){
  const links=[];
  for(const id of companies.get(row.companyId)?.siteIds??[]){
    const target=byId.get(id);
    if(!target || target.id===row.id || target.companyId!==row.companyId)continue;
    const event=citation(target,siteEvents[id]??'listing');
    links.push({target,kind:target.projectId?'project':'site',event,note:event??target.description});
  }
  return links.sort((a,b)=>compareSites(a.target,b.target));
}
