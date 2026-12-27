import {local} from './language.mjs?v=explorer-1';
import {directoryOnly} from './device.mjs?v=atlas-2';

document.body.classList.toggle('directory-only',directoryOnly());
document.getElementById('desktop-app').hidden=false;
function localLinks(){
  const prefix=local('/zh','','/ja');
  document.querySelector('.identity').href=prefix+'/';
  document.getElementById('project-article').href=prefix+'/projects/arizona-innovation-map/';
}
localLinks();
document.addEventListener('maplanguage',localLinks);
import('./app.mjs?v=origins-1').catch(error=>{
  console.error('Directory unavailable',error);
  document.body.classList.add('directory-failed');
  document.dispatchEvent(new CustomEvent('phoenixmetric',{detail:{event:'directory_error'}}));
  document.getElementById('directory-error').hidden=false;
  document.getElementById('retry-directory').addEventListener('click',()=>location.reload());
});
