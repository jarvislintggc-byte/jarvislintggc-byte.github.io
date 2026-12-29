// Equipment and process support, ordered by the semiconductor directory.
// Buildings reference the bundled OSM snapshot. Heights are visual estimates
// in metres. Angles face the visitor approach, clockwise from map south to east.
// Aerial reference: Maricopa County Assessor Aerials2026. Street colours are
// sampled visually from the corresponding catalogue exterior where available.
export default [
  {ids:['co:allied-supreme'],view:[0,0,271],buildings:[],style:'yard',height:0,heading:-1.3,
    note:'Queen Creek contact address in a residential block. No identifiable industrial building.'},
  {ids:['tw:chroma'],view:[-9,-10,88],parking:[[-27,-37,35,-37]],buildings:['827973868'],style:'flex',height:6.8,heading:-0.24,
    // Nevada Street west corner, white mullions over blue glass and paired coral bands.
    approach:[-14,-1.2,35,80],wall:0xb7a99a,glass:0x2e4a6a,
    front:{part:0,edge:4,ref:'photo',base:0x978778,trim:0xeeebe5,floors:1,bay:5.8,pattern:'solid',
      entry:'frame',offset:-0.394,width:7,roof:'flat',trees:'shade',detail:'none',
      form:'corner',bays:'ewbbwbb',bands:[[0.41,0.5,0xbd705b],[0.59,0.4,0xc17d68]]}},
  {ids:['co:cica-huntek'],view:[-155,-36,390],parking:[[-103,-65,-103,-18]],buildings:['218451549'],style:'warehouse',height:10.5,heading:-0.16,
    note:'1654 W Knudsen façade photo and broker location 33.6942, -112.0970, west of the catalog pin.',
    // 1654. Upper left numerals, blue-gray reveals and salmon portal at right.
    approach:[-155,-12,52,82],wall:0xc3cfd9,glass:0x435260,
    front:{part:0,edge:7,ref:'photo',base:0x7a8086,trim:0x808893,floors:1,bay:8.8,pattern:'solid',
      entry:'recess',offset:0.31,width:5.1,roof:'step',trees:'shade',detail:'none',
      label:[-0.388,0.84,4.61,'#202832',0.89],form:'salmon',bays:'bbbbbbwwe',sign:'1654',bands:[[0.41,0.08,0x69747d],[0.76,0.09,0x6d7881],[0.9,0.07,0x74818f]]}},
  {ids:['jp:cleanpart'],view:[-28,-15,88],parking:[[28,-147,28,-98]],buildings:['218719346'],style:'plant',height:7.8,heading:-0.183,
    // Cleanpart occupies the left recess on University Drive. The center pier has two slots.
    approach:[-42.73,3.5,39,81],wall:0xf1f0ed,glass:0x303437,
    front:{part:0,edge:13,ref:'photo',base:0xc1bcb4,trim:0x50585a,floors:1,bay:3.7,pattern:'solid',
      entry:'frame',offset:0,width:12,roof:'step',trees:'palm',detail:'none',
      form:'twin',sign:'cleanpart',bands:[[0.31,0.38,0x7a7c79]]}},
  {ids:['jp:daifuku'],view:[-5,-14,174],parking:[[-67,-70,-67,42,1]],buildings:['221346735','221346736','221346732','221346734'],
    style:'office',height:8.4,heading:-1.48,
    // 7406 is the northwest building. Paired white cores and silver-gray eaves on west, covered parking.
    approach:[-52,-51,66,82],wall:0xedeeed,glass:0x333a40,
    front:{part:3,edge:9,ref:'photo',base:0xe6e7e6,trim:0xd6d7d6,floors:2,bay:6.7,pattern:'ribbon',
      entry:'blade',offset:-0.21,width:3.1,roof:'flat',trees:'palm',detail:'none',
      plaque:['7406',0.885,0.887,4.93,'#263340',1.97],label:[-0.876,0.887,5.32,'#263340',1.97],form:'core',bays:'wwewwww',sign:'7406',bands:[[0.76,1.26,0x9c9d94],[0.95,0.21,0xe1e0da]]}},
  {ids:['jp:disco'],view:[-15,14,111],parking:[[15,-32,15,47],[-30,67,17,67],[-52,-8,-52,10],[-52,18,-52,36]],buildings:['977665646'],style:'office',height:12.6,heading:-1.68,
    // Spectrum Boulevard central projecting bay, blue glazing and pale strong piers, approximated high shade frame.
    approach:[-38,14,58,82],wall:0xe9e3d9,glass:0x164969,
    front:{part:0,edge:28,ref:'photo',base:0xc7b7a0,trim:0xe7ebeb,floors:3,bay:6.5,pattern:'ribbon',
      entry:'frame',offset:0,width:10.7,roof:'step',trees:'palm',detail:'fins',
      form:'trellis',bands:[[0.31,0.52,0xdddeda],[0.61,0.62,0xe1e1dc]]}},
  {ids:['jp:ebara','tw:hermes','jp:screen-2','jp:shi-material'],view:[4,2,222],parking:[[30,-55,34,-16],[35,-7,36,2],[37,8,38,17]],buildings:['1534004333'],
    style:'flex',height:9.6,heading:1.535,
    note:'Shared 2453 W Parkside Ln warehouse, catalog aerial and Hermes frontage photograph.',
    // Parkside shared warehouse photograph shows rose masonry, narrow blue-grey stripes, grouped dark bays and raised glazed corner. Tenant boundaries unknown.
    approach:[17.46,-48.59,70,81],wall:0xd3a18d,glass:0x302b2b,
    front:{part:0,edge:2,ref:'photo',base:0xbc8b7a,trim:0xc6937f,floors:1,bay:7.68,pattern:'punched',
      entry:'recess',offset:0.33,width:7.5,roof:'step',trees:'desert',detail:'bands',
      bays:'wbbwbbwbbwwwbbwbbwewbw',bands:[[0.46,0.18,0x536983],[0.76,0.18,0x526a89]]}},
  {ids:['tw:er-engineering'],view:[-26,12,79],buildings:['590314493'],style:'office',height:22,
    heading:-1.535,pitch:86,aim:10.8,pinHeight:34,
    load:()=>import('./alexander.mjs?v=places-5')},
  {ids:['jp:gigaphoton'],view:[2,-1,88],parking:[[-20,18,75,18]],buildings:['875372095'],style:'flex',height:5.7,heading:-0.32,
    // South arcade at 20809 N 19th. Suite division within the row is uncertain.
    approach:[-9,10.94,29,82],wall:0xf1f0e9,glass:0x35353e,
    front:{part:0,edge:3,ref:'photo',base:0xc6b7a8,trim:0xdfd7c9,floors:1,bay:7.7,pattern:'store',
      entry:'recess',offset:-0.21,width:5.4,roof:'flat',trees:'desert',detail:'none',
      form:'arcade'}},
  {ids:['jp:hitachi'],view:[9,-7,113],parking:[[-45,-48,-45,3],[-92,-38,-70,-38,1],[-92,-3,-70,-3,1],[26,9,13,-4],[8,-10,-5,-23]],buildings:['267234389'],style:'office',height:12.8,heading:2.492,
    // Northsight courtyard photo places a nested portal at the diagonal inner corner between sand-colored wings, green ribbon glass and tall date palms.
    approach:[-0.93,4.06,51,83],wall:0xdeceb5,glass:0x486f68,
    front:{part:0,edge:8,ref:'photo',base:0xbaa995,trim:0xc9b69d,floors:3,bay:7.2,pattern:'ribbon',
      entry:'frame',offset:0,width:7.9,roof:'flat',trees:'palm',detail:'piers',
      form:'portal',bands:[[0.38,0.16,0xc3ae95],[0.68,0.16,0xc5b199],[0.97,0.25,0xeadbc5]]}},
  {ids:['jp:horiba'],view:[8,4,88],parking:[[35,-8,35,72],[-65,8,-38,16]],buildings:['1317784331'],style:'flex',height:5.65,heading:-2.066,
    // West side at 1515 W University, deep red fascia and square posts. Lobby bay estimated.
    approach:[-10.06,10.84,39,81],wall:0xe4e5e3,glass:0x282d34,
    front:{part:0,edge:0,ref:'photo',base:0xaa5651,trim:0xe6e7e4,floors:1,bay:4.2,pattern:'store',
      entry:'blade',offset:-0.16,width:4.6,roof:'flat',trees:'shade',detail:'none',
      form:'veranda'}},
  {ids:['jp:kokusai'],view:[3,0,185],parking:[[-58,30,60,30]],buildings:['1062474819'],style:'warehouse',height:11,heading:1.62,
    // Glen Harbor east elevation, number at the south corner, red service door and narrow slots.
    approach:[75.24,0.4,55,81],wall:0xefefeb,glass:0x2c3433,
    front:{part:0,edge:2,ref:'photo',base:0xd6d4ce,trim:0x87867f,floors:1,bay:8.8,pattern:'solid',
      entry:'blade',offset:0.08,width:2.25,roof:'flat',trees:'desert',detail:'none',
      form:'slot',bays:'wbbbbeb',sign:'7220'}},
  {ids:['jp:kokusai-2'],view:[8,-7,88],parking:[[-35,-53,-31,-42],[-23,-30,-19,-20],[-16,-13,-11,-4]],buildings:['103863576'],style:'flex',height:6.4,heading:-0.975,
    // Building 6 pale blockwork, dark ground level windows, narrow projecting shades and address digits. Position estimated.
    approach:[-4.99,-16.5,40,81],wall:0xcdbba6,glass:0x282829,
    front:{part:0,edge:7,ref:'photo',base:0x8a775e,trim:0x726555,floors:1,bay:5.6,pattern:'punched',
      entry:'blade',offset:-0.3,width:4.6,roof:'step',trees:'desert',detail:'none',
      label:[0.39,0.81,3.4],bays:'bwewbbw',sign:'34406',bands:[[0.18,0.12,0xb6a286],[0.88,0.09,0x887460]]}},
  {ids:['jp:lasertec'],view:[2,-4,167],parking:[[-55,-83,-103,-78],[48,2,60,0],[66,-1,80,-4],[86,-5,98,-7],[55,50,61,49],[67,47,80,45],[86,43,98,41],[-85,-28,-73,53,1],[-47,-33,-35,48,1]],buildings:['1203925226'],style:'office',height:13.2,heading:1.327,
    // Norterra West photo shows white lower floors, gray top level with 25800, cobalt glass corners and elevated roof screen. Approach inferred on east wing.
    approach:[29.41,26.25,72,83],wall:0xe3e3dd,glass:0x246f94,
    front:{part:0,edge:2,ref:'photo',base:0xa9a8a7,trim:0x74777a,floors:3,bay:5.7,pattern:'punched',
      entry:'none',offset:-0.34,width:7,roof:'screen',trees:'desert',detail:'bands',
      label:[-0.217,0.878,4.92,'#eaf0f4',0.47],form:'clerestory',sign:'25800',bands:[[0.31,0.36,0xc8c8c2],[0.64,0.29,0xf5f3ec],[0.96,0.31,0x656568]]}},
  {ids:['tw:ma-tek'],view:[0,2,191],parking:[[-65,-30,-38,-30],[-32,-30,57,-30]],buildings:['788376462'],style:'flex',height:8.3,heading:-2.89,
    // Deer Valley Road elevation, stepped gray planes and rust metal sunshades.
    approach:[0,-13.9,46,81],wall:0xdddeda,glass:0x43515c,
    front:{part:0,edge:1,ref:'photo',base:0x76808a,trim:0xe0e0df,floors:1,bay:6.2,pattern:'store',
      entry:'tower',offset:0,width:7.7,roof:'step',trees:'desert',detail:'none',
      form:'canopies'}},
  {ids:['jp:muratec'],view:[18,-3,169],parking:[[15,-69,15,-2],[37,12,75,12]],buildings:['591431025'],style:'flex',height:9,heading:2.265,
    // Benson bend facing the basin. Blue corner glazing is visible, suite 9 is obscured.
    approach:[-7.47,-8.18,39,81],wall:0xd6b99b,glass:0x345e75,
    front:{part:0,edge:5,ref:'photo',base:0xab896e,trim:0xbfa183,floors:1,bay:3.4,pattern:'punched',
      entry:'recess',offset:0.05,width:5.5,roof:'flat',trees:'shade',detail:'none',
      form:'bend',bands:[[0.91,0.38,0xe0cdb8]]}},
  {ids:['jp:pentagon-2'],view:[19,31,113],parking:[[-40,3,-48,37]],buildings:['314681597'],style:'office',height:9.7,heading:-3.114,
    note:'Workpliciti glass entrance on the south building. North structure is parking.',
    // Workpliciti recessed inner elbow, reflective cobalt curtain wall, pale fine framing and palms. Sign on adjacent wing omitted.
    approach:[27.51,26.36,39,83],wall:0x21416a,glass:0x1c629c,
    front:{part:0,edge:3,ref:'photo',base:0x9bb6c3,trim:0xd3e4ef,floors:2,bay:2.05,pattern:'curtain',
      entry:'recess',offset:0,width:4.7,roof:'screen',trees:'palm',detail:'bands',
      form:'court',bands:[[0.38,0.1,0xc3d5e0],[0.54,0.12,0xb6ccda],[0.83,0.08,0xbbc8d5]]}},
  {ids:['jp:pentagon'],view:[0,4,251],parking:[[-23,117,20,117]],buildings:['1239718361'],style:'warehouse',height:12.2,heading:0.433,
    // View 202 photo shows slate corner bays with vertical glazing, charcoal canopy and two gray stripes. South end selected by visitor parking.
    approach:[6,101,61,81],wall:0xe2e6e9,glass:0x304860,
    front:{part:0,edge:2,ref:'photo',base:0x7b8791,trim:0x77889a,floors:2,bay:3.45,pattern:'punched',
      entry:'blade',offset:0.08,width:6.1,roof:'flat',trees:'palm',detail:'none',
      form:'slate',bays:'bbbbbbbewwwwww',bands:[[0.57,0.28,0x778da1],[0.71,0.29,0x8195a5]]}},
  {ids:['jp:screen'],view:[11,-20,329],parking:[[-107,-52,15,-52],[64,-67,130,-59]],buildings:['664970119'],style:'warehouse',height:12.5,heading:-2.969,
    // Stepped north frontage toward Germann Road. Eastmost raised bay faces the street. South apron shows loading docks.
    approach:[123.03,-32.97,49,81],wall:0xd7e0e8,glass:0x28485c,
    front:{part:0,edge:14,ref:'photo',base:0x828e9e,trim:0xf2f3ed,floors:1,bay:10.4,pattern:'store',
      entry:'blade',offset:-0.18,width:6.2,roof:'step',trees:'shade',detail:'piers',
      label:[-0.34,0.86,4.6],bays:'wwbebww',sign:'1725',bands:[[0.42,2.3,0xa3b5c5],[0.33,0.64,0xc0cfdb]]}},
  {ids:['jp:teikoku'],view:[10,-8,93],parking:[[-22,-72,-22,-153],[22,-177,22,-73]],buildings:['495224380'],style:'office',height:16.4,heading:0.154,
    // 40th Street. Four storeys, blue mirrored wings, white double-pitched canopy and colonnade. Estimated height.
    approach:[9.46,4.95,65,83],wall:0xebe9e4,glass:0x285479,
    front:{part:0,edge:17,ref:'photo',base:0x454750,trim:0xeeeae1,floors:4,bay:3.65,pattern:'curtain',
      entry:'porch',offset:0,width:9.2,roof:'flat',trees:'none',detail:'none',
      form:'portico',bands:[[0.26,0.74,0xf0eee6],[0.97,0.12,0x27303a]]}},
  {ids:['jp:tesec'],view:[-2,0,88],parking:[[-35,28,40,28,1]],buildings:['308438266'],style:'flex',height:6.2,heading:3.08,
    // Acoma north court. Two gray sloped hoods above a light gray wall and small windows. Suite 2 not distinguishable.
    approach:[3,1,48,81],wall:0xdedfdd,glass:0x343436,
    front:{part:0,edge:7,ref:'photo',base:0xa9aaa9,trim:0x68686a,floors:1,bay:6.55,pattern:'punched',
      entry:'porch',offset:-0.25,width:7.2,roof:'flat',trees:'desert',detail:'none',
      form:'hood',bands:[[0.76,0.4,0x979898],[0.9,0.15,0x787979]]}},
  {ids:['jp:tel'],view:[34,50,162],parking:[[-18,110,3,110],[9,110,59,110],[39,57,64,57]],buildings:['518213796'],style:'office',height:7.1,heading:-2.46,
    // TEL branch photo, ribbed brown piers and charcoal brows. Exact bay within the wing estimated.
    approach:[-4.6,44.4,42,81],wall:0xa58669,glass:0x334e55,
    front:{part:0,edge:2,ref:'photo',base:0x463c39,trim:0x795844,floors:1,bay:6.9,pattern:'store',
      entry:'blade',offset:-0.14,width:6,roof:'flat',trees:'desert',detail:'none',
      form:'ribs',sign:'TEL'}},
  {ids:['jp:tel-2'],view:[-12,5,222],parking:[[-42,-49,-42,45],[38,-72,38,30]],buildings:['257380298'],style:'office',height:9.3,heading:-1.44,
    // 23751, west entrance. Deep blue projecting center and green reflective ribbons either side.
    approach:[-34,5,75,81],wall:0xdbe1e5,glass:0x436468,
    front:{part:0,edge:3,ref:'photo',base:0xacb4b7,trim:0x29364a,floors:2,bay:7.4,pattern:'ribbon',
      entry:'frame',offset:0,width:8.5,roof:'step',trees:'palm',detail:'none',
      label:[0.084,0.81,6.1,'#ffffff',1.62],form:'navy',sign:'23751',bands:[[0.44,0.76,0xc8d3df]]}},
  {ids:['tw:topco-phoenix'],view:[10,13,94],parking:[[-17,-8,-31,34]],buildings:['224025812'],style:'flex',height:9.4,heading:-1.881,
    // West court at 10429 S 51st, two floors, raised masonry fins and white doors.
    approach:[-9,24,52,83],wall:0xe1ded6,glass:0x5b83a3,
    front:{part:0,edge:0,ref:'photo',base:0xaea193,trim:0xeae9e5,floors:2,bay:8.1,pattern:'ribbon',
      entry:'blade',offset:0.401,width:3.6,roof:'flat',trees:'palm',detail:'none',
      form:'spandrels',sign:'10429'}},
  {ids:['jp:towa','jp:kwe'],view:[-33,-38,134],parking:[[33,-84,72,-84],[23,-42,74,-42]],buildings:['662657414'],style:'office',height:23.8,heading:0.79,
    // 3133 W Frye, six storeys. The glazed atrium joins both wings beside the roundabout.
    approach:[-32,-29,78,85],wall:0xdcd6cb,glass:0x406ca0,
    front:{part:0,edge:4,ref:'photo',base:0x6a574e,trim:0x4b4542,floors:6,bay:7.8,pattern:'ribbon',
      entry:'tower',offset:0,width:11,roof:'flat',trees:'desert',detail:'none',
      form:'atrium',bands:[[0.94,0.56,0x453d36]]}},
  {ids:['tw:welmade'],view:[-31,7,116],parking:[[-67,-21,10,-21],[-72,33,5,33]],buildings:['621344826'],style:'flex',height:7,heading:2.984,
    // Dark split-face block and horizontal masonry stripes, blue shop glass and rust-orange overhang below the 2005 address.
    approach:[-57.3,-4.16,57,81],wall:0x796e69,glass:0x3b6483,
    front:{part:0,edge:0,ref:'photo',base:0x5b514e,trim:0xbc7046,floors:1,bay:9,pattern:'store',
      entry:'blade',offset:0.37,width:6.9,roof:'step',trees:'shade',detail:'brick',
      label:[0.353,0.862,3.37,'#f1eee9',1.48],form:'block',bays:'bbwwbbwwbew',sign:'2005',bands:[[0.34,0.31,0x998277],[0.58,0.31,0x998277],[0.81,0.31,0x998277]]}}
];
