import * as T from './vendor/three.module.js';
import {createCampus} from './campus-geometry.mjs?v=places-5';
import {drawPlaza,plazaGround} from './camelwest.mjs?v=places-5';
import {drawEssai,essaiGround} from './essai.mjs?v=places-5';

// Two buildings per site. All three Essai pins share the same physical roofs.
export function createOfficeSite({name,origin,ground,low,material}){
  const plaza=name==='plaza';
  const site=(plaza?plazaGround:essaiGround)(ground,low,material);
  const facade=plaza?drawPlaza:drawEssai;
  const terrain=new T.MeshStandardMaterial({color:plaza?0xbba998:0xafa9a1,side:T.DoubleSide});
  return createCampus({origin,ground,low,material,name,terrain,site,
    draw:(entry,b,layer)=>facade(entry,b,layer,origin,low)});
}
