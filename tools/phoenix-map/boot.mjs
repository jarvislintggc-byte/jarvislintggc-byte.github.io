import {t} from './language.mjs?v=catalog-1';
import {launchExperience} from './device.mjs';

const started=launchExperience({userAgent:navigator.userAgent,mobileHint:navigator.userAgentData?.mobile,
  coarsePointer:matchMedia('(pointer: coarse)').matches,width:screen.width||innerWidth},{
  app:document.getElementById('desktop-app'),notice:document.getElementById('mobile-notice'),
  loadDesktop:()=>import('./app.mjs?v=catalog-1')});
started?.catch(()=>{
    document.getElementById('map-message').textContent=t('城市模型載入失敗，請重新整理頁面。');
    document.getElementById('map-error').hidden=false;
    document.getElementById('retry').addEventListener('click',()=>location.reload());
});
