(() => {
  // Astro renders two layouts. Only the homepage has a style picker.
  const detail = document.body.hasAttribute('data-project')
  const photoSelector = '#main .portrait-layer'
  const filterSelector = detail ? '#main .project-frost' : '#main .home-glass .home-frost'
  let photo = document.querySelector(photoSelector)
  const control = document.getElementById('winter-switch')
  if (!photo || photo.hasAttribute('data-winter')) return
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = document.createElement('div')
  scene.className = 'winter-scene'
  scene.setAttribute('aria-hidden', 'true')
  scene.innerHTML = '<div class="winter-plate"></div><canvas class="winter-art"></canvas>'
  const plate = scene.firstElementChild
  const art = scene.querySelector('.winter-art').getContext('2d')
  // Snow is a sibling of the filter in the fixed layer below the text.
  // The hat, the portrait and the lights stay behind both focus effects.
  const canvas = document.createElement('canvas')
  canvas.className = 'winter-flakes'
  canvas.setAttribute('aria-hidden','true')
  const snow = canvas.getContext('2d')

  const preferences = {
    read(key) { try { return localStorage.getItem('jarvis.winter.' + key) } catch { return null } },
    write(key, value) { try { localStorage.setItem('jarvis.winter.' + key, value) } catch {} }
  }
  const styles = ['a','b','original']
  const styleButtons = control?.querySelectorAll('[data-style]') ?? []
  const params = new URLSearchParams(location.search)
  const requested = params.get('style')?.toLowerCase() ||
    (location.protocol === 'file:' ? location.hash.slice(1).toLowerCase() : '')
  // Direct preview links should carry their theme into the project pages too.
  const fromLink = styles.includes(requested)
  const initial = fromLink ? requested : preferences.read('style')
  if (fromLink) preferences.write('style',requested)

  const tau = Math.PI*2
  const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x))
  // Keep the old hat-height curve. The pre-rendered plates are two percentage points apart.
  function portraitPath(style,width,height) {
    if(style==='original')return '/assets/portrait.webp'
    const scale=Math.max(width/1450,height/1085)
    const ratio=width<=809 ? clamp((258-(height<770?76:90)/scale)/140,.8,1) : 1
    return '/assets/winter/'+style+'-'+(2*Math.round(ratio*50))+'.webp'
  }
  let pendingPortrait, portrait, failed=false
  function displayPortrait() {
    // The portrait wrapper can be replaced while the first image is decoding.
    if(!photo.isConnected)photo=document.querySelector(photoSelector) || photo
    photo.toggleAttribute('data-portrait-failed',failed)
    if(!portrait)return
    const container=portrait.dataset.style==='original'?photo:plate
    if(portrait.parentNode!==container)container.append(portrait)
  }
  async function loadPortrait(style,width,height) {
    const path=portraitPath(style,width,height)
    if(pendingPortrait?.path===path)return
    // A slower response must not replace a newer selection after rotation or a theme change.
    const request=pendingPortrait={path}
    for(const src of [path,'/assets/winter/portrait.jpg']) {
      // A failed request must not share its image/decode state with the JPEG retry.
      const next=new Image(1450,1085)
      next.className='portfolio-portrait'
      next.alt=''
      next.fetchPriority='high'
      next.dataset.style=style
      next.src=src
      try {
        await next.decode()
      } catch {
        if(request!==pendingPortrait)return
        continue
      }
      if(request!==pendingPortrait)return
      portrait?.remove()
      portrait=next
      failed=false
      displayPortrait()
      return
    }
    portrait?.remove()
    portrait=null
    failed=true
    displayPortrait()
  }
  loadPortrait(styles.includes(initial)?initial:'a',photo.clientWidth||innerWidth,photo.clientHeight||innerHeight)
  const randomStream = seed => () => {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  let w,h,x,y,k,mobile,night,flakes,stars
  let pending=0,last=0,seconds=0
  const texture=new Map()
  function dot(c,x,y,r,color) {
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fillStyle=color
    c.fill()
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color+'bc')
    g.addColorStop(.23,color+'65')
    g.addColorStop(.6,color+'22')
    g.addColorStop(1,color+'00')
    dot(c,x,y,r,g)
  }
  function glint(c,x,y,r,color) {
    c.beginPath()
    c.moveTo(x,y-r)
    c.quadraticCurveTo(x+r*.07,y-r*.1,x+r*.72,y)
    c.quadraticCurveTo(x+r*.07,y+r*.06,x,y+r)
    c.quadraticCurveTo(x-r*.08,y+r*.12,x-r*.72,y)
    c.quadraticCurveTo(x-r*.08,y-r*.1,x,y-r)
    c.fillStyle=color
    c.fill()
  }
  function crystal(c,x,y,r,t) {
    c.save()
    c.translate(x,y)
    c.rotate(t)
    c.strokeStyle='#e2f7ff'
    c.lineCap='round'
    c.lineWidth=Math.max(.9,r*.125)
    c.beginPath()
    for (let j=0; j<6; j++) {
      c.moveTo(0,0); c.lineTo(0,-r)
      c.moveTo(-r*.26,-r*.81); c.lineTo(0,-r*.52); c.lineTo(r*.26,-r*.81)
      c.rotate(tau/6)
    }
    c.stroke()
    c.restore()
  }
  function sprite(color,soft) {
    const id=color+soft
    if(texture.has(id)) return texture.get(id)
    const tile=document.createElement('canvas')
    tile.width=tile.height=64
    const c=tile.getContext('2d')
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,color+'ff')
    g.addColorStop(soft ? .24 : .48,color+(soft?'b8':'fa'))
    g.addColorStop(soft ? .65 : .72,color+(soft?'42':'85'))
    g.addColorStop(1,color+'00')
    dot(c,32,32,32,g)
    texture.set(id,tile)
    return tile
  }
  function bokeh() {
    const rand=randomStream(2963)
    art.save()
    art.globalCompositeOperation='lighter'
    // Small strings of defocused lights run behind the left and right edges.
    const size=clamp(w/1440,.55,1.42)
    for (let i=0;i<(mobile?35:75);i++) {
      const left=i%2===0
      const dist=rand()**1.65
      const px=left?dist*w*.32:w*(1-dist*.224)
      const py=(left ? .18+dist*.11 : .35+dist*.34)*h+(rand()-.5)*h*.65
      const r=(3+rand()**2*35)*size
      const hue=rand()<.46?'#ffac54':'#ff7331'
      const intensity=(.07+.32*rand())*(1-dist*.64)
      art.globalAlpha=intensity*.85
      glow(art,px,py,r*2.9,hue)
      art.globalAlpha=intensity
      dot(art,px,py,r,hue+'87')
      art.strokeStyle=hue+'82'
      art.lineWidth=Math.min(1.15,r*.1)
      art.stroke()
    }
    art.restore()
  }
  function decorations() {
    const s=clamp(w/1440,.6,1.35)
    const pins=mobile ? (w<560?[[.94,.148,15],[.092,.339,13]]:[[.936,.195,17],[.843,.266,22],[.067,.322,17]])
      : [[.032,.137,17],[.073,.275,24],[.247,.173,13],[.929,.236,21],[.972,.335,27],[.77,.152,12]]
    for(const [u,v,r] of pins) {
      const px=u*w, py=v*h
      if(!mobile && (u>.76&&u<.78 || u>.24&&u<.25) && w<1240)continue
      const size=r*s
      art.save()
      art.translate(px,py)
      art.lineWidth=Math.max(1,1.45*s)
      art.lineCap='round'
      art.strokeStyle='#e3f8ffad'
      art.beginPath()
      if(w<560 && u>.5) {
        art.moveTo(w-px+2,-size*6)
        art.quadraticCurveTo(-4,-size*4,0,-size)
      } else if (w<560 && u<.5) {
        art.moveTo(-px-2,-size*5.8)
        art.quadraticCurveTo(5,-size*4,0,-size)
      } else {
        art.moveTo(1,-py-1)
        art.quadraticCurveTo(-2,-py*.6,0,-size)
      }
      art.stroke()
      dot(art,0,-size-8*s,2.4*s,'#f9cb60')
      dot(art,0,-size-18*s,1.45*s,'#ffefcf')
      art.rotate((u-.5)*.65)
      art.beginPath()
      for(let i=0;i<10;i++) {
        const a=tau*i/10-Math.PI*.5
        const rad=size*(i%2 ? .48 : 1)
        art.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)
      }
      art.closePath()
      art.fillStyle='#ffbf52'
      art.fill()
      art.strokeStyle='#fff1c4'
      art.lineWidth=2.2*s
      art.stroke()
      art.beginPath()
      art.moveTo(-size*.18,-size*.29);art.lineTo(-size*.5,-size*.21)
      art.lineWidth=2.5*s
      art.stroke()
      art.restore()
      stars.push([px,py,size*2.65])
    }
    for(const [dx,dy,r] of [[153,-134,16],[175,-111,6],[221,-42,10],[-143,93,7]]) {
      const px=x+(856+dx)*k,py=y+(278+dy)*k
      if (mobile && px<w*.37 && py<151) continue
      if (mobile && (py<92 || w<520&&px>w*.84)) continue
      glint(art,px,py,r*k,'#fff0b5')
    }
  }
  let layoutKey
  function arrange(){
    if(!scene.isConnected) return
    const width=photo.clientWidth,height=photo.clientHeight
    if(!width||!height) return
    // Initial mount and ResizeObserver often report the same backing size.
    const next=[width,height,devicePixelRatio,root.dataset.season].join(':')
    if(layoutKey===next)return
    layoutKey=next
    w=width
    h=height
    mobile=w<=809
    // Use a single cover transform in original 1450x1085 image coordinates.
    // Keep a little space above the hat on wide screens.
    k=Math.max(w/1450,h/1085)
    x=(w-1450*k)*(mobile ? .68 : .5)
    if(mobile) x=Math.min(0,Math.max(x,Math.min(w*.548-856*k,w-1060*k-3)))
    loadPortrait(root.dataset.season,w,h)
    y=Math.min(0,Math.max((h-1085*k)*.5,Math.min(h*.063,58)-114*k))
    plate.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'
    if(!art||!snow)return
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3500000/(w*h)))
    for(const c of [art,snow]){
      c.canvas.width=Math.round(w*dpr)
      c.canvas.height=Math.round(h*dpr)
      c.scale(dpr,dpr)
    }
    stars=[]
    if(night) decorations()
    else bokeh()
    const rand=randomStream(6413)
    const n=Math.round(clamp(w*h/4750,76,480))
    flakes=Array.from({length:n},(_,i)=>{
      const depth=rand()**2
      const sparkle=night && i%14===2
      const ice=night && i%12===0
      const close=depth>.86&&!ice&&!sparkle
      const r=(ice ? 5+rand()*8 : sparkle ? 4+rand()*5 :
        (1.08+depth*2.72)*(close?1.7+rand()*1.8:1))*(mobile ? .85 : 1)
      const color=night?'#f1fbff':(rand()<.19?'#ffd18e':'#fff8ec')
      return {left:rand()*w,top:rand()*(h+48),speed:15+depth*42+rand()*12,phase:rand()*tau,
        amp:6+rand()*19,rate:.22+rand()*.5,alpha:(.39+rand()*.59)*(close ? .61 : 1),
        r,ice,sparkle,graphic:sprite(color,close)}
    })
    moving()
  }
  function draw(){
    if(!w||!h) return
    snow.clearRect(0,0,w,h)
    const t=seconds
    const reading=detail ? 1 : clamp((scrollY/h-.34)/.32)
    if(reading<1)for (const [sx,sy,r] of stars) {
      snow.globalAlpha=(1-reading)*(.42+.25*Math.sin(t*1.32+sx))
      glow(snow,sx,sy,r,'#ffbd51')
    }
    for(const p of flakes) {
      const phase=p.phase+t*p.rate
      const px=(p.left+Math.sin(phase)*p.amp+t*6+w+32)%(w+48)-24
      const py=(p.top+t*p.speed)%(h+48)-24
      // Retain the same positions, opacity and cadence. Skip invisible particles
      // and compute both masks only during the transition to the reading view.
      if(px < -p.r || py < -p.r || px > w+p.r || py > h+p.r)continue
      let alpha=0
      if(reading<1){
        const dx=((px-x)/k-881)/105,dy=((py-y)/k-359)/93
        const face=dx*dx+dy*dy
        const textZone=px<w*(mobile ? .79 : .52) && px>w*.06 && py>h*.32 && py<h*.79
        alpha=(face>1.2 ? 1 : clamp((Math.sqrt(face)-.52)*1.75))*(textZone ? .68 : 1)*(1-reading)
      }
      if(reading>0){
        const behindText=mobile ? clamp(Math.min(px,w-px)/36) : clamp((w*.53-px)/70)*clamp((px-w*.06)/60)
        alpha+=reading*(.93-.55*behindText)
      }
      if(alpha<.03)continue
      const pulse=.82+.18*Math.sin(phase*2.3)
      snow.globalAlpha=alpha*p.alpha*pulse
      if(p.ice)crystal(snow,px,py,p.r,.4*phase)
      else if(p.sparkle) glint(snow,px,py,p.r*pulse,'#ffe3a2')
      else snow.drawImage(p.graphic,px-p.r,py-p.r,p.r*2,p.r*2)
    }
    snow.globalAlpha=1
  }
  function tick(now) {
    pending=requestAnimationFrame(tick)
    if(now-last<1000/36) return
    if(last)seconds+=Math.min(.08,(now-last)/1000)
    last=now
    draw()
  }
  function moving() {
    cancelAnimationFrame(pending)
    pending=last=0
    if(!art||!snow||!scene.isConnected) return
    draw()
    if(!reduced.matches&&!document.hidden)
      pending=requestAnimationFrame(tick)
  }
  function select(value){
    root.dataset.season=styles.includes(value) ? value : 'a'
    night=root.dataset.season==='b'
    for (const button of styleButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.style === root.dataset.season))
    }
    mount()
  }
  for (const button of styleButtons) button.addEventListener('click',()=>{
    const value=button.dataset.style
    select(value)
    preferences.write('style',value)
    // Only update explicit preview links. Preserve the portfolio's section hash.
    if (params.has('style')) {
      const url=new URL(location.href)
      url.searchParams.set('style',value)
      history.replaceState(history.state,'',url)
    } else if (location.protocol==='file:' && styles.includes(location.hash.slice(1).toLowerCase())) {
      history.replaceState(history.state,'','#'+value)
    }
  })

  const observer=new ResizeObserver(arrange)
  function mount(){
    if(control) {
      const header=[...document.querySelectorAll('#main .home-actions')]
        .find(el=>el.offsetWidth)
      if(header && control.parentElement!==header) header.prepend(control)
      control.hidden=!header || params.has('clean')
    }
    const current=document.querySelector(photoSelector)
    if(!current)return
    photo=current
    displayPortrait()
    if(root.dataset.season==='original') {
      observer.disconnect()
      delete photo.dataset.winter
      layoutKey=undefined
      scene.remove()
      canvas.remove()
      moving()
      if(art)art.canvas.width=canvas.width=0
      loadPortrait('original')
      return
    }
    const frost=document.querySelector(filterSelector)
    if(frost && canvas.previousElementSibling!==frost) frost.after(canvas)
    if(scene.parentElement!==current) {
      observer.disconnect()
      photo.append(scene)
      observer.observe(photo)
    }
    photo.dataset.winter=root.dataset.season
    arrange()
  }
  function initialize(){
    if(!detail && !root.classList.contains('portfolio-ready'))return
    ready.disconnect()
    select(initial)
    new MutationObserver(()=>{
      const needsScene=root.dataset.season==='original'
        ? !photo.isConnected || (portrait?.dataset.style==='original' && !portrait.isConnected)
        : !scene.isConnected || !canvas.isConnected
      if(needsScene || (control && !control.closest('#main')))mount()
    }).observe(document.getElementById('main'),{subtree:true,childList:true})
  }
  const ready=new MutationObserver(initialize)
  ready.observe(root,{attributes:true,attributeFilter:['class']})
  initialize()
  reduced.addEventListener('change',moving)
  document.addEventListener('visibilitychange',moving)
  // Restore preferences when a project tab or a back/forward cache entry wakes up.
  function syncPreferences() {
    const style=preferences.read('style')
    if (style && style!==root.dataset.season) select(style)
    else moving()
  }
  window.addEventListener('pageshow',event=>{if(event.persisted)syncPreferences()})
  window.addEventListener('storage',event=>{
    if(event.key==='jarvis.winter.style')syncPreferences()
  })
})()
