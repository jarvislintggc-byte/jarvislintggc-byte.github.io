import * as THREE from './vendor/three.module.js';

export const MODEL_VIEW={minPolar:25*Math.PI/180,maxPolar:72*Math.PI/180};
const ORBIT_RATE=2*Math.PI/90000;

export function createCityCamera(){
  // At city scale, an unnecessarily tiny near plane makes the ground and base
  // share depth-buffer values. Keep enough precision for the 5 m ground gap.
  return new THREE.PerspectiveCamera(32,1,.3,400);
}

export function createFlight(position,target,destination,nextTarget,at,duration){
  const from=new THREE.Spherical().setFromVector3(position.clone().sub(target));
  const to=new THREE.Spherical().setFromVector3(destination.clone().sub(nextTarget));
  to.theta=from.theta+Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
  const travel=target.distanceTo(nextTarget);
  const automatic=duration===undefined;
  // Measure the change in map scale as well as the pan. A short hop at
  // street level can cover more screen widths than a whole-city pan.
  const length=Math.acosh(1+((to.radius-from.radius)**2+(1.4*travel)**2)/(2*from.radius*to.radius));
  const turn=Math.abs(to.theta-from.theta);
  if(automatic)duration=THREE.MathUtils.clamp(1450+360*length+220*turn,1650,5600);
  return {from,to,targetFrom:target.clone(),targetTo:nextTarget.clone(),at,duration,
    automatic,length,travel,lastFrame:at};
}

export function sampleFlight(flight,now){
  const t=flight.duration?THREE.MathUtils.clamp((now-flight.at)/flight.duration,0,1):1;
  const {from,to,length,automatic,travel}=flight;
  const e=automatic?t*t*(3-2*t):t*t*t*(t*(t*6-15)+10);
  let pan=e,radius,phi=THREE.MathUtils.lerp(from.phi,to.phi,e);
  if(automatic&&length>1e-6){
    // Follow a semicircle in (map position, viewing distance). Most of
    // the lateral motion happens high up, before the final descent.
    const a=Math.sinh((1-e)*length)/from.radius,b=Math.sinh(e*length)/to.radius;
    pan=b/(a+b);
    radius=Math.sinh(length)/(a+b);
    const overhead=THREE.MathUtils.smoothstep(travel/Math.max(from.radius,to.radius),.5,3);
    phi=THREE.MathUtils.lerp(phi,Math.min(phi,Math.PI/4),overhead*4*e*(1-e));
  }else{
    radius=Math.exp(THREE.MathUtils.lerp(Math.log(from.radius),Math.log(to.radius),e));
  }
  const target=new THREE.Vector3().lerpVectors(flight.targetFrom,flight.targetTo,pan);
  let theta=THREE.MathUtils.lerp(from.theta,to.theta,e),done=t===1;
  if(flight.showcase){
    // Blend the orbit into the descent. The push-in ends at the authored
    // view, but the angle keeps advancing without a reset between laps.
    const sinceArrival=now-flight.at-flight.duration;
    const front=5200;
    const remaining=e*(1-THREE.MathUtils.smoothstep(sinceArrival,-1300,front));
    const angle=(sinceArrival-front)*ORBIT_RATE;
    theta+=(to.theta<from.theta?-1:1)*angle*e;
    radius*=1+.09*remaining;
    phi-=THREE.MathUtils.degToRad(4)*remaining;
    // Gradually clear the roof as a low entrance view moves to the back.
    const rise=THREE.MathUtils.smoothstep(1-Math.cos(angle),.08,.8);
    phi=THREE.MathUtils.lerp(phi,Math.min(phi,THREE.MathUtils.degToRad(55)),rise*e);
    done=false;
  }
  const spherical=new THREE.Spherical(radius,phi,theta);
  return {position:new THREE.Vector3().setFromSpherical(spherical).add(target),target,done};
}

export function advanceFlight(flight,now){
  // Pause excess elapsed time during a long tile decode or shader compile.
  // Wheel steps and previews keep their short, explicit timings.
  if(flight.automatic){
    flight.at+=Math.max(0,now-flight.lastFrame-50);
    flight.lastFrame=now;
  }
  return sampleFlight(flight,now);
}
