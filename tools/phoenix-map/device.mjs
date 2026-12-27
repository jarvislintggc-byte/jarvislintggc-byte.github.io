export function isMobileDevice({userAgent='',mobileHint=false,coarsePointer=false,width=1280}={}){
  return Boolean(mobileHint||/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent)||(coarsePointer&&width<=820));
}
export function directoryOnly(){
  return innerWidth<=760 || isMobileDevice({userAgent:navigator.userAgent,mobileHint:navigator.userAgentData?.mobile,
    coarsePointer:matchMedia('(pointer: coarse)').matches,width:screen.width||innerWidth});
}
