import * as T from './vendor/three.module.js';
import {CITIES} from './city-data.mjs';
import {project,excludedArea,seededRandom} from './city-model.mjs';
export const ROAD_STEP=.16;
const STEP=ROAD_STEP;
const campus={id:'north-campus',position:[-112.1605611,33.7756382],spread:[4,4]};
export function buildRoadNetwork(blocked){
 const districts=[...CITIES,campus].map(d=>({...d,center:project(d.position)}));
 const nodes=new Map(),edges=[];
 const key=(i,j)=>`${i},${j}`;
 const inside=(x,z)=>districts.some(d=>((x-d.center[0])/(d.spread[0]*1.05))**2+((z-d.center[1])/(d.spread[1]*1.05))**2<1)||(x>-7.5&&x<-3&&z>-38&&z<0);
 for(let i=-212;i<=286;i++)for(let j=-290;j<=170;j++){const x=i*STEP+.08,z=j*STEP+.08;if(inside(x,z)&&!excludedArea(x,z)&&!blocked({x,z},.030))nodes.set(key(i,j),{id:key(i,j),i,j,x,z,links:[]});}
 for(const a of nodes.values())for(const [di,dj] of [[1,0],[0,1]]){const b=nodes.get(key(a.i+di,a.j+dj));if(!b)continue;let clear=true;for(let s=0;s<=8;s++){const p={x:a.x+(b.x-a.x)*s/8,z:a.z+(b.z-a.z)*s/8};if(blocked(p,.023)||excludedArea(p.x,p.z)){clear=false;break;}}if(clear){const edge={a,b,width:(a.i%5===0||a.j%5===0)?.034:.024};a.links.push({node:b,edge});b.links.push({node:a,edge});edges.push(edge);}}
 // Remove isolated pockets; all published routes use the same connected graph.
 const components=[];const visited=new Set();for(const node of nodes.values()){if(visited.has(node.id)||!node.links.length)continue;const list=[node];visited.add(node.id);for(let h=0;h<list.length;h++)for(const l of list[h].links)if(!visited.has(l.node.id)){visited.add(l.node.id);list.push(l.node);}components.push(list);}
 const main=components.sort((a,b)=>b.length-a.length)[0]||[];const live=new Set(main.map(n=>n.id));const connected=edges.filter(e=>live.has(e.a.id)&&live.has(e.b.id));
 let routingNodes=main,routingBanned=new Set();
 function selectCyclicCore(){const core=cyclicComponent(main);routingNodes=core.nodes;routingBanned=core.bridges;for(const n of routingNodes)n.routingDegree=n.links.filter(l=>!routingBanned.has(l.edge)).length;}
 const nearest=(x,z,minLinks=0)=>routingNodes.reduce((best,n)=>(n.routingDegree??n.links.length)<minLinks?best:!best||Math.hypot(n.x-x,n.z-z)<Math.hypot(best.x-x,best.z-z)?n:best,null);
 function path(start,end,banned=new Set()){if(!start||!end)return [];const queue=[start],parent=new Map([[start.id,null]]);for(let h=0;h<queue.length;h++){const n=queue[h];if(n===end)break;for(const l of n.links)if(!routingBanned.has(l.edge)&&!banned.has(l.edge)&&live.has(l.node.id)&&!parent.has(l.node.id)){parent.set(l.node.id,n);queue.push(l.node);}}if(!parent.has(end.id))return [];const result=[];for(let n=end;n;n=parent.get(n.id))result.push(n);return result.reverse();}
 // Authored freight alignment; the return leg uses different vacant streets.
 selectCyclicCore();
 const stops=[campus,CITIES[6],CITIES[5],CITIES[0],CITIES[1],CITIES[3]].map(d=>nearest(...project(d.position),4));
 const railNodes=[],reserved=new Set();for(let i=1;i<stops.length;i++){const part=path(railNodes.at(-1)||stops[0],stops[i],reserved);railNodes.push(...(railNodes.length?part.slice(1):part));for(let j=1;j<part.length;j++)reserved.add(part[j-1].links.find(l=>l.node===part[j]).edge);}
 // Find an alternate return with reserved edges temporarily excluded.
 const back=path(railNodes.at(-1),stops[0],reserved);
 const closed=back.length>1;if(closed){railNodes.push(...back.slice(1,-1));for(let j=1;j<back.length;j++)reserved.add(back[j-1].links.find(l=>l.node===back[j]).edge);}
 const rail=railNodes.length>2?routeCurve(railNodes,closed):null;
 // Roads continue across the corridor at junctions, but cars never drive along
 // tracks: reserve rail edges before selecting traffic cycles.
 for(const n of main)n.links=n.links.filter(l=>!reserved.has(l.edge));
 // Rail reservation may disconnect small downtown pockets. Select car origins
 // from the remaining largest street component, never an isolated nearest node.
 selectCyclicCore();
 const routes=[],random=seededRandom(902);
 for(let di=0;di<districts.length;di++){const d=districts[di];let found=0;for(let attempt=0;attempt<24&&found<6;attempt++){const origin=nearest(d.center[0]+(random()-.5)*1.4,d.center[1]+(random()-.5)*1.4,3),destination=districts[(di+attempt%7+1)%districts.length],target=nearest(destination.center[0]+(random()-.5)*1.4,destination.center[1]+(random()-.5)*1.4,3);const outward=path(origin,target);if(outward.length<12)continue;const used=new Set();for(let j=1;j<outward.length;j++)used.add(outward[j-1].links.find(l=>l.node===outward[j]).edge);const home=path(target,origin,used);if(home.length<3)continue;const sequence=outward.concat(home.slice(1,-1)),curve=routeCurve(sequence,true,.04);routes.push({curve,center:{x:origin.x,z:origin.z},district:d.id,destination:destination.id,width:.024,type:'network'});found++;}}
 const extent=main.reduce((b,n)=>[Math.min(b[0],n.x),Math.max(b[1],n.x),Math.min(b[2],n.z),Math.max(b[3],n.z)],[Infinity,-Infinity,Infinity,-Infinity]);
 return {nodes:main,edges:connected.filter(e=>!reserved.has(e)),routes,rail,railEdges:[...reserved],stats:{roadSegments:connected.filter(e=>!reserved.has(e)).length,networkSpan:Math.max(extent[1]-extent[0],extent[3]-extent[2]),districts:districts.length,railLength:rail?.getLength()||0}};
}
function routeCurve(nodes,closed,radius=.018){
 const points=[];for(let i=0;i<nodes.length;i++){const n=nodes[i],p=nodes[(i-1+nodes.length)%nodes.length],next=nodes[(i+1)%nodes.length];const v=new T.Vector3(n.x,.04,n.z);if(!closed&&(i===0||i===nodes.length-1)){points.push(v);continue;}const incoming=new T.Vector3(n.x-p.x,0,n.z-p.z).normalize(),outgoing=new T.Vector3(next.x-n.x,0,next.z-n.z).normalize();if(incoming.dot(outgoing)>.99){points.push(v);continue;}const r=radius,a=v.clone().addScaledVector(incoming,-r),b=v.clone().addScaledVector(outgoing,r);for(let j=0;j<=4;j++){const t=j/4;points.push(a.clone().multiplyScalar((1-t)**2).addScaledVector(v,2*t*(1-t)).addScaledVector(b,t*t));}}
 const curve=new T.CatmullRomCurve3(points,closed,'centripetal');curve.arcLengthDivisions=Math.max(2048,points.length*12);curve.updateArcLengths();return curve;
}

function cyclicComponent(graph){
 const discovered=new Map(),lowLink=new Map(),parent=new Map(),bridges=new Set();let order=0;
 for(const seed of graph){if(discovered.has(seed.id))continue;discovered.set(seed.id,++order);lowLink.set(seed.id,order);const stack=[{node:seed,index:0}];while(stack.length){const frame=stack.at(-1),n=frame.node;if(frame.index<n.links.length){const link=n.links[frame.index++];if(parent.get(n.id)?.edge===link.edge)continue;if(!discovered.has(link.node.id)){parent.set(link.node.id,{node:n,edge:link.edge});discovered.set(link.node.id,++order);lowLink.set(link.node.id,order);stack.push({node:link.node,index:0});}else lowLink.set(n.id,Math.min(lowLink.get(n.id),discovered.get(link.node.id)));}else{stack.pop();const p=parent.get(n.id);if(p){lowLink.set(p.node.id,Math.min(lowLink.get(p.node.id),lowLink.get(n.id)));if(lowLink.get(n.id)>discovered.get(p.node.id))bridges.add(p.edge);}}}}
 const roadVisited=new Set(),roadComponents=[];for(const seed of graph){if(roadVisited.has(seed.id)||!seed.links.length)continue;const queue=[seed];roadVisited.add(seed.id);for(let h=0;h<queue.length;h++)for(const l of queue[h].links)if(!bridges.has(l.edge)&&!roadVisited.has(l.node.id)){roadVisited.add(l.node.id);queue.push(l.node);}roadComponents.push(queue);}return {nodes:roadComponents.sort((a,b)=>b.length-a.length)[0]||[],bridges};
}
