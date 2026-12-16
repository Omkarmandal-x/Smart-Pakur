function reportDate(value) {
  const element=document.createElement('time');
  const date=new Date(value);
  if (Number.isFinite(date.getTime())) {
    element.dateTime=date.toISOString();
    element.textContent=date.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  }
  return element;
}
function reportCard(row) {
  const card=document.createElement('article');
  card.className='report-card';
  const photo=new Image();
  photo.loading='lazy'; photo.src=row.photo; photo.alt='Issue photo';
  const content=document.createElement('div');
  content.className='card-body';
  const top=document.createElement('div');
  top.className='card-top';
  const status=document.createElement('strong');
  const solved=row.status==='solved';
  status.className=solved?'pill done':'pill'; status.textContent=solved?'✓ Solved':'◷ Pending';
  const date=reportDate(row.date);
  top.append(status,date);
  const title=document.createElement('h3'),issue=document.createElement('small'),copy=document.createElement('p');
  title.textContent=row.location; issue.textContent=row.issue; copy.textContent=row.details;
  for (const node of [title,copy]) {node.dataset.verbatim=''; node.dir='auto';}
  content.append(top,issue,title);
  if(row.details) content.append(copy);
  if(row.resolution) {
    const repair=document.createElement('section');
    repair.className='repair-proof';
    const caption=document.createElement('b'); caption.textContent='Kaam ke baad';
    const after=new Image();after.loading='lazy';after.src=row.resolution.photo;after.alt='Photo after repair';
    const note=document.createElement('p');note.textContent=row.resolution.note;note.dataset.verbatim='';note.dir='auto';
    const time=reportDate(row.resolution.date);
    repair.append(caption,after,note,time);content.append(repair);
  }
  card.append(photo,content);
  return card;
}
