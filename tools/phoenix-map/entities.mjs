import originReviews from './origin-reviews.json' with {type:'json'};
import companyHomepages from './company-homepages.json' with {type:'json'};
export {originReviews,companyHomepages};

// Editorial metadata belongs to the organization. The site keys in data.json
// remain the public URLs, including legacy cards devoted to a single proposal.
const text=(zh,en=zh,ja=en)=>({zh,en,ja});
const companyNames={
  tsmc:text('台積電 TSMC','TSMC'), 'intel-arizona':text('英特爾 Intel','Intel','インテル'),
  amkor:text('安靠 Amkor','Amkor','アムコア'),kpct:text('KPCT'),
  topco:text('崇越科技 Topco','Topco'),propersys:text('和淞科技 Taiwan Puritic','Taiwan Puritic'),
  trusval:text('信紘科技 Trusval','Trusval'),aidc:text('漢翔航空工業 AIDC','AIDC'),
  asu:text('亞利桑那州立大學','Arizona State University','アリゾナ州立大学'),
  'bank-taiwan':text('臺灣銀行','Bank of Taiwan','台湾銀行'),
  '85c':text('85°C Bakery Cafe'), 'meet-fresh':text('鮮芋仙 Meet Fresh','Meet Fresh'),
  'kungfu-noodles':text('功夫麵 Kungfu Noodles','Kungfu Noodles'),
  hechalou:text('鶴茶樓 HeChaLou','HeChaLou'),'tasty-pot':text('味鼎小火鍋 Tasty Pot','Tasty Pot'),
  yifang:text('一芳水果茶','YiFang Taiwan Fruit Tea'),
  'jx-advanced-metals':text('JX 金屬','JX Advanced Metals','JX金属'),
  'fujifilm-electronic-materials':text('富士軟片電子材料','FUJIFILM Electronic Materials','富士フイルムエレクトロニクスマテリアルズ'),
  'tokyo-electron':text('東京威力科創','Tokyo Electron America','東京エレクトロン'),
  matheson:text('日本酸素 Matheson','Nippon Sanso Matheson'),
  screen:text('迪恩士 SCREEN SPE USA','SCREEN SPE USA'),
  essai:text('愛德萬測試 Essai','Advantest · Essai','アドバンテスト · Essai'),
  kokusai:text('國際電氣','Kokusai Semiconductor Equipment','KOKUSAI ELECTRIC'),
  pentagon:text('Pentagon Technologies'),'fm-industries':text('FM Industries'),
  renesas:text('瑞薩電子','Renesas','ルネサス エレクトロニクス'),nrs:text('NRS')
};

// These codes document the basis of a classification. A regional directory
// identifies the company/group and says nothing about a franchisee or staff.
const parent=text('依產業名錄所列的母公司來源地。','Based on the parent company’s origin in the industry directory.','産業名簿に掲載された親会社の出身国・地域に基づきます。');
const institution=text('依機構的設立紀錄。','Based on the institution’s founding records.','機関の設立記録に基づきます。');
export const originEvidence={
  ...Object.fromEntries(Object.entries(originReviews).map(([id,review])=>['review:'+id,review])),
  'parent-tw':{codes:['tw'],label:parent},
  'parent-us':{codes:['us'],label:parent},
  'supplier-tw':{codes:['tw'],label:text('收錄於台灣供應鏈企業名錄。','Listed in the Taiwan supply chain directory.','台湾のサプライチェーン企業名簿に掲載。')},
  'directory-tw':{codes:['tw'],label:text('收錄於台灣企業在亞利桑那州的據點名錄。','Listed in the directory of Taiwanese businesses in Arizona.','アリゾナ州の台湾系企業名簿に掲載。')},
  'directory-jp':{codes:['jp'],label:text('公司或所屬集團收錄於日商名錄。','The company or its parent group is listed in the Japanese business directory.','企業または所属グループが日系企業名簿に掲載。')},
  'kanto-ppc':{codes:['tw','jp'],label:text('關東鑫林收錄於台灣供應鏈名錄，也列於日本關東化學的集團名錄。','Kanto-PPC appears in the Taiwan supply chain directory and Japan’s Kanto Chemical group listing.','関東鑫林は台湾のサプライチェーン名簿と日本の関東化学グループ名簿に掲載。')},
  kpct:{codes:['tw','jp'],label:text('依持股 51% 的關東鑫林集團背景分類。','Based on the group affiliation of Kanto-PPC, which holds a 51% stake.','51%を出資する関東鑫林のグループ情報に基づきます。')},
  tokccaz:{codes:['tw','jp'],label:text('長春與東京應化美國合資，持股分別為 49% 與 51%。','A joint venture between Chang Chun (49%) and TOK America (51%).','長春（49%）と東京応化の米国法人（51%）の合弁会社。')},
  'institution-us':{codes:['us'],label:institution},
  'institution-tw':{codes:['tw'],label:institution},
  'health-center':{codes:['tw','us'],label:text('台灣數位健康產業發展協會、州商務廳、亞利桑那州立大學與鳳凰城市府共同簽署設立宣言。','Taiwan’s Digital Health Industry Development Association, the Arizona Commerce Authority, ASU and Phoenix signed the founding declaration.','台湾のデジタルヘルス産業団体、州商務局、アリゾナ州立大学、フェニックス市が設立に向けた宣言に署名。')},
  'brand-tw':{codes:['tw'],label:text('依品牌創立紀錄或總部資料分類。','Based on records of the brand’s founding or headquarters.','ブランドの創業記録または本社情報に基づきます。')},
  'brand-us':{codes:['us'],label:text('報導記載品牌來自南加州。','Local reporting traces the chain to Southern California.','報道では南カリフォルニア発のチェーンと紹介されています。')},
  'brand-cn':{codes:['other'],label:text('品牌名錄或報導記載為中國連鎖品牌。','The directory or local reporting identifies a chain from China.','名簿または地元報道に中国発のチェーンと記載。')}
};

export function validOrigins(site){
  const {companyId,origins,originBasis}=site;
  if(!Array.isArray(origins))return false;
  // A reviewed source can only support its own organization and all of its branches.
  if(Object.hasOwn(originReviews,companyId)){
    if(originBasis!=='review:'+companyId)return false;
  }else if(originBasis?.startsWith('review:'))return false;
  if(!origins.length)return originBasis===undefined;
  const codes=originEvidence[originBasis]?.codes;
  return codes?.length===origins.length && codes.every(code=>origins.includes(code));
}

function unique(index,entity){
  if(!entity.id||index.has(entity.id))throw Error('Missing or duplicate entity ID: '+entity.id);
  index.set(entity.id,entity);
}

// For a project-only card, the editable status is still the original site
// status. For a campus, each independently sourced phase has its own status.
function* projectsFor(site){
  if(site.projectId){
    const events=site.events.filter(e=>e.evidence!=='unverified');
    yield {id:site.projectId,label:site.name,status:site.status,
      sources:[...new Set(events.flatMap(e=>[e.source,e.support]).filter(Boolean))],
      facilityIds:(site.facilities||[]).map(f=>f.id)};
  }
  for(const phase of site.campus?.phases.rows||[]){
    yield {...phase,sources:site.campus.phases.sources.map(source=>source.url)};
  }
  for(const project of site.projects||[]){
    const events=site.events.filter(e=>e.date===project.eventDate&&e.evidence!=='unverified');
    if(events.length!==1)throw Error('Ambiguous or missing project event: '+project.id);
    yield {...project,sources:[events[0].source,events[0].support].filter(Boolean)};
  }
}

export function indexEntities(records){
  const companies=new Map(),sites=new Map(),facilities=new Map(),projects=new Map();
  for(const site of records){
    unique(sites,site);
    const {companyId,origins,originBasis}=site;
    if(!companyId||!validOrigins(site))throw Error('Invalid company or origin: '+site.id);
    const kind=site.layer==='institutions'?'institution':'company';
    const basis=originEvidence[originBasis]?.label;
    let company=companies.get(companyId);
    if(!company){
      const name=Object.hasOwn(companyNames,companyId)?companyNames[companyId]:
        typeof site.name==='string'?text(site.name):site.name;
      company={id:companyId,name,kind,origins,originBasis:basis,originCode:originBasis,
        homepage:Object.hasOwn(companyHomepages,companyId)?companyHomepages[companyId]:undefined,
        originReview:Object.hasOwn(originReviews,companyId)?originReviews[companyId]:undefined,
        siteIds:[],facilityIds:[],projectIds:[]};
      companies.set(companyId,company);
    }else if(company.kind!==kind||company.originCode!==originBasis||!Object.hasOwn(companyNames,companyId)){
      throw Error('Missing shared company name or inconsistent company metadata: '+companyId);
    }
    company.siteIds.push(site.id);
    const owner={companyId,siteId:site.id};
    for(const facility of site.facilities||[]){
      unique(facilities,{...facility,...owner,name:facility.name??site.name,projectIds:[]});
      company.facilityIds.push(facility.id);
    }
    for(const project of projectsFor(site)){
      unique(projects,{...project,...owner});
      company.projectIds.push(project.id);
      for(const id of project.facilityIds){
        const facility=facilities.get(id);
        if(facility?.siteId!==site.id||facility.projectIds.includes(project.id)){
          throw Error('Invalid facility link: '+project.id+' → '+id);
        }
        facility.projectIds.push(project.id);
      }
    }
  }
  return {companies,sites,facilities,projects};
}
