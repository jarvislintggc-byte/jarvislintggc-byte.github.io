// Positions are [longitude, latitude]. Keep addresses, translations, photo credits
// and sourced timelines together so every view uses the same site IDs.
export const japanSites = [];
export const japanCopy = {};
export const japanHistories = {};
export const japanGallery = {};

function translated([zh,en,ja]) {
  japanCopy[zh]={en,ja};
  return zh;
}

function site({slug,name,city,address,position,description,segment,status,aliases,events,photos,japanese=true}) {
  const id='jp:'+slug;
  japanSites.push({
    id, name:translated(name), city, address, position, description:translated(description),
    layer:'supply', japanese, segment, status,
    aliases:[aliases,...name,...description,japanese?'日商 日系 日本企業 日本半導體 Japanese Japan':''].join(' '),
    sources:[...new Set(events.map(event=>event[4]))]
  });
  japanHistories[id]=events;
  japanGallery[id]=photos;
}

site({
  slug: "tokccaz",
  name: ["TOK 東京應化工業（TOKCCAZ）","TOK · Tokyo Ohka Kogyo / TOKCCAZ","TOK 東京応化工業・TOKCCAZ"],
  city: "Phoenix",
  address: "1 W Deer Valley Rd Suite 206, Phoenix, AZ 85027",
  position: [-112.075299,33.683211],
  description: ["由東京應化美國與長春合資，銷售微影用光阻及半導體級高純度化學品。","Tokyo Ohka Kogyo America and Chang Chun’s joint venture sells photoresists for lithography and high-purity chemicals for chipmaking.","東京応化工業の米国法人と長春の合弁会社。露光工程向けフォトレジストや高純度薬品を販売する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "TOK 東京応化 東京應化 長春 TOK America Chang Chun",
  events: [
    ["2022-05-20","東京應化美國出資 51%、長春美國出資 49%，設立 TOKCCAZ。","TOK America and Chang Chun formed TOKCCAZ with stakes of 51% and 49%, respectively.","TOKアメリカが51%、長春の米国法人が49%を出資し、TOKCCAZを設立。","https://www.tok.co.jp/news/2022/20220520"],
    ["2026","東京應化的公司簡介列出鳳凰城西鹿谷路辦公室，與奧勒岡州工廠分列。","TOK’s corporate profile lists the Phoenix office on West Deer Valley Road separately from its Oregon plant.","会社案内にオレゴン工場とは別にフェニックスのウェスト・ディアバレー・ロード事務所を掲載。","https://www.tok.co.jp/application/files/1617/7856/6118/corporateprofile_eng.pdf#page=11"],
    ["listing","東京應化在美國的據點名錄將 TOKCCAZ 列於鳳凰城鹿谷路。","TOK lists TOKCCAZ on West Deer Valley in Phoenix.","東京応化工業の米国拠点一覧にフェニックスのTOKCCAZを掲載。","https://www.tok.co.jp/eng/company/overseas"]
  ],
  photos: [
    ["jp-tokccaz.jpg","TOKCCAZ 辦公室所在的鳳凰城建築~Phoenix building housing the TOKCCAZ office~TOKCCAZのフェニックス事務所が入る建物","SquareFoot","press","https://www.squarefoot.com/building/az/phoenix/1-west-deer-valley-road/20c5f508-8a08-4dc6-b1cb-4cbba0c066ea?listingId=45601"],
    ["jp-tokccaz-aerial.jpg","1 W Deer Valley Rd Suite 206 周邊航照 · 2026~1 W Deer Valley Rd Suite 206 vicinity · 2026 aerial~1 W Deer Valley Rd Suite 206 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-112.0770990,33.6822930,-112.0734990,33.6841290&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "jx-advanced-metals",
  name: ["JX 金屬 · Mesa 廠","JX Advanced Metals · Mesa","JX金属・メサ工場"],
  city: "Mesa",
  address: "10036 E Germann Rd, Mesa, AZ 85212",
  position: [-111.615384,33.278855],
  description: ["梅薩廠生產半導體薄膜沉積用濺鍍靶材，擴充 JX 自錢德勒起步的亞利桑那州製造業務。","The Mesa plant produces sputtering targets for thin-film deposition, expanding JX’s Arizona manufacturing operations that began in Chandler.","メサ工場は半導体の薄膜形成用スパッタリングターゲットを製造。チャンドラーから始まった州内の製造事業を拡大した。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "JX Nippon Mining Metals 靶材 JX金屬 JX金属 JX Advanced Metals USA JX Nippon Mining & Metals",
  events: [
    ["1990","JX 在錢德勒開設製造廠。","JX opened a manufacturing plant in Chandler.","チャンドラーに製造工場を開設。","https://nmm-jx-group.com/about-us/"],
    ["2022-04-04","宣布以 2,900 萬美元完成梅薩購地交易。","Announced completion of a $29 million land acquisition in Mesa.","メサの用地を2,900万ドルで取得したと発表。","https://nmm-jx-group.com/jx-nippon-mining-metals-completes-29-million-65-acre-land-acquisition-in-mesa-arizona-to-strengthen-its-semiconductor-materials-business/"],
    ["2022-10-05","梅薩新廠動土，長期規劃產能超過錢德勒廠的兩倍。","Broke ground in Mesa with plans for more than twice the Chandler plant’s capacity.","メサ工場を着工。計画生産能力はチャンドラー工場の2倍超。","https://nmm-jx-group.com/news-groundbreaking/"],
    ["2024-11-20","梅薩廠舉行開幕典禮，當時已進入試產。","Celebrated the Mesa opening with trial production underway.","試験生産に入ったメサ工場で開所式を開催。","https://www.azcommerce.com/news-events/news/2024/11/jx-advanced-metals-usa-inc-celebrates-grand-opening-of-new-manufacturing-facility-in-mesa/"],
    ["2026-04-10","公司宣布梅薩半導體材料廠取得 LEED 金級認證。","JX announced LEED Gold certification for its Mesa plant.","メサ工場のLEEDゴールド認証取得を発表。","https://www.jx-nmm.com/english/newsrelease/fy2026/20260410-04.html"]
  ],
  photos: [
    ["jp-jx-advanced-metals.jpg","JX 金屬梅薩廠外觀~JX Advanced Metals’ Mesa plant~JX金属メサ工場の外観","JX Advanced Metals","press","https://www.jx-nmm.com/english/newsrelease/fy2024/20241125_02.html"],
    ["jp-jx-advanced-metals-aerial.jpg","10036 E Germann Rd 周邊航照 · 2026~10036 E Germann Rd vicinity · 2026 aerial~10036 E Germann Rd 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.6171840,33.2779370,-111.6135840,33.2797730&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "jx-chandler",
  name: ["JX 金屬 · Chandler 廠","JX Advanced Metals · Chandler","JX金属・チャンドラー工場"],
  city: "Chandler",
  address: "125 N Price Rd, Chandler, AZ 85224",
  position: [-111.892217,33.303222],
  description: ["錢德勒廠為半導體濺鍍靶材提供精密加工與接合，與梅薩廠共同構成 JX 在亞利桑那州的生產網絡。","The Chandler plant processes and bonds semiconductor sputtering targets. It forms part of JX’s Arizona production network alongside Mesa.","チャンドラー工場は半導体用スパッタリングターゲットの加工と接合を担い、メサ工場とともに州内の生産網を構成する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "JX Nippon Mining Metals 靶材 JX金屬 JX金属 JX Advanced Metals USA",
  events: [
    ["1990","在錢德勒設廠，供應成長中的美國半導體市場。","Opened the Chandler plant to serve the growing US semiconductor market.","米国の半導体需要拡大に応じてチャンドラー工場を開設。","https://nmm-jx-group.com/about-us/"],
    ["2024-11-20","梅薩新廠開幕，JX 以錢德勒廠的既有產能作為新廠擴產規劃的比較基準。","At the Mesa plant opening, JX outlined expansion plans relative to Chandler’s existing capacity.","メサ新工場の開所時、チャンドラー工場の既存能力を基準に増産計画を説明。","https://www.azcommerce.com/news-events/news/2024/11/jx-advanced-metals-usa-inc-celebrates-grand-opening-of-new-manufacturing-facility-in-mesa/"],
    ["2026","JX 年報將錢德勒和梅薩並列為靶材加工與接合據點。","JX’s integrated report listed both Chandler and Mesa as target processing and bonding sites.","JX金属の統合報告書にチャンドラーとメサの両工場が加工・接合拠点として掲載された。","https://www.jx-nmm.com/english/ir/integrated/pdf/report2026_e_full_interactive.pdf#page=36"],
    ["listing","梅薩商會列出的錢德勒廠址為北 Price 路 125 號。","The Mesa Chamber lists the Chandler site at 125 North Price Road.","メサ商工会議所がチャンドラーの所在地をノース・プライス・ロード125番地と記載。","https://business.mesachamber.org/list/Details/jx-metals-usa-2409430"]
  ],
  photos: [
    ["jp-jx-chandler-local.jpg","JX 在 Chandler 的舊廠外觀與 JX Nippon Mining & Metals 招牌~JX’s Chandler facility and its former JX Nippon Mining & Metals signage~チャンドラー工場の外観と旧社名JX Nippon Mining & Metalsの看板","JX Advanced Metals USA","press","https://www.linkedin.com/company/jx-nippon-mining-metals-usa-inc/","1128/191"],
    ["jp-jx-chandler.jpg","JX 美國官網展示的金屬加工件~Metal component shown by JX Advanced Metals USA~JX米国法人が紹介する金属加工品","JX Advanced Metals USA","press","https://nmm-jx-group.com/","1600/700"]
  ]
});

site({
  slug: "sumco",
  name: ["勝高 SUMCO Southwest","SUMCO Southwest","SUMCOサウスウエスト"],
  city: "Phoenix",
  address: "19801 N Tatum Blvd, Phoenix, AZ 85050",
  position: [-111.973765,33.664905],
  description: ["鳳凰城廠以柴可拉斯基法（CZ）拉製單晶矽，再加工成 200 毫米拋光晶圓。","The Phoenix plant grows silicon crystals by the Czochralski method and processes them into 200 mm polished wafers.","フェニックス工場はチョクラルスキー法（CZ法）で単結晶シリコンを育成し、200mmの研磨ウェーハに加工する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "SUMCO Phoenix Corporation silicon wafers 矽晶圓 SUMCO Southwest Corporation",
  events: [
    ["1995-10","在鳳凰城動土建廠。","Broke ground on the Phoenix plant.","フェニックス工場を着工。","https://www.sumcousa.com/phoenix/"],
    ["1997-01","完成廠房建設。","Completed plant construction.","工場が竣工。","https://www.sumcousa.com/phoenix/"],
    ["1997-06","首批晶圓出貨。","Shipped the first wafers from Phoenix.","同工場からウェーハを初出荷。","https://www.sumcousa.com/phoenix/"],
    ["listing","SUMCO Phoenix 與 SUMCO Southwest 兩家公司共用 Tatum Boulevard 廠址。","SUMCO Phoenix and SUMCO Southwest share the Tatum Boulevard address.","SUMCO Phoenix と SUMCO Southwest はタタム通りの同じ住所に拠点を置く。","https://www.sumcosi.com/corporate/offices/"]
  ],
  photos: [
    ["jp-sumco.jpg","SUMCO 鳳凰城廠主樓~Main building at SUMCO’s Phoenix plant~SUMCOフェニックス工場の本館","SUMCO USA","press","https://www.sumcousa.com/phoenix/","1000/451"]
  ]
});

site({
  slug: "fujifilm-electronic-materials",
  name: ["富士軟片 FUJIFILM 電子材料廠","FUJIFILM Electronic Materials · Mesa plant","富士フイルム 電子材料メサ工場"],
  city: "Mesa",
  address: "6550 S Mountain Rd, Mesa, AZ 85212",
  position: [-111.595973,33.296643],
  description: ["梅薩廠研發及生產化學機械平坦化（CMP）研磨液和高純度溶劑，支援晶圓表面平坦化與清洗。","The Mesa site develops and produces CMP slurries and high-purity solvents for wafer planarization and cleaning.","メサ工場はウェーハの平坦化と洗浄に使うCMPスラリーと高純度溶剤を開発・製造する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "FUJIFILM Electronic Materials USA 富士膠片 CMP",
  events: [
    ["2021","完成總投資 8,800 萬美元擴建案的土建工程。","Completed construction for the $88 million expansion.","総額8,800万ドルの増設工事が完了。","https://www.globenewswire.com/news-release/2022/03/30/2412904/0/en/Fujifilm-Completes-88-Million-Expansion-of-its-Facility-in-Mesa-Arizona-to-Supply-the-Semiconductor-Industry.html"],
    ["2022","新增研磨液與溶劑產線投產，配方材料研發實驗室於 2 月啟用。","New slurry and solvent lines came online. The formulated products R&D lab opened in February.","研磨液と溶剤の新ラインが稼働し、2月に配合材料の研究開発室を開設。","https://www.globenewswire.com/news-release/2022/03/30/2412904/0/en/Fujifilm-Completes-88-Million-Expansion-of-its-Facility-in-Mesa-Arizona-to-Supply-the-Semiconductor-Industry.html"],
    ["2026-10-13","宣布擴充銅互連研磨液產能，並規劃增設可生產先進封裝用研磨液的設施。","Announced plans to expand copper interconnect slurry capacity and add production for advanced packaging slurries.","銅配線用スラリーの増産と先端パッケージ用スラリーの生産設備新設を発表。","https://newsroom-us.fujifilm.com/press-releases/press-release-details/2026/Fujifilm-to-Expand-CMP-Slurry-Production-Capacity-in-the-United-States/default.aspx"]
  ],
  photos: [
    ["jp-fujifilm-electronic-materials-local.jpg","2019 年富士軟片梅薩電子材料廠擴建動土典禮~Groundbreaking for Fujifilm’s Mesa electronic materials expansion in 2019~富士フイルムのメサ電子材料工場増設起工式（2019年）","FUJIFILM / PR Newswire","press","https://www.prnewswire.com/news-releases/fujifilm-is-breaking-ground-to-expand-its-electronic-materials-facility-in-mesa-arizona-300804983.html"],
    ["jp-fujifilm-electronic-materials.jpg","富士軟片擴廠報導中的無塵室晶圓作業~Cleanroom wafer handling featured in coverage of Fujifilm’s expansion~富士フイルム増設報道で紹介されたクリーンルームでのウェーハ作業","AZ Big Media","press","https://azbigmedia.com/business/fujifilm-completes-88m-expansion-in-mesa-adding-120-jobs/"]
  ]
});

site({
  slug: "tel",
  name: ["東京威力科創 Tokyo Electron · Chandler","Tokyo Electron America · Chandler","東京エレクトロン · Chandler"],
  city: "Chandler",
  address: "2545 W Frye Rd, Suite 1, Chandler, AZ 85224",
  position: [-111.886722,33.297363],
  description: ["錢德勒辦公室位於 Frye Road，與北鳳凰城辦公室同屬東京威力科創美國公司的半導體設備服務網。","The Frye Road office in Chandler and the North Phoenix office form part of Tokyo Electron America’s semiconductor equipment network.","チャンドラーのフライ通りにある米国法人の拠点で、北フェニックスとともに半導体製造装置事業を支える。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "TEL Tokyo Electron Ltd. 東京電子",
  events: [
    ["1986","東京威力科創開始出口半導體生產設備。","Tokyo Electron began exporting semiconductor production equipment.","東京エレクトロンが半導体製造装置の輸出を開始。","https://www.tel.com/about/milestones/index.html"],
    ["2025-10-07","東京威力科創以白金贊助商身分參與鳳凰城 SEMICON West。","Tokyo Electron was a platinum sponsor of SEMICON West in Phoenix.","フェニックスのSEMICON Westにプラチナスポンサーとして参加。","https://www.tel.com/news/event/2025/20251001001.html"],
    ["listing","Chandler 據點位於 2545 W Frye Rd。","The Chandler location is listed at 2545 W Frye Rd.","Chandlerの拠点所在地は2545 W Frye Rd。","https://www.tel.com/about/locations/tea.html"]
  ],
  photos: [
    ["jp-tel-local.jpg","東京威力科創所在的 Frye Road 工業園區，圖為園區內另一棟廠辦。~Another building in Frye Road Industrial Park, where Tokyo Electron has its Chandler office~東京エレクトロンのチャンドラー拠点と同じフライロード工業団地にある別棟","Cushman & Wakefield","press","https://platform.reverecre.com/api/project-file/8fc72b05-e9aa-4869-9129-9df672666139/Frye%20Road%20Industrial%20Park%20-%20Exclusive%20Investment%20Offering.pdf#page=1"],
    ["jp-tel.jpg","東京威力科創歷史設備：高壓氧化爐~Tokyo Electron’s historic high-pressure oxidation furnace~東京エレクトロンの高圧酸化炉（社史資料）","Tokyo Electron","press","https://www.tel.com/about/milestones/index.html","portrait"],
    ["jp-tel-aerial.jpg","2545 W Frye Rd 周邊航照 · 2026~2545 W Frye Rd vicinity · 2026 aerial~2545 W Frye Rd 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.8885220,33.2964450,-111.8849220,33.2982810&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "tel-2",
  name: ["東京威力科創 Tokyo Electron · Phoenix","Tokyo Electron America · Phoenix","東京エレクトロン · Phoenix"],
  city: "Phoenix",
  address: "23751 N 23rd Ave, Suite 190, Phoenix, AZ 85085",
  position: [-112.107969,33.702417],
  description: ["東京威力科創在北鳳凰城設有辦公室。美國法人提供半導體製造設備銷售及售後支援。","Tokyo Electron’s North Phoenix office is part of its U.S. equipment sales and service network.","フェニックス北部の事務所。米国法人が半導体製造装置の販売と保守を手掛ける。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "TEL Tokyo Electron Ltd. 東京電子",
  events: [
    ["1986","東京威力科創開始出口半導體生產設備。","Tokyo Electron began exporting semiconductor production equipment.","東京エレクトロンが半導体製造装置の輸出を開始。","https://www.tel.com/about/milestones/index.html"],
    ["2025-10-07","東京威力科創以白金贊助商身分參與鳳凰城 SEMICON West。","Tokyo Electron was a platinum sponsor of SEMICON West in Phoenix.","フェニックスのSEMICON Westにプラチナスポンサーとして参加。","https://www.tel.com/news/event/2025/20251001001.html"],
    ["listing","Phoenix 據點位於 23751 N 23rd Ave。","The Phoenix location is listed at 23751 N 23rd Ave.","Phoenixの拠点所在地は23751 N 23rd Ave。","https://www.tel.com/about/locations/tea.html"]
  ],
  photos: [
    ["jp-tel-2-local.jpg","東京威力科創鳳凰城辦公室所在建物~Building housing Tokyo Electron’s Phoenix office~東京エレクトロンのフェニックス事務所が入る建物","LoopNet","press","https://www.loopnet.com/Listing/23751-N-23rd-Ave-Phoenix-AZ/22536565/"],
    ["jp-tel-2.jpg","東京威力科創歷史設備：離子植入機~Ion implantation equipment from Tokyo Electron’s archives~東京エレクトロンの社史に掲載されたイオン注入装置","Tokyo Electron","press","https://www.tel.com/about/milestones/index.html","portrait"],
    ["jp-tel-2-aerial.jpg","23751 N 23rd Ave 周邊航照 · 2026~23751 N 23rd Ave vicinity · 2026 aerial~23751 N 23rd Ave 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-112.1097690,33.7014990,-112.1061690,33.7033350&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "sumitomo-chemical",
  name: ["住友化學 Sumitomo Chemical Advanced Technologies","Sumitomo Chemical Advanced Technologies","住友化学アドバンストテクノロジーズ"],
  city: "Phoenix",
  address: "3832 E Watkins St, Phoenix, AZ 85034",
  position: [-111.997949,33.425343],
  description: ["鳳凰城廠以金屬有機化學氣相沉積（MOCVD）製作客製化合物半導體磊晶片，應用涵蓋光纖通訊與車用光達。","The Phoenix facility uses metalorganic chemical vapor deposition (MOCVD) to grow custom compound semiconductor epitaxial wafers for applications including fiber optics and automotive lidar.","フェニックス工場では有機金属気相成長法（MOCVD）で化合物半導体のエピタキシャルウェーハを受託生産。光通信や車載LiDARに用いられる。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Sumika Electronic Materials 住友化学 SCAT MOCVD GaAs",
  events: [
    ["2003","收購 ATMI 砷化鎵磊晶部門資產。","Acquired the assets of ATMI’s gallium arsenide epitaxy division.","ATMIのガリウムヒ素エピタキシャル部門の資産を取得。","https://sumichem-at.com/about-us/"],
    ["2017","Sumika Electronic Materials 更名為 Sumitomo Chemical Advanced Technologies。","Sumika Electronic Materials became Sumitomo Chemical Advanced Technologies.","Sumika Electronic Materialsから現社名に変更。","https://sumichem-at.com/about-us/"],
    ["listing","鳳凰城廠提供客製磊晶服務。","The Phoenix facility provides custom epitaxial growth.","フェニックス工場でエピタキシャル成長を受託。","https://sumichem-at.com/our-business/epitaxial-manufacturing/"]
  ],
  photos: [
    ["jp-sumitomo-chemical-local.jpg","住友化學鳳凰城據點入口與招牌~Entrance and signage at Sumitomo Chemical’s Phoenix facility~住友化学フェニックス拠点の玄関と社名看板","Sumitomo Chemical Advanced Technologies","press","https://www.linkedin.com/company/sumitomo-chemical-advanced-technologies","1440/1920"],
    ["jp-sumitomo-chemical.jpg","住友化學的磊晶製程作業照~Wafer handling in Sumitomo Chemical’s epitaxy process~住友化学のエピタキシャル工程でのウェーハ取り扱い","Sumitomo Chemical Advanced Technologies","press","https://sumichem-at.com/our-business/epitaxial-manufacturing/","portrait"]
  ]
});

site({
  slug: "matheson-mesa",
  name: ["日本酸素 Nippon Sanso Matheson 空氣分離廠","Nippon Sanso Matheson · Mesa air separation plant","日本酸素マチソン メサ空気分離プラント"],
  city: "Mesa",
  address: "11530 E Pecos Rd, Mesa, AZ 85212",
  position: [-111.584619,33.292863],
  description: ["梅薩廠分離空氣中的氧、氮和氬，供應美國西南部工業氣體市場。","The Mesa plant separates oxygen, nitrogen and argon from air for the southwestern US industrial gas market.","メサ工場は空気から酸素、窒素、アルゴンを分離し、米国南西部に産業ガスを供給する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Matheson Tri-Gas 大陽日酸 ASU",
  events: [
    ["2013-06-24","大陽日酸宣布由美國子公司在梅薩建造北美第 17 套空氣分離設備。","Taiyo Nippon Sanso announced plans for its US subsidiary’s 17th North American air separation unit in Mesa.","大陽日酸が米国子会社を通じ北米17基目の空気分離装置をメサに設けると発表。","https://jp.nipponsanso.com/LinkClick.aspx?fileticket=dSV7Xm092qE%3D&mid=848&tabid=153#page=1"],
    ["2015","梅薩空氣分離設備全面運轉。","The Mesa air separation unit reached full operation.","メサの空気分離装置が本格稼働。","https://www.gasworld.com/story/matheson-air-separation-unit-fully-operational-in-mesa-arizona/2078987.article/"],
    ["2019-03-21","美國焊接學會亞利桑那分會參觀製氣設備及控制室。","The American Welding Society’s Arizona Section toured the plant and learned about control room operations.","米国溶接協会アリゾナ支部が工場を見学し、制御室の運転について学んだ。","https://sections.aws.org/arizona/photos/"],
    ["listing","公司認證文件列出東佩科斯路生產據點。","Company certification lists the production site on East Pecos Road.","認証書にイースト・ペコス・ロードの生産拠点を掲載。","https://us.nipponsanso.com/pdfs/certs/Matheson-ISO-9001-2015.pdf#page=5"]
  ],
  photos: [
    ["jp-matheson-mesa.jpg","2019 年美國焊接學會參訪梅薩空氣分離廠~American Welding Society visit to the Mesa air separation plant, 2019~米国溶接協会によるメサ空気分離工場の見学（2019年）","American Welding Society Arizona Section","press","https://sections.aws.org/arizona/photos/"]
  ]
});

site({
  slug: "matheson-phoenix",
  name: ["日本酸素 Nippon Sanso Matheson 鳳凰城供氣站","Nippon Sanso Matheson · Phoenix gas supply","日本酸素マチソン フェニックス供給拠点"],
  city: "Phoenix",
  address: "1545 W Watkins St, Phoenix, AZ 85007",
  position: [-112.093312,33.424371],
  description: ["鳳凰城據點以鋼瓶與集裝瓶組供應電子氣體、特殊氣體及其他工業用氣體。","The Phoenix branch supplies electronic, specialty and industrial gases in cylinders and cylinder packs.","フェニックス拠点は電子材料ガス、特殊ガス、産業ガスをボンベと集合容器で供給する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Matheson Tri-Gas 大陽日酸",
  events: [
    ["2021-04-26","公司公布 Watkins 街門市的地址、電話與營業時間。","Matheson published contact details and business hours for the Watkins Street branch.","ワトキンス通りの営業所の所在地、連絡先と営業時間を掲載。","https://us.nipponsanso.com/stores/matheson-phoenix/"],
    ["2026","美國公司由 Matheson Tri-Gas 更名為 Nippon Sanso Matheson。","The US company changed its name from Matheson Tri-Gas to Nippon Sanso Matheson.","米国法人がMatheson Tri-GasからNippon Sanso Mathesonに社名を変更。","https://jp.nipponsanso.com/en/business/segment/united-states.html"],
    ["listing","認證範圍包括電子氣體鋼瓶供應。","The certified scope includes supplying electronic gases in cylinders.","認証範囲に電子材料ガスの容器供給を含む。","https://www.mathesongas.com/pdfs/certs/Matheson-ISO-9001-2015.pdf#page=2"]
  ],
  photos: [
    ["jp-matheson-phoenix-local.jpg","2026 年 Matheson 鳳凰城 Watkins 街據點空拍~Matheson’s Watkins Street site in Phoenix, 2026 aerial view~フェニックスのワトキンス通りにあるマチソン拠点の航空写真（2026年）","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-112.0942680,33.4247200,-112.0922520,33.4258400&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"],
    ["jp-matheson-phoenix.jpg","日本酸素美國電子氣體業務的純化設備~Purification equipment featured by Nippon Sanso’s US electronics business~日本酸素の米国電子材料ガス事業で紹介する精製装置","Nippon Sanso Matheson","press","https://us.nipponsanso.com/industries/electronics/"]
  ]
});

site({
  slug: "fujifilm-warehouse",
  name: ["富士軟片 FUJIFILM 雷伊路倉儲中心","FUJIFILM Electronic Materials · Ray Road warehouse","富士フイルム レイ・ロード倉庫"],
  city: "Mesa",
  address: "7827 E Ray Rd, Mesa, AZ 85212",
  position: [-111.665052,33.327086],
  description: ["位於 Landing 3 工業園區，支援半導體特殊化學品及塑膠容器製造的倉儲與配送。","The Landing 3 site provides storage and distribution for specialty semiconductor chemical and plastic container manufacturing.","Landing 3工業団地で半導体用特殊薬品と樹脂容器の製造を支える保管・配送拠点。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Landing 3 FUJIFILM Electronic Materials USA 富士膠片",
  events: [
    ["2021","倉庫所在的 Landing 3 園區建成，共有七棟工業建築。","Construction finished on Landing 3, the seven-building industrial park housing the warehouse.","倉庫が入る7棟の工業団地Landing 3が完成。","https://rebusinessonline.com/martens-development-dune-real-estate-sell-seven-building-industrial-portfolio-in-mesa-for-130m/"],
    ["2025-09-30","業主公布第三季租賃紀錄，富士軟片電子材料續租雷伊路倉庫。","The property manager reported Fujifilm’s third-quarter lease renewal on Ray Road.","不動産運用会社が第3四半期のレイ・ロード倉庫の賃貸契約更新を公表。","https://cohenasset.com/news/cohen-asset-management-leasing-activity-q3-2025/"],
    ["listing","公司品質管理認證將此地址列為倉儲及配送據點。","The company’s quality certificate lists this address for storage and distribution.","同社の品質管理認証書に保管・配送拠点として記載。","https://asset.fujifilm.com/www/us/files/2026-04/838621076fe7fa27dbb6598b2c8d945f/ISO9001_MesaAZ-1.pdf#page=2"]
  ],
  photos: [
    ["jp-fujifilm-warehouse.jpg","富士軟片倉庫所在的 Landing 3 工業園區~Landing 3 industrial park, home to Fujifilm’s warehouse~富士フイルムの倉庫が入るLanding 3工業団地","REBusinessOnline","press","https://rebusinessonline.com/martens-development-dune-real-estate-sell-seven-building-industrial-portfolio-in-mesa-for-130m/"]
  ]
});

site({
  slug: "mgc-pure-chemicals",
  name: ["三菱瓦斯化學 MGC Pure Chemicals America","MGC Pure Chemicals America","三菱ガス化学 MGCピュアケミカルズ・アメリカ"],
  city: "Mesa",
  address: "6560 S Mountain Rd, Mesa, AZ 85212",
  position: [-111.594672,33.29496],
  description: ["梅薩主廠生產晶圓清洗用超純過氧化氫、超純氨水與混合化學品。","The Mesa plant makes ultrapure hydrogen peroxide, ammonium hydroxide and blended chemicals for wafer cleaning.","メサ工場はウェーハ洗浄用の超純過酸化水素、超純アンモニア水、混合薬品を生産する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "MPCA Mitsubishi Gas Chemical",
  events: [
    ["1995","開始在梅薩營運。","Began operating in Mesa.","メサで事業を開始。","https://www.azcommerce.com/news-events/news/2026/12/mgc-pure-chemicals-expansion/"],
    ["2026-12-09","在梅薩舉行第一期擴建完工剪綵典禮。","Held a ribbon-cutting ceremony for the completed first phase of the Mesa expansion.","メサ工場の第1期増設が完了し、記念式典を開催。","https://www.azcommerce.com/news-events/news/2026/12/mgc-pure-chemicals-expansion/"],
    ["listing","品質認證列出 Mountain Road 6560 號為主廠。","The quality certificate identifies 6560 South Mountain Road as the main site.","品質認証書はサウス・マウンテン・ロード6560番地を主拠点と記載。","https://www.mgcpure.com/wp-content/uploads/2024/10/Certificate-of-Registration-ISO-9001-2015-2024-27.pdf#page=1"]
  ],
  photos: [
    ["jp-mgc-pure-chemicals.jpg","三菱瓦斯化學梅薩廠第一期擴建剪綵~Ribbon-cutting for phase one of MPCA’s Mesa expansion~メサ工場第1期増設の記念式典","Arizona Commerce Authority","press","https://www.azcommerce.com/news-events/news/2026/12/mgc-pure-chemicals-expansion/"]
  ]
});

site({
  slug: "moses-lake-industries",
  name: ["多摩化學 Moses Lake Industries","Moses Lake Industries · Tama Chemicals","多摩化学工業 モーゼスレイク・インダストリーズ"],
  city: "Mesa",
  address: "840 E Baseline Rd, Mesa, AZ 85204",
  position: [-111.814159,33.378952],
  description: ["多摩化學旗下的梅薩製造與研發中心生產半導體用高純度電解液和銅基材料，並在廠內開發新配方。","Tama Chemicals’ Mesa manufacturing and R&D center develops and produces high-purity electrolytes and copper-based materials for semiconductors.","多摩化学傘下のメサ製造・研究開発センターでは半導体用の高純度電解液や銅系材料を開発・製造する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "MLI electrolytes",
  events: [
    ["2023-03-08","公司在亞利桑那州登記，主要營業地址為梅薩東 Baseline 路。","Registered in Arizona with a principal address on East Baseline Road in Mesa.","アリゾナ州に法人登記。主たる所在地はメサのイースト・ベースライン・ロード。","https://www.bizprofile.net/az/mesa/moses-lake-industries-inc"],
    ["2025-06-24","梅薩製造與研發中心開幕，投資近 1 億美元，面積 5 萬平方英尺。","Opened a 50,000-square-foot manufacturing and R&D center in Mesa after an investment of nearly $100 million.","約1億ドルを投じた5万平方フィートの製造・研究開発拠点がメサで開所。","https://mlindustries.com/2025/06/24/mli-celebrates-grand-opening-of-advanced-manufacturing-and-rd-center-in-mesa-arizona-to-accelerate-semiconductor-innovation/"],
    ["listing","製造與研發中心位於 840 E Baseline Road。","The manufacturing and R&D center is at 840 E Baseline Road.","製造・研究開発センターの所在地は840 E Baseline Road。","https://ktar.com/arizona-business/semiconductor-opens-facility-mesa"]
  ],
  photos: [
    ["jp-moses-lake-industries.jpg","多摩化學旗下 MLI 的梅薩中心開幕~Opening of MLI’s Mesa center~MLIメサ拠点の開所式","Greater Phoenix Economic Council","press","https://www.gpec.org/news/press-releases/moses-lake-industries-opens-manufacturing-rd-center-mesa/","1200/630"]
  ]
});

site({
  slug: "lintec",
  name: ["琳得科 LINTEC of America","LINTEC of America","リンテック・オブ・アメリカ"],
  city: "Phoenix",
  address: "15930 S 48th St Suite 110, Phoenix, AZ 85048",
  position: [-111.982531,33.302025],
  description: ["美國總部負責半導體材料與設備銷售，產品包括晶圓切割膠帶、背面研磨保護膜與晶粒黏著膜。","The US headquarters sells semiconductor materials and equipment, including dicing tapes, back-grinding protection tapes and die-attach films.","米国本社はダイシングテープ、裏面研削保護テープ、ダイアタッチフィルムなどの半導体材料と装置を販売する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Lintec Adwill semiconductor adhesive",
  events: [
    ["1996-04","在坦佩成立，負責北美與南美的半導體相關產品銷售。","Founded in Tempe to handle semiconductor product sales in North and South America.","テンピに設立し、南北アメリカで半導体関連製品の販売を開始。","https://lintec-usa.com/about/"],
    ["2000-10","登記為日本琳得科的全資子公司。","Registered as a wholly owned subsidiary of Japan’s LINTEC Corporation.","日本のリンテックの完全子会社として登記。","https://lintec-usa.com/about/"],
    ["listing","集團列出鳳凰城南 48 街的美國總部。","The group lists its US headquarters on South 48th Street in Phoenix.","グループがフェニックスのサウス48番街を米国本社として掲載。","https://www.lintec-global.com/about/country/americas.html"]
  ],
  photos: [
    ["jp-lintec-local.jpg","2026 年琳得科鳳凰城辦公室所在的 Ahwatukee 48 園區空拍~Ahwatukee 48 complex housing LINTEC’s Phoenix office, 2026 aerial view~リンテックのフェニックス事務所があるAhwatukee 48の航空写真（2026年）","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9847040,33.3008850,-111.9802760,33.3033450&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"],
    ["jp-lintec.jpg","琳得科晶圓用膠帶及薄膜產品~LINTEC wafer tapes and films~リンテックのウェーハ用テープとフィルム","LINTEC of America","press","https://lintec-usa.com/"]
  ]
});

site({
  slug: "shin-etsu-microsi",
  name: ["信越化學 Shin-Etsu MicroSi","Shin-Etsu MicroSi","信越化学工業 シンエツマイクロサイ"],
  city: "Phoenix",
  address: "10028 S 51st St, Phoenix, AZ 85044",
  position: [-111.97463,33.355473],
  description: ["鳳凰城設有公司總部與生產基地，產品涵蓋微影材料及改善處理器散熱的導熱介面材料。","The Phoenix headquarters and manufacturing base supplies lithography materials and thermal interface materials that help dissipate processor heat.","フェニックスの本社・生産拠点から、リソグラフィー材料やプロセッサーの放熱を助ける熱伝導材料を供給する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Shin Etsu Chemical 光刻 導熱材料",
  events: [
    ["1984","以奇異公司（GE）子公司的身分成立。","Founded as a General Electric subsidiary.","ゼネラル・エレクトリックの子会社として設立。","https://www.microsi.com/company/"],
    ["1989","加入日本信越化學集團。","Became part of Japan’s Shin-Etsu group.","信越化学グループに加入。","https://www.microsi.com/company/"],
    ["2016-05-17","宣布針筒裝導熱介面材料累計銷售達 5,000 萬支。","Announced the sale of its 50 millionth thermal interface material syringe.","シリンジ入り熱伝導材料の累計販売が5,000万本に到達したと発表。","https://www.microsi.com/blog/shin-etsu-microsi-eclipses-milestone-50-millionth-thermal-interface-syringe-package-sold/"],
    ["2026-02-05","鳳凰城規劃委員會建議通過土地用途變更，以支援輕型製造、實驗室與辦公空間。","The Phoenix Planning Commission recommended rezoning to accommodate light manufacturing, labs and offices.","フェニックス市計画委員会が軽工業、実験室、事務所向けの用途地域変更に賛成勧告を出した。","https://www.phoenix.gov/content/dam/phoenix/cityclerksite/city-council-meeting-files/2026/3-4-26%20Formal%20Agenda%20-FINAL.pdf#page=201"]
  ],
  photos: [
    ["jp-shin-etsu-microsi-local.jpg","2026 年信越 MicroSi 所在的南 51 街園區空拍~Aerial view of Shin-Etsu MicroSi’s South 51st Street complex, 2026~信越MicroSiがあるサウス51番街の事業所エリアの航空写真（2026年）","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9749600,33.3544800,-111.9728000,33.3556800&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"],
    ["jp-shin-etsu-microsi.jpg","信越 MicroSi 針筒裝導熱材料~Shin-Etsu MicroSi thermal material syringes~信越MicroSiのシリンジ入り熱伝導材料","Shin-Etsu MicroSi","press","https://www.microsi.com/blog/shin-etsu-microsi-eclipses-milestone-50-millionth-thermal-interface-syringe-package-sold/"]
  ]
});

site({
  slug: "phoenix-welding",
  name: ["Air Water 鳳凰城工業氣體 Phoenix Welding Supply","Phoenix Welding Supply · Air Water","エア・ウォーター フェニックス・ウェルディング・サプライ"],
  city: "Phoenix",
  address: "701 S 7th St, Phoenix, AZ 85034",
  position: [-112.063954,33.441093],
  description: ["鳳凰城總部設有工業氣體充填廠、乙炔產線與乾冰設備，為包括電子業在內的多種產業提供氣體與焊接用品。","The Phoenix headquarters fills industrial gas cylinders and produces acetylene and dry ice. The company supplies gases and welding products across industries, including electronics.","フェニックス本社に産業ガス充填、アセチレン製造、ドライアイス製造設備を備え、電子産業などにガスや溶接用品を供給する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "PWS Air Water America",
  events: [
    ["1953","Phoenix Welding Supply 創立，供應工業氣體及焊接材料。","Phoenix Welding Supply was founded as a distributor of industrial gases and welding materials.","産業ガスと溶接材料の販売会社として設立。","https://www.awi.co.jp/en/news/release/release-68344824525740898553.html"],
    ["2023-04","日本 Air Water 透過美國子公司取得全數股權，擴展美國西南部工業氣體業務。","Air Water America acquired the company outright, expanding the Japanese group’s industrial gas business in the Southwest.","エア・ウォーターの米国法人が全持分を取得し、米国南西部の産業ガス事業を拡大。","https://www.awi.co.jp/en/news/release/release-68344824525740898553.html"],
    ["listing","南七街據點是公司總部與主要氣體充填廠。","South 7th Street houses the headquarters and primary gas filling plant.","サウス7番街に本社と主要ガス充填工場を設置。","https://phxwelding.com/locations/phoenix-branch/"],
    ["listing","超高純度氫氣的應用包含半導體製造。","Phoenix Welding lists semiconductor processing as a use for ultra-high-purity hydrogen.","超高純度水素の用途に半導体製造を挙げている。","https://phxwelding.com/ultra-high-purity-uhp-gases/"]
  ],
  photos: [
    ["jp-phoenix-welding.jpg","Phoenix Welding Supply 鳳凰城總部~Phoenix Welding Supply headquarters~フェニックス・ウェルディング・サプライ本社","Phoenix Welding Supply","press","https://phxwelding.com/locations/phoenix-branch/","920/415"]
  ]
});

site({
  slug: "wacom-quartz",
  name: ["渡邊商行 Wacom Quartz 石英製品廠","Wacom Quartz · M. Watanabe Group","渡辺商行グループ ワコムクォーツ"],
  city: "Phoenix",
  address: "5050 S 38th Pl, Phoenix, AZ 85040",
  position: [-111.999623,33.400656],
  description: ["鳳凰城主廠面積 2.6 萬平方英尺，加工和維修半導體設備用石英玻璃製品。公司透過美國 Wacom Corporation 隸屬日本渡邊商行。","The 26,000-square-foot Phoenix plant fabricates and repairs quartz glass parts for chipmaking equipment. Wacom Quartz belongs to Japan’s M. Watanabe group through Wacom Corporation.","フェニックスの主工場は2万6千平方フィート。半導体装置向け石英ガラス製品の加工・修理を担い、米国Wacom Corporationを通じて渡辺商行グループに属する。"],
  segment: "materials_chemicals_gases",
  status: "operating",
  aliases: "Wacom Corporation M. Watanabe quartzware 石英ガラス",
  events: [
    ["1995","Quartz Scientific 在現址設廠，接收摩托羅拉半導體石英工場的設備及人員。","Quartz Scientific opened the plant and took over equipment and staff from Motorola Semiconductor’s quartz shop.","Quartz Scientificが現地に工場を開き、モトローラの石英加工部門から設備と人員を引き継いだ。","https://www.wacomquartz.com/about.htm"],
    ["2000-09","Wacom Quartz 在鳳凰城成立，吸納原坦佩石英廠的玻璃吹製技師。","Wacom Quartz formed in Phoenix and hired glassblowers from a former Tempe quartz plant.","フェニックスでWacom Quartzを設立し、テンピの旧石英工場のガラス加工技術者を採用。","https://www.wacomquartz.com/about.htm"],
    ["2003","Wacom Corporation 取得公司的直接所有權。","Wacom Corporation took direct ownership of Wacom Quartz.","Wacom Corporationの直接子会社となった。","https://www.wacomquartz.com/about.htm"]
  ],
  photos: [
    ["jp-wacom-quartz.jpg","Wacom Quartz 鳳凰城廠房~Wacom Quartz plant in Phoenix~Wacom Quartzフェニックス工場","Wacom Quartz","press","https://www.wacomquartz.com/about.htm"]
  ]
});

site({
  slug: "screen",
  name: ["迪恩士 SCREEN SPE USA · Chandler","SCREEN SPE USA · Chandler","SCREENセミコンダクターソリューションズ · Chandler"],
  city: "Chandler",
  address: "1725 E Germann Rd, Suite 1, Chandler, AZ 85286",
  position: [-111.813332,33.276312],
  description: ["錢德勒倉庫支援 SCREEN 的美國設備業務。公司供應晶圓清洗、蝕刻及熱處理設備。","The Chandler warehouse supports SCREEN’s U.S. equipment business, which includes wafer cleaning, etching and annealing systems.","チャンドラーの倉庫はウェーハ洗浄、エッチング、熱処理装置を扱う米国事業を支える。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Dainippon Screen 大日本網屏",
  events: [
    ["1987","SCREEN 在加州成立美國半導體設備公司，負責銷售和技術服務。","SCREEN established its U.S. semiconductor equipment business in California for sales and service.","SCREENが販売・技術支援を担う半導体装置の米国法人をカリフォルニア州に設立。","https://www.screen-spe.com/us/company"],
    ["2025","SCREEN 公布參加鳳凰城 SEMICON West 的計畫。","SCREEN announced plans to exhibit at SEMICON West in Phoenix.","フェニックスのSEMICON Westへの出展を発表。","https://www.screen.co.jp/spe/en/information/spe250909"],
    ["listing","Chandler 據點位於 1725 E Germann Rd。","The Chandler location is listed at 1725 E Germann Rd.","Chandlerの拠点所在地は1725 E Germann Rd。","https://www.screen-spe.com/us/contact"]
  ],
  photos: [
    ["jp-screen-local.jpg","SCREEN 倉庫所在的 1725 E Germann Road 廠房~Warehouse building at 1725 E Germann Road, home to SCREEN~SCREENの倉庫が入る1725 E Germann Roadの建物","LoopNet","press","https://www.loopnet.com/Listing/1725-E-Germann-Rd-Chandler-AZ/27966105/"],
    ["jp-screen.jpg","SCREEN 美國公司簡介中的辦公大樓~Office exterior from SCREEN SPE USA’s company profile~SCREEN米国法人の会社案内に掲載されたオフィス","SCREEN SPE USA","press","https://www.screen-spe.com/us/company"],
    ["jp-screen-aerial.jpg","1725 E Germann Rd 周邊航照 · 2026~1725 E Germann Rd vicinity · 2026 aerial~1725 E Germann Rd 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.8151320,33.2753940,-111.8115320,33.2772300&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "screen-2",
  name: ["迪恩士 SCREEN SPE USA · Phoenix","SCREEN SPE USA · Phoenix","SCREENセミコンダクターソリューションズ · Phoenix"],
  city: "Phoenix",
  address: "2453 W Parkside Ln, Suite 100, Phoenix, AZ 85027",
  position: [-112.11233,33.695586],
  description: ["SCREEN 在 Parkside Lane 設有辦公室，另在錢德勒設倉庫。美國團隊負責設備銷售及技術服務。","SCREEN operates an office on Parkside Lane and a separate Chandler warehouse. Its U.S. team handles sales and engineering services.","パークサイド・レーンの事務所。米国チームが販売と技術支援を担い、チャンドラーには別途倉庫を置く。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Dainippon Screen 大日本網屏",
  events: [
    ["1987","SCREEN 在加州成立美國半導體設備公司，負責銷售和技術服務。","SCREEN established its U.S. semiconductor equipment business in California for sales and service.","SCREENが販売・技術支援を担う半導体装置の米国法人をカリフォルニア州に設立。","https://www.screen-spe.com/us/company"],
    ["2025","SCREEN 公布參加鳳凰城 SEMICON West 的計畫。","SCREEN announced plans to exhibit at SEMICON West in Phoenix.","フェニックスのSEMICON Westへの出展を発表。","https://www.screen.co.jp/spe/en/information/spe250909"],
    ["listing","Phoenix 據點位於 2453 W Parkside Ln。","The Phoenix location is listed at 2453 W Parkside Ln.","Phoenixの拠点所在地は2453 W Parkside Ln。","https://www.screen-spe.com/us/contact"]
  ],
  photos: [
    ["tw-hermes-site.jpg","2453 W Parkside Lane 廠辦外觀~Industrial building at 2453 W Parkside Lane~2453 W Parkside Lane の事業所外観","Toda America","press","https://americatoda.com/wp/2453-wparkside/","900/300"]
  ]
});

site({
  slug: "disco",
  name: ["迪思科 DISCO Hi-Tec America","DISCO Hi-Tec America","ディスコ"],
  city: "Chandler",
  address: "1445 S Spectrum Blvd, Suite 101, Chandler, AZ 85286",
  position: [-111.885696,33.285861],
  description: ["DISCO 西南區銷售服務處設於錢德勒，支援晶圓切割與研磨設備。","DISCO’s Southwestern sales and service office in Chandler supports wafer dicing and grinding equipment.","チャンドラーにある米国南西部の販売・サービス拠点。ウェーハの切断・研削装置を扱う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Disco Corporation 迪斯科",
  events: [
    ["1969","DISCO 於 12 月成立美國公司。","DISCO established its American company in December.","12月にディスコの米国法人が発足。","https://www.disco.co.jp/global_recruit/usa/corporate/"],
    ["listing","Chandler 據點位於 1445 S Spectrum Blvd。","The Chandler location is listed at 1445 S Spectrum Blvd.","Chandlerの拠点所在地は1445 S Spectrum Blvd。","https://www.disco.com.sg/eg/network/usa/dhasw.html"]
  ],
  photos: [
    ["jp-disco-local.jpg","DISCO 錢德勒辦公室所在建物~Building housing DISCO’s Chandler office~ディスコのチャンドラー事務所が入る建物","LoopNet","press","https://www.loopnet.com/Listing/1445-S-Spectrum-Blvd-Chandler-AZ/40582513/"],
    ["jp-disco.jpg","DISCO 早期 DAD-2H 晶圓切割機~DISCO’s early DAD-2H dicing saw~ディスコの初期のダイシングソーDAD-2H","EE Times Japan","press","https://eetimes.itmedia.co.jp/ee/articles/2601/05/news016.html"]
  ]
});

site({
  slug: "hitachi",
  name: ["日立先端科技 Hitachi High-Tech","Hitachi High-Tech America","日立ハイテク"],
  city: "Scottsdale",
  address: "14350 N 87th St, Scottsdale, AZ 85260",
  position: [-111.894642,33.615522],
  description: ["日立先端科技將 Scottsdale 辦公室列為半導體蝕刻設備部門的據點。","Hitachi High-Tech lists its Scottsdale office under the semiconductor etch equipment division.","日立ハイテクのスコッツデール拠点は半導体エッチング装置部門に属する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Hitachi 日立高新技術",
  events: [
    ["2001","日立整合儀器及半導體製造設備事業，成立日立高新技術體系。","Hitachi integrated its instrumentation and semiconductor equipment businesses into Hitachi High-Technologies.","日立の計測器・半導体製造装置事業を統合し、日立ハイテクノロジーズが発足。","https://www.hitachi-hightech.com/global/en/company/history.html"],
    ["listing","Scottsdale 據點位於 14350 N 87th St。","The Scottsdale location is listed at 14350 N 87th St.","Scottsdaleの拠点所在地は14350 N 87th St。","https://www.hitachi-hightech.com/us/en/company/location/"]
  ],
  photos: [
    ["jp-hitachi-local.jpg","日立先端科技辦公室所在的 Scottsdale 北 87 街 14350 號~Hitachi High-Tech office building at 14350 N 87th St, Scottsdale~日立ハイテクの事務所が入るスコッツデールの建物","LoopNet","press","https://www.loopnet.com/Listing/14350-N-87th-St-Scottsdale-AZ/3953570/"],
    ["jp-hitachi-aerial.jpg","14350 N 87th St 周邊航照 · 2026~14350 N 87th St vicinity · 2026 aerial~14350 N 87th St 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.8964420,33.6146040,-111.8928420,33.6164400&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "essai",
  name: ["愛德萬測試 Advantest · Essai · S 79th St","Advantest · Essai · S 79th St","アドバンテスト・Essai · S 79th St"],
  city: "Chandler",
  address: "280 S 79th St, Chandler, AZ 85226",
  position: [-111.913519,33.299429],
  description: ["愛德萬旗下 Essai 的第 79 街廠區。公司生產測試座和溫控裝置，供晶片成品測試使用。","Essai’s 79th Street facility is part of Advantest’s test socket and thermal control business for final chip testing.","79番街にあるEssaiの拠点。半導体の最終試験用ソケットと温度制御装置を手掛ける。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Advantest America 艾德萬",
  events: [
    ["2020-01-29","愛德萬宣布完成收購 Essai，拓展晶片測試座與溫控設備業務。","Advantest announced the acquisition of Essai was complete, expanding its test socket and thermal control business.","アドバンテストがEssaiの買収完了を発表し、テストソケットと温度制御機器の事業を拡大。","https://www.advantest.com/en/news/2020/20200129.html"],
    ["2026-09-28","美國外貿區委員會核准 Essai 在錢德勒第 75 號外貿區申報的生產活動。","The U.S. Foreign-Trade Zones Board authorized Essai’s proposed production activity in Chandler’s FTZ 75.","米国外国貿易地域委員会がチャンドラーの第75外国貿易地域でEssaiが届け出た生産活動を承認。","https://www.federalregister.gov/documents/full_text/html/2026/10/02/2026-20253.html"],
    ["listing","Chandler 據點位於 280 S 79th St。","The Chandler location is listed at 280 S 79th St.","Chandlerの拠点所在地は280 S 79th St。","https://www.advantest.com/en/about/offices/essai/"]
  ],
  photos: [
    ["jp-essai-local.jpg","第 79 街廠址前身，Stellar Airpark 機庫入口~Former Stellar Airpark hangar entrance at 280 S 79th Street~79番街の現拠点にあったステラー・エアパーク格納庫の入口","LoopNet","press","https://www.loopnet.com/Listing/280-S-79th-St-Chandler-AZ/16948645/"],
    ["jp-essai-aerial.jpg","280 S 79th St 周邊航照 · 2026~280 S 79th St vicinity · 2026 aerial~280 S 79th St 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9143490,33.2990057,-111.9126890,33.2998523&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "essai-2",
  name: ["愛德萬測試 Advantest · Essai · W Jupiter Way","Advantest · Essai · W Jupiter Way","アドバンテスト・Essai · W Jupiter Way"],
  city: "Chandler",
  address: "4119 W Jupiter Way, Chandler, AZ 85226",
  position: [-111.914283,33.299763],
  description: ["愛德萬官網另列 Jupiter Way 辦公地址。Essai 設計、製造並銷售半導體測試座。","Advantest lists a separate office on Jupiter Way. Essai designs, manufactures and sells semiconductor test sockets.","アドバンテストが掲載するジュピター・ウェイの事務所。Essaiは半導体用テストソケットの設計、製造、販売を行う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Advantest America 艾德萬",
  events: [
    ["2020-01-29","愛德萬宣布完成收購 Essai，拓展晶片測試座與溫控設備業務。","Advantest announced the acquisition of Essai was complete, expanding its test socket and thermal control business.","アドバンテストがEssaiの買収完了を発表し、テストソケットと温度制御機器の事業を拡大。","https://www.advantest.com/en/news/2020/20200129.html"],
    ["2026-09-28","美國外貿區委員會核准 Essai 在錢德勒第 75 號外貿區申報的生產活動。","The U.S. Foreign-Trade Zones Board authorized Essai’s proposed production activity in Chandler’s FTZ 75.","米国外国貿易地域委員会がチャンドラーの第75外国貿易地域でEssaiが届け出た生産活動を承認。","https://www.federalregister.gov/documents/full_text/html/2026/10/02/2026-20253.html"],
    ["listing","Chandler 據點位於 4119 W Jupiter Way。","The Chandler location is listed at 4119 W Jupiter Way.","Chandlerの拠点所在地は4119 W Jupiter Way。","https://www.advantest.com/en/about/offices/essai/"]
  ],
  photos: [
    ["jp-essai-2-local.jpg","鄰近的 Essai 第 79 街廠址的歷史外觀，拍攝於改作廠房前~Historical view of Essai’s nearby 79th Street property before conversion~同じEssaiの近隣の79番街拠点、転用前の外観","KW Commercial","press","https://images1.showcase.com/d2/Oued_tko3vGz46ul4Wi74Ulel93eGsbM0gX_XaNC2qE/document.pdf"],
    ["jp-essai-2-aerial.jpg","4119 W Jupiter Way 周邊航照 · 2026~4119 W Jupiter Way vicinity · 2026 aerial~4119 W Jupiter Way 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9151130,33.2993397,-111.9134530,33.3001863&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "essai-3",
  name: ["愛德萬測試 Advantest · Essai · W Saturn Way","Advantest · Essai · W Saturn Way","アドバンテスト・Essai · W Saturn Way"],
  city: "Chandler",
  address: "4111 W Saturn Way, Chandler, AZ 85226",
  position: [-111.913389,33.300749],
  description: ["錢德勒市的外貿區協議列出 Saturn Way 設施，與第 79 街廠區同屬 Essai。","Chandler’s foreign-trade zone agreement identifies Saturn Way and 79th Street as separate Essai facilities.","市の外国貿易地域協定に79番街とともに記載されたEssaiのサターン・ウェイ施設。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Advantest America 艾德萬",
  events: [
    ["2020-01-29","愛德萬宣布完成收購 Essai，拓展晶片測試座與溫控設備業務。","Advantest announced the acquisition of Essai was complete, expanding its test socket and thermal control business.","アドバンテストがEssaiの買収完了を発表し、テストソケットと温度制御機器の事業を拡大。","https://www.advantest.com/en/news/2020/20200129.html"],
    ["2026-09-28","美國外貿區委員會核准 Essai 在錢德勒第 75 號外貿區申報的生產活動。","The U.S. Foreign-Trade Zones Board authorized Essai’s proposed production activity in Chandler’s FTZ 75.","米国外国貿易地域委員会がチャンドラーの第75外国貿易地域でEssaiが届け出た生産活動を承認。","https://www.federalregister.gov/documents/full_text/html/2026/10/02/2026-20253.html"],
    ["listing","Chandler 據點位於 4111 W Saturn Way。","The Chandler location is listed at 4111 W Saturn Way.","Chandlerの拠点所在地は4111 W Saturn Way。","https://public.destinyhosted.com/chanddocs/2025/CC/20251211_2089/9165_FINAL_IGA_%28Essai_Inc%29_between_Phoenix_and_Chandler_11.20.2025.pdf#page=1"]
  ],
  photos: [
    ["jp-essai-3-local.jpg","鄰近的 Essai 第 79 街廠址前身，Stellar Airpark 機庫停機坪~Former hangar apron at Essai’s nearby 79th Street property in Stellar Airpark~近隣にあるEssaiの79番街拠点、旧格納庫前の駐機場","KW Commercial","press","https://images1.showcase.com/d2/Oued_tko3vGz46ul4Wi74Ulel93eGsbM0gX_XaNC2qE/document.pdf"],
    ["jp-essai-3-aerial.jpg","4111 W Saturn Way 周邊航照 · 2026~4111 W Saturn Way vicinity · 2026 aerial~4111 W Saturn Way 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9142190,33.3003257,-111.9125590,33.3011723&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "lasertec",
  name: ["Lasertec 雷射檢測","Lasertec USA","レーザーテック"],
  city: "Phoenix",
  address: "25800 N Norterra Pkwy, Suite 110, Phoenix, AZ 85085",
  position: [-112.117189,33.720543],
  description: ["Lasertec 美國公司在鳳凰城登記的辦公地址。集團開發光罩與晶圓檢測設備。","This is the Phoenix address registered by Lasertec USA. The group develops photomask and wafer inspection systems.","米国法人の登記に記載されたフェニックスの事務所。グループはフォトマスクやウェーハの検査装置を開発する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Lasertec Corporation",
  events: [
    ["2022-08-19","加州企業 Lasertec USA 在亞利桑那州辦理公司登記。","California-based Lasertec USA registered in Arizona.","カリフォルニア州のLasertec USAがアリゾナ州で事業登録。","https://www.bizprofile.net/az/phoenix/lasertec-u-s-a"],
    ["listing","Phoenix 據點位於 25800 N Norterra Pkwy。","The Phoenix location is listed at 25800 N Norterra Pkwy.","Phoenixの拠点所在地は25800 N Norterra Pkwy。","https://www.bizprofile.net/az/phoenix/lasertec-u-s-a"]
  ],
  photos: [
    ["jp-lasertec-local.jpg","Lasertec 辦公室所在的 Norterra West~Norterra West, home to Lasertec’s office~レーザーテックの事務所がある Norterra West","LoopNet","press","https://www.loopnet.com/Listing/25800-N-Norterra-Pky-Phoenix-AZ/11816763/"],
    ["jp-lasertec.jpg","Lasertec 企業沿革收錄的檢測設備~Inspection equipment from Lasertec’s corporate archives~レーザーテックの社史に掲載された検査装置","Lasertec","press","https://www.lasertec.co.jp/en/company/history.html"]
  ]
});

site({
  slug: "accretech",
  name: ["東京精密 ACCRETECH","ACCRETECH America","東京精密"],
  city: "Phoenix",
  address: "2001 W Camelback Rd, Suite W340, Phoenix, AZ 85015",
  position: [-112.102326,33.50907],
  description: ["東京精密將鳳凰城辦公室列入半導體製造設備支援網，產品包括晶圓探針測試機。","ACCRETECH lists Phoenix in its semiconductor equipment support network. Its products include wafer probers.","東京精密の半導体製造装置サポート網に属するフェニックス事務所。主な製品はウェーハプローバ。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Tokyo Seimitsu",
  events: [
    ["1964","東京精密開發日本首台晶圓探針測試機。","Tokyo Seimitsu developed Japan’s first wafer prober.","東京精密が国産初のウェーハプローバを開発。","https://www.accretech.com/en/company/history.html"],
    ["listing","Phoenix 據點位於 2001 W Camelback Rd。","The Phoenix location is listed at 2001 W Camelback Rd.","Phoenixの拠点所在地は2001 W Camelback Rd。","https://www.accretech.com/en/company/acctgroup/act_g117.html"]
  ],
  photos: [
    ["jp-accretech-local.jpg","東京精密鳳凰城辦公室所在的 Camelwest Plaza~Camelwest Plaza, home to ACCRETECH’s Phoenix office~東京精密のフェニックス事務所がある Camelwest Plaza","LoopNet","press","https://www.loopnet.com/Listing/2001-W-Camelback-Rd-Phoenix-AZ/23475678/"],
    ["jp-accretech.webp","東京精密歷史展場~Tokyo Seimitsu exhibition stand from the company archives~東京精密の社史に残る展示ブース","ACCRETECH","press","https://www.accretech.com/en/company/history.html"]
  ]
});

site({
  slug: "kokusai",
  name: ["國際電氣 Kokusai Electric · Glendale","Kokusai Semiconductor Equipment · Glendale","KOKUSAI ELECTRIC · Glendale"],
  city: "Glendale",
  address: "7220 N Glen Harbor Blvd, Suite 170/180, Glendale, AZ 85307",
  position: [-112.295267,33.539287],
  description: ["國際電氣美國公司在 Glendale 的辦公室。公司提供晶圓成膜設備安裝、維修及零件服務。","Kokusai’s Glendale office is part of the U.S. business providing installation, repair and parts for wafer deposition systems.","グレンデールの米国法人事務所。成膜装置の据え付けや修理、部品供給を手掛ける。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "KSEC Kokusai 國際半導體設備",
  events: [
    ["2018","日立國際電氣分拆成膜事業，國際電氣以半導體製造設備為主業獨立營運。","Kokusai Electric became a dedicated chip equipment company after Hitachi Kokusai Electric spun off its deposition business.","日立国際電気の成膜事業を分離し、KOKUSAI ELECTRICが半導体製造装置専業として独立。","https://www.kokusai-electric.com/en/company/history"],
    ["listing","Glendale 據點位於 7220 N Glen Harbor Blvd。","The Glendale location is listed at 7220 N Glen Harbor Blvd.","Glendaleの拠点所在地は7220 N Glen Harbor Blvd。","https://www.ksec.com/company/outline/"]
  ],
  photos: [
    ["jp-kokusai-local.jpg","國際電氣 Glendale 據點所在的 Northern 101 商務園區示意圖~Illustration of Northern 101 Commerce Center, home to Kokusai Electric’s Glendale site~国際電気のグレンデール拠点がある Northern 101 Commerce Center のイメージ図","Creation","press","https://creationequity.com/projects/n101-commerce-center","1440/576"],
    ["jp-kokusai.jpg","國際電氣設備沿革中的 QLV2~QLV2 system from Kokusai Electric’s archives~KOKUSAI ELECTRICの社史に掲載されたQLV2","Kokusai Electric","press","https://www.kokusai-electric.com/en/company/history"]
  ]
});

site({
  slug: "kokusai-2",
  name: ["國際電氣 Kokusai Electric · Phoenix","Kokusai Semiconductor Equipment · Phoenix","KOKUSAI ELECTRIC · Phoenix"],
  city: "Phoenix",
  address: "34406 N 27th Dr, Suite 133, Phoenix, AZ 85085",
  position: [-112.118247,33.796044],
  description: ["國際電氣在亞利桑那州的另一處辦公室位於北鳳凰城，與 Glendale 辦公室共同支援美國半導體設備業務。","Kokusai lists this North Phoenix office alongside Glendale in its U.S. semiconductor equipment network.","グレンデールと並び、米国の半導体製造装置事業を支えるフェニックス北部の事務所。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "KSEC Kokusai 國際半導體設備",
  events: [
    ["2018","日立國際電氣分拆成膜事業，國際電氣以半導體製造設備為主業獨立營運。","Kokusai Electric became a dedicated chip equipment company after Hitachi Kokusai Electric spun off its deposition business.","日立国際電気の成膜事業を分離し、KOKUSAI ELECTRICが半導体製造装置専業として独立。","https://www.kokusai-electric.com/en/company/history"],
    ["listing","Phoenix 據點位於 34406 N 27th Dr。","The Phoenix location is listed at 34406 N 27th Dr.","Phoenixの拠点所在地は34406 N 27th Dr。","https://www.ksec.com/company/outline/"]
  ],
  photos: [
    ["jp-kokusai-2-local.jpg","國際電氣鳳凰城據點所在的第 6 棟~Building 6 at Kokusai Electric’s Phoenix location~国際電気のフェニックス拠点がある6号棟","LoopNet","press","https://www.loopnet.com/Listing/34406-N-27th-Dr-Phoenix-AZ/40773850/"],
    ["jp-kokusai-2.jpg","國際電氣 ULTIMATE 系列設備~Kokusai Electric ULTIMATE series system~KOKUSAI ELECTRICのULTIMATEシリーズ","Kokusai Electric","press","https://www.kokusai-electric.com/en/company/history"]
  ]
});

site({
  slug: "ebara",
  name: ["荏原製作所 EBARA Technologies","EBARA Technologies","荏原製作所"],
  city: "Phoenix",
  address: "2453 W Parkside Ln, Suite 180, Phoenix, AZ 85027",
  position: [-112.11233,33.695586],
  description: ["荏原精密機械美國公司的鳳凰城據點。公司供應半導體用真空幫浦及晶圓研磨設備。","EBARA’s U.S. precision machinery subsidiary lists this Phoenix location. It supplies semiconductor vacuum pumps and wafer polishing equipment.","荏原の精密機械事業を担う米国法人のフェニックス拠点。半導体向け真空ポンプやウェーハ研磨装置を扱う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Ebara Corporation",
  events: [
    ["1991","荏原精密機械事業成立美國子公司 EBARA Technologies。","EBARA’s precision machinery business established EBARA Technologies in the United States.","荏原の精密機械事業が米国子会社EBARA Technologiesを設立。","https://www.ebaratech.com/about-ebara/news/january-2025-news-views-newsletter/"],
    ["2025","荏原公布參加鳳凰城 SEMICON West 的半導體設備展示計畫。","EBARA announced semiconductor equipment exhibits for SEMICON West in Phoenix.","フェニックスのSEMICON Westに向けて半導体関連装置の展示計画を公表。","https://www.ebaratech.com/about-ebara/news/october-2025-news-views-newsletter/"],
    ["listing","Phoenix 據點位於 2453 W Parkside Ln。","The Phoenix location is listed at 2453 W Parkside Ln.","Phoenixの拠点所在地は2453 W Parkside Ln。","https://www.ebaratech.com/about-ebara/contact/"]
  ],
  photos: [
    ["tw-hermes-site.jpg","2453 W Parkside Lane 廠辦外觀~Industrial building at 2453 W Parkside Lane~2453 W Parkside Lane の事業所外観","Toda America","press","https://americatoda.com/wp/2453-wparkside/","900/300"]
  ]
});

site({
  slug: "horiba",
  name: ["堀場製作所 HORIBA Instruments","HORIBA Instruments","堀場製作所"],
  city: "Tempe",
  address: "1515 W University Dr, Suite 101, Tempe, AZ 85281",
  position: [-111.963362,33.420897],
  description: ["堀場製作所美國公司在 Tempe 設有辦公室。集團的半導體產品包括製程氣體流量控制器及藥液濃度計。","HORIBA’s U.S. business has an office in Tempe. The group supplies process gas flow controllers and chemical concentration monitors for fabs.","米国法人のテンピ事務所。グループは半導体工場向けにプロセスガスの流量制御機器や薬液濃度計を供給する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "HORIBA",
  events: [
    ["1953","堀場製作所成立，從實驗室儀器發展為分析與量測設備供應商。","HORIBA was incorporated, building on its laboratory instrumentation business.","研究用計測器を手掛けていた堀場製作所が法人化。","https://www.horiba.com/pol/company/about-horiba/history/"],
    ["2025","堀場公布在鳳凰城 SEMICON West 參展的計畫。","HORIBA announced its participation in SEMICON West in Phoenix.","フェニックス開催のSEMICON Westへの参加を発表。","https://www.horiba.com/pol/company/news/detail/news/10/2025/semicon-west-2025/"],
    ["listing","Tempe 據點位於 1515 W University Dr。","The Tempe location is listed at 1515 W University Dr.","Tempeの拠点所在地は1515 W University Dr。","https://www.horiba.com/usa/company/group-companies/americas/united-states/"]
  ],
  photos: [
    ["jp-horiba-local.jpg","堀場在坦佩的辦公據點位於 Workspace Tempe 園區，圖為園區外觀。~Workspace Tempe, the business park housing HORIBA’s local office~堀場の拠点があるワークスペース・テンピの外観","CommercialSearch","press","https://www.commercialsearch.com/commercial-property/us/az/tempe/workspace-tempe-1/"],
    ["jp-horiba.jpg","堀場製作所早期廠房歷史照~Early HORIBA premises from the company archives~堀場製作所の初期の社屋","HORIBA","press","https://www.horiba.com/pol/company/about-horiba/history/"]
  ]
});

site({
  slug: "daifuku",
  name: ["大福 Daifuku Cleanroom America","Daifuku Cleanroom America","ダイフク クリーンルーム"],
  city: "Chandler",
  address: "7406 W Detroit St, Suite 200, Chandler, AZ 85226",
  position: [-111.970701,33.308145],
  description: ["大福美國無塵室自動化團隊設於錢德勒，業務涵蓋晶圓廠內的自動搬運與儲存系統。","Daifuku’s cleanroom automation team in Chandler handles automated transport and storage systems for fabs.","チャンドラーにあるダイフクのクリーンルーム部門。半導体工場内の自動搬送・保管システムを扱う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Daifuku Cleanroom Automation America",
  events: [
    ["1984","大福開發 Cleanway 系統，讓半導體廠能在無塵室內自動搬運晶圓。","Daifuku developed Cleanway for automated wafer transport in cleanrooms.","ダイフクがクリーンルーム内でウェーハを自動搬送するクリーンウェイを開発。","https://www.daifuku.com/daifuku-square/article/001037/"],
    ["2024-01-01","美國法人更名為 Daifuku Cleanroom America Corporation。","The U.S. entity adopted the name Daifuku Cleanroom America Corporation.","米国法人がDaifuku Cleanroom America Corporationに改称。","https://brand.daifukuna.com/Documents/Daifuku_CRUS_Customer_Supplier_Letter_1201023.pdf#page=1"],
    ["listing","Chandler 據點位於 7406 W Detroit St。","The Chandler location is listed at 7406 W Detroit St.","Chandlerの拠点所在地は7406 W Detroit St。","https://brand.daifukuna.com/Documents/Daifuku_CRUS_Customer_Supplier_Letter_1201023.pdf#page=1"]
  ],
  photos: [
    ["jp-daifuku-local.jpg","大福錢德勒據點所在的西 Detroit 街 7406 號~Daifuku’s Chandler location at 7406 W Detroit St~ダイフクのチャンドラー拠点が入る建物","LoopNet","press","https://www.loopnet.com/Listing/7406-W-Detroit-St-Chandler-AZ/3940106/"],
    ["jp-daifuku.jpg","大福 Cleanway 無塵室搬運系統~Daifuku Cleanway cleanroom transport system~ダイフクのクリーンルーム搬送システム「クリーンウェイ」","Daifuku","press","https://www.daifuku.com/daifuku-square/article/001037/","portrait"]
  ]
});

site({
  slug: "towa",
  name: ["東和 TOWA USA","TOWA USA","TOWA 米国法人"],
  city: "Chandler",
  address: "3133 W Frye Rd, Suite 101, Workuity 157, Chandler, AZ 85226",
  position: [-111.896194,33.296517],
  description: ["TOWA 亞利桑那辦公室使用錢德勒 Workuity 商務中心。美國公司銷售半導體封裝設備並提供售後服務。","TOWA lists its Arizona office at Workuity in Chandler. The U.S. subsidiary sells and services chip packaging equipment.","チャンドラーのWorkuityに置くアリゾナ事務所。米国法人が半導体封止装置の販売と保守を担当する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Towa Corporation",
  events: [
    ["2013","TOWA 在加州成立美國子公司，拓展北美設備服務網。","TOWA established its U.S. subsidiary in California.","TOWAがカリフォルニア州に米国法人を設立。","https://www.towajapan.co.jp/en/company/history/"],
    ["listing","Chandler 據點位於 3133 W Frye Rd。","The Chandler location is listed at 3133 W Frye Rd.","Chandlerの拠点所在地は3133 W Frye Rd。","https://www.towajapan.co.jp/en/network/global/northamerica/"]
  ],
  photos: [
    ["jp-towa-local.jpg","TOWA 辦公室所在的 Chandler Viridian 大樓外觀~Chandler Viridian building housing TOWA’s office~TOWAの事務所が入るチャンドラー・ヴィリディアンの外観","Colliers","press","https://www.colliers.com/en/properties/class-a-office-space-for-sublease-in-chandler/usa-3133-w-frye-rd-phoenix-az-85226-usa/usa1169390","1440/585"],
    ["jp-towa.png","TOWA 半導體封裝設備 PMC2030-D~TOWA PMC2030-D chip packaging equipment~TOWAの半導体封止装置PMC2030-D","TOWA","press","https://www.towajapan.co.jp/en/network/global/northamerica/"]
  ]
});

site({
  slug: "tocalo",
  name: ["TOCALO 半導體零件塗層","TOCALO","トーカロ"],
  city: "Chandler",
  address: "400 N 56th St, Chandler, AZ 85226",
  position: [-111.963802,33.309522],
  description: ["TOCALO 租下錢德勒廠房，規劃為半導體設備零件提供熱噴塗及表面處理服務。","TOCALO leased space in Chandler for a planned thermal spray and surface treatment facility serving semiconductor equipment parts.","半導体製造装置部品の溶射・表面処理拠点を計画し、チャンドラーの施設を賃借。"],
  segment: "equipment_automation_process_support",
  status: "announced",
  aliases: "TOCALO Co., Ltd.",
  events: [
    ["2025","TOCALO 於 9 月成立亞利桑那州子公司。","TOCALO formed its Arizona subsidiary in September.","9月にTOCALO USA Arizona LLCを設立。","https://www.tocalo.co.jp/english/ir/news/news-1039999162941109169/main/0/link/3433_EN_20261106.pdf#page=125"],
    ["2026-04-02","錢德勒市公布租約，廠房面積 32,045 平方英尺，規劃用於設備零件塗層服務。","Chandler announced a lease for 32,045 square feet to provide equipment component coatings.","チャンドラー市が装置部品のコーティング拠点向けに32,045平方フィートの賃貸契約を発表。","https://www.chandleraz.gov/news-center/tocalo-co-ltd-signs-lease-establish-coating-service-facility-semiconductor-equipment"],
    ["2026-06-19","母公司宣布為亞利桑那州子公司增資 500 萬美元，支應啟用前投資。","TOCALO announced a $5 million capital increase for the Arizona subsidiary to fund launch preparations.","操業準備に向け、アリゾナ州子会社の500万米ドル増資を発表。","https://www.tocalo.co.jp/english/ir/news/news-1039999162941109169/main/0/link/3433_EN_20261106.pdf#page=125"],
    ["listing","Chandler 據點位於 400 N 56th St。","The Chandler location is listed at 400 N 56th St.","Chandlerの拠点所在地は400 N 56th St。","https://www.chandleraz.gov/news-center/tocalo-co-ltd-signs-lease-establish-coating-service-facility-semiconductor-equipment"]
  ],
  photos: [
    ["jp-tocalo.jpg","TOCALO 租用的錢德勒廠房~TOCALO’s leased building in Chandler~トーカロがチャンドラーで賃借した建物","Greater Phoenix Economic Council","press","https://www.gpec.org/news/press-releases/tocalo-opens-semiconductor-facility-chandler/","1200/630"]
  ]
});

site({
  slug: "pentagon",
  name: ["Pentagon Technologies（原栗田集團） · Mesa","Pentagon Technologies (formerly Kurita) · Mesa","Pentagon Technologies（旧栗田グループ） · Mesa"],
  city: "Mesa",
  address: "8953 E Starfire Ave, Mesa, AZ 85212",
  position: [-111.640339,33.327158],
  description: ["Pentagon 在 Mesa 投資興建半導體設備零件精密清洗廠。日本栗田工業已於 2026 年 6 月出售全部股權。","Pentagon invested in a precision cleaning facility for chip equipment parts in Mesa. Japan’s Kurita sold its entire stake in June 2026.","メサに半導体装置部品の精密洗浄工場を整備。旧親会社の栗田工業は2026年6月に全株式を譲渡した。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Kurita Water Industries",
  events: [
    ["2024-02-29","當時隸屬栗田工業的 Pentagon 宣布在 Mesa 投資逾 5,000 萬美元建置精密清洗廠，預計新增最多 300 個職位。","Then part of Kurita, Pentagon announced a Mesa cleaning facility costing over $50 million with up to 300 jobs planned.","当時栗田工業傘下のPentagonがメサの精密洗浄工場に5,000万米ドル超を投じ、最大300人を雇用する計画を発表。","https://www.azcommerce.com/news-events/news/2024/2/pentagon-technologies-to-build-semiconductor-equipment-cleaning-facility-in-mesa/"],
    ["2026-06-30","栗田工業將 Pentagon 全部股權轉讓給 AEQUITA 旗下公司。","Kurita completed the sale of all Pentagon shares to an AEQUITA subsidiary.","栗田工業がPentagonの全株式をAEQUITA傘下の企業に譲渡。","https://www.kurita-water.com/en/news/20260701-01/"],
    ["listing","Mesa 據點位於 8953 E Starfire Ave。","The Mesa location is listed at 8953 E Starfire Ave.","Mesaの拠点所在地は8953 E Starfire Ave。","https://es.importgenius.com/importers/pentagon-technologies-arizona"]
  ],
  photos: [
    ["jp-pentagon.jpg","Mesa · View 202 廠房園區~View 202 industrial park in Mesa~メサの View 202 工業団地","Sunbelt Investment Holdings","press","https://sihiproperties.com/property/view-202-building-1-2/"]
  ],
  japanese: false
});

site({
  slug: "pentagon-2",
  name: ["Pentagon Technologies（原栗田集團） · Chandler","Pentagon Technologies (formerly Kurita) · Chandler","Pentagon Technologies（旧栗田グループ） · Chandler"],
  city: "Chandler",
  address: "3377 S Price Rd, Chandler, AZ 85248",
  position: [-111.885048,33.257079],
  description: ["Pentagon 的錢德勒團隊招募無塵室清潔與作業規範專案人員。栗田工業已於 2026 年 6 月出售全部股權。","Pentagon recruits cleanroom cleaning and protocol project staff in Chandler. Kurita sold its entire stake in June 2026.","チャンドラーでクリーンルームの清掃・手順管理担当を募集。栗田工業は2026年6月に全株式を譲渡した。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Kurita Water Industries",
  events: [
    ["2024-02-29","當時隸屬栗田工業的 Pentagon 宣布在 Mesa 投資逾 5,000 萬美元建置精密清洗廠，預計新增最多 300 個職位。","Then part of Kurita, Pentagon announced a Mesa cleaning facility costing over $50 million with up to 300 jobs planned.","当時栗田工業傘下のPentagonがメサの精密洗浄工場に5,000万米ドル超を投じ、最大300人を雇用する計画を発表。","https://www.azcommerce.com/news-events/news/2024/2/pentagon-technologies-to-build-semiconductor-equipment-cleaning-facility-in-mesa/"],
    ["2026-06-30","栗田工業將 Pentagon 全部股權轉讓給 AEQUITA 旗下公司。","Kurita completed the sale of all Pentagon shares to an AEQUITA subsidiary.","栗田工業がPentagonの全株式をAEQUITA傘下の企業に譲渡。","https://www.kurita-water.com/en/news/20260701-01/"],
    ["listing","Chandler 據點位於 3377 S Price Rd。","The Chandler location is listed at 3377 S Price Rd.","Chandlerの拠点所在地は3377 S Price Rd。","https://www.indeed.com/viewjob?jk=46f2875931a407da"]
  ],
  photos: [
    ["jp-pentagon-2.jpg","3377 S Price Road 建物外觀~Building at 3377 S Price Road~3377 S Price Road の建物外観","LoopNet","press","https://www.loopnet.com/Listing/3377-S-Price-Rd-Chandler-AZ/21899729/"]
  ],
  japanese: false
});

site({
  slug: "fm-roosevelt",
  name: ["日本礙子 FM Industries · Roosevelt","FM Industries · Roosevelt","日本ガイシ FM Industries · Roosevelt"],
  city: "Phoenix",
  address: "2101 W Roosevelt St, Phoenix, AZ 85009",
  position: [-112.104873,33.457365],
  description: ["FM Industries 在 Roosevelt 的製造據點，集團為半導體設備商代工精密零件及組件。","The Roosevelt facility belongs to FM Industries’ network producing precision components and assemblies for chip equipment makers.","半導体製造装置向け精密部品と組立品を受託生産するFM IndustriesのRoosevelt拠点。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "FM Industries",
  events: [
    ["2002","美國精密零件廠 FM Industries 加入日本礙子集團。","U.S. manufacturer FM Industries joined Japan’s NGK Insulators group.","米国の精密部品メーカーFM Industriesが日本ガイシグループに加わった。","https://fmindustries.com/about/"],
    ["listing","Phoenix 據點位於 2101 W Roosevelt St。","The Phoenix site is listed at 2101 W Roosevelt St.","Phoenixの拠点所在地は2101 W Roosevelt St。","https://fmindustries.com/about/locations/"]
  ],
  photos: [
    ["jp-fm-roosevelt.jpg","FM Industries Roosevelt 據點外觀~FM Industries Roosevelt facility~FM Industries Roosevelt拠点の外観","FM Industries","press","https://fmindustries.com/about/locations/"]
  ]
});

site({
  slug: "fm-magnolia",
  name: ["日本礙子 FM Industries · Magnolia","FM Industries · Magnolia","日本ガイシ FM Industries · Magnolia"],
  city: "Phoenix",
  address: "2635 E Magnolia St, Phoenix, AZ 85034",
  position: [-112.024422,33.421851],
  description: ["FM Industries 在 Magnolia 的製造據點，集團為半導體設備商代工精密零件及組件。","The Magnolia facility belongs to FM Industries’ network producing precision components and assemblies for chip equipment makers.","半導体製造装置向け精密部品と組立品を受託生産するFM IndustriesのMagnolia拠点。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "FM Industries",
  events: [
    ["2002","美國精密零件廠 FM Industries 加入日本礙子集團。","U.S. manufacturer FM Industries joined Japan’s NGK Insulators group.","米国の精密部品メーカーFM Industriesが日本ガイシグループに加わった。","https://fmindustries.com/about/"],
    ["listing","Phoenix 據點位於 2635 E Magnolia St。","The Phoenix site is listed at 2635 E Magnolia St.","Phoenixの拠点所在地は2635 E Magnolia St。","https://fmindustries.com/about/locations/"]
  ],
  photos: [
    ["jp-fm-magnolia.jpg","FM Industries Magnolia 據點外觀~FM Industries Magnolia facility~FM Industries Magnolia拠点の外観","FM Industries","press","https://fmindustries.com/about/locations/"]
  ]
});

site({
  slug: "fm-riverpoint",
  name: ["日本礙子 FM Industries · Riverpoint","FM Industries · Riverpoint","日本ガイシ FM Industries · Riverpoint"],
  city: "Phoenix",
  address: "4150 S Riverpoint Pkwy, Phoenix, AZ 85040",
  position: [-112.015737,33.409773],
  description: ["日本礙子旗下 FM Industries 在 Riverpoint 整修廠房並增設半導體設備零件產線，預定 2027 年 1 月投產。","NGK subsidiary FM Industries is fitting out its Riverpoint plant for semiconductor equipment components. Production is scheduled for January 2027.","日本ガイシ傘下のFM Industriesは半導体製造装置用部品の生産に向けて工場を整備中。2027年1月の稼働を予定。"],
  segment: "equipment_automation_process_support",
  status: "construction",
  aliases: "FM Industries",
  events: [
    ["2002","美國精密零件廠 FM Industries 加入日本礙子集團。","U.S. manufacturer FM Industries joined Japan’s NGK Insulators group.","米国の精密部品メーカーFM Industriesが日本ガイシグループに加わった。","https://fmindustries.com/about/"],
    ["2023","FM Industries 取得這處超過 3 萬平方公尺的用地和既有廠房。","FM Industries acquired the existing building and more than 30,000 m² of land.","FM Industriesが3万㎡超の用地と既存建屋を取得。","https://www.ngk.co.jp/news/2025/20251031_5.html"],
    ["2025-10-31","日本礙子公布總額 89.6 億日圓的擴產計畫，目標提升約兩成產能。","NGK announced an ¥8.96 billion expansion targeting a roughly 20% increase in capacity.","日本ガイシが総額89.6億円を投じて生産能力を約2割増強する計画を発表。","https://www.ngk.co.jp/news/2025/20251031_5.html"],
    ["listing","Phoenix 據點位於 4150 S Riverpoint Pkwy。","The Phoenix site is listed at 4150 S Riverpoint Pkwy.","Phoenixの拠点所在地は4150 S Riverpoint Pkwy。","https://fmindustries.com/about/locations/"]
  ],
  photos: [
    ["jp-fm-riverpoint.jpg","FM Industries Riverpoint 據點外觀~FM Industries Riverpoint facility~FM Industries Riverpoint拠点の外観","FM Industries","press","https://fmindustries.com/about/locations/"]
  ]
});

site({
  slug: "fm-broadway",
  name: ["日本礙子 FM Industries · Broadway","FM Industries · Broadway","日本ガイシ FM Industries · Broadway"],
  city: "Tempe",
  address: "1530 W Broadway Rd, Tempe, AZ 85282",
  position: [-111.964131,33.408198],
  description: ["FM Industries 在 Broadway 的製造據點，集團為半導體設備商代工精密零件及組件。","The Broadway facility belongs to FM Industries’ network producing precision components and assemblies for chip equipment makers.","半導体製造装置向け精密部品と組立品を受託生産するFM IndustriesのBroadway拠点。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "FM Industries",
  events: [
    ["2002","美國精密零件廠 FM Industries 加入日本礙子集團。","U.S. manufacturer FM Industries joined Japan’s NGK Insulators group.","米国の精密部品メーカーFM Industriesが日本ガイシグループに加わった。","https://fmindustries.com/about/"],
    ["listing","Tempe 據點位於 1530 W Broadway Rd。","The Tempe site is listed at 1530 W Broadway Rd.","Tempeの拠点所在地は1530 W Broadway Rd。","https://fmindustries.com/about/locations/"]
  ],
  photos: [
    ["jp-fm-broadway.jpg","FM Industries Broadway 據點外觀~FM Industries Broadway facility~FM Industries Broadway拠点の外観","FM Industries","press","https://fmindustries.com/about/locations/"]
  ]
});

site({
  slug: "teikoku",
  name: ["帝國貼膜系統 Teikoku Taping System","Teikoku Taping System","テイコクテーピングシステム"],
  city: "Phoenix",
  address: "5090 N 40th St, Suite 140, Phoenix, AZ 85018",
  position: [-111.995955,33.513057],
  description: ["鳳凰城團隊提供晶圓貼膜、撕膜及搬運設備展示、製程開發與現場技術服務。","The Phoenix team provides demonstrations, process development and field service for wafer taping, detaping and handling systems.","フェニックスでウェーハの貼付・剥離・搬送装置の実演、工程開発、現場支援を行う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Teikoku Taping System",
  events: [
    ["2022","IEEE 電子封裝研討會名錄列出鳳凰城的設備展示及技術支援團隊。","The IEEE ECTC directory listed Phoenix as a demonstration and field service base.","IEEEのECTC出展者名簿にフェニックスの実演・技術支援拠点が掲載された。","https://ectc.net/wp-content/uploads/2025/09/72-ECTCFinal-Web.pdf#page=40"],
    ["listing","Phoenix 據點位於 5090 N 40th St。","The Phoenix site is listed at 5090 N 40th St.","Phoenixの拠点所在地は5090 N 40th St。","https://www.teikoku-taping.com/company/tts-group/"]
  ],
  photos: [
    ["jp-teikoku.webp","鳳凰城美國辦公室入口~Phoenix office entrance~フェニックス事務所の入口","Teikoku Taping System","press","https://www.teikoku-taping.com/company/tts-group/"]
  ]
});

site({
  slug: "tesec",
  name: ["TESEC 半導體測試設備","TESEC Inc.","テセック"],
  city: "Scottsdale",
  address: "7339 E Acoma Dr, Suite 2, Scottsdale, AZ 85260",
  position: [-111.922258,33.617412],
  description: ["Scottsdale 辦公室提供晶片測試及分選設備的銷售與服務。","The Scottsdale office provides sales and support for chip test systems and handlers.","スコッツデール事務所が半導体テスターやハンドラーの販売と保守を担う。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "TESEC",
  events: [
    ["1984-01-02","TESEC 美國法人成立。","TESEC incorporated its U.S. business.","テセックが米国法人を設立。","https://www.tesecinc.com/about/"],
    ["listing","Scottsdale 據點位於 7339 E Acoma Dr。","The Scottsdale site is listed at 7339 E Acoma Dr.","Scottsdaleの拠点所在地は7339 E Acoma Dr。","https://www.tesecinc.com/about/"]
  ],
  photos: [
    ["jp-tesec.jpg","TESEC 亞利桑那辦公室~TESEC Arizona office~テセックのアリゾナ事務所","TESEC","press","https://www.tesecinc.com/about/","320/160"]
  ]
});

site({
  slug: "gigaphoton",
  name: ["Gigaphoton 微影光源","Gigaphoton","ギガフォトン"],
  city: "Phoenix",
  address: "20809 N 19th Ave, Suite 1, Phoenix, AZ 85027",
  position: [-112.099118,33.675507],
  description: ["Gigaphoton 在鳳凰城設有辦公室，公司供應晶片微影用準分子雷射光源。","Gigaphoton operates a Phoenix office and supplies excimer laser light sources for chip lithography.","半導体露光装置用のエキシマレーザー光源を供給するギガフォトンのフェニックス事務所。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Gigaphoton",
  events: [
    ["2000-08-01","Gigaphoton 在日本成立。","Gigaphoton was established in Japan.","日本でギガフォトンを設立。","https://www.gigaphoton.com/company"],
    ["listing","Phoenix 據點位於 20809 N 19th Ave。","The Phoenix site is listed at 20809 N 19th Ave.","Phoenixの拠点所在地は20809 N 19th Ave。","https://www.gigaphoton.com/company"]
  ],
  photos: [
    ["jp-gigaphoton-local.jpg","Gigaphoton 所在的 Black Canyon 商務園區~Black Canyon Business Park, home to Gigaphoton’s office~ギガフォトンの事務所がある Black Canyon Business Park","Showcase","press","https://images1.showcase.com/d2/OEQLhS8ITRtbquuzoWXcRMh5mqdckLbbFksvvVeSXjA/document.pdf"],
    ["jp-gigaphoton.jpg","Gigaphoton 企業介紹中的大樓~Building featured in Gigaphoton’s corporate profile~ギガフォトンの会社案内に掲載された建物","Gigaphoton","press","https://www.gigaphoton.com/company","2732/1400"]
  ]
});

site({
  slug: "cleanpart",
  name: ["三菱化學 Cleanpart Southwest","Cleanpart Southwest","三菱ケミカル Cleanpart Southwest"],
  city: "Phoenix",
  address: "3844 E University Dr, Suite 2, Phoenix, AZ 85034",
  position: [-111.997885,33.422364],
  description: ["Cleanpart 西南區據點位於鳳凰城。公司清洗半導體設備零件並提供塗層服務。","Cleanpart’s Southwest site is in Phoenix. The company cleans and coats semiconductor equipment parts.","フェニックスにあるCleanpartの米国南西部拠点。半導体製造装置の部品洗浄やコーティングを手掛ける。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Mitsubishi Chemical",
  events: [
    ["2018","三菱化學收購 Cleanpart 集團，擴大精密清洗業務。","Mitsubishi Chemical acquired Cleanpart to expand its precision cleaning business.","三菱ケミカルがCleanpartを買収し、精密洗浄事業を拡大。","https://www.cleanpart.com/About-Cleanpart/History"],
    ["listing","Phoenix 據點位於 3844 E University Dr。","The Phoenix site is listed at 3844 E University Dr.","Phoenixの拠点所在地は3844 E University Dr。","https://www.cleanpart.com/Services-Products/Engineering/Quality-Management"]
  ],
  photos: [
    ["jp-cleanpart-local.jpg","2026 年 Cleanpart 所在的鳳凰城 Southbank 園區空拍~Southbank complex housing Cleanpart in Phoenix, 2026 aerial view~Cleanpartが入るフェニックスのサウスバンク地区の航空写真（2026年）","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.9992100,33.4218300,-111.9970500,33.4230300&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"],
    ["jp-cleanpart.jpg","Cleanpart 零件清洗作業示例~Component cleaning shown by Cleanpart~Cleanpartの部品洗浄作業例","Mitsubishi Chemical","press","https://www.cleanpart.com/Services-Products/Engineering/Quality-Management"]
  ]
});

site({
  slug: "renesas-tempe",
  name: ["Renesas 瑞薩電子（Tempe 設計中心）","Renesas Electronics America · Tempe Design Center","ルネサス エレクトロニクス・テンピ設計センター"],
  city: "Tempe",
  address: "1140 W Warner Rd, Suite 106, Tempe, AZ 85284",
  position: [-111.95649,33.337206],
  description: ["瑞薩的產品設計據點。先進封裝團隊在這裡設計晶片與系統之間的電氣連接。","A Renesas design center where advanced packaging engineers design electrical connections between chips and systems.","ルネサスの製品設計拠点です。先端パッケージの技術者がチップとシステムを結ぶ電気接続を設計します。"],
  segment: "components",
  status: "operating",
  aliases: "Renesas Electronics America 瑞薩 先進封裝 IC package design",
  events: [
    ["2019-03-29","瑞薩完成收購美國晶片公司 IDT，擴大類比及混合訊號產品線。","Renesas completed its acquisition of U.S. chipmaker IDT, expanding its analog and mixed-signal portfolio.","ルネサスが米国の半導体企業IDTの買収を完了し、アナログ・ミックスドシグナル製品を拡充しました。","https://www.renesas.com/en/about/press-room/renesas-completes-acquisition-integrated-device-technology-0"],
    ["2026-07-12","瑞薩的 ISO 9001 證書將 Tempe 中心列為產品設計、測試與出貨據點。","Renesas’s ISO 9001 annex lists product design, testing and shipping at the Tempe center.","ISO 9001認証付属書はテンピ拠点の業務として製品設計・試験・出荷を記載しています。","https://www.renesas.com/en/document/cer/renesas-electronics-corporation-and-others-iso9001-certificate#page=5"],
    ["listing","瑞薩將 Tempe 與 Austin 同列為先進封裝設計工程師的工作地點。","Renesas lists Tempe and Austin as locations for its advanced packaging design engineers.","先端パッケージ設計技術者の勤務地としてテンピとオースティンが掲載されています。","https://jobs.renesas.com/job/staff-package-design-engineer-in-tempe-arizona-united-states-jid-7104"]
  ],
  photos: [
    ["jp-renesas-tempe.jpg","瑞薩 Tempe 設計中心所在建物，2014 年資料照片~Building housing Renesas’s Tempe design center, pictured in a 2014 report~ルネサスのテンピ設計センターが入る建物（2014年の資料）","Lee & Associates / CoStar","press","https://pdf.leeazmail.com/pdfs/industrial/Call%20Center%20Options%20-%20Springleaf.pdf#page=37","624/338"]
  ]
});

site({
  slug: "renesas-chandler",
  name: ["Renesas 瑞薩電子（Chandler 設計據點）","Renesas Design North America · Chandler","ルネサス デザイン ノースアメリカ・チャンドラー"],
  city: "Chandler",
  address: "3100 W Ray Rd, Suite 130, Chandler, AZ 85226",
  position: [-111.89561,33.321519],
  description: ["瑞薩在 Chandler 設計與銷售混合訊號晶片，讓類比與數位電路在同一顆晶片上運作。","Renesas designs and sells mixed-signal chips in Chandler, combining analog and digital circuits on a single chip.","チャンドラーでアナログ回路とデジタル回路を一つのチップに集積するミックスドシグナルICを設計・販売しています。"],
  segment: "components",
  status: "operating",
  aliases: "瑞薩電子 Dialog Semiconductor mixed-signal ASIC ASSP",
  events: [
    ["2021-08-31","瑞薩完成收購 Dialog Semiconductor，擴大電源管理與低功耗連線晶片業務。","Renesas acquired Dialog Semiconductor, expanding its power management and low-power connectivity business.","ルネサスはDialog Semiconductorの買収を完了し、電源管理と低消費電力の通信分野を拡充しました。","https://www.renesas.com/en/about/newsroom/renesas-completes-acquisition-dialog-semiconductor"],
    ["2026-07-17","ISO 9001 證書附件列出 San Tan Corporate Center II 的團隊，負責客製化晶片（ASIC）與特定應用標準產品（ASSP）。","The ISO 9001 annex identifies the San Tan Corporate Center II team’s work on custom ICs (ASICs) and application-specific standard products (ASSPs).","ISO 9001認証の付属書はSan Tan Corporate Center IIの担当製品として特定用途向けIC（ASIC）と特定用途向け標準製品（ASSP）を挙げています。","https://www.renesas.com/en/document/cer/renesas-design-germany-gmbh-and-others-iso9001-certificate#page=3"]
  ],
  photos: [
    ["jp-renesas-chandler.jpg","瑞薩 Chandler 辦公室所在的 San Tan Corporate Center II~San Tan Corporate Center II, home to Renesas’s Chandler office~ルネサスの事務所が入るSan Tan Corporate Center II","Oath Law","press","https://www.oath.law/offices/chandler"]
  ]
});

site({
  slug: "kurita",
  name: ["Kurita America 栗田工業（鳳凰城工程中心）","Kurita America · Phoenix Engineering Center","栗田工業・フェニックス技術センター"],
  city: "Phoenix",
  address: "23620 N 20th Dr, Suite 2, Phoenix, AZ 85085",
  position: [-112.103294,33.700968],
  description: ["從水處理設備的工程設計到現場維護，鳳凰城中心兼具技術培訓和倉儲功能。","The Phoenix center supports water treatment systems from engineering through field maintenance and provides training and storage space.","水処理設備の設計から現場保守までを支援し、研修施設と倉庫も備えた技術拠点です。"],
  segment: "fab_engineering_facilities",
  status: "operating",
  aliases: "Kurita Water Industries 工業水處理 水處理工程",
  events: [
    ["2020-04-01","栗田工業整合四家美國子公司，由 Kurita America 統籌水處理設備、藥劑與服務。","Kurita integrated four U.S. subsidiaries under Kurita America, bringing together water treatment equipment, chemicals and services.","栗田工業は米国子会社4社を統合し、水処理装置・薬品・サービスをKurita Americaに集約しました。","https://www.kuritaamerica.com/the-splash/kurita-water-industries-announces-merger-of-its-us-subsidiaries"],
    ["2026-05-20","栗田宣布鳳凰城工程中心啟用，設有 10,900 平方英尺倉庫及 3,800 平方英尺辦公室。","Kurita announced the opening of its Phoenix center with a 10,900-square-foot warehouse and 3,800 square feet of offices.","フェニックス技術センターの開設を発表。倉庫は10,900平方フィート、事務所は3,800平方フィートです。","https://www.kuritaamerica.com/the-splash/press-releases/kurita-opens-new-engineering-center-in-arizona-to-enhance-lifecycle-support"],
    ["listing","美國據點名錄列出鳳凰城北區的工程中心。","Kurita lists the engineering center in north Phoenix.","米国の拠点一覧にフェニックス北部の技術センターを掲載しています。","https://www.kuritaamerica.com/connect/locations"]
  ],
  photos: [
    ["jp-kurita-local.jpg","栗田工程中心所在的鳳凰城北 20 街 23620 號園區外觀~Industrial complex at 23620 N 20th Drive, home to Kurita’s Phoenix engineering center~栗田のフェニックス技術センターが入る北20番ドライブ23620番地の産業施設","LoopNet","press","https://www.loopnet.com/Listing/23620-N-20th-Dr-Phoenix-AZ/31331058/"],
    ["jp-kurita.jpg","鳳凰城栗田工程中心所在園區空拍~Aerial view of the industrial park housing Kurita’s Phoenix center~栗田の技術センターが入るフェニックスの産業団地の航空写真","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-112.1052935,33.6998580,-112.1012935,33.7020780&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"]
  ]
});

site({
  slug: "organo",
  name: ["Organo USA 奧加諾（鳳凰城）","Organo USA · Phoenix","オルガノ米国法人・フェニックス"],
  city: "Phoenix",
  address: "1425 W Pinnacle Peak Rd, Suite 150, Phoenix, AZ 85027",
  position: [-112.090568,33.697764],
  description: ["奧加諾從事超純水與廢水處理工程。晶圓廠清洗製程需要超純水，避免雜質留在晶圓表面。","Organo works on ultrapure water and wastewater treatment systems. Fabs use ultrapure water to rinse wafers without leaving contaminants on the surface.","オルガノは超純水製造や排水処理を手掛けます。半導体工場ではウェハー表面に不純物を残さないよう、洗浄に超純水を使います。"],
  segment: "fab_engineering_facilities",
  status: "operating",
  aliases: "Organo Corporation 奧加諾 奧加諾美國 超純水 UPW wastewater",
  events: [
    ["2021-08-30","因應美國半導體廠新建需求，奧加諾董事會通過設立美國子公司。","Organo’s board approved a U.S. subsidiary to serve the growing number of semiconductor fab projects.","米国の半導体工場新設に対応するため、取締役会が米国子会社の設立を決議しました。","https://pdf.irpocket.com/C6368/wUtl/Rqlt/lM7D.pdf#page=1"],
    ["2021-09","同年 9 月，集團在亞利桑那州設立 Organo USA，就近服務在美擴廠的客戶。","In September, Organo established its U.S. subsidiary in Arizona to support customers expanding their plants.","9月にアリゾナ州に米国子会社を設立し、工場を拡張する顧客の現地支援に乗り出しました。","https://www.organo.co.jp/english/wp-content/uploads/2023/11/ORGANO-CORPORATION-Briefing-Material-for-Investors-as-of-Oct2023.pdf#page=7"],
    ["2022-03-25","Organo USA 在亞利桑那州完成公司登記。","Organo USA filed its Arizona corporate registration.","Organo USAがアリゾナ州で法人登記しました。","https://www.bizprofile.net/az/phoenix/organo-usa-inc"],
    ["listing","集團據點名錄列出北鳳凰城 Pinnacle Peak Road 的美國公司。","Organo lists its U.S. company on Pinnacle Peak Road in north Phoenix.","グループ拠点一覧にフェニックス北部のピナクルピーク通りの米国法人を掲載しています。","https://www.organo.co.jp/company/offices/"]
  ],
  photos: [
    ["jp-organo-local.jpg","奧加諾美國公司鳳凰城辦公室入口~Organo USA’s Phoenix office entrance~オルガノ米国法人のフェニックス事務所入口","Organo USA","press","https://organousa.com/"],
    ["jp-organo.jpg","奧加諾美國公司所在的 Pinnacle Peak Road 街區空拍~Pinnacle Peak Road near Organo USA from above~オルガノ米国法人があるピナクルピーク通り周辺の航空写真","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-112.0925675,33.6966540,-112.0885675,33.6988740&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"]
  ]
});

site({
  slug: "nidec-sv-probe",
  name: ["Nidec SV Probe 尼得科（Tempe）","Nidec SV Probe · Tempe","ニデックSVプローブ・テンピ"],
  city: "Tempe",
  address: "7810 S Hardy Dr, Suite 109, Tempe, AZ 85284",
  position: [-111.954547,33.349088],
  description: ["尼得科在 Tempe 的探針卡業務據點。探針卡讓測試機與晶圓上的晶片電極接觸，在切割前量測電性。","Nidec’s Tempe office supports probe cards, which connect testers to chip pads for electrical testing before wafers are diced.","テンピのプローブカード営業拠点です。プローブカードはテスターとウェハー上のチップ電極をつなぎ、切断前の電気検査に使われます。"],
  segment: "components",
  status: "operating",
  aliases: "日本電產 Nidec Advance Technology probe cards MEMS wafer test 晶圓測試",
  events: [
    ["1994","SV Probe 在美國成立，製造半導體晶圓檢測用探針卡。","SV Probe began in the U.S. as a maker of probe cards for semiconductor wafer inspection.","半導体ウェハー検査用プローブカードメーカーとしてSV Probeが米国で設立されました。","https://www.nidec.com/files/topics/8537_ext_2_en_0.pdf#page=2"],
    ["2017-10-31","尼得科宣布完成收購 SV Probe，規劃將微機電彈簧探針技術用於垂直式探針卡。","Nidec announced completion of the SV Probe acquisition and plans to apply MEMS spring probes to vertical probe cards.","ニデックはSV Probeの買収完了を発表し、垂直型プローブカードへのMEMSスプリングプローブの応用を計画しました。","https://www.nidec.com/files/topics/8537_ext_2_en_0.pdf#page=1"],
    ["listing","尼得科將 Tempe 的 Hardy Drive 列為探針卡銷售據點，產品服務包括保養和維修。","Nidec lists Hardy Drive in Tempe as a sales base for probe cards, with services including maintenance and repair.","ニデックはテンピのハーディ通りを営業拠点として掲載。対象事業にはプローブカードの保守・修理も含まれます。","https://www.nidec.com/en/nidec-advancetechnology/corporate/network/sales/read_svpa_sa/"]
  ],
  photos: [
    ["jp-nidec-sv-probe-local.jpg","尼得科 SV Probe 的 Tempe 辦公室所在建物~Building housing Nidec SV Probe’s Tempe office~ニデックSVプローブのテンピ事務所が入る建物","LoopNet","press","https://www.loopnet.com/Listing/7810-S-Hardy-Dr-Tempe-AZ/41635113/"],
    ["jp-nidec-sv-probe.jpg","尼得科據點所在的 Desert Vista 園區，圖為同園區 7850 號建物~Desert Vista Commerce Center, home to Nidec’s office. The photo shows the neighboring 7850 building.~ニデックの拠点があるデザートビスタの同一敷地内の別棟（7850番地）","LoopNet","press","https://www.loopnet.com/Listing/7850-S-Hardy-Dr-Tempe-AZ/26825624/"]
  ]
});

site({
  slug: "azbil",
  name: ["Azbil 阿自倍爾（北美總部）","Azbil North America · Phoenix headquarters","アズビル北米本社・フェニックス"],
  city: "Phoenix",
  address: "9033 N 24th Ave, Suite 5, Phoenix, AZ 85021",
  position: [-112.110183,33.56914],
  description: ["鳳凰城的北美總部支援工業自動化與製程控制。半導體產品線涵蓋濕製程感測器、微量液體流量計及氣體流量控制器。","The Phoenix headquarters supports industrial automation and process control. Azbil’s semiconductor range includes wet-process sensors, low-flow liquid meters and gas flow controllers.","フェニックスの北米本社が産業オートメーションとプロセス制御を支援。半導体向けにウェット工程用センサー、微小液体流量計、ガス流量制御機器を扱います。"],
  segment: "components",
  status: "operating",
  aliases: "Azbil North America Yamatake 山武 自動控制 MFC",
  events: [
    ["2000","集團在鳳凰城設立北美公司，負責現場儀表與控制設備的銷售、工程及維護。","The group established its Phoenix company for sales, engineering and servicing of field instruments and control devices.","フェニックスに北米法人を設立し、現場計器や制御機器の販売、エンジニアリング、保守を担当しました。","https://www.azbil.com/group/company.html"],
    ["2022-10-22","當期認證文件列出北 24 大道的據點，業務包括銷售、專案管理、物流及組裝。","The certificate issued for this period lists sales, project management, logistics and assembly at the North 24th Avenue site.","当時の認証書には北24番街の拠点の業務として販売、プロジェクト管理、物流、組立が記載されています。","https://us.azbil.com/wp-content/uploads/2022/10/74_300_3089_comb_EN.pdf#page=1"],
    ["listing","北美公司供應半導體設備商與製造商數位質量流量控制器和氣體壓力開關，用於控制與監測製程。","Azbil North America supplies digital mass flow controllers and gas pressure switches to semiconductor equipment makers and manufacturers for process control and monitoring.","半導体装置メーカーや製造企業に、工程制御・監視用のデジタルマスフローコントローラーやガス圧力スイッチを供給しています。","https://us.azbil.com/semiconductor-2/"]
  ],
  photos: [
    ["jp-azbil.jpg","Azbil 所在的 Northwest Business Park 園區，圖為 2330 號建物~Northwest Business Park, home to Azbil. The photo shows building 2330.~アズビル本社が入るノースウエスト・ビジネスパークの別棟（2330番地）","BKM Capital Partners","press","https://www.bkmcapitalpartners.com/single-post/bkm-capital-partners-acquires-northwest-business-park-in-phoenix-for-43-million"]
  ]
});

site({
  slug: "smc",
  name: ["SMC（鳳凰城分公司）","SMC Corporation of America · Phoenix","SMC米国法人・フェニックス支店"],
  city: "Phoenix",
  address: "4050 E Cotton Center Blvd, Bldg 7, Suite 74, Phoenix, AZ 85040",
  position: [-111.993057,33.404463],
  description: ["SMC 在鳳凰城設有氣動元件銷售據點。其半導體供氣元件包括控制氣體壓力的超高純度調壓閥。","SMC’s Phoenix branch sells pneumatic components. Its semiconductor range includes ultra-high-purity regulators for gas delivery.","フェニックスに空気圧機器の営業拠点を置き、半導体向けにはガス供給用の超高純度レギュレーターを扱っています。"],
  segment: "components",
  status: "operating",
  aliases: "SMC 氣動 pneumatic regulators 超高純度閥",
  events: [
    ["1959","SMC 在東京創立，早期生產燒結金屬過濾器。","SMC began in Tokyo making sintered metal filters.","東京で創業し、焼結金属フィルターの製造・販売を始めました。","https://www.smcworld.com/corporate/about/corp.html"],
    ["1972","SMC 進入美國市場，建立當地銷售與服務網絡。","SMC began serving the U.S. market, building a local sales and service network.","米国市場で事業を開始し、現地の営業・サービス網を整備しました。","https://www.smcworld.com/corporate/network/usa.html"],
    ["listing","SMC 美國分公司名錄列出鳳凰城 Cotton Center 第 7 棟。","SMC lists its Phoenix branch in Building 7 at Cotton Center.","米国拠点一覧ではフェニックス支店の所在地をコットンセンター7号棟としています。","https://www.smcworld.com/corporate/network/usa.html"],
    ["listing","SMC 的 AZ 系列調壓閥可控制半導體製程供氣壓力，滿足超高純度需求。","SMC’s AZ regulators control gas pressure in ultra-high-purity semiconductor gas delivery systems.","SMCのAZシリーズは半導体製造の超高純度ガス供給系統で圧力を制御します。","https://www.smcusa.com/products/az1200-single-stage-regulator-high-flow-tied-diaphragm~89775"]
  ],
  photos: [
    ["jp-smc.jpg","SMC 鳳凰城分公司所在的 Cotton Center 園區~Cotton Center business park, home to SMC’s Phoenix branch~SMCフェニックス支店が入るコットンセンターの敷地","LoopNet","press","https://www.loopnet.com/Listing/4050-E-Cotton-Center-Blvd-Phoenix-AZ/22647528/"]
  ]
});

site({
  slug: "mcam",
  name: ["Mitsubishi Chemical Advanced Materials 三菱化學先進材料（Mesa）","Mitsubishi Chemical Advanced Materials · Mesa","三菱ケミカルアドバンスドマテリアルズ・メサ"],
  city: "Mesa",
  address: "1705 N 48th St, Mesa, AZ 85205",
  position: [-111.727197,33.446457],
  description: ["三菱化學在 Mesa 的工程材料與精密零件據點，服務半導體、航太及醫療產業。","Mitsubishi Chemical’s Mesa site provides engineered materials and precision components for semiconductor, aerospace and medical customers.","メサの拠点は半導体・航空宇宙・医療分野にエンジニアリング材料や精密部品を提供します。"],
  segment: "components",
  status: "operating",
  aliases: "MCAM Mitsubishi Chemical Group 三菱化學 精密零件",
  events: [
    ["2022-07-01","認證文件列出 Mesa 據點，業務涵蓋工程材料加工、成型、組裝與檢驗。","The certification lists the Mesa location and covers materials processing, molding, assembly and inspection.","認証書にメサ拠点を掲載。対象業務には材料加工、成形、組立、検査が含まれます。","https://www.mcam.com/mam/40601/MCG-ISO9001-AS9100-MESA-LIBERTYVILLE-EN-CRT-validity-30JUN2025.pdf#page=2"],
    ["2025-07-01","新版認證將 Mesa 列為多據點管理體系的中心，服務範圍包括半導體精密零件及組件。","The renewed certificate identifies Mesa as the central site for a multisite operation serving markets including semiconductors with precision parts and assemblies.","更新した認証書ではメサを複数拠点の管理中枢と位置づけ、半導体などに向けた精密部品や組立品を対象としています。","https://www.mcam.com/mam/49950/MCG-ISO9001-AS9100-MESA-LIBERTYVILLE-EN-CRT.pdf#page=2"]
  ],
  photos: [
    ["jp-mcam-local.jpg","三菱化學先進材料 Mesa 創新與技術中心入口~Entrance to Mitsubishi Chemical Advanced Materials’ Innovation and Technology Center in Mesa~三菱ケミカルアドバンスドマテリアルズのメサ技術革新センター入口","Mitsubishi Chemical Advanced Materials","press","https://www.youtube.com/watch?v=W1S27V2ffpw"],
    ["jp-mcam.jpg","三菱化學 Mesa 據點空拍~Mitsubishi Chemical’s Mesa site from above~三菱ケミカルのメサ拠点の航空写真","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.7290970,33.4454025,-111.7252970,33.4475115&bboxSR=4326&imageSR=3857&size=1500,1000&format=jpg&f=image"]
  ]
});

site({
  slug: "ibiden",
  name: ["IBIDEN 揖斐電（Chandler）","IBIDEN USA · Phoenix Office in Chandler","イビデン米国法人・フェニックス営業所（チャンドラー）"],
  city: "Chandler",
  address: "2727 W Frye Rd, Suite 140, Chandler, AZ 85224",
  position: [-111.888869,33.298344],
  description: ["揖斐電美國公司的鳳凰城辦公室位於 Chandler。集團生產 IC 封裝載板，用來連接晶片和電路板。","IBIDEN’s Phoenix office is in Chandler. The group makes IC package substrates that connect chips to circuit boards.","米国法人のフェニックス営業所はチャンドラーにあります。グループはチップと回路基板をつなぐICパッケージ基板を製造しています。"],
  segment: "components",
  status: "operating",
  aliases: "IBIDEN USA 揖斐電 IC substrate 封裝載板",
  events: [
    ["1987-07-06","揖斐電成立美國銷售公司，同年開始發展塑膠 IC 封裝載板業務。","IBIDEN established its U.S. sales company the year it entered the plastic IC package substrate business.","米国販売会社を設立。同年にプラスチックICパッケージ基板事業に参入しました。","https://www.ibiden.com/company/profile/globalization-america/usa/"],
    ["1988","日本河間工廠開始生產塑膠 IC 封裝載板。","IBIDEN began producing plastic IC package substrates at its Gama plant in Japan.","日本の河間工場でプラスチックICパッケージ基板の生産を始めました。","https://www.ibiden.co.jp/company/profile/ayumi1980-1999/"],
    ["listing","美國據點名錄將 Phoenix Office 列在 Chandler 的 Frye Road。","IBIDEN lists its Phoenix office on Frye Road in Chandler.","フェニックス営業所の所在地はチャンドラーのフライ通りです。","https://www.ibiden.com/company/profile/globalization-america/usa/"]
  ],
  photos: [
    ["jp-ibiden.jpg","揖斐電辦公室所在的 Frye Road 2727 號建物~IBIDEN’s office building at 2727 West Frye Road~イビデンの事務所が入るフライ通り2727番地の建物","KP-AZ","press","https://www.kp-az.com/2727-west-frye-road"]
  ]
});

site({
  slug: "shinko",
  name: ["Shinko Electric 新光電氣工業（Tempe）","Shinko Electric America · Phoenix Office in Tempe","新光電気工業・フェニックス営業所（テンピ）"],
  city: "Tempe",
  address: "1711 W Greentree Dr, Suite 205, Tempe, AZ 85284",
  position: [-111.966696,33.331194],
  description: ["新光電氣的鳳凰城營業所設於 Tempe。公司提供晶片封裝與導線架，讓晶片訊號能傳到外部電路。","Shinko’s Phoenix sales office is in Tempe. The company supplies IC packages and leadframes that connect chips to external circuits.","フェニックス営業所はテンピにあります。チップと外部回路をつなぐICパッケージやリードフレームを扱います。"],
  segment: "components",
  status: "operating",
  aliases: "Shinko Electric America 新光電気 導線架 封裝 substrate",
  events: [
    ["1966","新光電氣開始製造 DIP-10 雙列直插式封裝，進入 IC 封裝領域。","Shinko entered IC packaging with its first DIP-10 dual in-line packages.","DIP-10の製造を開始し、ICパッケージ分野に進出しました。","https://www.shinko.co.jp/english/sustainability/docs/2025_05.pdf#page=1"],
    ["1977","在加州成立 Shinko Electric America，拓展美國市場。","Shinko established Shinko Electric America in California to serve the U.S. market.","カリフォルニア州に米国法人を設立しました。","https://www.shinko.co.jp/english/sustainability/docs/2025_05.pdf#page=1"],
    ["listing","官方將 Tempe 的 Greentree Drive 辦公室列為美國銷售據點。","Shinko lists its Greentree Drive location in Tempe as a U.S. sales office.","テンピのグリーンツリー通りにある事務所を米国の営業拠点に位置づけています。","https://www.shinko.co.jp/english/corporate/branch/over_sea/"]
  ],
  photos: [
    ["jp-shinko.jpg","Tempe 新光電氣營業所所在的 Agave Corporate Center~Agave Corporate Center, home to Shinko’s Tempe office~新光電気の営業所が入るアガベ・コーポレートセンター","RENTV","press","https://www.rentv.com/content/homepage/mainnews/news/27258","500/250"]
  ]
});

site({
  slug: "yamaichi",
  name: ["Yamaichi Electronics 山一電機（Chandler）","Yamaichi Electronics Arizona · Chandler","山一電機アリゾナ拠点・チャンドラー"],
  city: "Chandler",
  address: "7240 W Erie St, Unit 4, Chandler, AZ 85226",
  position: [-111.966588,33.309567],
  description: ["山一電機在 Chandler 提供快速打樣、組裝、返工及到場技術服務，支援半導體與電子零件客戶。","Yamaichi’s Chandler team supports semiconductor and electronics customers with rapid prototypes, assembly, rework and on-site service.","チャンドラーの拠点で半導体・電子部品向けの短納期試作、組立、手直し、現地サービスを提供しています。"],
  segment: "components",
  status: "operating",
  aliases: "Yamaichi Electronics Arizona YEAZ 山一電機",
  events: [
    ["1983-11-01","山一電機在加州 Palo Alto 成立美國子公司，負責北美銷售。","Yamaichi established its North American sales subsidiary in Palo Alto, California.","カリフォルニア州パロアルトに北米販売を担う米国法人を設立しました。","https://yeu.com/company/"],
    ["2007","2 月在 Chandler 成立亞利桑那州據點，擴充在地組裝及技術服務。","Yamaichi opened its Chandler operation in February to support local assembly and technical service.","2月にチャンドラーにアリゾナ拠点を設け、組立と技術サービスを拡充しました。","https://yeu.com/yamaichi-electronics-arizona/"],
    ["listing","當地團隊提供快速原型製作、倉儲與客戶現場支援。","The site offers rapid prototyping, warehousing and on-site support.","現地での短納期試作、倉庫業務、顧客先での支援に対応しています。","https://yeu.com/yamaichi-electronics-arizona/"]
  ],
  photos: [
    ["jp-yamaichi.png","山一電機 Chandler 據點外觀~Yamaichi’s Chandler facility~山一電機チャンドラー拠点の外観","Yamaichi Electronics USA","press","https://yeu.com/yamaichi-electronics-arizona/"]
  ]
});

site({
  slug: "nx-mesa",
  name: ["日本通運 NX · Mesa 半導體物流中心","Nippon Express · Mesa Logistics Center","日本通運・メサ物流センター"],
  city: "Mesa",
  address: "555 E Auto Center Dr, Mesa, AZ 85204",
  position: [-111.818678,33.382629],
  description: ["日本通運在梅薩設有半導體專用倉庫，控制溫濕度、粉塵與靜電，全年可處理緊急進出貨。","NX’s dedicated semiconductor warehouse controls temperature, humidity, dust and static, with round-the-clock service for urgent shipments.","半導体専用倉庫で温湿度、防塵、静電気を管理し、緊急入出庫に年中無休で対応する。"],
  segment: "specialized_logistics_hazmat",
  status: "operating",
  aliases: "NX Group Nippon Express USA 日通",
  events: [
    ["2023-04-24","日本通運美國公司舉行梅薩物流中心開幕典禮。","Nippon Express USA held the opening ceremony for its Mesa center.","米国日本通運がメサ物流センターの開所式を開催。","https://www.nipponexpress.com/press/2023/6-Jul-23-1.html"],
    ["2023-07-06","公司公布倉庫面積為 5,421 平方公尺，設有 14 座貨車裝卸月台。","NX reported 5,421 m² of space and 14 truck docks.","延床面積5,421㎡、トラック用バース14基の施設概要を発表。","https://www.nipponexpress.com/press/2023/6-Jul-23-1.html"]
  ],
  photos: [
    ["jp-nx-mesa.jpg","梅薩半導體物流中心入口~Mesa Logistics Center entrance~メサ物流センター入口","NX Group","press","https://www.nipponexpress.com/press/2023/6-Jul-23-1.html"],
    ["jp-nx-mesa-2.jpg","2023 · 梅薩開幕典禮~2023 · Mesa opening ceremony~2023年 · メサ開所式","NX Group","press","https://www.nipponexpress.com/press/2023/6-Jul-23-1.html"]
  ]
});

site({
  slug: "nrs-casa",
  name: ["NRS Logios · Casa Grande 化學品物流中心","NRS Logios · Casa Grande distribution center","NRS ロジオス・カサグランデ物流拠点"],
  city: "Casa Grande",
  address: "1799 N Ethington Rd, Casa Grande, AZ 85193",
  position: [-111.810223,32.899572],
  description: ["園區分設化學品倉庫、氣體存放區與 ISO 罐櫃堆場，支援半導體與電池材料配送。","The site stores chemicals, gases and ISO tanks in separate areas for semiconductor and battery supply chains.","半導体・電池材料向けの化学品倉庫、ガス保管区画、ISOタンク置場を備える。"],
  segment: "specialized_logistics_hazmat",
  status: "operating",
  aliases: "NRS Corporation 日陸 日本陸運産業 hazardous materials",
  events: [
    ["2023-12-18","NRS 公布在 Casa Grande 設立物流中心的計畫。","NRS announced its Casa Grande logistics hub.","NRSがカサグランデへの物流拠点新設を発表。","https://www.nrsgr.com/en/wp-content/uploads/sites/3/2023/12/2023_12_18-NRS-New-Logistics-site-in-Arizona_ENG_TWN-1.pdf#page=1"],
    ["2025-05-28","美國子公司舉行開幕典禮，啟用化學品與氣體配送設施。","NRS Logios America celebrated the opening of the chemical and gas distribution facility.","米国子会社が化学品・ガスの物流拠点の開所式を開催。","https://www.nrsgr.com/en/wp-content/uploads/sites/3/2025/06/20250604_EN.pdf"],
    ["listing","NRS 全球據點名錄將物流中心列於北 Ethington 路。","NRS lists its logistics center on North Ethington Road.","NRSの拠点一覧にノース・エシントン・ロードの施設を掲載。","https://www.nrsgr.com/en/company/overseas/"]
  ],
  photos: [
    ["jp-nrs-casa.jpg","Casa Grande 配送中心~Casa Grande distribution center~カサグランデ物流施設","Haydon","press","https://haydon.com/nrs-logios-america-celebrates-grand-opening-of-high-tech-distribution-facility-in-casa-grande/","1200/639"]
  ]
});

site({
  slug: "nrs-phoenix",
  name: ["NRS Logistics · 鳳凰城營業所","NRS Logistics · Phoenix sales office","NRSロジスティクス・フェニックス営業所"],
  city: "Phoenix",
  address: "4650 E Cotton Center Blvd, Suite 150, Phoenix, AZ 85040",
  position: [-111.9811,33.403869],
  description: ["NRS 在鳳凰城受理化學物流業務，集團的倉儲與氣體配送中心位於 Casa Grande。","NRS handles sales in Phoenix and operates a separate chemical distribution hub in Casa Grande.","フェニックスは化学物流の営業窓口。グループの化学品・ガス物流施設はカサグランデにある。"],
  segment: "specialized_logistics_hazmat",
  status: "operating",
  aliases: "日陸 NRS Logistics America",
  events: [
    ["2021","NRS 在亞利桑納州開設鳳凰城代表處。","NRS opened a representative office in Phoenix.","フェニックス駐在員事務所を開設。","https://www.nrsgr.com/en/company/history/"],
    ["listing","美國公司將 Cotton Center Boulevard 地址列為鳳凰城營業所。","NRS lists its Phoenix sales office on Cotton Center Boulevard.","米国法人はコットンセンター通りに営業所を掲載。","https://www.nrsgr.com/en/company/overseas/"]
  ],
  photos: [
    ["jp-nrs-phoenix.jpg","鳳凰城營業所所在大樓~Building housing the Phoenix sales office~営業所の入居ビル","LoopNet","press","https://www.loopnet.com/Listing/4650-E-Cotton-Center-Blvd-Phoenix-AZ/38559523/"]
  ]
});

site({
  slug: "kwe",
  name: ["近鐵國際物流 KWE · Chandler","Kintetsu World Express · Chandler","近鉄エクスプレス・チャンドラー"],
  city: "Chandler",
  address: "3133 W Frye Rd, Suite 101, Room 131, Chandler, AZ 85226",
  position: [-111.896194,33.296517],
  description: ["近鐵美國公司在 Chandler 設有業務據點。集團為半導體廠商提供國際運輸服務。","KWE has a sales presence in Chandler. The group handles international freight for semiconductor manufacturers.","米国法人の営業拠点。グループは半導体メーカー向けの国際輸送を手掛ける。"],
  segment: "specialized_logistics_hazmat",
  status: "operating",
  aliases: "KWE Phoenix 近鐵運通",
  events: [
    ["2021","美國公司通訊錄將鳳凰城營業所列在 East Southern Avenue。","The U.S. directory listed the Phoenix sales office on East Southern Avenue.","米国法人の連絡先一覧にフェニックス営業所を掲載。当時の住所はイースト・サザン・アベニュー。","https://www.kwe.com/local/usa/upload/docs/USA_Contact_Emails_as_of_01NOV2021.pdf#page=4"],
    ["2026-05-27","近鐵集團公布獲德州儀器 2025 年度供應商卓越獎。","KWE announced a 2025 Supplier Excellence Award from Texas Instruments.","近鉄エクスプレスはテキサス・インスツルメンツの2025年サプライヤー優秀賞受賞を公表。","https://www.kwe.com/news/news/260527.html"],
    ["listing","近鐵最新名錄列出 Chandler 的 West Frye Road 辦公地址。","KWE lists the current office on West Frye Road in Chandler.","現在の拠点一覧にはチャンドラーのウェスト・フライ・ロードを掲載。","https://www.kwe.com/os/country.html?country=U.S.A.&region=AM"]
  ],
  photos: [
    ["jp-kwe.jpg","3133 W Frye Road 共享辦公空間~Shared offices at 3133 W Frye Road~3133 W Frye Road のシェアオフィス","Office Hub","press","https://www.office-hub.com/properties/3133-w-frye-rd-chandler-az-a0v3m00000N7db2AAB"]
  ]
});

site({
  slug: "muratec",
  name: ["村田機械 Muratec Clean FA","Murata Machinery · Clean FA","村田機械・クリーンFA"],
  city: "Chandler",
  address: "460 S Benson Ln, Suite 9, Chandler, AZ 85224",
  position: [-111.888745,33.295774],
  description: ["村田機械的亞利桑納州據點負責無塵室自動化業務。天車在機台之間運送密封的晶圓載具，減少人工作業。","Muratec’s Arizona office specializes in cleanroom automation. Its overhead systems move sealed wafer carriers between tools.","クリーンFA部門のアリゾナ拠点。天井走行式搬送車が装置間で密閉型のウエハー容器を搬送する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Murata Machinery USA 天車 AMHS OHT",
  events: [
    ["1986","村田機械開發無塵室天車 Sky-Rav Clean，進入無塵室自動搬運市場。","Muratec developed its Sky-Rav Clean overhead transport system for cleanrooms.","クリーンルーム向け天井走行式搬送システム「Sky-Rav Clean」を開発。","https://www.muratec.com/cfa/root/history.php"],
    ["listing","公司在 Chandler 的 Benson Lane 設有 Clean FA 辦公室。","Muratec lists its Clean FA office on Benson Lane in Chandler.","チャンドラーのベンソン・レーンにクリーンFAのアリゾナ事務所を設置。","https://www.muratec.com/company/info/overseas/"]
  ],
  photos: [
    ["jp-muratec-local.jpg","村田機械辦公室所在的 Frye Industrial Park 廠房~Frye Industrial Park building at 460 S Benson Lane~村田機械の事務所が入るフライ工業団地の建物","LoopNet","press","https://www.loopnet.com/Listing/460-S-Benson-Ln-Chandler-AZ/18128108/"],
    ["jp-muratec-aerial.jpg","460 S Benson Ln 周邊航照 · 2026~460 S Benson Ln vicinity · 2026 aerial~460 S Benson Ln 周辺の空撮 · 2026年","Maricopa County Assessor","press","https://gis.mcassessor.maricopa.gov/arcgis/rest/services/Imagery/Aerials2026/MapServer/export?bbox=-111.8905450,33.2948560,-111.8869450,33.2966920&bboxSR=4326&imageSR=3857&size=990,605&format=jpg&f=image"]
  ]
});

site({
  slug: "shi-material",
  name: ["住友重機械 SHI Material Solutions","Sumitomo (SHI) Material Solutions USA","住友重機械マテリアルソリューションズ米国法人"],
  city: "Phoenix",
  address: "2453 W Parkside Ln, Suite 126, Phoenix, AZ 85027",
  position: [-112.11233,33.695586],
  description: ["住友重機械在北鳳凰城的半導體設備據點。集團的離子植入設備將摻雜物注入晶圓，雷射退火設備再以熱處理活化摻雜物。","The group’s semiconductor equipment business has a North Phoenix office. Its ion implanters introduce dopants into wafers and laser annealing systems activate them.","フェニックス北部の半導体装置事業拠点。イオン注入でウエハーに不純物を導入し、レーザーアニールで活性化する。"],
  segment: "equipment_automation_process_support",
  status: "operating",
  aliases: "Sumitomo Heavy Industries Ion Technology 離子佈植",
  events: [
    ["2025-01","住友重機械整合雷射退火設備與離子植入業務。","SHI combined its laser annealing and ion implantation businesses.","住友重機械がレーザーアニール装置事業とイオン注入装置事業を統合。","https://www.shi.co.jp/english/info/2025/6kgpsq0000003x2j.html"],
    ["listing","美國法人辦公室設在鳳凰城 Parkside Lane 126 室。","The U.S. office is in Suite 126 on Parkside Lane in Phoenix.","米国法人の拠点はフェニックスのパークサイド・レーン126号室。","https://shi-ms.com/en/about/office/"]
  ],
  photos: [
    ["tw-hermes-site.jpg","2453 W Parkside Lane 廠辦外觀~Industrial building at 2453 W Parkside Lane~2453 W Parkside Lane の事業所外観","Toda America","press","https://americatoda.com/wp/2453-wparkside/","900/300"]
  ]
});

