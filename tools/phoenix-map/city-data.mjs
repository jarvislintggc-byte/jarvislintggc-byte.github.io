// Manually authored cartographic approximations. These are not surveyed GIS
// footprints, elevations, road centerlines or actual building inventories.
export const ORIGIN=[-112.074,33.4484];
export const CITIES=[
  {id:'phoenix',name:'鳳凰城市中心',en:'DOWNTOWN PHOENIX',position:[-112.074,33.4484],spread:[8,10],weight:3.4},
  {id:'tempe',name:'坦佩',en:'TEMPE',position:[-111.940,33.425],spread:[6,6],weight:1.7},
  {id:'scottsdale',name:'斯科茨代爾',en:'SCOTTSDALE',position:[-111.927,33.494],spread:[5.5,9],weight:1.5},
  {id:'mesa',name:'梅薩',en:'MESA',position:[-111.831,33.415],spread:[12,8],weight:2.3},
  {id:'chandler',name:'錢德勒',en:'CHANDLER',position:[-111.842,33.306],spread:[8,7],weight:1.7},
  {id:'glendale',name:'格倫代爾',en:'GLENDALE',position:[-112.185,33.539],spread:[8,8],weight:1.7},
  {id:'peoria',name:'皮奧里亞',en:'PEORIA',position:[-112.238,33.581],spread:[7,9],weight:1.3},
];
export const MOUNTAINS=[
  {id:'south',name:'南山',position:[-112.067,33.337],radius:[10,3.7],height:2.3,angle:-.12},
  {id:'camelback',name:'駝峰山',position:[-111.973,33.515],radius:[2.3,1.15],height:1.9,angle:-.3},
  {id:'phoenix-preserve',name:'鳳凰城山地保護區',position:[-112.012,33.574],radius:[4.4,4.8],height:2.5,angle:.3},
  {id:'mcdowell',name:'麥克道爾山脈',position:[-111.812,33.651],radius:[7,8.5],height:4.1,angle:.4},
  {id:'white-tank',name:'白罐山脈',position:[-112.53,33.60],radius:[6,11],height:3.4,angle:-.15},
  {id:'estrella',name:'埃斯特雷亞山脈',position:[-112.35,33.24],radius:[8,9],height:3.8,angle:-.35},
];
export const HIGHWAYS=[
  {name:'I-10',points:[[-112.59,33.459],[-112.30,33.462],[-112.13,33.462],[-112.074,33.462],[-112.046,33.457],[-112.034,33.43],[-111.974,33.422],[-111.97,33.37],[-111.955,33.28],[-111.93,33.17]]},
  {name:'I-17',points:[[-112.10,33.45],[-112.117,33.47],[-112.116,33.55],[-112.113,33.64],[-112.119,33.72],[-112.147,33.82]]},
  {name:'LOOP 101',points:[[-112.263,33.42],[-112.265,33.55],[-112.256,33.655],[-112.20,33.675],[-112.01,33.677],[-111.91,33.64],[-111.89,33.57],[-111.893,33.48],[-111.892,33.42],[-111.894,33.34],[-111.895,33.30]]},
  {name:'LOOP 202',points:[[-112.30,33.45],[-112.30,33.35],[-112.24,33.30],[-112.03,33.285],[-111.87,33.283],[-111.72,33.29],[-111.645,33.35],[-111.647,33.48],[-111.71,33.49],[-111.87,33.455],[-112.02,33.45]]},
  {name:'US 60',points:[[-112.28,33.64],[-112.20,33.55],[-112.13,33.51],[-111.98,33.385],[-111.84,33.386],[-111.72,33.385],[-111.57,33.38]]},
  {name:'SR 51',points:[[-112.044,33.46],[-112.027,33.50],[-112.005,33.55],[-111.996,33.62],[-111.99,33.675]]},
];
export const RIVER=[[-111.56,33.555],[-111.66,33.52],[-111.72,33.47],[-111.84,33.44],[-111.935,33.431],[-112.02,33.42],[-112.10,33.415],[-112.21,33.39],[-112.31,33.37],[-112.48,33.34]];
export const AIRPORT={name:'鳳凰城天港國際機場',position:[-112.009,33.435],radius:[3.3,1.05]};
export const MODEL_NOTE='人工／程序化城市示意模型；道路、山形與建築為概略重建，高度經視覺化放大。據點沿用既有座標，非實景測繪。';
