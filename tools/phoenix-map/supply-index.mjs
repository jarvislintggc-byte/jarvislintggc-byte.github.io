import {project,displayZ} from './city-model.mjs?v=islands-5';
import equipment from './supply-equipment.mjs?v=places-5';
import materials from './supply-materials.mjs?v=places-5';
import engineering from './supply-engineering.mjs?v=places-5';
import components from './supply-components.mjs?v=places-5';
import places from './places.mjs?v=places-5';

// view = east, south and framing distance in metres, measured from the
// union of the local building outlines. Multiple tenants share one mesh.
export function supplyIndex(records){
  const positions=new Map(records.map(r=>[r.id,r.position]));
  const byId=new Map(),byBuilding=new Map(),sites=[];
  for(const spec of [...equipment,...materials,...engineering,...components,...places]){
    const origin=project(spec.position||positions.get(spec.ids[0]));
    const [dx,dz,span]=spec.view;
    const site={...spec,origin,x:origin[0]+dx*.001,z:displayZ(origin[1])+dz*.001,span:span*.001};
    for(const [i,id] of spec.ids.entries()){
      // Different storefronts may share a shell. Keep their cameras distinct.
      const front=spec.fronts?.[i];
      if(i&&!front){byId.set(id,site);continue;}
      const view=i?{...site,heading:front.heading,approach:front.approach}:site;
      if(view.approach){
        const [x,z,distance,pitch]=view.approach;
        view.entrance={x:origin[0]+x*.001,z:displayZ(origin[1])+z*.001,span:distance*.001,pitch};
        view.aim=spec.aim??Math.max(3.3,spec.height*.5);
        view.pinHeight=spec.pinHeight??spec.height+Math.max(4,distance*.082);
        if(front)view.pinHeight=Math.min(view.pinHeight,view.aim+distance*.338);
      }
      byId.set(id,view);
    }
    for(const id of spec.buildings)byBuilding.set(String(id),site);
    if(spec.buildings.length||spec.outlines?.length||spec.lot)sites.push(site);
  }
  return {byId,byBuilding,sites,detailLimit:2};
}

// Keep the expensive geometry module out of the valley overview. Meshes
// belong to the current scene, so late imports can't revive a disposed map.
export function supplyLayer(index,parent,material,ground,onTile){
  const shells=new Map(),loaded=new Map();
  const standard=()=>import('./supply-exterior.mjs?v=places-5');
  const builders=new Map();
  let closed=false,revision=0,lastRevision=-1,lastX,lastZ,lastDistance,lastBudget,lastSelected;
  function register(entry,feature,g,shell){
    shells.set(feature.i,{feature,shell,top:g.top*1000,height:g.height});
    (entry.supply??=[]).push(feature.i);
    revision++;
  }
  function release(entry){
    for(const id of entry.supply||[]){shells.delete(id);revision++;}
  }
  function remove(site){
    const layer=loaded.get(site);
    if(!layer)return;
    for(const part of layer.parts)if(part.shell)part.shell.visible=true;
    layer.mesh.removeFromParent();
    layer.dispose?.();
    layer.mesh.traverse(obj=>{
      if(obj.isInstancedMesh)obj.dispose();
      obj.geometry?.dispose();
    });
    loaded.delete(site);
  }
  function clear(){
    for(const site of loaded.keys())remove(site);
    lastRevision=-1;
  }
  function update(target,distance,low,selectedId,campusActive=false){
    if(distance>2.8){if(loaded.size)clear();return;}
    const budget=campusActive?0:low?(selectedId?1:0):index.detailLimit??2;
    if(budget===lastBudget&&selectedId===lastSelected&&revision===lastRevision&&Math.hypot(lastX-target.x,lastZ-target.z)<.008&&Math.abs(lastDistance-distance)<.01)return;
    lastSelected=selectedId;lastBudget=budget;lastX=target.x;lastZ=target.z;lastDistance=distance;lastRevision=revision;
    const nearby=[];
    for(const site of index.sites){
      const selected=site.ids.includes(selectedId);
      const entrance=(selected&&index.byId?.get(selectedId)?.entrance)||site.entrance;
      const gap=Math.min(Math.hypot(site.x-target.x,site.z-target.z),
        entrance?Math.hypot(entrance.x-target.x,entrance.z-target.z):Infinity);
      if(distance>Math.max(.67,site.span*2.4)||gap>site.span*.55+Math.min(.48,distance*.68)){
        remove(site);continue;
      }
      const parts=site.buildings.map(id=>shells.get(String(id))).filter(Boolean);
      if(!parts.length&&!site.outlines?.length&&!site.lot){remove(site);continue;}
      nearby.push({site,parts,entrance,rank:selected?-1:gap,selected,gap});
    }
    // Allocate by building, including multi-building addresses. Free displaced
    // models before constructing replacements so the peak obeys the same cap.
    nearby.sort((a,b)=>a.rank-b.rank);
    let remaining=budget;
    for(const item of nearby){
      const {site,parts,selected,gap}=item;
      const count=site.lot?1:parts.length+(site.outlines?.length??0);
      // Keep the selected facade at the full range of desktop aspect ratios.
      // On a slow device reserve only that building, and only at its approach.
      const span=item.entrance?.span??site.span;
      const close=selected&&gap<span*.75;
      const detailed=low?close&&distance<=span*1.66
        :distance<=site.span*1.58||(close&&distance<=span*1.66);
      const limit=detailed?Math.min(remaining,count):0;
      remaining-=limit;
      item.limit=limit;
      const old=loaded.get(site);
      if(old&&(old.limit!==limit||parts.length!==old.parts.length||parts.some((p,i)=>p!==old.parts[i])))remove(site);
    }
    for(const {site,parts,limit} of nearby){
      if(loaded.has(site))continue;
      const load=site.load??standard;
      if(!builders.has(load)){
        builders.set(load,null);
        load().then(m=>{
          if(!closed){builders.set(load,m.drawExterior);revision++;onTile();}
        }).catch(error=>{
          // Retry on the next view change, never in a stationary render loop.
          builders.delete(load);
          console.warn('Site exterior unavailable',error);
        });
      }
      const draw=builders.get(load);
      if(!draw)continue;
      const layer=draw(site,parts,material,ground,!limit,limit);
      for(const part of parts)if(part.shell)part.shell.visible=false;
      parent.add(layer.mesh);loaded.set(site,{...layer,parts,limit});
    }
  }
  function cameraFloor(x,z){
    let floor=-Infinity;
    for(const layer of loaded.values())for(const r of layer.roofs)
      if(x>r.left&&x<r.right&&z>r.north&&z<r.south&&(!r.covers||r.covers(x,z)))floor=Math.max(floor,r.top);
    return floor;
  }
  return {register,release,update,clear,cameraFloor,get visible(){return loaded.size>0;},
    dispose(){closed=true;clear();shells.clear();}};
}
