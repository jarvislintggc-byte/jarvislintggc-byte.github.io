// Snapshot IDs are the OSM building polygons, not tenant boundaries.
// Local rings are metres east/south of the catalog pin. Sources for tracing:
// Maricopa County Assessor Aerials2026 (Phoenix), Esri World Imagery
// (Casa Grande). Lot envelopes use the catalog's Pinal parcel locators.
// Heights, facade finishes and viewing directions are visual estimates.
export default [
  {ids:['co:amkor-peoria'],view:[-135,-73,376],buildings:['1510217944'],style:'construction',height:1.5,heading:.72,
    note:'OSM construction footprint and 2026 earthworks. No finished factory.',land:'grading'},
  {ids:['co:topco'],view:[0,0,526],buildings:[],style:'yard',height:0,heading:.38,lot:[311,408],
    note:'APN 503-48-0160, service site land only.',land:'farm'},
  {ids:['tw:advanced-echem'],view:[18,-1,112],parking:[[-54,-145,-54,-93,1],[-35,-80,18,-80]],buildings:['634009064','634009065'],style:'office',height:6.9,heading:0.024,
    note:'1904 W Parkside parcel. Suite position within the two buildings is uncertain.',
    // Parkside south block, olive ribbed coping, plum roof ends. Suite not identified.
    approach:[24,37,35,83],wall:0xc4a783,glass:0x4f4640,
    front:{part:1,edge:14,ref:'photo',base:0x887b60,trim:0x67684e,floors:1,bay:4.45,pattern:'store',
      entry:'none',offset:0,width:3.2,roof:'step',trees:'desert',detail:'none',
      form:'plum',bays:'bbbwbwwbw'}},
  {ids:['co:chang-chun'],view:[208,52,525],buildings:[],style:'plant',height:6.5,heights:[13,17.4,19.4,14,6.5],heading:-0.38,
    outlines:[
      [[92,3],[116,3],[116,39],[92,39]],
      [[192,6],[217,6],[217,28],[212,28],[212,52],[192,52]],
      [[224,6],[266,6],[266,52],[224,52]],
      [[291,5],[323,5],[323,56],[291,56]],
      [[210,81],[252,81],[252,101],[210,101]]
    ],
    // CCAZ site photo, low brick office below stepped white halls. Roof heights estimated by wing.
    approach:[228,101,56,81],wall:0xf1f3f5,glass:0x304452,
    front:{part:4,edge:2,ref:'photo',base:0xab806b,trim:0xe9ebea,floors:1,bay:4,pattern:'ribbon',
      entry:'frame',offset:-0.16,width:5.7,roof:'flat',trees:'desert',detail:'none',
      form:'works',bands:[[0.78,1.65,0xf7f8fa]]}},
  {ids:['jp:fujifilm-electronic-materials'],view:[99,-28,334],parking:[[47,-177,60,-177]],buildings:['1104515774','1104515775','1104515776',
    '1104515777','1104515782','1104515793','1104515794','1104515790','1104515791'],
    style:'plant',height:14,heading:-1.97,
    note:'Northern complex at 6550 S Mountain. Adjacent 6560 is a separate site.',
    // 2019 event image shows unbroken white industrial wall and dark FUJIFILM letters. West panel location inferred from the northern complex only.
    approach:[39,32,84,81],wall:0xf1f2f1,glass:0x576b78,
    front:{part:0,edge:51,ref:'photo',base:0xbfc2c2,trim:0xf0f0ee,floors:1,bay:10.2,pattern:'solid',
      entry:'none',offset:0,width:4,roof:'plant',trees:'desert',detail:'none',
      label:[0.362,0.764,10.27],sign:'FUJIFILM'}},
  {ids:['jp:fujifilm-warehouse'],view:[4,43,137],parking:[[-77,3,-77,64]],buildings:['1005025379'],style:'warehouse',height:12.6,heading:2.55,
    // Ray Road sign over the raised entrance on the right, blue glazing and horizontal reveals.
    approach:[-16,11,54,82],wall:0xc9cdcb,glass:0x337285,
    front:{part:0,edge:1,ref:'photo',base:0x858b91,trim:0xe4e7e4,floors:1,bay:9.7,pattern:'store',
      entry:'frame',offset:0.34,width:12,roof:'flat',trees:'desert',detail:'none',
      form:'portalSign',bays:'bbwbbwwwew',sign:'FUJIFILM',bands:[[0.4,0.45,0x5b6066],[0.82,0.08,0x73787a]]}},
  {ids:['co:jing-he'],view:[0,0,526],buildings:[],style:'yard',height:0,heading:2.66,lot:[408,201],
    note:'APN 503-56-001B. Announced development, no building assumed.',land:'farm'},
  {ids:['jp:jx-chandler'],view:[-41,-42,144],parking:[[0,-89,42,-89],[42,-53,94,-53]],buildings:['556307668'],style:'flex',height:9.5,heading:-1.731,
    // Price Road sand masonry over low dark window banks, raised rear mass and shade trees. Former JX lettering omitted.
    approach:[-74.97,-54.61,46,81],wall:0xdfd1b3,glass:0x212934,
    front:{part:0,edge:0,ref:'photo',base:0xa0937e,trim:0xe6d9bf,floors:1,bay:6.8,pattern:'punched',
      entry:'blade',offset:0.18,width:4.8,roof:'step',trees:'desert',detail:'stone',
      form:'beds',bays:'bewwwwbbbb',bands:[[0.67,0.22,0xd9cdb7],[0.78,0.19,0xd9cdb7]]}},
  {ids:['jp:jx-advanced-metals'],view:[11,4,371],parking:[[-132,77,-105,77,2],[-132,96,-105,96,2],[-85,77,-59,77,2],[-85,96,-59,96,2],[-32,77,-5,77,2],[-32,97,-5,97,2],[28,77,55,77,2],[28,97,55,97,2],[75,77,102,77,2],[75,97,102,97,2],[122,77,149,77,2],[122,97,149,97,2]],buildings:['1459199341'],style:'plant',height:10.6,heading:-0.52,
    // Germann southwest photo shows warm white office wing, low dark recessed glazing and higher silver corrugated hall. Desert gravel and young trees.
    approach:[-83,55,89,79],wall:0xedede6,glass:0x252d31,
    front:{part:0,edge:4,ref:'photo',base:0xd9d9d3,trim:0xcacac6,floors:1,bay:8.7,pattern:'solid',
      entry:'blade',offset:-0.29,width:10.2,roof:'flat',trees:'desert',detail:'none',
      form:'hall',bays:'bwewwbbwwwwb',bands:[[0.37,0.34,0xe4e3dc]]}},
  {ids:['tw:kanto-jv','co:kppc'],view:[0,0,639],buildings:[],style:'construction',height:0,heading:.51,lot:[495,204],
    note:'Main tract of APN 503-48-0170, excluding narrow access spur. KPPC broke ground. Kanto JV paused.',land:'grading'},
  {ids:['co:lcy'],view:[0,0,651],buildings:[],style:'yard',height:0,heading:.68,lot:[505,222],
    note:'Northern rectangular portion of irregular APN 503-48-1260. No confirmed building.',land:'farm'},
  {ids:['jp:lintec'],view:[1,-1,151],parking:[[-55,-20,43,-20,1]],buildings:['524320219'],style:'office',height:6.5,heading:2.574,
    // North elevation. Pale gray-brown masonry, sage band, shaded low glazing and white carport. Suite 110 obscured.
    approach:[-16.06,-9.72,55,74],wall:0xbeb5a6,glass:0x426772,
    front:{part:0,edge:0,ref:'photo',base:0x9caaa0,trim:0xc7baa4,floors:1,bay:5.4,pattern:'ribbon',
      entry:'blade',offset:-0.23,width:5.5,roof:'flat',trees:'shade',detail:'none',
      bands:[[0.62,0.62,0x8e9f87],[0.54,0.4,0xe1d8c8]]}},
  {ids:['jp:mgc-pure-chemicals'],view:[-14,27,264],parking:[[-119,-33,-119,32]],buildings:['1104515813','1104515814','1104515815','1104515816',
    '1104515817','1104515818','1104515819','1104515820','1104515821','1104515822','1104515810','1104515811'],
    style:'plant',height:11,heading:-0.157,
    note:'6560 S Mountain building group south of the Fujifilm site, county aerial and OSM.',
    // Mesa ribbon-cutting photo shows copper ribbed cladding over dark framing and ochre masonry. Exact expansion wing and lettering placement estimated.
    approach:[39.94,21.63,49,81],wall:0xe2ded2,glass:0x363e46,
    front:{part:0,edge:30,ref:'photo',base:0xd6b783,trim:0x413f3d,floors:1,bay:5.4,pattern:'solid',
      entry:'none',offset:0,width:5,roof:'plant',trees:'none',detail:'none',
      label:[0.346,0.81,5.7,'#f7f5e6',0.87],form:'copper',sign:'MPCA'}},
  {ids:['jp:moses-lake-industries'],view:[91,-112,354],parking:[[85,-62,124,-62]],buildings:['1468641996'],style:'flex',height:12.2,heading:-0.171,
    // Baseline. 840 on a pale elevation with high square windows and fine blue horizontal bands. Entry on left.
    approach:[95.39,-83.59,63,81],wall:0xd2d6da,glass:0x283e51,
    front:{part:0,edge:3,ref:'photo',base:0x969eab,trim:0x344e6e,floors:1,bay:7.35,pattern:'solid',
      entry:'blade',offset:-0.26,width:5.6,roof:'plant',trees:'desert',detail:'none',
      label:[-0.383,0.79,3.4],form:'baseline',bays:'bbbeebbbbbbbbb',sign:'840',bands:[[0.43,0.35,0x455977],[0.91,0.29,0x414e66]]}},
  {ids:['jp:matheson-mesa'],view:[14,-36,139],parking:[[-27,-20,-27,2]],buildings:['1104515844','1104515845','1104515842','1104515843','1104515846','1104515847'],
    style:'plant',height:10.7,heights:[10.7,6.3,5.6,6.4,14.5,15.5],heading:1.37,
    // Pecos Road entrance and Meridian Road elevation. Four upper windows, cream panels, white cylinders.
    approach:[60,-17,81,82],wall:0xe6d7bd,glass:0x354d52,
    front:{part:0,edge:2,ref:'photo',base:0xa89981,trim:0xad9d8a,floors:1,bay:8.5,pattern:'solid',
      entry:'none',offset:0,width:3,roof:'flat',trees:'none',detail:'none',
      form:'pecos',sign:'MATHESON'}},
  {ids:['jp:matheson-phoenix'],view:[18,-119,295],parking:[[10,-155,32,-155],[-20,-95,-20,48],[18,-55,18,38]],buildings:['131833706'],style:'warehouse',height:6.15,heading:2.821,
    // Watkins Street north gable with raised blue door. Loading bays face 16th Avenue.
    approach:[16,-148.4,38,79],wall:0xded4c2,glass:0x263957,
    front:{part:0,edge:0,ref:'photo',base:0x4c5572,trim:0xa19a91,floors:1,bay:4.6,pattern:'solid',
      entry:'blade',offset:-0.145,width:2.2,roof:'flat',trees:'none',detail:'none',
      form:'shed',sign:'MATHESON TRI-GAS'}},
  {ids:['jp:phoenix-welding'],view:[-19,5,223],parking:[[-82,-97,-82,-60],[-102,5,-81,5],[-73,5,-51,4]],buildings:['126987086','126987084','126987095','126987093'],
    style:'warehouse',height:7,heading:-0.147,
    // Seventh Street photo shows raised white porch, black branch lettering, navy fascia and open freight bays. South apron placement estimated.
    approach:[-77.1,-6.37,57,81],wall:0xeff0ee,glass:0x29384b,
    front:{part:0,edge:2,ref:'photo',base:0x454b54,trim:0xf1f1ef,floors:1,bay:6.1,pattern:'service',
      entry:'porch',offset:-0.26,width:15,roof:'step',trees:'none',detail:'bands',
      form:'gable',bays:'bbwewwdddbbddbbwbb',sign:'PHOENIX WELDING SUPPLY',bands:[[0.54,0.51,0x2c4667]]}},
  {ids:['jp:shin-etsu-microsi'],view:[103,60,292],parking:[[97,48,116,55,2],[125,-70,125,-10],[12,11,62,17]],buildings:['224052806','224052812'],style:'flex',height:5.1,heading:2.49,
    note:'Angled solar-roof pair on the 10032 parcel next to 10024. Exact 10028 suite boundary unresolved.',
    // 51st St. Sign on the long northeast wall, doors past the bend. Adjacent service yard only partially visible.
    approach:[92,32,33,85],wall:0xd5a77a,glass:0x312d29,
    front:{part:0,edge:3,ref:'photo',base:0xba815b,trim:0xad6948,floors:1,bay:4.2,pattern:'punched',
      entry:'recess',offset:0.3,width:3.5,roof:'solar',trees:'shade',detail:'none',
      form:'solarCourt',sign:'Shin-Etsu MicroSi'}},
  {ids:['jp:sumco'],view:[-9,-100,428],parking:[[109,-162,162,-78],[138,-175,142,-167],[146,-162,170,-123],[-109,-163,-63,-92]],buildings:['98331623','509564695','98331617'],style:'plant',height:13,heading:0.794,
    // Rotated front office shows red cladding, two punched rows and central projecting silver glass bay. Curvature estimated from the photograph.
    approach:[-12.34,30.75,59,83],wall:0xc55a43,glass:0x819ca4,
    front:{part:0,edge:3,ref:'photo',base:0x873a32,trim:0xb34a3b,floors:2,bay:4,pattern:'punched',
      entry:'tower',offset:0,width:13.7,roof:'flat',trees:'shade',detail:'none',
      form:'bow',bands:[[0.35,0.34,0xc8c8bc],[0.72,0.42,0xc4c8c0],[0.95,0.14,0xa94c3a]]}},
  {ids:['jp:sumitomo-chemical'],view:[-27,16,88],parking:[[-65,-7,-65,42]],buildings:['218719353'],style:'flex',height:9.5,heading:-0.965,
    // Rounded entry in peach stucco below almost-black upper glass. Chamfered corner chosen for the broad portal.
    approach:[-54.51,42.42,39,83],wall:0xf3d6bf,glass:0x1c222d,
    front:{part:0,edge:5,ref:'photo',base:0xd3ad94,trim:0xf4d6b9,floors:2,bay:3.1,pattern:'solid',
      entry:'arch',offset:-0.08,width:8.1,roof:'flat',trees:'palm',detail:'none',
      label:[0,0.881,8.51,'#eedccb',0.49],form:'chamfer',sign:'SUMITOMO CHEMICAL',bands:[[0.78,0.08,0x68737d]]}},
  {ids:['co:sunlit'],view:[52,93,276],parking:[[87,-3,133,-3]],buildings:[],style:'plant',height:9.7,heights:[14.1,7.5,6.4,9.1,9.7,5.7],heading:0.71,
    outlines:[
      [[81,18],[121,19],[121,30],[130,30],[130,143],[119,143],[119,139],[76,139],[76,118],[70,118],[70,64],[77,64]],
      [[45,-14],[69,-14],[69,4],[45,4]],
      [[-19,-7],[16,-7],[16,9],[-19,9]],
      [[-15,131],[27,131],[27,177],[-15,177]],
      [[81,144],[119,144],[119,163],[81,163]],
      [[-26,187],[0,187],[0,200],[-26,200]]
    ],
    note:'2026 county aerial south of Alameda Road. Bundled OSM lacks the completed plant.',
    // 7th Ave southeast view. Projecting two-storey south office, east ribbon glazing and south louvers. SUNLIT is on the taller rear wing.
    approach:[108,159,65,82],wall:0xf0f1ef,glass:0x1a242b,
    front:{part:4,edge:2,ref:'photo',base:0x68615e,trim:0xd4d4d1,floors:2,bay:4.6,pattern:'ribbon',
      entry:'blade',offset:-0.17,width:5.8,roof:'flat',trees:'desert',detail:'louvers',
      form:'alameda',sign:'SUNLIT',bands:[[0.41,0.52,0xeeeae6],[0.93,0.16,0xb9bab9]]}},
  {ids:['jp:tokccaz'],view:[10,6,173],parking:[[23,50,72,50]],buildings:['788376460','788376461','791129731'],style:'office',height:12.3,heights:[12.3,6.2,6.2],heading:3.08,
    note:'1 W Deer Valley shared parcel. Individual suite not assigned to a specific wing.',
    // One Deer Valley, north elevation. Left glazed bay, open galleries and two end frames. Rear wings estimated.
    approach:[-32,-35,54,84],wall:0xe1e0da,glass:0x426983,
    front:{part:0,edge:0,ref:'photo',base:0xc1c0b8,trim:0xecebe6,floors:3,bay:8.5,pattern:'ribbon',
      entry:'recess',offset:0,width:7.8,roof:'flat',trees:'shade',detail:'bands',
      form:'galleries'}},
  {ids:['jp:wacom-quartz'],view:[2,-5,88],parking:[[47,0,47,24],[47,30,47,57]],buildings:['952157205'],style:'flex',height:8.5,heading:1.404,
    // East. Cylindrical masonry at left, short recessed entry, red belt and three recessed middle bays.
    approach:[27.66,1.1,44,81],wall:0xc8c8c9,glass:0x36383c,
    front:{part:0,edge:2,ref:'photo',base:0xaaa9a8,trim:0xe5dfda,floors:1,bay:6.3,pattern:'solid',
      entry:'blade',offset:-0.37,width:3.1,roof:'flat',trees:'shade',detail:'none',
      form:'drum',bays:'bewwwbb',bands:[[0.46,0.23,0xa73042]]}},
  {ids:['jp:nrs-casa'],view:[9,68,289],buildings:[],style:'warehouse',height:12,heading:1.411,
    outlines:[
      [[-46,-44],[19,-44],[19,54],[-46,54]],
      [[-70,-35],[-48,-35],[-48,8],[-70,8]],
      [[-69,10],[-48,10],[-48,51],[-69,51]],
      [[64,-38],[88,-38],[88,-1],[64,-1]],
      [[57,76],[79,76],[79,91],[57,91]],
      [[58,94],[80,94],[80,114],[58,114]],
      [[59,162],[77,162],[77,180],[59,180]]
    ],
    note:'Image-traced warehouse group west of Ethington, with detached street-side office.',
    // Detached Ethington office has gray blockwork, black canopy, dark vertical glazing and NRS at the right end. Building assignment estimated from aerial.
    approach:[88,-12.85,47,81],wall:0xb7ab99,glass:0x273033,
    front:{part:3,edge:1,ref:'photo',base:0x887f72,trim:0x454746,floors:1,bay:4.65,pattern:'solid',
      entry:'recess',offset:-0.29,width:3.2,roof:'flat',trees:'desert',detail:'brick',
      plaque:['1799',-0.35,0.731,3.86,'#213842',0.72],label:[0.316,0.731,5.36,'#173779',0.72],form:'nrs',bays:'bewbbwbwb',sign:'NRS',bands:[[0.47,0.19,0x5b5856],[0.92,0.88,0x505355]]}}
];
