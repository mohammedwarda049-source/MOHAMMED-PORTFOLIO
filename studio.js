function buildStudio(items){
 const $=s=>document.querySelector(s),node=(tag,cls,txt)=>{
   const n=document.createElement(tag);n.className=cls;if(txt!=null)n.textContent=txt;return n
 };
 const groups={},meta={},projects={},points={},live=items.filter(p=>!p.hidden);
 const group=p=>p.category==='films'?'film':p.category.startsWith('interior')?'inside':'outside';
 const featured=g=>live.find(p=>group(p)===g&&p.featured)||live.find(p=>group(p)===g);
 const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const sources={exterior:'#exterior',vrayExterior:'#vrayExterior',aiExterior:'#aiExterior',inside:'#interiorFeatured','interior-vray':'.interior-vray','interior-ai':'.interior-ai',films:'#films'};
 for(const [k,sel] of Object.entries(sources)){
   const section=$(sel),wrap=section.querySelector('.wrap'),shelf=node('div','workbench');
   section.classList.add('atelier');wrap.querySelector('.section-head').after(shelf);groups[k]=shelf;
 }
 const story=$('.story-stack');if(story&&(!live.some(p=>p.id==='IN1'&&p===featured('inside'))))story.remove();
 function image(p,second=false,big=false){
   const im=node('img','print'),i=second?p.alt:p.cover;
   im.loading='lazy';im.decoding='async';im.alt=second?'':p.title;
   const base='studio/'+p.id+'-',w=['IN1','V1','M1','F1'].includes(p.id)?1200:820;
   const src=p.images[i]||p.images[0];
   im.onerror=()=>{im.onerror=null;im.removeAttribute('srcset');im.src=src};
   if(p.thumb!=null&&second&&!p.customDetail){im.src=base+'detail.webp'}
   else if(!second&&p.thumb===p.cover){
     im.sizes=big?'(max-width:740px) 90vw, 64vw':'(max-width:640px) 88vw, (max-width:1000px) 44vw, 29vw';
     im.srcset=base+'480.webp 480w, '+base+w+'.webp '+w+'w';im.src=base+w+'.webp'
   }else im.src=src;
   return im
 }
 function samples(p){
   const tray=node('div','samples');
   for(const [name,c] of p.materials.slice(0,4)){
     const type=/oak|wood|walnut|timber|veneer/i.test(name)?'oak':/brass|metal|gold|alumin/i.test(name)?'metal':/fabric|uphol|textile|linen/i.test(name)?'cloth':/marble|stone|travertine/i.test(name)?'mineral':'plain';
     const a=node('span',type);a.style.backgroundColor=c;a.title=name;a.append(node('small','',name));tray.append(a)
   }
   return tray
 }
 for(const p of live){
   const g=group(p),big=featured(g)===p,film=g==='film',board=g==='inside',sig=!board&&!film&&p.style==='signature';
   const key=film?'films':big?(board?'inside':'exterior'):p.category;
   const host=groups[key],year=p.year?'  /  '+p.year:'',code=p.index||p.id;
   const card=node('article','edition '+(film?'reel':board?'board':sig?'exhibit':big?'spread':'book')+(big?' principal':'')+(p.style==='linen'?' linen':'')+(p.vertical?' portrait-film':''));
   card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',p.title+' · '+p.meta+year);
   card.dataset.motion=p.motion||'normal';card.dataset.paper=p.paper||'natural';
   if(film){card.dataset.video=p.video;card.dataset.videoTitle=p.title}
   else{
     card.dataset.caseProject=p.id;
     projects[p.id]={title:p.galleryTitle||p.title+' · '+p.meta+year,count:p.images.length,path:'',names:p.images};
     meta[p.id]={...p,rawMaterials:p.materials,meta:p.meta+year,materials:p.materials.map(([n,c,t])=>[safe(n),c,safe(t)])};
     points[p.id]=p.hotspots;
   }
   const body=node('div','binding'),face=node('div','leaf'),caption=node('div','imprint');
   const mark=node('span','folio',code),heading=node('div','legend');
   const name=node('strong','',p.title),subtitle=node('small','',p.meta+year);
   heading.append(name,subtitle);
   if(film&&/^F[1-5]$/.test(p.id)&&!p.renamed){name.dataset.i18n='film'+p.id.slice(1)+'Title';subtitle.dataset.i18n='film'+p.id.slice(1)+'Tag'}
   if(film&&p.description)heading.append(node('span','film-note',p.description));
   if(p.id==='IN1'&&!p.renamed)name.dataset.i18n='in1Hero';
   caption.append(mark,heading,node('span','turn',film?'▶':'↗'));
   if(film||sig){
     face.append(image(p,false,true));
     if(sig&&p.images.length>1)face.append(image(p,true));
     body.append(face,caption);
     if(film){const strip=node('div','contact');for(let j=1;j<=3;j++){let f=image(p);f.alt='';if(/^F[1-5]$/.test(p.id)&&p.video.includes('assets/videos/')){f.removeAttribute('srcset');f.src='studio/'+p.id+'-still'+j+'.webp'}strip.append(f)};body.append(strip)}
   }else if(board){
     face.append(image(p,false,big));body.append(face,samples(p),caption);
   }else{
     const inside=node('div','verso');inside.append(image(p,true),node('small','',p.id==='V1'&&p.alt===5?'COURTYARD   /   06':'MW   /   '+code));
     face.append(image(p,false,big),caption);body.append(inside,face);
   }
   card.append(body);if(big&&p.tools!==false&&!film&&!board)card.append(node('i','pencil'),node('i','scale-rule'));
   host.append(card);
   if(big&&!film){
     const h=host.parentNode.querySelector('h2'),desc=host.parentNode.querySelector('.section-desc');
     if(!['IN1','V1'].includes(p.id)||p.renamed){h.removeAttribute('data-i18n');h.textContent=p.title;desc.removeAttribute('data-i18n');desc.textContent=p.description||p.meta+year}
   }
 }
 for(const shelf of Object.values(groups)){
   if(!shelf.children.length)shelf.closest('section').classList.add('empty-room');
   if(shelf.querySelector('.principal'))shelf.classList.add('showpiece');
 }
 if(!meta.M1)document.querySelector('[data-hero-mosque]').hidden=true;
 if(!featured('outside'))document.getElementById('exterior').classList.remove('empty-room');
 return {meta,projects,points};
}
