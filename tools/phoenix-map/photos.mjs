export function photoSource({license,source}){
  if(license==='NAIP'||license==='press')return source;
  return 'https://commons.wikimedia.org/wiki/File:'+source;
}

export function photoTerms(shot){
  // The legacy press label identifies the source. It conveys no license terms.
  if(shot.license==='press')return null;
  if(shot.license==='NAIP')return 'https://www.usgs.gov/national-map-supporting-themes';
  if(shot.license==='PD')return photoSource(shot)+'#Licensing';
  if(shot.license==='CC0')return 'https://creativecommons.org/publicdomain/zero/1.0/';
  const version=/^CC BY-SA (2\.0|2\.5|3\.0|4\.0)$/.exec(shot.license)?.[1];
  if(!version)throw Error('Unreviewed image license');
  return 'https://creativecommons.org/licenses/by-sa/'+version+'/';
}

function link(node,text,href){
  return Object.assign(node('a',text),{href,target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer'});
}

function photoLabel({caption},local){
  return typeof caption==='string'?caption:local(caption.zh,caption.en,caption.ja);
}

export function renderPhotoSources(root,record,node,local){
  if(!record.photos.length)return;
  const section=node('section',undefined,'photo-sources');
  const heading=node('h3',local('圖片來源','Image sources','画像の出典'));
  const list=node('ol');
  for(const shot of record.photos){
    const item=node('li'),source=link(node,shot.credit+' ↗',photoSource(shot));
    const title=photoLabel(shot,local);
    source.setAttribute('aria-label',shot.credit+' · '+title);
    item.append(node('span',title,'source-caption'),source);
    if(shot.locator){
      const label=shot.locator.boundary?local('地籍界線','Parcel boundary','地番境界'):local('門牌定位','Address point','住所の位置');
      item.append(' · ',link(node,label+' ↗',shot.locator.source));
    }
    const terms=photoTerms(shot);
    if(terms){
      const rights=['PD','NAIP'].includes(shot.license)?local('公有領域','Public domain','パブリックドメイン'):shot.license;
      const changes=shot.license==='NAIP'?local('區域擷取','Area extract','範囲抽出'):local('調整尺寸','Resized','サイズ変更');
      item.append(' · ',link(node,rights,terms),' · '+changes);
    }
    list.append(item);
  }
  section.append(heading,list);
  root.append(section);
}

function markLocation(photo,locator){
  if(!locator)return;
  const {boundary,point}=locator;
  if(boundary){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),ring=document.createElementNS(ns,'polygon');
    svg.setAttribute('class','photo-locator parcel-boundary');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 1000 1000');
    svg.setAttribute('preserveAspectRatio','none');
    ring.setAttribute('points',boundary.map(p=>p.join(',')).join(' '));
    svg.append(ring);
    photo.append(svg);
  }else{
    const dot=document.createElement('span');
    dot.className='photo-locator address-point';
    dot.setAttribute('aria-hidden','true');
    dot.style.left=point[0]/10+'%';
    dot.style.top=point[1]/10+'%';
    photo.append(dot);
  }
}

export function renderPhotos(root,record,node,local,start=0) {
  const heading=node('h2',record.name);
  root.append(heading);
  const files=record.photos.slice();
  if(!files.length)return;
  const name=link(node,record.name,photoSource(files[0]));
  heading.replaceChildren(name);
  const frame=node('figure',undefined,'site-photos');
  const photo=node('div',undefined,'photo-window');
  const media=node('div',undefined,'photo-media');
  const caption=node('figcaption');
  const previous=node('button','‹'), next=node('button','›');
  const count=node('span',undefined,'photo-count');
  count.setAttribute('aria-live','polite');
  previous.type=next.type='button';
  previous.setAttribute('aria-label',local('上一張照片','Previous photo','前の写真'));
  next.setAttribute('aria-label',local('下一張照片','Next photo','次の写真'));
  photo.append(media,previous,count,next);
  frame.append(photo,caption);
  function show(index) {
    const i=(index+files.length)%files.length;
    frame.dataset.index=i;
    const img=node('img'),{file,credit:author,ratio,logo,locator}=files[i];
    if(logo)photo.dataset.logo=logo;
    else delete photo.dataset.logo;
    const [width,height]=ratio?.split('/') || [];
    photo.classList.toggle('panorama',Number(width)/Number(height)>3);
    photo.classList.toggle('portrait',ratio==='portrait');
    // Map coordinates are relative to the visible image, excluding the margins.
    if(locator)media.style.setProperty('--image-ratio',String(Number(width)/Number(height)));
    else media.style.removeProperty('--image-ratio');
    const label=photoLabel(files[i],local);
    img.alt=label;
    img.onerror=()=>{
      if(!photo.contains(img))return;
      files.splice(i,1);
      if(files.length)show(i%files.length);
      else {frame.remove();heading.replaceChildren(name.textContent);}
    };
    media.replaceChildren(img);
    markLocation(media,locator);
    img.src='./photos/'+file;
    caption.replaceChildren(node('span',label));
    const credit=node('span',undefined,'photo-credit');
    name.href=photoSource(files[i]);
    name.title=local('圖片來源','Image source','画像の出典')+' · '+author;
    name.setAttribute('aria-label',name.textContent+' · '+name.title);
    credit.append(link(node,author,name.href));
    caption.append(credit);
    count.textContent=(i+1)+' / '+files.length;
    previous.hidden=next.hidden=count.hidden=files.length<2;
    previous.onclick=()=>show(i-1);
    next.onclick=()=>show(i+1);
  }
  root.append(frame);
  show(start);
}
