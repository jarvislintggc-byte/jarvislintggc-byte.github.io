import * as T from './vendor/three.module.js';

export function desertSky(){
  const sky=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,
    uniforms:{zenith:{value:new T.Color()},horizon:{value:new T.Color()}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 zenith,horizon;
      varying vec3 ray;
      void main(){
        vec3 v=normalize(ray);
        float t=pow(clamp(v.y,0.,1.),.68);
        vec3 c=mix(horizon,zenith,t);
        float sun=max(dot(v,normalize(vec3(.52,.23,-.81))),0.);
        c+=vec3(1.,.8,.44)*(.26*pow(sun,26.)+smoothstep(.9994,.9996,sun));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=-100;
  return sky;
}
