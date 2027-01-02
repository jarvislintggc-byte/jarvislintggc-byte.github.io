// 2026 Maricopa County aerials, Phoenix parcel records and catalog photos.
// Coordinates in metres east/south of each catalog pin. No tenant signage
// inferred from a company leasing one suite in a larger building.
export default [
  {ids:['co:cica-huntek'],view:[-3.7,12,102],parking:[[25,-17,25,30]],buildings:['218451549'],style:'warehouse',height:10.5,heading:-0.16,
    // 1654 W Knudsen, county address point on parcel 209-02-063. South façade.
    approach:[-3.7,35.9,52,82],wall:0xc3cfd9,glass:0x435260,
    front:{part:0,edge:7,ref:'photo',base:0x7a8086,trim:0x808893,floors:1,bay:8.8,pattern:'solid',
      entry:'recess',offset:0.31,width:5.1,roof:'step',trees:'shade',detail:'none',
      label:[-0.388,0.84,4.61,'#202832',0.89],form:'salmon',bays:'bbbbbbwwe',sign:'1654',bands:[[0.41,0.08,0x69747d],[0.76,0.09,0x6d7881],[0.9,0.07,0x74818f]]}},
  {ids:['tw:cyh'],view:[0,0,202],buildings:[],style:'warehouse',height:12,heading:1.29,
    // North Valley Industrial Park E. The 185 × 518 ft building is newer than the OSM tile.
    // Full roof from the county image. Suite 140's east-facing entry is approximate.
    outlines:[[[-28,-79],[28,-79],[28,79],[-28,79]]],
    parking:[[33,-55,33,64],[45,-73,45,70],[-24,83,20,83]],
    approach:[28,-66,47,80],wall:0xc5cdd5,glass:0x233344,
    front:{part:0,edge:1,ref:'photo',base:0x808890,trim:0xf7f7f2,floors:1,bay:8.3,pattern:'solid',
      entry:'blade',offset:0.42,width:8,roof:'step',trees:'desert',detail:'piers',
      bays:'wwbbbbbbbbbbbbbbweb',bands:[[0.65,0.22,0x36577c],[0.88,0.5,0x616b74]]}},
  {ids:['tw:genii-ideas'],view:[11,-6,96],buildings:['321399532'],style:'flex',height:5.4,heading:0.28,
    // Gateway Corporate Park 11. Face the south bays around the county points for 1206–1209.
    parking:[[-10,11,36,11],[-16,24,28,24],[0,-26,40,-26]],
    approach:[0,4,28,83],wall:0xe3daca,glass:0x3d4546,
    front:{part:0,edge:4,ref:'photo',base:0x706f6b,trim:0x166496,floors:1,bay:6.1,pattern:'store',
      entry:'recess',offset:-0.205,width:4.6,roof:'flat',trees:'desert',detail:'stone',
      bands:[[0.01,2.44,0x777977]]}},
  {ids:['co:ctci','gov:2'],view:[6,-7,135],parking:[[-57,-64,-57,34],[21,-60,21,-14],[21,-8,21,-2],[-42,52,52,52]],buildings:['918969923'],style:'office',height:10.7,heading:2.344,
    // 22601 N 19th, recessed curved glass in a two-storey concrete surround.
    approach:[1.3,2,42,84],wall:0xd7d4cc,glass:0x527d98,
    front:{part:0,edge:6,ref:'photo',base:0x999692,trim:0xd5d2ca,floors:2,bay:6.2,pattern:'ribbon',
      entry:'frame',offset:0,width:10.7,roof:'flat',trees:'palm',detail:'none',
      form:'lobby',sign:'22601',bands:[[0.37,0.25,0xacaeaa],[0.69,0.23,0xb1b2ae]]}},
  {ids:['jp:kurita'],view:[7,-2,229],parking:[[-67,-95,2,-95],[8,-95,82,-95],[-69,76,85,76]],buildings:['217269770','217269774'],style:'warehouse',height:11,heading:1.734,
    // Pinnacle Peak II east frontage, paired square openings and charcoal finish. Suite estimated.
    approach:[95.38,46.06,61,81],wall:0xc3c7c8,glass:0x303a41,
    front:{part:1,edge:1,ref:'photo',base:0x6f777e,trim:0x8a9298,floors:1,bay:8.1,pattern:'ribbon',
      entry:'recess',offset:-0.3,width:5.8,roof:'flat',trees:'desert',detail:'none',
      form:'squares',bays:'wwebbbw'}},
  {ids:['co:marketech'],view:[-4,23,151],parking:[[26,-32,26,68],[49,-35,49,68]],buildings:['257051532'],style:'flex',height:11.7,heading:2.24,
    // 23040 Building 1 at Vista Bonita. Green coping wraps the northeast entrance only.
    approach:[16,-32,46,83],wall:0xdededb,glass:0x1f3932,
    front:{part:0,edge:1,ref:'photo',base:0x777672,trim:0xd4d7d6,floors:1,bay:7.8,pattern:'ribbon',
      entry:'blade',offset:0.436,width:6.1,roof:'flat',trees:'shade',detail:'none',
      form:'cap',sign:'23040'}},
  {ids:['co:mega-union'],view:[-13,-7,203],parking:[[-70,-67,-70,59],[18,-70,18,-43],[18,-27,18,57]],buildings:['217269773'],style:'flex',height:9,heading:1.22,
    // White panels, low graphite piers and olive belt from suite image. East-facing storefront location estimated.
    approach:[12,-35,30,68],wall:0xe2e6eb,glass:0x253234,
    front:{part:0,edge:1,ref:'photo',base:0x343b43,trim:0x434951,floors:1,bay:7.7,pattern:'store',
      entry:'blade',offset:0.23,width:5.7,roof:'flat',trees:'none',detail:'none',
      label:[0.175,0.562,4.63,'#334143',0.46],bays:'wwbbwwwbbwwbwewwbbww',sign:'MU Aqua',bands:[[0.37,0.78,0x89934e]]}},
  {ids:['jp:organo'],view:[-3,5,188],parking:[[-67,-25,-13,-25],[-7,-25,58,-25]],buildings:['1289412156'],style:'flex',height:7,heading:2.985,
    // Suite photograph of navy ribs, paired doors and white piers. Exact tenant bay uncertain, not the central MEC entrance.
    approach:[-2.83,-7.72,39,81],wall:0xd4d0c6,glass:0x456479,
    front:{part:0,edge:6,ref:'photo',base:0x283748,trim:0xe2e0d7,floors:1,bay:6.2,pattern:'solid',
      entry:'blade',offset:-0.137,width:11.8,roof:'flat',trees:'desert',detail:'none',
      label:[-0.125,0.746,4.91,'#f6f6f7',1.36],form:'fluted',bays:'bbwwbewwbbb',sign:'ORGANO',bands:[[0.41,0.22,0x35485e]]}},
  {ids:['co:rayzher'],parking:[[-17,0,5,16],[-29,11,-20,18],[-13,22,-3,29]],view:[-1,0,88],buildings:['155739345'],style:'flex',height:7,heading:-0.456,
    // Utopia opening photo shows full-height blue glazing beside buff split-face block with a smooth upper course. Southwest approach per corrected parcel.
    approach:[-9.88,11.13,41,81],wall:0xd4bd9e,glass:0x587690,
    front:{part:0,edge:4,ref:'photo',base:0xb29a7e,trim:0xd9c7ad,floors:1,bay:5.2,pattern:'store',
      entry:'blade',offset:0.11,width:6.8,roof:'flat',trees:'shade',detail:'stone',
      form:'corner',bays:'bwbwebb',bands:[[0.65,0.31,0xae9173],[0.7,0.14,0xd3b999]]}},
  {ids:['tw:propersys'],view:[-37,26,439],parking:[[-126,-145,-126,-104],[48,-92,48,83]],buildings:[],style:'warehouse',height:12,heading:-1.76,
    outlines:[[[-115,-144],[-72,-144],[-72,-8],[-115,-8]],[[-114,18],[-72,18],[-72,167],[-114,167]],
      [[-14,-144],[40,-144],[40,196],[-14,196]]],
    // A1 northwest corner band of glass against tall gray fins and pale raised panels. Foreground monument omitted.
    approach:[-115,-133,63,79],wall:0xc8cfd5,glass:0x385b76,
    front:{part:0,edge:3,ref:'photo',base:0x63707b,trim:0x56626d,floors:1,bay:11.3,pattern:'solid',
      entry:'blade',offset:-0.37,width:12,roof:'step',trees:'desert',detail:'fins',
      form:'corner',bays:'ebbbwbbwwbbwbbwbbww'}},
  {ids:['tw:propersys-project'],view:[0,0,271],buildings:[],style:'yard',height:0,heading:.26,lot:[210,161],
    note:'APN 210-07-180, undeveloped land. Factory location unconfirmed.',land:'desert'},
  {ids:['tw:trusval'],view:[-2,-32,214],parking:[[-57,-47,67,-47],[-56,-32,61,-32],[-45,-11,10,-11]],buildings:[],style:'warehouse',height:11,heading:2.982,
    outlines:[[[-83,1],[63,1],[63,51],[-83,51]],[[-68,-115],[79,-115],[79,-53],[-68,-53]]],
    // Building 5 interior of park. White frames and grouped windows based on complex photos. Tenant location not verified.
    approach:[-16.4,1,77,78],wall:0xd6d0c3,glass:0x38607e,
    front:{part:0,edge:0,ref:'photo',base:0x838e92,trim:0xffffff,floors:1,bay:10.4,pattern:'store',
      entry:'frame',offset:0.16,width:13,roof:'step',trees:'desert',detail:'piers',
      bays:'wwbbwwbwewbbww'}},
  {ids:['tw:trusval-scottsdale'],view:[7,-22,199],parking:[[35,-78,35,-22],[17,23,24,17],[30,12,37,6]],buildings:['1164311793'],style:'office',height:13,heading:0.858,
    // Raintree photo shows angular red brick entry fin at the bend, blue continuous windows and paired palms. Projecting apex depth estimated.
    approach:[14.75,0.17,51,83],wall:0xad5d48,glass:0x477ea0,
    front:{part:0,edge:22,ref:'photo',base:0x954e3c,trim:0xac674a,floors:3,bay:4.3,pattern:'ribbon',
      entry:'blade',offset:0.14,width:6.5,roof:'flat',trees:'palm',detail:'brick',
      form:'fin',bands:[[0.31,0.59,0x974d3c],[0.65,0.56,0xa45845],[0.96,0.42,0xb46352]]}},
  {ids:['co:uis'],view:[5,4,269],parking:[[-87,76,-50,76],[61,82,97,82]],buildings:['676415180','676415181'],style:'warehouse',height:10,heading:0.165,
    // Pinnacle Peak frontage of the east block, ochre lintels over tall divided glazing.
    approach:[31.31,74.59,40,81],wall:0xe5e5df,glass:0x263543,
    front:{part:1,edge:18,ref:'photo',base:0xd99e56,trim:0xefeee9,floors:1,bay:5.4,pattern:'store',
      entry:'frame',offset:-0.19,width:7.3,roof:'flat',trees:'desert',detail:'none',
      form:'lintel'}},
  {ids:['tw:wholetech'],view:[3,-8,88],parking:[[-8,29,25,29]],buildings:['875610566'],style:'flex',height:5.82,heading:-0.152,
    // Wholetech office photo at 2868, gray entrance renovation below a standing-seam blue brow.
    approach:[4,14,29,82],wall:0x585962,glass:0x222931,
    front:{part:0,edge:4,ref:'photo',base:0x494951,trim:0x8496ad,floors:1,bay:4.6,pattern:'solid',
      entry:'recess',offset:0.32,width:4.7,roof:'step',trees:'desert',detail:'none',
      form:'standingSeam',sign:'2868'}},
  {ids:['co:yaho-system-technology'],view:[-5,25,88],parking:[[-15,-10,2,-10]],buildings:['298343030'],style:'flex',height:8.35,heading:-1.71,
    // 19601 N Black Canyon Hwy. Two-storey west elevation with exposed aggregate fins, recessed entrance and low planters. Shared office.
    approach:[-17,26,41,84],wall:0xc8bcab,glass:0x332e2c,
    front:{part:0,edge:10,ref:'photo',base:0x948e84,trim:0xbeb5a8,floors:2,bay:7.7,pattern:'ribbon',
      entry:'recess',offset:0.365,width:4.2,roof:'flat',trees:'shade',detail:'bands',
      form:'aggregate'}},
  {ids:['co:yankey'],view:[-5,-8,88],parking:[],buildings:['918969699'],style:'flex',height:8,heading:-0.82,
    // 23275, Building G. Number and four short windows on west, entrance on south. Glass turns the southwest corner.
    approach:[-19,5,37,81],wall:0xb4a995,glass:0x132c36,
    front:{part:0,edge:0,ref:'photo',base:0x948779,trim:0xae9e8a,floors:1,bay:4.75,pattern:'punched',
      entry:'none',offset:0.33,width:4,roof:'step',trees:'desert',detail:'bands',
      form:'wrap',sign:'23275'}},
  {ids:['tw:acme'],view:[-5,-1,118],parking:[[-44,-28,40,-28],[-48,9.6,2,9.1],[-47,29,2,29]],buildings:['846827020'],style:'office',height:8,heading:-0.43,
    // LeCota has a light gray two-level exterior, regular dark punched openings, narrow inset doors and broad low hip roof.
    approach:[-21,3,52,82],wall:0xd1d1cd,glass:0x242933,
    front:{part:0,edge:4,ref:'photo',base:0xa5a6a4,trim:0xeeefed,floors:2,bay:4.1,pattern:'punched',
      entry:'recess',offset:-0.12,width:4.8,roof:'hip',trees:'shade',detail:'none',
      form:'lecota'}}
];
