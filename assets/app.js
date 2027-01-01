
'use strict';
const $=id=>document.getElementById(id), version=Number(document.documentElement.dataset.design);
const kinds={writings:'Writings',perspectives:'Perspectives',sketches:'Sketches',archive:'Archive'}, descriptions={writings:'writingsDescription',perspectives:'perspectivesDescription',sketches:'sketchesDescription'};
let content=window.UR_DEFAULT, rows=[], reviews=[], baseReviews=[], liveReviews=[], integrations={};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n}
function link(text,url,cls){const a=el('a',text,cls);a.href=url;return a}
function safeUrl(raw){if(typeof raw!=='string'||!raw.trim())return '';try{const u=new URL(raw,location.href);if(u.protocol==='https:'||(u.protocol==='http:'&&location.protocol==='http:'&&u.origin===location.origin)||(u.protocol==='file:'&&location.protocol==='file:'))return u.href}catch{}return ''}
const normalize=v=>({writing:'writings',perspective:'perspectives',sketch:'sketches'}[v]||v);
function dateText(raw,short=false){const d=new Date(raw);return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:short?'short':'long',year:'numeric',timeZone:'Asia/Jakarta'})}
function dateEl(row,short=false){const t=el('time',dateText(row.date,short));t.dateTime=row.date||'';return t}
function postLink(row,text,cls){return link(text,'#post/'+encodeURIComponent(row.slug),cls)}
function excerpt(s){s=String(s||'').trim();return s.length>190?s.slice(0,187).replace(/\s+\S*$/,'')+'…':s}
function imageFor(row){const src=safeUrl(row.image);if(!src)return el('div','No image yet','ur-no-image');const i=el('img');i.src=src;i.alt=row.imageAlt||row.title;i.loading='lazy';i.decoding='async';return i}
function titleHead(k){const h=el('div',null,'ur-section-head');h.append(el('h2',kinds[k]),link('View all →','#'+k,'more'));return h}
function thumb(row){const f=el('figure',null,'ur-thumb'),a=postLink(row,null,'ur-image-link');a.append(imageFor(row));const cap=el('figcaption');cap.append(postLink(row,row.caption||row.title,'ur-caption'));f.append(a,cap);return f}
function home1(){const latest=$('urLatest');latest.replaceChildren();const sec=el('section',null,'ur-home-section');sec.append(titleHead('writings'));const list=el('ul',null,'ur-home-titles'),w=rows.filter(r=>r.category==='writings').slice(0,3);w.forEach(r=>{const li=el('li');li.append(postLink(r,r.title));list.append(li)});sec.append(w.length?list:el('p','No writings yet.','ur-status'));latest.append(sec);const cols=el('div',null,'ur-home-columns');['perspectives','sketches'].forEach(k=>{const s=el('section',null,'ur-home-section');s.append(titleHead(k));const grid=el('div',null,'ur-thumb-grid'),selected=rows.filter(r=>r.category===k).slice(0,2);selected.forEach(r=>grid.append(thumb(r)));s.append(selected.length?grid:el('p',k==='sketches'?'No sketches yet.':'No photographs yet.','ur-status'));cols.append(s)});latest.append(cols)}
function carousel(title,items,render,empty,action){const sec=el('section',null,'carousel-section'),head=el('div',null,'carousel-heading'),actions=el('div',null,'carousel-actions');head.append(el('h2',title),actions);sec.append(head);if(action)actions.append(action);if(!items.length){sec.append(el('p',empty,'carousel-empty'));return sec}const rail=el('div',null,'sliding-row');rail.tabIndex=0;rail.setAttribute('role','region');rail.setAttribute('aria-label',title+' slides');items.forEach(item=>rail.append(render(item)));const prev=el('button','←'),next=el('button','→');prev.type=next.type='button';prev.setAttribute('aria-label','Previous '+title.toLowerCase());next.setAttribute('aria-label','Next '+title.toLowerCase());actions.append(prev,next);const step=()=>rail.firstElementChild.getBoundingClientRect().width+16,update=()=>{prev.disabled=rail.scrollLeft<=1;next.disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2},behavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';prev.onclick=()=>rail.scrollBy({left:-step(),behavior:behavior()});next.onclick=()=>rail.scrollBy({left:step(),behavior:behavior()});rail.addEventListener('scroll',update,{passive:true});const observer=new ResizeObserver(update);observer.observe(rail);sec.append(rail);requestAnimationFrame(update);return sec}
function postSlide(r){const card=el('div',null,'slide');card.append(el('div',kinds[r.category],'category'));const a=postLink(r,null);if(r.image)a.append(imageFor(r));a.append(el('h3',r.title));card.append(a);if(!r.image&&r.body)card.append(el('p',excerpt(r.body)));else if(r.caption)card.append(el('p',excerpt(r.caption)));card.append(dateEl(r,true));return card}
function reviewSlide(r){const card=el('div',null,'slide review-slide');card.append(el('blockquote','“'+r.quote+'”'),el('span',r.name||'Anonymous reader','byline'));return card}

function followPanel(){
 const username=String(integrations.newsletterUsername||'').trim();
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(username))return null;
 const sec=el('section',null,'ur-follow'),title=el('h2','Stay in bloom'),intro=el('p','A little note whenever something new unfolds.'),form=el('form'),input=el('input'),button=el('button','Follow Unrevised'),hint=el('small','By subscribing, you agree to receive Unrevised emails. You can unsubscribe anytime.');
 form.method='post';form.action='https://buttondown.com/api/emails/embed-subscribe/'+encodeURIComponent(username);form.target='_blank';form.rel='noopener noreferrer';
 input.type='email';input.name='email';input.required=true;input.placeholder='Your email address';input.autocomplete='email';input.setAttribute('aria-label','Your email address');
 button.type='submit';form.append(input,button);sec.append(title,intro,form,hint);return sec;
}
function autoCards(sec){
 const rail=sec.querySelector('.sliding-row'),controls=sec.querySelector('.carousel-actions');if(!rail||rail.children.length<2)return sec;
 sec.classList.add('ur-auto-carousel');const button=el('button','Pause','ur-auto-toggle');button.type='button';controls.insertBefore(button,controls.querySelector('button'));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let paused=motion.matches,hover=false,visible=false;if(paused)button.textContent='Play';
 button.onclick=()=>{paused=!paused;button.textContent=paused?'Play':'Pause';button.setAttribute('aria-label',paused?'Play carousel':'Pause carousel')};
 sec.addEventListener('mouseenter',()=>hover=true);sec.addEventListener('mouseleave',()=>hover=false);
 const obs=new IntersectionObserver(e=>{visible=!!e[0]?.isIntersecting},{threshold:0.1});obs.observe(sec);
 const timer=setInterval(()=>{if(!sec.isConnected){clearInterval(timer);obs.disconnect();return}if(!visible||paused||hover||sec.contains(document.activeElement)||document.hidden)return;
  const max=rail.scrollWidth-rail.clientWidth;if(max<=2)return;const step=rail.firstElementChild.getBoundingClientRect().width+16;
  rail.scrollTo({left:rail.scrollLeft>=max-4?0:Math.min(max,rail.scrollLeft+step),behavior:motion.matches?'instant':'smooth'});
 },4500);
 return sec;
}
function visualSlide(r){
 const slide=el('figure',null,'slide'+(r.category==='sketches'?' ur-sketch-slide':'')),frame=el('div',null,'ur-visual-image');
 const a=postLink(r,null);frame.append(imageFor(r));a.append(frame,el('h3',r.title));slide.append(a);
 if(r.caption&&r.caption!==r.title)slide.append(el('p',r.caption,'ur-visual-summary'));
 slide.append(el('div',kinds[r.category],'category'));return slide;
}

function visualGrid(items,links){
 const sec=el('section',null,'carousel-section ur-visual-rail'),heading=el('div',null,'carousel-heading'),actions=el('div',null,'carousel-actions'),grid=el('div',null,'ur-static-gallery');
 actions.append(links);heading.append(el('h2','Visual journal'),actions);
 items.forEach(r=>grid.append(visualSlide(r)));sec.append(heading,items.length?grid:el('p','New images will appear here.','carousel-empty'));return sec;
}

function home2(){const latest=$('urLatest');latest.replaceChildren();
 const writings=rows.filter(r=>r.category==='writings').slice(0,9),visuals=rows.filter(r=>['perspectives','sketches'].includes(r.category)&&r.image).slice(0,10);
 const writingSec=autoCards(carousel('Latest writings',writings,postSlide,'New writings will appear here.',link('View writings →','#writings','more')));
 const galleryLinks=document.createDocumentFragment();galleryLinks.append(link('Perspectives →','#perspectives','more'),link('Sketches →','#sketches','more'));const visualSec=visualGrid(visuals,galleryLinks);
 const homeReviews=reviews.map(r=>({...r,mood:reactionEmoji(r.reaction)}));
 latest.append(writingSec,visualSec,quoteRail('Reader notes',homeReviews));const follow=followPanel();if(follow)latest.append(follow);
}
function collectionHeader(k){const h=el('div',null,'ur-collection-header');h.append(el('h1',kinds[k]));if(descriptions[k])h.append(el('p',content.settings[descriptions[k]]||'','ur-description'));return h}
function showGalleryViewer(items,start,trigger){
 const pictures=items.filter(r=>r.image&&safeUrl(r.image));let current=pictures.findIndex(r=>r.slug===start.slug);if(current<0)return;
 const dialog=el('dialog',null,'viewer ur-gallery-viewer'),toolbar=el('div',null,'ur-viewer-toolbar'),close=el('button','Close'),counter=el('span',null,'ur-viewer-counter');
 const stage=el('div',null,'ur-viewer-stage'),photo=el('div',null,'ur-viewer-photo'),previous=el('button','←','ur-viewer-prev'),next=el('button','→','ur-viewer-next');
 const info=el('div',null,'ur-viewer-info'),title=el('h2',null,'ur-viewer-title'),caption=el('p',null,'ur-viewer-caption'),open=link('Open post →','#home','more');
 title.id='ur-gallery-viewer-title';dialog.setAttribute('aria-labelledby',title.id);counter.setAttribute('aria-live','polite');counter.setAttribute('aria-atomic','true');
 close.type=previous.type=next.type='button';previous.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');
 toolbar.append(counter,close);stage.append(previous,photo,next);info.append(title,caption,open);dialog.append(toolbar,stage,info);
 function render(){const row=pictures[current],img=imageFor(row);img.loading='eager';photo.replaceChildren(img);title.textContent=row.title;caption.textContent=row.caption||'';caption.hidden=!row.caption||row.caption===row.title;counter.textContent=(current+1)+' / '+pictures.length;open.href='#post/'+encodeURIComponent(row.slug);previous.disabled=next.disabled=pictures.length<2;}
 function advance(dir){if(pictures.length<2)return;current=(current+dir+pictures.length)%pictures.length;render();}
 previous.onclick=()=>advance(-1);next.onclick=()=>advance(1);close.onclick=()=>dialog.close();open.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}});
 let touch=null;photo.addEventListener('touchstart',e=>{if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null},{passive:true});
 photo.addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)advance(dx<0?1:-1)},{passive:true});
 photo.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 dialog.onclose=()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})};
 render();document.body.append(dialog);dialog.showModal();close.focus({preventScroll:true});
}
function galleryCard(r,items){const fig=el('figure',null,'piece'+(r.category==='sketches'?' ur-sketch-piece':''));if(r.image&&safeUrl(r.image)){const zoom=el('button');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+r.title);zoom.append(imageFor(r));zoom.onclick=()=>showGalleryViewer(items,r,zoom);fig.append(zoom)}else{const a=postLink(r,null);a.append(imageFor(r));fig.append(a)}const cap=el('figcaption');cap.append(postLink(r,r.title,'ur-piece-title'));if(r.caption&&r.caption!==r.title)cap.append(el('p',r.caption,'ur-piece-caption'));fig.append(cap);return fig}

function collection(k){const panel=$('collection');panel.replaceChildren(collectionHeader(k));const sel=rows.filter(r=>k==='archive'||r.category===k);if(!sel.length){panel.append(el('p','Nothing here yet.','ur-status'));return}if(k==='sketches'||k==='perspectives'){const grid=el('div',null,'gallery'+(k==='sketches'?' ur-sketch-gallery':''));sel.forEach(r=>grid.append(galleryCard(r,sel)));panel.append(grid)}else if(k==='archive'){let month='';sel.forEach(r=>{const d=new Date(r.date),m=isNaN(d)?'Undated':d.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'Asia/Jakarta'});if(m!==month){month=m;panel.append(el('h3',month))}const item=el('div',null,'entry');item.append(postLink(r,r.title),dateEl(r,true));panel.append(item)})}else{sel.forEach(r=>{const article=el('article'),h=el('h2');h.append(postLink(r,r.title));if(r.image){const a=postLink(r,null),img=imageFor(r);img.classList.add('cover');a.append(img);article.append(a)}article.append(dateEl(r),h,el('p',excerpt(r.body),'excerpt'),postLink(r,'Read more →','more'));panel.append(article)})}}
function postNavigation(r){
 const series=rows.filter(item=>item.category===r.category),index=series.findIndex(item=>item.slug===r.slug);
 if(index<0||series.length<2)return null;
 const nav=el('nav',null,'ur-post-navigation');nav.setAttribute('aria-label',kinds[r.category]+' post navigation');
 function make(item,direction,label){if(!item)return el('span',null,'ur-post-nav-empty');const a=postLink(item,null,'ur-post-nav-link '+direction);a.setAttribute('rel',direction==='ur-previous'?'prev':'next');a.append(el('span',label,'ur-post-nav-label'),el('span',item.title,'ur-post-nav-title'));return a;}
 nav.append(make(series[index-1],'ur-previous','← Previous'),make(series[index+1],'ur-next','Next →'));return nav;
}
function readPost(r){const p=$('collection');p.replaceChildren();const a=el('article');a.append(dateEl(r));if(r.category==='writings'){a.append(el('h1',r.title));if(r.image){const im=imageFor(r);im.classList.add('cover');a.append(im)}a.append(el('div',r.body||'','post-body'),el('span','Rika','sign'))}else{const visual=el('div',null,'ur-visual-single');visual.append(el('h1',r.title,'ur-visual-post-title'));if(r.image){const f=el('figure');f.append(imageFor(r));if(r.caption)f.append(el('figcaption',r.caption));visual.append(f)}if(r.body&&r.body!==r.caption)visual.append(el('p',r.body,'ur-visual-caption'));a.append(visual)}p.append(a);const pager=postNavigation(r);if(pager)p.append(pager);tracePanel(p,r);p.append(link('← Back to '+kinds[r.category],'#'+r.category,'more reading-return'))}
function route(){let page=location.hash.slice(1)||'home';if(page==='perspective')page='perspectives';if(page==='about'||page==='atas')page='home';let row=null;if(page.startsWith('post/')){try{row=rows.find(r=>r.slug===decodeURIComponent(page.slice(5)))}catch{}}const active=row?row.category:page;document.querySelectorAll('.links a').forEach(a=>{if(a.dataset.page===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$('urHome').hidden=page!=='home';$('collection').hidden=page==='home';if(page==='home'){document.title='Unrevised';version===2?home2():home1()}else if(row){document.title=row.title+' — Unrevised';readPost(row)}else if(kinds[page]){document.title=kinds[page]+' — Unrevised';collection(page)}else{document.title='Not found — Unrevised';$('collection').replaceChildren(el('h1','Page not found'),link('← Home','#home','more'))}}
function configure(data){content={settings:{...window.UR_DEFAULT.settings,...(data.settings||{})},posts:Array.isArray(data.posts)?data.posts:[],reviews:Array.isArray(data.reviews)?data.reviews:[]};const seen=new Set();rows=content.posts.filter(r=>r&&r.published!==false&&typeof r.slug==='string'&&r.slug&&typeof r.title==='string'&&['writings','perspectives','sketches'].includes(normalize(r.category))&&!seen.has(r.slug)&&seen.add(r.slug)).map(r=>({...r,category:normalize(r.category)})).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));baseReviews=content.reviews.filter(r=>r&&r.published!==false&&typeof r.quote==='string'&&r.quote.trim());mergeReviews();$('urTaglineDisplay').textContent=content.settings.tagline;$('urVerseDisplay').textContent=content.settings.poem;$('urNoteDisplay').textContent=content.settings.homeNote||'';route()}


const REACTIONS={'🤍':'I felt seen','🌷':'A little hopeful','🌧️':'Bittersweet','🕊️':'A little lighter','💭':'Still thinking about it'};
function reactionEmoji(v){const raw=String(v||'').trim();return Object.keys(REACTIONS).find(e=>raw===e||raw===e+' '+REACTIONS[e])||'';}
function notesFor(r){return reviews.filter(n=>n.postSlug?n.postSlug===r.slug:!!n.postTitle&&String(n.postTitle).trim()===String(r.title).trim());}
function commentsEndpoint(){try{const u=new URL(String(integrations.commentsWebAppUrl||''));if(u.origin!=='https://script.google.com'||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname))return '';u.search='';u.hash='';return u.href}catch{return ''}}
function randomHex(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
function clientID(){let id='';try{id=localStorage.getItem('ur-reader-id')||''}catch{}if(!/^[a-f0-9]{32}$/.test(id)){id=randomHex();try{localStorage.setItem('ur-reader-id',id)}catch{}}return id}
const localClientID=clientID(),pendingRequests=new Map();
function fromFrame(source,frame){try{let w=source;for(let i=0;i<6&&w;i++){if(w===frame.contentWindow)return true;const parent=w.parent;if(parent===w)break;w=parent}}catch{}return false}
addEventListener('message',event=>{
 if(!/^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com)$/.test(event.origin))return;
 const d=event.data;if(!d||d.kind!=='unrevised-comments-v1'||typeof d.nonce!=='string')return;
 const req=pendingRequests.get(d.nonce);if(!req||!fromFrame(event.source,req.frame))return;
 req.finish(d.ok===true&&Array.isArray(d.notes)?{ok:true,notes:d.notes}:{ok:false,error:typeof d.error==='string'?d.error.slice(0,200):'Could not confirm your request.'});
});
function commentRequest(action,payload={},id=randomHex()){
 return new Promise(resolve=>{
  const endpoint=commentsEndpoint();if(!endpoint){resolve({ok:false,error:'Reader notes are not connected yet.'});return;}
  const frame=el('iframe');frame.hidden=true;frame.title='Unrevised comments service';frame.name='ur-comment-'+id;frame.referrerPolicy='no-referrer';document.body.append(frame);
  const finish=data=>{clearTimeout(timer);pendingRequests.delete(id);frame.remove();resolve(data)};
  const timer=setTimeout(()=>finish({ok:false,uncertain:true,error:action==='post'?'Could not confirm your note yet. Try again with the same note, or refresh to check.':'Could not load reader notes. Please refresh.'}),30000);
  pendingRequests.set(id,{frame,finish});
  if(action==='read'){const url=new URL(endpoint);url.searchParams.set('action','read');url.searchParams.set('nonce',id);frame.src=url.href}
  else{
   const form=el('form');form.hidden=true;form.method='post';form.action=endpoint;form.target=frame.name;
   for(const [k,v] of Object.entries({action:'post',nonce:id,client:localClientID,...payload})){const input=el('input');input.type='hidden';input.name=k;input.value=v;form.append(input)}
   document.body.append(form);form.submit();form.remove();
  }
 });
}
function mergeReviews(){
 const seen=new Set(),known=new Set(rows.map(r=>r.slug));reviews=[];
 for(const n of [...liveReviews,...baseReviews]){
  if(!n||typeof n.quote!=='string'||!n.quote.trim())continue;
  if(n.postSlug&&!known.has(n.postSlug))continue;
  const key=[n.postSlug||n.postTitle||'',n.name||'Anonymous reader',n.quote,reactionEmoji(n.reaction)].map(x=>String(x).trim()).join('\n');
  if(seen.has(key))continue;seen.add(key);reviews.push(n);
 }
}
function applyLiveNotes(notes){
 liveReviews=notes.slice(0,250).filter(n=>n&&typeof n.postSlug==='string'&&typeof n.quote==='string'&&typeof n.name==='string').map(n=>({postSlug:n.postSlug.slice(0,200),postTitle:String(n.postTitle||'').slice(0,240),name:n.name.slice(0,80),quote:n.quote.slice(0,2000),reaction:reactionEmoji(n.reaction)}));
 mergeReviews();
 const page=location.hash.slice(1)||'home';
 if(page==='home'||page==='about'||page==='atas'){const prior=$('urLatest').querySelector('.ur-quotes');if(prior)prior.replaceWith(quoteRail('Reader notes',reviews.map(r=>({...r,mood:reactionEmoji(r.reaction)}))));return}
 if(page.startsWith('post/')){let r;try{r=rows.find(x=>x.slug===decodeURIComponent(page.slice(5)))}catch{}const old=$('collection').querySelector('.trace-comments');if(r&&old)old.replaceWith(traceComments(r))}
}
let loadingComments=false,lastCommentFetch=0,commentMutation=0;
async function refreshComments(){if(!commentsEndpoint()||loadingComments||Date.now()-lastCommentFetch<15000)return;loadingComments=true;const generation=commentMutation,result=await commentRequest('read');loadingComments=false;if(result.ok&&generation===commentMutation){lastCommentFetch=Date.now();applyLiveNotes(result.notes)}}
function syncContact(){const e=String(integrations.contactEmail||'').trim(),label=$('urContactEmail'),wrap=$('urContact');if(!label||!wrap)return;const ok=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(e)&&e.length<255;wrap.hidden=!ok;if(ok){label.textContent=e;label.href='mailto:'+e}}

function quoteRail(title,items){
 const sec=el('section',null,'ur-quotes'),head=el('div',null,'ur-quotes-head'),controls=el('div',null,'ur-quotes-controls'),rail=el('div',null,'ur-quote-rail');
 head.append(el('h2',title),controls);rail.tabIndex=0;rail.setAttribute('role','region');rail.setAttribute('aria-label',title);
 items.forEach(r=>{const card=el('div',null,'ur-quote-card');card.append(el('blockquote','“'+r.quote+'”'),el('cite',(r.mood?r.mood+'  ':'')+(r.name||'Anonymous reader')));rail.append(card)});
 const prev=el('button','←'),next=el('button','→'),pause=el('button','Pause');
 for(const b of [prev,next,pause])b.type='button';
 prev.setAttribute('aria-label','Previous quote');next.setAttribute('aria-label','Next quote');
 let paused=false,hovered=false,visible=false;const motion=matchMedia('(prefers-reduced-motion: reduce)');if(motion.matches){paused=true;pause.textContent='Play'}
 function move(dir){const max=Math.max(0,rail.scrollWidth-rail.clientWidth),step=rail.firstElementChild?.getBoundingClientRect().width+10||200;if(!max)return;let left=rail.scrollLeft+dir*step;if(dir>0&&rail.scrollLeft>=max-4)left=0;if(dir<0&&rail.scrollLeft<=4)left=max;rail.scrollTo({left:Math.max(0,Math.min(max,left)),behavior:motion.matches?'instant':'smooth'});}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Play automatic scrolling':'Pause automatic scrolling')};
 sec.addEventListener('mouseenter',()=>hovered=true);sec.addEventListener('mouseleave',()=>hovered=false);
 const observer=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting},{threshold:0.1});if(items.length>1)observer.observe(sec);
 const timer=items.length>1?setInterval(()=>{if(!sec.isConnected){clearInterval(timer);observer.disconnect();return}if(visible&&!paused&&!hovered&&!sec.contains(document.activeElement)&&!document.hidden)move(1)},4500):null;
 if(items.length>1)controls.append(prev,next,pause);sec.append(head,items.length?rail:el('p','No reader notes yet.','ur-quote-empty'));return sec;
}

function traceComments(r){
 const approved=notesFor(r),list=el('div',null,'trace-comments');
 if(approved.length){
  const counts=Object.fromEntries(Object.keys(REACTIONS).map(e=>[e,0]));approved.forEach(n=>{const e=reactionEmoji(n.reaction);if(e)counts[e]++});
  if(Object.values(counts).some(Boolean)){list.append(el('span','Reader reactions','trace-kicker'));const tally=el('div',null,'trace-tally');Object.entries(counts).filter(([,v])=>v).forEach(([e,v])=>tally.append(el('span',e+' '+v)));list.append(tally)}
  list.append(quoteRail('Reader notes',approved.map(n=>({...n,mood:reactionEmoji(n.reaction)}))));
 }else list.append(el('p','No reader notes yet.','trace-empty'));
 return list;
}
function tracePanel(panel,r){
 const section=el('section',null,'trace'),details=el('details'),summary=el('summary'),indicator=el('span','Write a note  +'),inner=el('div',null,'trace-inner');
 summary.append(el('span','Leave a trace'),indicator);details.append(summary,inner);
 details.addEventListener('toggle',()=>{indicator.textContent=details.open?'Close  −':'Write a note  +'});
 inner.append(el('p','If something here stayed with you, leave a little of yourself behind.','trace-intro'));
 if(commentsEndpoint()){
  const form=el('form'),name=el('input'),note=el('textarea'),nameLabel=el('label','Name or pen-name (optional)'),noteLabel=el('label','Your little notes'),field=el('fieldset',null,'trace-reactions'),opts=el('div',null,'trace-options'),actions=el('div',null,'trace-actions'),button=el('button','Post a note'),hint=el('span','No account needed','trace-hint'),status=el('p','','trace-submit-status'),consent=el('label',null,'trace-consent'),check=el('input'),trap=el('input');
  name.type='text';name.name='name';name.id='trace-name';name.placeholder='Anonymous';name.maxLength=80;nameLabel.htmlFor=name.id;
  note.name='quote';note.id='trace-body';note.placeholder='Write what you felt…';note.required=true;note.maxLength=2000;noteLabel.htmlFor=note.id;
  note.addEventListener('input',()=>note.setCustomValidity(''));
  field.append(el('legend','How did this piece make you feel?'),opts);
  Object.entries(REACTIONS).forEach(([emoji,caption],i)=>{const item=el('label',null,'trace-reaction'),radio=el('input');radio.type='radio';radio.name='reaction';radio.value=emoji+' '+caption;if(i===0)radio.required=true;item.append(radio,el('span',emoji,'reaction-emoji'),el('span',caption));opts.append(item)});
  check.type='checkbox';check.name='consent';check.required=true;check.value='yes';consent.append(check,el('span','I understand my note, pen-name and reaction will be public. Please do not share private information.'));
  trap.type='text';trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.hidden=true;trap.setAttribute('aria-hidden','true');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');button.type='submit';actions.append(hint,button);
  form.append(nameLabel,name,field,noteLabel,note,consent,trap,actions,status);
  let lastPayload='',requestID='';
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(button.disabled)return;if(!note.value.trim()){note.setCustomValidity('Please write a little note.');note.reportValidity();return}
   const fd=new FormData(form),payload={postSlug:r.slug,postTitle:r.title,name:name.value.trim(),quote:note.value.trim(),reaction:fd.get('reaction')||'',consent:fd.get('consent')||'',website:trap.value};
   const signature=JSON.stringify(payload);if(lastPayload!==signature||!requestID){requestID=randomHex();lastPayload=signature}
   button.disabled=true;button.textContent='Sending…';status.textContent='Posting your note…';status.dataset.state='pending';
   const result=await commentRequest('post',payload,requestID);button.disabled=false;button.textContent='Post a note';
   if(result.ok){form.reset();lastPayload='';requestID='';status.textContent='Thank you for leaving a trace. Your note is now public. 🌷';status.dataset.state='success';commentMutation++;lastCommentFetch=Date.now();applyLiveNotes(result.notes)}
   else{status.textContent=result.error;status.dataset.state='error'}
  });
  inner.append(form);
 }else inner.append(el('p','Reader feedback will be available soon.','trace-hint'));
 section.append(details,traceComments(r));panel.append(section);
}
function toggleText(){$('toggle').textContent=document.documentElement.dataset.theme==='dark'?'Light':'Dark'}
toggleText();$('toggle').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ur-theme',t)}catch{}toggleText()};
$('backTop').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
addEventListener('hashchange',()=>{route();window.scrollTo(0,0);refreshComments()});
configure(window.UR_DEFAULT);
Promise.all(['content.json','content/writings.json','content/perspectives.json','content/sketches.json','content/reviews.json'].map(path=>fetch(path,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Content unavailable: '+path);return r.json()})).concat(fetch('integrations.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))))
.then(([site,writings,perspectives,sketches,notes,config])=>{integrations=config||{};syncContact();const posts=[...['writings','perspectives','sketches'].flatMap((category,i)=>{const entries=[writings,perspectives,sketches][i];if(!Array.isArray(entries))throw Error(category+' must be a list');return entries.filter(post=>post&&typeof post.slug==='string'&&post.slug.trim()).map(post=>({...post,category,slug:category+'/'+post.slug}))})];configure({settings:site.settings,posts,reviews:notes});refreshComments()}).catch(()=>{$('loadStatus').hidden=false;$('loadStatus').textContent='Content could not be loaded. Please refresh or check content.json.'});

const originalNav=document.querySelector('body > nav.links'),sticky=document.getElementById('urSticky');
function syncSticky(){sticky.hidden=originalNav.getBoundingClientRect().bottom>0;}
addEventListener('scroll',syncSticky,{passive:true});addEventListener('resize',syncSticky);
new ResizeObserver(syncSticky).observe(originalNav);syncSticky();
