export function photoSource({license,source}){
  if(license==='NAIP')return source;
  return 'https://commons.wikimedia.org/wiki/File:'+source;
}

export function photoTerms(shot){
  if(shot.license==='NAIP')return 'https://www.usgs.gov/national-map-supporting-themes';
  if(shot.license==='PD')return photoSource(shot)+'#Licensing';
  if(shot.license==='CC0')return 'https://creativecommons.org/publicdomain/zero/1.0/';
  const version=/^CC BY-SA (2\.0|2\.5|3\.0|4\.0)$/.exec(shot.license)?.[1];
  if(!version)throw Error('Unreviewed image license');
  return 'https://creativecommons.org/licenses/by-sa/'+version+'/';
}

export function renderPhotos(root,record,node,local,start=0) {
  root.append(node('h2',record.name));
  const files=record.photos.slice();
  if(!files.length)return;
  function link(text,href){
    return Object.assign(node('a',text),{href,target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer'});
  }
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
    const img=node('img'),{file,caption:title,credit:author,license,ratio}=files[i];
    const [width,height]=ratio?.split('/') || [];
    photo.classList.toggle('panorama',Number(width)/Number(height)>3 && files.length>1);
    photo.style.aspectRatio=ratio==='portrait' ? '1 / 1' : ratio || '';
    if(ratio==='portrait')img.style.objectFit='contain';
    let label=typeof title==='string'?title:local(title.zh,title.en,title.ja);
    if(record.precision!=='address' && typeof title==='string' && record.id!=='gov:1'){
      label=local('城市景觀','City view','都市風景')+' · '+label;
    }
    img.alt=label;
    img.onerror=()=>{
      if(!photo.contains(img))return;
      files.splice(i,1);
      if(files.length)show(i%files.length);
      else frame.remove();
    };
    photo.querySelector('img')?.remove();
    photo.prepend(img);
    img.src='./photos/'+file;
    caption.replaceChildren(node('span',label));
    const credit=node('span',undefined,'photo-credit');
    const source=link(author,photoSource(files[i]));
    const original=license==='NAIP'?'NAIP 2023':decodeURIComponent(files[i].source).replaceAll('_',' ');
    source.title=local('圖片來源','Photo source','写真の出典')+' · '+original;
    source.setAttribute('aria-label',author+' · '+source.title);
    const rights=['PD','NAIP'].includes(license)?local('公有領域','Public domain','パブリックドメイン'):license;
    const changes=license==='NAIP'?local('區域擷取','Area extract','範囲抽出'):local('調整尺寸','Resized','サイズ変更');
    credit.append(source,' · ',link(rights,photoTerms(files[i])),' · '+changes);
    caption.append(credit);
    count.textContent=(i+1)+' / '+files.length;
    previous.hidden=next.hidden=count.hidden=files.length<2;
    previous.onclick=()=>show(i-1);
    next.onclick=()=>show(i+1);
  }
  root.append(frame);
  show(start);
}
