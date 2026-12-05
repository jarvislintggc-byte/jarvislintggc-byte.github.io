export function isMobileDevice({userAgent='',mobileHint=false,coarsePointer=false,width=1280}={}){
  return Boolean(mobileHint||/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent)||(coarsePointer&&width<=820));
}
export function launchExperience(signals,{app,notice,loadDesktop}){
  const blocked=isMobileDevice(signals);notice.hidden=!blocked;app.hidden=blocked;
  return blocked?null:loadDesktop();
}
