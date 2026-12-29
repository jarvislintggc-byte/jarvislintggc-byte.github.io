// In directory order. Building IDs follow the local OSM snapshot. The site
// photos in the catalog supply facade finishes. Heights and headings are
// visual estimates, cross-checked against Maricopa Assessor Aerials2026.
export default [
  {ids:['jp:azbil'],view:[55,28,151],parking:[[26,3,26,32],[1,-36,44,-48]],buildings:['304347183'],style:'flex',height:5.64,heading:-1.61,
    // 9033 N 24th Ave, Building 10. Warm gray stepped parapet, left blank panel and shallow reveals on the right. Suite limits unknown.
    approach:[35,17,39,83],wall:0xa59889,glass:0x252932,
    front:{part:0,edge:12,ref:'photo',base:0x867968,trim:0xae9f90,floors:1,bay:6.3,pattern:'store',
      entry:'recess',offset:-0.1,width:4.7,roof:'step',trees:'shade',detail:'none',
      form:'reveals',sign:'9033'}},
  {ids:['tw:brillian'],view:[18,15,88],parking:[[-5,-25,97,-25],[-21,-17,-21,1],[-21,9,-21,27]],buildings:['875372091'],style:'flex',height:6.2,heading:-1.733,
    // 20801. White parapet over two shallow openings between salmon returns. Parked cars and two trees in front.
    approach:[-11.35,5.06,53,81],wall:0xf4f2ee,glass:0x363641,
    front:{part:0,edge:0,ref:'photo',base:0xc78264,trim:0xd58b69,floors:1,bay:6,pattern:'store',
      entry:'arch',offset:-0.27,width:8,roof:'flat',trees:'shade',detail:'piers',
      form:'paired',bays:'bewwbwwwb'}},
  {ids:['jp:fm-magnolia'],view:[-2,12,164],parking:[[-78,-47,-78,42],[77,-50,77,45],[-44,-40,-9,-40,1],[6,-40,46,-40,1]],buildings:['210917853'],style:'plant',height:10.3,heading:3.05,
    // FM Magnolia image shows pale tilt-up panels with darker lower half, sparse blue window stacks and thin roof trim. Portal near covered parking estimated.
    approach:[-2,-26,78,81],wall:0xd9d7d1,glass:0x548099,
    front:{part:0,edge:1,ref:'photo',base:0xb3b2ab,trim:0x777f84,floors:2,bay:7.45,pattern:'punched',
      entry:'frame',offset:0.04,width:4.8,roof:'flat',trees:'shade',detail:'piers',
      label:[-0.125,0.919,10.28,'#75271d',0.77],form:'carport',bays:'bbbbbwbewbbbbb',sign:'FM INDUSTRIES, INC.',bands:[[0.96,0.19,0x515961]]}},
  {ids:['jp:fm-riverpoint'],view:[1,-1,205],parking:[[-26,-46,-60,37],[52,18,57,5],[59,-2,64,-15]],buildings:['158948728'],style:'plant',height:11.5,heading:1.039,
    note:'Existing Riverpoint shell, curved approach to the east. Fit-out in progress.',
    // Riverpoint tan entrance colonnade, deep vertical recesses, upper blue windows and dark crown. Existing shell only.
    approach:[43.09,-4.11,45,83],wall:0xdbbe96,glass:0x315872,
    front:{part:0,edge:6,ref:'photo',base:0xc4ac8b,trim:0xd4bb98,floors:2,bay:4.25,pattern:'punched',
      entry:'recess',offset:0,width:7.9,roof:'flat',trees:'shade',detail:'piers',
      form:'colonnade',bands:[[0.9,0.48,0x4f5154]]}},
  {ids:['jp:fm-roosevelt'],view:[-1,-7,88],parking:[[-35,-25,-35,13],[-17,23,-5,23],[3,24,16,24]],buildings:['1228349785'],style:'plant',height:8,heading:0.765,
    // Roosevelt. South entrance by buff masonry, recessed canopy and layered beds. Trees obscure part of the door.
    approach:[-0.7,11.54,43,81],wall:0xb6a08d,glass:0x3e4542,
    front:{part:0,edge:3,ref:'photo',base:0x958272,trim:0xdec3ad,floors:1,bay:6,pattern:'solid',
      entry:'porch',offset:-0.28,width:7.9,roof:'step',trees:'shade',detail:'stone',
      form:'beds'}},
  {ids:['jp:fm-broadway'],view:[-12,10,103],parking:[[-41,-32,-41,42],[14,-25,14,42]],buildings:['34766805'],style:'flex',height:8.5,heading:0.74,
    // Broadway. White horizontal bands turning the southeast corner, paired columns and deep ribbon glazing.
    approach:[2,49,42,80],wall:0xebe7dc,glass:0x253440,
    front:{part:0,edge:4,ref:'photo',base:0x8f8075,trim:0xf4f3ef,floors:2,bay:6.2,pattern:'ribbon',
      entry:'blade',offset:0.324,width:13,roof:'flat',trees:'shade',detail:'none',
      form:'curve',bands:[[0.47,1.54,0xebe7dc],[0.89,0.14,0xab9c8c]]}},
  {ids:['tw:kainova'],view:[0,0,271],buildings:[],style:'yard',height:0,heading:0,
    note:'Residential registration only. No business exterior or visitor entrance.'},
  {ids:['co:gudeng'],view:[8,-2,96],parking:[[-23,-36,32,-36],[-37,35,-7,35],[1,35,31,35]],buildings:['842270341'],style:'flex',height:7.5,heading:-0.154,
    // 5260. Blue lettering above the left of two charcoal canopies. Wide blank center piers.
    approach:[-3.09,23.75,60,81],wall:0xeaece8,glass:0x243b47,
    front:{part:0,edge:2,ref:'photo',base:0x7592a2,trim:0x554c49,floors:1,bay:6.7,pattern:'store',
      entry:'blade',offset:-0.25,width:12,roof:'flat',trees:'shade',detail:'awnings',
      label:[-0.25,0.84,8.5,'#194273',0.61],form:'paired',bays:'bbwewwbbwwwwbb',sign:'Gudeng TAIWAN',bands:[[0.48,0.53,0x514b4b]]}},
  {ids:['jp:ibiden'],view:[3,7,88],parking:[[-33,42,-27,42],[-21,42,-6,42],[0,42,26,42],[-18,80,25,80]],buildings:[],style:'office',height:9,heading:0,
    note:'2727 W Frye, south of Frye and west of Benson. County aerial trace of the missing L-shaped office roof.',
    outlines:[[[-29,-7],[-23,-7],[-23,-10],[22,-10],[22,-8],[34,-8],[34,23],[11,23],[11,14],[-29,14]]],
    // Frye courtyard approach, warm two-storey stepped mass, turquoise ribbon glazing and pale stone portal to the right.
    approach:[-3.27,14,46,83],wall:0xb68e6b,glass:0x14748a,
    front:{part:0,edge:8,ref:'photo',base:0x89644b,trim:0xe3cdb3,floors:2,bay:5,pattern:'ribbon',
      entry:'recess',offset:0.28,width:4.4,roof:'step',trees:'shade',detail:'stone',
      form:'beds',bands:[[0.47,1.05,0xac8769]]}},
  {ids:['jp:mcam'],view:[-2,-10,161],parking:[[-51,-40,-51,-13],[-51,5,-51,32],[47,-73,47,43]],buildings:['847276880'],style:'plant',height:10.6,heading:-1.82,
    // 1705. West office inside the notch, pale fins and two rows of blue glass. South wall is loading, not the entrance.
    approach:[-35,-5,58,80],wall:0xe8e7e2,glass:0x175982,
    front:{part:0,edge:0,ref:'photo',base:0x283746,trim:0xc3c8cd,floors:2,bay:6.4,pattern:'solid',
      entry:'frame',offset:0,width:7.2,roof:'step',trees:'palm',detail:'none',
      label:[0,0.796,7.85,'#f8f9f9',1.85],form:'spandrel',sign:'MITSUBISHI CHEMICAL ADVANCED MATERIALS'}},
  {ids:['tw:nanya-pcb'],view:[-4,-5,88],parking:[[10,-14,16,-1]],buildings:['986407711'],style:'office',height:4.22,heading:2.84,
    // McNair street side, stepped retaining beds and low brick wing. Suite entrance not visible.
    approach:[-4,-14,38,82],wall:0xa56c55,glass:0x382d30,
    front:{part:0,edge:0,ref:'photo',base:0x8a7365,trim:0xc6b5a4,floors:1,bay:4.2,pattern:'punched',
      entry:'none',offset:-0.09,width:4.2,roof:'hip',trees:'shade',detail:'brick',
      form:'terrace'}},
  {ids:['jp:nidec-sv-probe'],view:[-46,157,401],parking:[[-29,129,-20,165]],buildings:['959034205'],style:'flex',height:7.8,heading:2.058,
    note:'Desert Vista Commerce Center, north building C facing Hardy Drive. Pin is at the intersection, not on the building.',
    // Hardy. White supports on the corner, low windows under a deep orange belt and charcoal parapet.
    approach:[-28.03,161.54,61,81],wall:0xe6e7e5,glass:0x273e41,
    front:{part:0,edge:5,ref:'photo',base:0xe3e3e1,trim:0x686c6e,floors:1,bay:5.4,pattern:'punched',
      entry:'porch',offset:-0.32,width:10.3,roof:'step',trees:'palm',detail:'none',
      form:'colonnade',bands:[[0.59,1.6,0xdc8f5c],[0.93,0.19,0x696c70]]}},
  {ids:['tw:panjit'],view:[2,-2,88],parking:[[39,-16,39,25]],buildings:['774896512'],style:'flex',height:6.8,heading:-0.164,
    // Hohokam. Gray block, lime band and palms by the drive. Address is on the roadside monument.
    approach:[2,26.63,39,81],wall:0xa7aaab,glass:0x2f4048,
    front:{part:0,edge:9,ref:'photo',base:0x52585a,trim:0x41484d,floors:1,bay:5.4,pattern:'solid',
      entry:'none',offset:0.29,width:5.5,roof:'step',trees:'palm',detail:'bands',
      bands:[[0.556,1.522,0x45494c],[0.773,1.09,0xbfd325]]}},
  {ids:['jp:renesas-chandler'],view:[-8,72,177],parking:[[-20,-70,-20,12,1],[0,-70,0,12,1],[35,-67,35,13]],buildings:['982089328'],style:'office',height:13.5,heading:-0.141,
    // Ray Road. Left Renesas lettering, broad white bands and three-storey glazed slot under a curved crown.
    approach:[-31.96,95.8,53,83],wall:0xf6f5ef,glass:0x346480,
    front:{part:0,edge:30,ref:'photo',base:0x76736c,trim:0xf6f5ef,floors:3,bay:5.15,pattern:'ribbon',
      entry:'none',offset:0,width:7.4,roof:'flat',trees:'desert',detail:'none',
      plaque:['3100',0.42,0.955,3.87,'#29343c',1.34],label:[-0.291,0.955,6.3,'#354594',1.34],form:'crown',sign:'RENESAS',bands:[[0.33,1.2,0xf5f4ef],[0.62,1.18,0xf5f4ef],[0.9,1.7,0xf5f4ef]]}},
  {ids:['jp:renesas-tempe'],view:[6,-80,197],parking:[[-75,-99,-75,-42],[-75,-36,-75,-21],[-50,30,38,30,1],[26,-40,39,-40],[47,-40,60,-40]],buildings:['224240586'],style:'flex',height:7.2,heading:0,
    // 1140. Pale parapet above charcoal course, narrow banks and a blue glazed corner. Southern parking canopies.
    approach:[43,-50,29,79],wall:0xac9c89,glass:0x254158,
    front:{part:0,edge:6,ref:'photo',base:0xe9e7df,trim:0x54565b,floors:1,bay:6,pattern:'punched',
      entry:'recess',offset:0.27,width:6.8,roof:'step',trees:'shade',detail:'bands',
      plaque:['Renesas',-0.328,0.89,5.21,'#223575',0.54],label:[0.38,0.89,3.8,'#223449',0.54],form:'tempe',sign:'1140',bands:[[0.73,0.86,0x525255],[0.9,1.3,0xebece9]]}},
  {ids:['jp:shinko'],view:[12,11,123],parking:[[-43,-58,-43,-13],[-43,-8,-43,40],[30,-75,55,-75,1]],buildings:['28754722'],style:'office',height:9.6,heading:-1.4,
    // Agave west lot photo shows staggered beige planes, recessed teal glass link, large grouped upper windows and low hedges.
    approach:[-24.24,10.63,48,83],wall:0xe5d6c9,glass:0x5b8982,
    front:{part:0,edge:21,ref:'photo',base:0xc5b7aa,trim:0xeae0d5,floors:2,bay:7.4,pattern:'ribbon',
      entry:'recess',offset:-0.29,width:5.2,roof:'step',trees:'desert',detail:'bands',
      form:'corner',bands:[[0.45,1.14,0xe8dfd6],[0.94,0.49,0xeee3d8]]}},
  {ids:['jp:smc'],view:[-36,-6,201],parking:[[-102,-38,-42,-38],[25,-23,-1,-30],[-9,-32,-35,-39]],buildings:['219786810'],style:'flex',height:8.6,heading:2.727,
    // Building 7, north face. Suite 73 visible by narrow awning. Adjacent bay assignment estimated.
    approach:[-8.42,-18.5,65,73],wall:0xe9e7dd,glass:0x4b4338,
    front:{part:0,edge:3,ref:'photo',base:0xb69c81,trim:0x564742,floors:1,bay:7.6,pattern:'store',
      entry:'blade',offset:0.29,width:6,roof:'step',trees:'shade',detail:'awnings',
      bays:'wwbbwwewbbwwwbbw',bands:[[0.34,1.12,0xc1a075]]}},
  {ids:['jp:tocalo'],view:[-2,-3,127],parking:[[31,-42,31,-5],[31,1,31,28]],buildings:['925406561'],style:'plant',height:10.2,heading:1.407,
    // 56th Street photo shows a single long pale box with framed shops at ends and center, regular rooftop units and a shaded parking edge.
    approach:[13.27,-3.39,73,81],wall:0xedece6,glass:0x35464c,
    front:{part:0,edge:2,ref:'photo',base:0xb6b1a6,trim:0xddd8cf,floors:1,bay:6.53,pattern:'store',
      entry:'blade',offset:0,width:10,roof:'plant',trees:'shade',detail:'piers',
      bays:'wwbbbwwewwbbbww'}},
  {ids:['jp:yamaichi'],view:[0,17,147],parking:[[-38,56,-32,56],[-26,56,43,56]],buildings:['925406565'],style:'flex',height:8.2,heading:-0.159,
    // Erie Street stepped white corner with blue Yamaichi lettering, three thin gray reveals and low dark storefronts.
    approach:[35.12,37.72,63,81],wall:0xeeeeea,glass:0x2b363a,
    front:{part:0,edge:2,ref:'photo',base:0xb4afa3,trim:0xf7f7f4,floors:1,bay:9.25,pattern:'store',
      entry:'recess',offset:0.37,width:8.8,roof:'step',trees:'shade',detail:'bands',
      label:[0.375,0.806,7.1,'#054474',1.75],form:'portalSign',bays:'wwbbwbbwwbew',sign:'YAMAICHI',bands:[[0.36,0.12,0x908f8a],[0.48,0.12,0x908f8a],[0.6,0.12,0x908f8a]]}},
  {ids:['tw:wpg'],view:[-4,0,94],parking:[[40,-22,40,12],[72,-18,72,2,1],[9,-28,-11,-28],[-19,-28,-40,-28]],buildings:['1125504589'],style:'office',height:23.5,heading:2.983,
    // Playa del Norte photo shows three blue glass levels over twin pale parking bands and a glazed base. Open podium gaps and dark wrap estimated.
    approach:[-15.33,-17.72,93,83],wall:0xbfc2c6,glass:0x48779a,
    front:{part:0,edge:0,ref:'photo',base:0xd3d5d5,trim:0x2b3b52,floors:6,bay:2.5,pattern:'curtain',
      entry:'recess',offset:0.31,width:7.1,roof:'screen',trees:'desert',detail:'bands',
      label:[0.437,0.29,4,'#203149',2.01],form:'podium',sign:'999',bands:[[0.19,1.2,0xd7d5d3],[0.34,1.17,0xd2d0ce],[0.5,0.46,0xadb5bf]]}},
  {ids:['jp:nx-mesa'],view:[-16,-31,130],parking:[[-85,-48,-85,8]],buildings:['1468641995'],style:'warehouse',height:12.5,heading:-2.949,
    // Mesa entrance tower carries Nippon Express lettering below an open metal brow. Three tall blue panes and tan face.
    approach:[-59.42,-58.49,49,81],wall:0xdedcd5,glass:0x225169,
    front:{part:0,edge:0,ref:'photo',base:0xd5b78d,trim:0xeee8df,floors:1,bay:4.6,pattern:'solid',
      entry:'blade',offset:0,width:9,roof:'step',trees:'palm',detail:'none',
      label:[0,0.918,7.7,'#284538',1.83],form:'brow',bays:'beb',sign:'NIPPON EXPRESS'}},
  {ids:['jp:nrs-phoenix'],view:[20,9,88],parking:[[-56,-20,-36,48],[-28,-27,-7,36]],buildings:['220175467'],style:'office',height:10.5,heading:-0.4,
    // VIVO glazed corner with silver sunshades, deep floor band and 4650 parapet. Monument tenants excluded.
    approach:[19,35,46,81],wall:0xe3d7c5,glass:0x265277,
    front:{part:0,edge:10,ref:'photo',base:0xa39480,trim:0xbac3c8,floors:2,bay:4.15,pattern:'curtain',
      entry:'blade',offset:-0.32,width:6.1,roof:'step',trees:'shade',detail:'awnings',
      label:[0.29,0.97,3.61,'#1a273c',0.51],form:'visor',sign:'4650',bands:[[0.46,0.97,0xd7c8af],[0.87,0.25,0x9ba5a8]]}},
  {ids:['co:wan-hai-lines'],view:[6,-9,121],parking:[[-48,-133,-48,-74],[-25,-73,22,-73],[47,-8,37,-18],[32,-24,22,-34]],buildings:['341331517'],style:'office',height:9.7,heading:2.482,
    // Perimeter Center photo shows dark vertical glazing, ribbed taupe columns, deep canopy and pale balcony. Entry assigned to diagonal facing the arrival court.
    approach:[22.22,-9.39,39,83],wall:0xa39388,glass:0x263848,
    front:{part:0,edge:17,ref:'photo',base:0x8a776d,trim:0x665751,floors:2,bay:3.1,pattern:'punched',
      entry:'blade',offset:-0.09,width:8.2,roof:'step',trees:'shade',detail:'none',
      label:[-0.387,0.436,2.67,'#eaeaea',2.94],form:'balcony',sign:'17200',bands:[[0.52,0.56,0xe8e6df]]}}
];
