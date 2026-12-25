import {gallery} from './photo-data.mjs?v=sites-1';

export function photoSource([,,,license,source]){
  if(license==='press')return source;
  if(source)return 'https://commons.wikimedia.org/wiki/File:'+source;
  return 'https://azgeo.az.gov/arcgis/rest/services/imagery/NAIP2023/ImageServer';
}

export function renderPhotos(root,record,node,local,start=0) {
  const files=gallery[record.id]?.slice();
  const heading=node('h2',record.name);
  root.append(heading);
  if(!files?.length)return;
  const name=node('a',record.name);
  Object.assign(name,{target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer'});
  heading.replaceChildren(name);
  const frame=node('figure',undefined,'site-photos');
  const photo=node('div',undefined,'photo-window');
  const caption=node('figcaption');
  const previous=node('button','‹'), next=node('button','›');
  const count=node('span',undefined,'photo-count');
  count.setAttribute('aria-live','polite');
  previous.type=next.type='button';
  previous.setAttribute('aria-label',local('上一張照片','Previous photo','前の写真'));
  next.setAttribute('aria-label',local('下一張照片','Next photo','次の写真'));
  photo.append(previous,count,next);
  frame.append(photo,caption);
  function show(index) {
    const i=(index+files.length)%files.length;
    frame.dataset.index=i;
    const img=node('img'),[file,title,author,license,source,ratio]=files[i];
    const [width,height]=ratio?.split('/') || [];
    photo.classList.toggle('panorama',Number(width)/Number(height)>3 && files.length>1);
    photo.style.aspectRatio=ratio==='portrait' ? '1 / 1' : ratio || '';
    if(ratio==='portrait')img.style.objectFit='contain';
    let label=title ? (title.includes('~') ? local(...title.split('~')) : title)
      : local('周邊航照 · 2023','Area aerial · 2023','周辺空撮 · 2023');
    if(!record.position && title && !title.includes('~') && record.id!=='gov:1'){
      label=local('城市景觀','City view','都市風景')+' · '+label;
    }
    img.alt=label;
    img.onerror=()=>{
      if(!photo.contains(img))return;
      files.splice(i,1);
      if(files.length)show(i%files.length);
      else {frame.remove();heading.replaceChildren(name.textContent);}
    };
    photo.querySelector('img')?.remove();
    photo.prepend(img);
    img.src='./photos/'+file;
    caption.replaceChildren(node('span',label));
    const credit=author || 'USDA NAIP / AZGeo';
    name.href=photoSource(files[i]);
    name.title=local('圖片來源','Photo source','写真の出典')+' · '+credit;
    name.setAttribute('aria-label',name.textContent+' · '+name.title);
    let rights='';
    if(license==='PD')rights=local('公有領域','Public domain','パブリックドメイン');
    else if(license && license!=='press')rights=license==='CC0'?'CC0':'CC BY-SA '+license;
    caption.append(node('span',[credit,rights].filter(Boolean).join(' · '),'photo-credit'));
    count.textContent=(i+1)+' / '+files.length;
    previous.hidden=next.hidden=count.hidden=files.length<2;
    previous.onclick=()=>show(i-1);
    next.onclick=()=>show(i+1);
  }
  root.append(frame);
  show(start);
}
