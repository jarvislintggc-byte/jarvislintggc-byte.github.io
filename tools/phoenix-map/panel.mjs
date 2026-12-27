import {$,reveal} from './view-utils.mjs?v=locations-1';
import {t,local} from './language.mjs?v=explorer-1';

export function createPanel(onResize){
  const explorerPanel = $('explorer-panel');
  const resizeEdge = $('panel-resize');
  const credits=document.querySelector('.data-attribution');
  new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--credit-space',(credits.offsetHeight+10)+'px');
  }).observe(credits);
  let resizeDrag;

  function panelWidthBounds() {
    return { min: 320, max: Math.min(800, window.innerWidth - 260) };
  }

  function updateResizeValue() {
    if (explorerPanel.hidden || !resizeEdge.getClientRects().length) return;
    const { min, max } = panelWidthBounds();
    const width = explorerPanel.getBoundingClientRect().width;
    const value = Math.round((width - min) / (max - min) * 100);
    resizeEdge.setAttribute('aria-valuenow', String(Math.min(100, Math.max(0, value))));
    resizeEdge.setAttribute('aria-valuetext', local(`寬度 ${Math.round(width)} 像素`,`Width ${Math.round(width)} pixels`,`幅 ${Math.round(width)} ピクセル`));
  }

  function resizePanel(width) {
    const { min, max } = panelWidthBounds();
    explorerPanel.parentElement.style.setProperty('--explorer-width', `${Math.min(max, Math.max(min, width))}px`);
    updateResizeValue();
    onResize();
  }

  resizeEdge.addEventListener('pointerdown', event => {
    if (event.button !== 0 || resizeDrag) return;
    resizeDrag = { id: event.pointerId, x: event.clientX, width: explorerPanel.getBoundingClientRect().width };
    resizeEdge.focus({ preventScroll: true });
    resizeEdge.setPointerCapture(event.pointerId);
    explorerPanel.classList.add('is-resizing');
  });
  resizeEdge.addEventListener('pointermove', event => {
    if (resizeDrag?.id !== event.pointerId) return;
    resizePanel(resizeDrag.width + resizeDrag.x - event.clientX);
  });
  resizeEdge.addEventListener('lostpointercapture', () => {
    resizeDrag = undefined;
    explorerPanel.classList.remove('is-resizing');
  });
  resizeEdge.addEventListener('keydown', event => {
    const { min, max } = panelWidthBounds();
    const width = explorerPanel.getBoundingClientRect().width;
    const widths = { ArrowLeft: width + 24, ArrowRight: width - 24, Home: min, End: max };
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    resizePanel(widths[event.key]);
  });

  function setOpen(open,focus=false){
    const opening=open && explorerPanel.hidden;
    explorerPanel.hidden=!open;
    if(opening)reveal(explorerPanel,16);
    document.querySelector('.layers').setAttribute('aria-label',t(open?'據點圖層':'據點圖層，選取即可開啟探索面板'));
    onResize();
    if(open)updateResizeValue();
    if(focus)(open?$('search'):document.querySelector('[data-layer][aria-pressed=true]')).focus();
  }

  addEventListener('resize',updateResizeValue);
  updateResizeValue();
  return {setOpen,updateResizeValue};
}
