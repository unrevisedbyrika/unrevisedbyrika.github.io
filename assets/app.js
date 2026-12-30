
'use strict';
const $=id=>document.getElementById(id), version=Number(document.documentElement.dataset.design);
const kinds={writings:'Writings',perspectives:'Perspectives',sketches:'Sketches',archive:'Archive'}, descriptions={writings:'writingsDescription',perspectives:'perspectivesDescription',sketches:'sketchesDescription'};
let content=window.UR_DEFAULT, rows=[], reviews=[], integrations={};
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
 const slide=el('figure',null,'slide'),frame=el('div',null,'ur-visual-image');
 
 const a=postLink(r,null);frame.append(imageFor(r));a.append(frame,el('h3',r.caption||r.title));slide.append(a,el('div',kinds[r.category],'category'));return slide;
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
function galleryCard(r){const fig=el('figure',null,'piece');if(r.image&&safeUrl(r.image)){const zoom=el('button');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+r.title);zoom.append(imageFor(r));zoom.onclick=()=>{const d=el('dialog',null,'viewer'),close=el('button','Close');close.type='button';close.onclick=()=>d.close();d.onclose=()=>{d.remove();zoom.focus()};d.append(close,imageFor(r),postLink(r,'Open post →'));d.querySelector('a').addEventListener('click',()=>d.close());document.body.append(d);d.showModal()};fig.append(zoom)}else{const a=postLink(r,null);a.append(imageFor(r));fig.append(a)}const cap=el('figcaption');cap.append(postLink(r,r.caption||r.title));fig.append(cap);return fig}
function collection(k){const panel=$('collection');panel.replaceChildren(collectionHeader(k));const sel=rows.filter(r=>k==='archive'||r.category===k);if(!sel.length){panel.append(el('p','Nothing here yet.','ur-status'));return}if(k==='sketches'||k==='perspectives'){const grid=el('div',null,'gallery');sel.forEach(r=>grid.append(galleryCard(r)));panel.append(grid)}else if(k==='archive'){let month='';sel.forEach(r=>{const d=new Date(r.date),m=isNaN(d)?'Undated':d.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'Asia/Jakarta'});if(m!==month){month=m;panel.append(el('h3',month))}const item=el('div',null,'entry');item.append(postLink(r,r.title),dateEl(r,true));panel.append(item)})}else{sel.forEach(r=>{const article=el('article'),h=el('h2');h.append(postLink(r,r.title));if(r.image){const a=postLink(r,null),img=imageFor(r);img.classList.add('cover');a.append(img);article.append(a)}article.append(dateEl(r),h,el('p',excerpt(r.body),'excerpt'),postLink(r,'Read more →','more'));panel.append(article)})}}
function readPost(r){const p=$('collection');p.replaceChildren();const a=el('article');a.append(dateEl(r));if(r.category==='writings'){a.append(el('h1',r.title));if(r.image){const im=imageFor(r);im.classList.add('cover');a.append(im)}a.append(el('div',r.body||'','post-body'),el('span','Rika','sign'))}else{const visual=el('div',null,'ur-visual-single');if(r.image){const f=el('figure');f.append(imageFor(r));if(r.caption)f.append(el('figcaption',r.caption));visual.append(f)}else visual.append(el('h1',r.title));if(r.body&&r.body!==r.caption)visual.append(el('p',r.body,'ur-visual-caption'));if(!r.body&&!r.caption)visual.append(el('p',r.title,'ur-visual-caption'));a.append(visual)}p.append(a);tracePanel(p,r);p.append(link('← Back to '+kinds[r.category],'#'+r.category,'more reading-return'))}
function route(){let page=location.hash.slice(1)||'home';if(page==='perspective')page='perspectives';if(page==='about'||page==='atas')page='home';let row=null;if(page.startsWith('post/')){try{row=rows.find(r=>r.slug===decodeURIComponent(page.slice(5)))}catch{}}const active=row?row.category:page;document.querySelectorAll('.links a').forEach(a=>{if(a.dataset.page===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$('urHome').hidden=page!=='home';$('collection').hidden=page==='home';if(page==='home'){document.title='Unrevised';version===2?home2():home1()}else if(row){document.title=row.title+' — Unrevised';readPost(row)}else if(kinds[page]){document.title=kinds[page]+' — Unrevised';collection(page)}else{document.title='Not found — Unrevised';$('collection').replaceChildren(el('h1','Page not found'),link('← Home','#home','more'))}}
function configure(data){content={settings:{...window.UR_DEFAULT.settings,...(data.settings||{})},posts:Array.isArray(data.posts)?data.posts:[],reviews:Array.isArray(data.reviews)?data.reviews:[]};const seen=new Set();rows=content.posts.filter(r=>r&&r.published!==false&&typeof r.slug==='string'&&r.slug&&typeof r.title==='string'&&['writings','perspectives','sketches'].includes(normalize(r.category))&&!seen.has(r.slug)&&seen.add(r.slug)).map(r=>({...r,category:normalize(r.category)})).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));reviews=content.reviews.filter(r=>r&&r.published!==false&&typeof r.quote==='string'&&r.quote.trim());$('urTaglineDisplay').textContent=content.settings.tagline;$('urVerseDisplay').textContent=content.settings.poem;$('urNoteDisplay').textContent=content.settings.homeNote||'';route()}


const REACTIONS={'🤍':'I felt seen','🌷':'A little hopeful','🌧️':'Bittersweet','🕊️':'A little lighter','💭':'Still thinking about it'};
function reactionEmoji(v){const raw=String(v||'').trim();return Object.keys(REACTIONS).find(e=>raw===e||raw===e+' '+REACTIONS[e])||'';}
function notesFor(r){return reviews.filter(n=>n.postSlug?n.postSlug===r.slug:!!n.postTitle&&String(n.postTitle).trim()===String(r.title).trim());}
function commentUrl(r){try{const u=new URL(integrations.commentFormUrl);if(u.protocol!=='https:'||u.hostname!=='docs.google.com'||!/^\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform$/.test(u.pathname))return '';u.search='';u.searchParams.set('usp','pp_url');const entry=String(integrations.commentTitleEntry||'');if(/^entry\.\d+$/.test(entry))u.searchParams.set(entry,r.title);return u.href;}catch{return ''}}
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

function tracePanel(panel,r){
 const section=el('section',null,'trace'),url=commentUrl(r),approved=notesFor(r),details=el('details'),summary=el('summary'),indicator=el('span','Write a note  +'),inner=el('div',null,'trace-inner');
 summary.append(el('span','Leave a trace'),indicator);details.append(summary,inner);
 inner.append(el('p','If something here stayed with you, leave a little of yourself behind. Only selected notes are published after review.','trace-intro'));
 details.addEventListener('toggle',()=>{indicator.textContent=details.open?'Close  −':'Write a note  +'});
 if(url){
   const responder=new URL(url),knownForm='/forms/d/e/1FAIpQLScOymPrDICklRQu5eE6lxyfzAcZG6VCJgrVzgNXHIDbKMY1yw/viewform';
   // The form field IDs below belong only to this particular published form.
   if(responder.pathname===knownForm&&integrations.commentTitleEntry==='entry.532594690'){
     const form=el('form'),name=el('input'),note=el('textarea'),nameLabel=el('label','Name or pen-name (optional)'),noteLabel=el('label','Your little notes'),field=el('fieldset',null,'trace-reactions'),opts=el('div',null,'trace-options'),actions=el('div',null,'trace-actions'),button=el('button','Post a note'),hint=el('span','No account needed · opens Google’s confirmation','trace-hint');
     form.method='post';responder.pathname=responder.pathname.replace(/viewform$/,'formResponse');responder.search='';form.action=responder.href;form.target='_blank';form.rel='noopener noreferrer';
     const hidden=(key,value)=>{const input=el('input');input.type='hidden';input.name=key;input.value=value;form.append(input)};
     hidden('entry.532594690',r.title);hidden('fvv','1');hidden('pageHistory','0');
     name.type='text';name.name='entry.1082422107';name.id='trace-name';name.placeholder='Anonymous';name.maxLength=80;nameLabel.htmlFor=name.id;
     note.name='entry.1854775860';note.id='trace-body';note.placeholder='Write what you felt…';note.required=true;note.maxLength=4000;noteLabel.htmlFor=note.id;
     note.addEventListener('input',()=>note.setCustomValidity(''));
     field.append(el('legend','How did this piece make you feel?'),opts);
     Object.entries(REACTIONS).forEach(([emoji,caption],i)=>{const item=el('label',null,'trace-reaction'),radio=el('input');radio.type='radio';radio.name='entry.1100650918';radio.value=emoji+' '+caption;if(i===0)radio.required=true;item.append(radio,el('span',emoji,'reaction-emoji'),el('span',caption));opts.append(item)});
     button.type='submit';actions.append(hint,button);
     form.append(nameLabel,name,field,noteLabel,note,el('p','Selected notes may be published after review. Please do not include private information.','trace-hint'),actions);
     form.addEventListener('submit',e=>{if(!note.value.trim()){e.preventDefault();note.setCustomValidity('Please write a little note.');note.reportValidity()}});
     inner.append(form);
   }
   const fallback=link('Open Google Form instead ↗',url,'trace-open-form');fallback.target='_blank';fallback.rel='noopener noreferrer';inner.append(fallback);
 }else inner.append(el('p','Reader feedback will be available soon.','trace-hint'));
 section.append(details);
 const list=el('div',null,'trace-comments');
 if(approved.length){
   const counts=Object.fromEntries(Object.keys(REACTIONS).map(e=>[e,0]));approved.forEach(n=>{const e=reactionEmoji(n.reaction);if(e)counts[e]++});
   if(Object.values(counts).some(Boolean)){list.append(el('span','Reactions from published notes','trace-kicker'));const tally=el('div',null,'trace-tally');Object.entries(counts).filter(([,v])=>v).forEach(([e,v])=>tally.append(el('span',e+' '+v)));list.append(tally);}
   list.append(quoteRail('Reader notes',approved.map(n=>({...n,mood:reactionEmoji(n.reaction)}))));
 }else{list.append(el('p','No reader notes yet.','trace-empty'));}
 section.append(list);panel.append(section);
}

function toggleText(){$('toggle').textContent=document.documentElement.dataset.theme==='dark'?'Light':'Dark'}
toggleText();$('toggle').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ur-theme',t)}catch{}toggleText()};
$('backTop').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
configure(window.UR_DEFAULT);
Promise.all(['content.json','content/writings.json','content/perspectives.json','content/sketches.json','content/reviews.json'].map(path=>fetch(path,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Content unavailable: '+path);return r.json()})).concat(fetch('integrations.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))))
.then(([site,writings,perspectives,sketches,notes,config])=>{integrations=config||{};syncContact();const posts=[...['writings','perspectives','sketches'].flatMap((category,i)=>{const entries=[writings,perspectives,sketches][i];if(!Array.isArray(entries))throw Error(category+' must be a list');return entries.filter(post=>post&&typeof post.slug==='string'&&post.slug.trim()).map(post=>({...post,category,slug:category+'/'+post.slug}))})];configure({settings:site.settings,posts,reviews:notes})}).catch(()=>{$('loadStatus').hidden=false;$('loadStatus').textContent='Content could not be loaded. Please refresh or check content.json.'});

const originalNav=document.querySelector('body > nav.links'),sticky=document.getElementById('urSticky');
function syncSticky(){sticky.hidden=originalNav.getBoundingClientRect().bottom>0;}
addEventListener('scroll',syncSticky,{passive:true});addEventListener('resize',syncSticky);
new ResizeObserver(syncSticky).observe(originalNav);syncSticky();
