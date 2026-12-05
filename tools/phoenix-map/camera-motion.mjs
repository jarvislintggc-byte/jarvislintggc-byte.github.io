import * as THREE from './vendor/three.module.js';

export const MODEL_VIEW={minPolar:25*Math.PI/180,maxPolar:72*Math.PI/180};

export function createCityCamera(){
  // At city scale, an unnecessarily tiny near plane makes the ground and base
  // share depth-buffer values. Keep enough precision for the 5 m ground gap.
  return new THREE.PerspectiveCamera(32,1,.3,400);
}

export function createFlight(position,target,destination,nextTarget,at,duration){
  const from=new THREE.Spherical().setFromVector3(position.clone().sub(target));
  const to=new THREE.Spherical().setFromVector3(destination.clone().sub(nextTarget));
  to.theta=from.theta+Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
  return {from,to,targetFrom:target.clone(),targetTo:nextTarget.clone(),at,duration};
}

export function sampleFlight(flight,now){
  const t=flight.duration?THREE.MathUtils.clamp((now-flight.at)/flight.duration,0,1):1;
  const e=t*t*t*(t*(t*6-15)+10);
  const target=new THREE.Vector3().lerpVectors(flight.targetFrom,flight.targetTo,e);
  const spherical=new THREE.Spherical(
    Math.exp(THREE.MathUtils.lerp(Math.log(flight.from.radius),Math.log(flight.to.radius),e)),
    THREE.MathUtils.lerp(flight.from.phi,flight.to.phi,e),
    THREE.MathUtils.lerp(flight.from.theta,flight.to.theta,e)
  );
  return {position:new THREE.Vector3().setFromSpherical(spherical).add(target),target,done:t===1};
}
