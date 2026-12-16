const el = id => document.getElementById(id);
const prefix = 'smart-pakur.report.';
let photoData = '';
let selection = 0;

// Re-encode the scene as JPEG so only image pixels are sent.
async function scenePhoto(file) {
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>10*1024*1024)
    throw Error('10 MB tak ki JPG, PNG ya WebP photo chunein.');
  const url=URL.createObjectURL(file);
  try {
    const picture=new Image();
    picture.src=url;
    await picture.decode();
    const scale=Math.min(1,850/Math.max(picture.width,picture.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(picture.width*scale));
    canvas.height=Math.max(1,Math.round(picture.height*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(picture,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.72);
  } catch { throw Error('Photo khul nahi paayi. Dusri photo chunein.'); }
  finally { URL.revokeObjectURL(url); }
}
el('photo').addEventListener('change',async()=>{
  const turn=++selection;
  photoData='';el('preview').hidden=true;el('error').textContent='';el('filename').textContent='Photo chunein';
  const file=el('photo').files[0];
  if (!file) return;
  try {
    const photo=await scenePhoto(file);
    if (turn!==selection) return;
    photoData=photo;el('preview').src=photo;el('preview').hidden=false;
    el('filename').textContent='Photo taiyaar · badlein';
  } catch(error) {
    if(turn===selection) {el('photo').value='';el('error').textContent=error.message;}
  }
});

function textNode(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}
function newTicket() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
}
const hosted = ['https:','http:'].includes(location.protocol);
function records() {
  return Object.keys(localStorage).filter(key => key.startsWith(prefix)).flatMap(key => {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      return record?.id && key === prefix+record.id ? [record] : [];
    } catch { return []; }
  }).sort((a,b)=>b.date-a.date);
}
function setCounts(total,solved,label) {
  el('total').textContent = total;
  el('solved').textContent = solved;
  el('pending').textContent = total-solved;
  el('scope').textContent = label;
  el('progress').value = total ? 100*solved/total : 0;
  el('progressText').textContent = total ? solved+' / '+total+' complaints solved.' : 'Abhi is board par koi complaint nahi hai.';
}
function localCounts(rows,label) {
  setCounts(rows.length, rows.filter(row=>row.status==='solved').length,label);
}
const publicEndpoint='/api/reports';
async function publishReport(row) {
  const res=await fetch(publicEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ticket:row.ticket,issue:row.issue,location:row.location,details:row.details,photo:row.photo}),
    signal:AbortSignal.timeout(20000)});
  if(!res.ok) throw new Error('Report publish nahi hui. Dobara koshish karein.');
  return (await res.json()).id;
}
let formTicket=newTicket();
el('form').addEventListener('input',()=>{formTicket=newTicket();});
el('form').addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  if(el('submit').disabled) return;
  const where=el('location').value.trim();
  if(!where||!photoData) {el('error').textContent='Jagah likhein aur photo preview ka intezaar karein.';return;}
  el('submit').disabled=true;
  el('error').textContent='';
  const row={id:'PK-'+formTicket.slice(0,10).toUpperCase(),ticket:formTicket,date:Date.now(),status:'pending',
    issue:new FormData(form).get('issue'),location:where,details:el('details').value.trim(),photo:photoData};
  try {
    if(hosted) row.publicId=await publishReport(row);
    else row.offline=true;
    // The online receipt contains no duplicate photo or report text.
    const receipt=row.publicId?{id:row.id,publicId:row.publicId,location:row.location,date:row.date}:row;
    try {localStorage.setItem(prefix+row.id,JSON.stringify(receipt));}
    catch {if(!hosted) throw Error('Browser mein save nahi ho paaya.');}
    form.reset(); photoData=''; formTicket=newTicket(); el('preview').hidden=true;
    el('filename').textContent='Photo chunein';
    el('receipt').textContent=hosted?'Report public board par post ho gayi.':'Offline copy isi browser mein save hui.';
    location.hash='board';
  } catch(error) {el('error').textContent=error.name==='Error' ? error.message : 'Report save nahi hui.';}
  finally {el('submit').disabled=false;}
});
let feedPage=null, feedVersion=0;
async function loadFeed(append=false) {
  const version=++feedVersion;
  const feed=el('feed'), note=el('feedNote'),more=el('more');
  note.textContent='Reports load ho rahi hain…';more.hidden=true;
  try{
    let rows, next=null;
    if(hosted){
      const url=publicEndpoint+(append&&feedPage?'?after='+encodeURIComponent(feedPage):'');
      const res=await fetch(url,{cache:'no-store'});
      if(!res.ok)throw Error();
      const result=await res.json();rows=result.rows;next=result.next;
    } else rows=records().filter(row=>row.offline);
    if(version!==feedVersion)return;
    if(!append)feed.replaceChildren();
    rows.forEach(row=>feed.append(publicCard(row)));
    feedPage=next;more.hidden=!next;
    note.textContent=feed.children.length?(hosted?'':'Offline preview · Sirf is browser ki reports'):'Abhi koi public report nahi hai. Pehli report jama karein.';
  }catch{if(version===feedVersion){note.textContent='Board load nahi hua. Refresh reports dabayein.';more.hidden=!feedPage;}}
}
async function refreshBoard(){
  try{
    if(!hosted){localCounts(records(),'Offline demo · Is browser ke counts');return;}
    const res=await fetch('/api/stats',{cache:'no-store'});
    if(!res.ok)throw Error();
    const {total,solved}=await res.json();setCounts(total,solved,'Shared demo totals');
  }catch{el('scope').textContent='Shared counts unavailable';}
}
function publicCard(row) {
  const card=reportCard(row);
  if(row.status==='solved') return card;
  const editor=document.createElement('details');
  editor.className='resolution-editor';
  const toggle=textNode('summary','Kaam theek ho gaya?');
  const form=document.createElement('form');
  form.className='resolution-form';
  const imageLabel=textNode('label','Theek hui jagah ki nayi photo');
  const file=document.createElement('input');
  file.type='file';file.accept='image/jpeg,image/png,image/webp';file.required=true;
  const pickImage=textNode('span','Photo chunein');
  pickImage.className='repair-file-choice';
  file.className='sr-only';
  file.addEventListener('change',()=>{pickImage.textContent=file.files.length?'Photo taiyaar · badlein':'Photo chunein';});
  imageLabel.append(file,pickImage);
  const noteLabel=textNode('label','Kya theek hua?');
  const note=document.createElement('textarea');
  note.dir='auto';note.required=true;note.maxLength=500;note.rows=2;
  note.placeholder='Jaise, Sonajori Road ka gaddha ab bhar diya gaya hai.';
  noteLabel.append(note);
  const button=textNode('button','Photo aur update ke saath ✓ Solved karein');
  button.type='submit';
  const feedback=textNode('p','');feedback.setAttribute('role','status');
  const hint=textNode('small','Sirf jagah ki photo dein. Photo aur update sabko dikhenge.');
  form.append(imageLabel,noteLabel,hint,button,feedback);
  editor.append(toggle,form);card.append(editor);
  editor.addEventListener('toggle',()=>{if(editor.open) feedVersion++;});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(button.disabled)return;
    const description=note.value.trim();
    if(!description){feedback.textContent='Kya theek hua, likhein.';note.focus();return;}
    button.disabled=true;feedback.textContent='Update jama ho raha hai…';
    try {
      const photo=await scenePhoto(file.files[0]);
      let resolution={photo,note:description,date:Date.now()};
      if(hosted){
        const res=await fetch('/api/reports/'+row.id+'/resolution',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({photo,note:description}),signal:AbortSignal.timeout(25000)});
        if(!res.ok){
          if(res.status===409){await loadFeed();await refreshBoard();return;}
          throw Error('Update save nahi hua. Dobara koshish karein.');
        }
        resolution=await res.json();
      } else {
        const saved=JSON.parse(localStorage.getItem(prefix+row.id));
        if(!saved?.offline)throw Error('Report is device par nahi mili.');
        if(saved.status==='solved'){await loadFeed();return;}
        localStorage.setItem(prefix+row.id,JSON.stringify({...saved,status:'solved',resolution}));
      }
      card.replaceWith(reportCard({...row,status:'solved',resolution}));
      el('feedNote').textContent='Repair update posted.';
      refreshBoard();
    }catch(error){feedback.textContent=error.name==='Error' ? error.message : 'Update save nahi hua.';}
    finally {button.disabled=false;}
  });
  return card;
}
function drawReceipts() {
  const list=el('reports');list.replaceChildren();
  try {
    const local=records();el('count').textContent=local.length;
    if(!local.length)list.append(textNode('p','Is browser mein abhi koi receipt nahi hai.'));
    for(const row of local){
      const box=document.createElement('article');box.className='receipt';
      const place=textNode('h3',row.location);
      place.dataset.verbatim='';place.dir='auto';
      box.append(place,textNode('p',row.id));
      if(row.publicId){
        const link=textNode('a','Public board dekhein →');link.href='#board';box.append(link);
      } else {
        box.append(reportCard(row));
        if(!row.offline) box.append(textNode('small','Purani private report · Is browser mein saved'));
      }
      list.append(box);
    }
  }catch{list.textContent='Local receipts available nahi hain.';}
}
function showView(){
  const requested=location.hash.slice(1);
  const page=['inbox','dashboard','safety','board'].includes(requested)?requested:'report';
  for(const name of ['report','inbox','dashboard','safety','board']){
    el(name+'Panel').hidden=name!==page;
    if(name===page)el(name+'Tab').setAttribute('aria-current','page');else el(name+'Tab').removeAttribute('aria-current');
  }
  el('hero').hidden=page!=='report';el('stats').hidden=!['report','dashboard'].includes(page);
  if(page==='board')loadFeed();
  drawReceipts();refreshBoard();
  if(requested==='form')requestAnimationFrame(()=>el('form').scrollIntoView());
}
async function loadContent(){
  if(!hosted)return;
  try{
    const res=await fetch('/api/content',{cache:'no-store'});
    if(!res.ok)return;
    const {config}=await res.json();
    if(!config)return;
    if(config.heading!==defaultContent.heading)el('homeHeading').textContent=config.heading;
    if(config.intro!==defaultContent.intro)el('homeIntro').textContent=config.intro;
    config.places.forEach((p,i)=>{places[i][1]=p.title;places[i][2]=p.fact;});
    showPlace(currentPlace);
    directory.splice(0,directory.length,...config.contacts);
    renderDirectory();
  }catch{}
}
let currentPlace = 0;
function showPlace(index) {
  currentPlace = index;
  const [key, title, fact] = places[index];
  el('placeTitle').textContent = title;
  el('placeFact').textContent = fact;
  el('slide').textContent = (index + 1) + ' / ' + places.length;
  if (el('placeSource')) el('placeSource').href = placeSources[key];
  // Owner-published layouts may still use the earlier single-image element.
  if (el('placePhoto')) {
    el('placePhoto').src = 'places/' + key + '.webp';
    el('placePhoto').alt = title;
  }
}
function setupLandmarks() {
  const strip = el('landmarks'), play = el('placePlay');
  if (!strip || !play) return;
  const nativeStrip = strip.classList.contains('landmark-strip');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, touching = false, timer, frame;
  if (nativeStrip) {
    for (const [key] of places.slice(1)) {
      const img = new Image();
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.dataset.place = key; img.src = 'places/' + key + '.webp';
      strip.append(img);
    }
  }
  function schedule() {
    clearTimeout(timer);
    play.textContent = paused ? '▶' : 'Ⅱ';
    const label = paused ? 'Play landmark slideshow' : 'Pause landmark slideshow';
    play.setAttribute('aria-label', label);
    play.title = label;
    el('placeCaption')?.setAttribute('aria-live', paused ? 'polite' : 'off');
    if (!paused && !touching && visible && !document.hidden && !el('hero').hidden)
      timer = setTimeout(() => advance(1), 6500);
  }
  function advance(step) {
    const index = (currentPlace + step + places.length) % places.length;
    if (nativeStrip && strip.clientWidth) {
      const wrap = Math.abs(currentPlace - index) > 1;
      strip.scrollTo({left: index * strip.clientWidth, behavior: motion.matches || wrap ? 'instant' : 'smooth'});
    } else showPlace(index);
    schedule();
  }
  if (nativeStrip) {
    strip.addEventListener('scroll', () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!strip.clientWidth) return;
        const index = Math.max(0, Math.min(places.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
        if (index !== currentPlace) showPlace(index);
        schedule();
      });
    }, {passive:true});
    strip.addEventListener('pointerdown', () => { touching = true; schedule(); });
    const release = () => { if (touching) { touching = false; schedule(); } };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    strip.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault(); paused = true;
      advance(event.key === 'ArrowRight' ? 1 : -1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      if (strip.clientWidth) strip.scrollLeft = currentPlace * strip.clientWidth;
    }).observe(strip);
  } else {
    if (el('prevPlace')) el('prevPlace').onclick = () => { paused = true; advance(-1); };
    if (el('nextPlace')) el('nextPlace').onclick = () => { paused = true; advance(1); };
  }
  play.onclick = () => { paused = !paused; schedule(); };
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('hashchange', () => requestAnimationFrame(schedule));
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; schedule();
  }).observe(strip);
  showPlace(0);
  schedule();
}

setupLandmarks();
el('refresh').onclick=refreshBoard;
el('reloadFeed').onclick=()=>loadFeed();
el('more').onclick=()=>loadFeed(true);
window.addEventListener('hashchange',showView);
window.addEventListener('storage',drawReceipts);
setInterval(()=>{if(!document.hidden&&location.hash==='#dashboard')refreshBoard();
  if(!document.hidden&&location.hash==='#board'&&!el('feed').querySelector('details[open]')&&el('feed').children.length<=15)loadFeed();},30000);
if(!hosted){document.querySelector('footer a').hidden=true;el('submit').textContent='Offline demo mein save karein';}
showView();loadContent();
