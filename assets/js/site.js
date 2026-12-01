(function(){
const $=id=>document.getElementById(id);
const root=document.documentElement;
const ITEMS=window.UMOYA_DATA.items,BY={};ITEMS.forEach(i=>BY[i.id]=i);
const GAL=window.UMOYA_GALLERY,REV=window.UMOYA_REVIEWS;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const desk=matchMedia('(min-width: 900px)').matches;
const G=window.gsap,ST=window.ScrollTrigger;
const anim=!reduce;                        // CSS-driven reveals
const scrub=!!(G&&ST)&&!reduce;            // scroll-linked motion
const pin=scrub&&desk;                     // pinned desktop scenes
const mpin=scrub&&!desk;                   // phones: their own pinned scenes
if(anim)root.classList.add('anim');
if(pin)root.classList.add('motion');
if(mpin)root.classList.add('mm');
if(scrub){G.registerPlugin(ST);if(mpin)ST.config({ignoreMobileResize:true})}

/* smooth scroll */
let lenis=null;
/* v20: Sean's La Motte smooth scroll: Lenis 1.3.28 (bundled with the site, from src/vendor) with its default glide; GSAP's clock drives it so the pinned scenes stay in step */
document.querySelectorAll('.film,.st-row,.icards,.sfeats,.rm-tiles,.flick,.camps-track,.host-row').forEach(e=>e.setAttribute('data-lenis-prevent-horizontal',''));
if(scrub&&window.Lenis){lenis=new Lenis();window.lenis=lenis;lenis.on('scroll',ST.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
const lock=on=>{document.body.classList.toggle('locked',on);if(lenis)on?lenis.stop():lenis.start()};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');const t=id.length>1&&document.querySelector(id);if(!t)return;e.preventDefault();closeMenu();if(lenis)lenis.scrollTo(t,{duration:1.6});else t.scrollIntoView({behavior:reduce?'auto':'smooth'})});

/* phones: crop the map to the area that matters so labels stay readable */
if(!desk){const m=document.querySelector('.map');if(m)m.setAttribute('viewBox','100 60 880 700')}

/* split headings into lines, statements into words */
document.querySelectorAll('[data-lines]').forEach(h=>{h.innerHTML=h.innerHTML.split(/<br\s*\/?>/i).map((l,i)=>`<span class="ln"><span style="transition-delay:${i*.09}s">${l.trim()}</span></span>`).join('')});
const wordSets=[...document.querySelectorAll('[data-words]')].map(p=>{p.innerHTML=p.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span> `).join('');return p});

/* reveals: line masks, hand-drawn strokes */
document.querySelectorAll('.swoosh path,.loop path').forEach(p=>{try{p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2)}catch(e){}});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.25,rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.sec-head,.note-mark,[data-lines],.award-card').forEach(el=>{if(!anim)el.classList.add('in');else io.observe(el)});
/* image cards rise in, a little after each other along the row */
const cio=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');cio.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.icards').forEach(ul=>{const n=getComputedStyle(ul).gridTemplateColumns.split(' ').length||1;[...ul.children].forEach((li,k)=>{li.style.setProperty('--d',(k%n)*.08+'s');if(!anim)li.classList.add('in');else cio.observe(li)})});

/* nav tone follows the section underneath */
const nav=$('nav');let navTick=false;
function tone(){navTick=false;const els=document.elementsFromPoint(innerWidth/2,44);const s=els.map(el=>el.closest('[data-tone]')).find(x=>x&&!x.closest('.nav'));nav.classList.toggle('light',!!s&&s.dataset.tone==='light')}
addEventListener('scroll',()=>{if(!navTick){navTick=true;requestAnimationFrame(tone)}},{passive:true});tone();
/* v22: the bar slides away while scrolling down and comes back on any scroll up; always shown near the top, with the menu open or keyboard focus inside it */
let lastY=scrollY,hidden=false;
const setHide=h=>{if(h!==hidden){hidden=h;nav.classList.toggle('nav-hide',h)}};
addEventListener('scroll',()=>{const y=scrollY,d=y-lastY;if(Math.abs(d)<6)return;lastY=y;
  const keep=y<innerHeight*.6||!$('menu').hidden||nav.contains(document.activeElement);
  setHide(!keep&&d>0)},{passive:true});
nav.addEventListener('focusin',()=>setHide(false));

if(scrub){
  /* hero: images change, the name drifts across, then the scene dissolves into paper */
  const hero=document.querySelector('.hero'),imgs=[...document.querySelectorAll('.hm')],word=document.querySelector('.hero-word'),veil=document.querySelector('.hero-veil');
  if(pin||mpin){
    G.set(imgs.slice(1),{opacity:0});
    const tl=G.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:.7,invalidateOnRefresh:true,onUpdate:s=>{hero.dataset.tone=s.progress>.9?'light':'dark'}}});
    tl.to(word,{x:()=>-Math.max(0,word.scrollWidth-innerWidth+parseFloat(getComputedStyle(word).paddingLeft)*2),ease:'none',duration:1},0)
      .fromTo(imgs,{scale:1.06},{scale:1,ease:'none',duration:1},0)
      .to(imgs[0],{opacity:0,duration:.1},.3).to(imgs[1],{opacity:1,duration:.1},.3)
      .to(imgs[1],{opacity:0,duration:.1},.6).to(imgs[2],{opacity:1,duration:.1},.6)
      .to(veil,{opacity:1,duration:.12,ease:'none'},.86).to(word,{color:'#18211B',duration:.1,ease:'none'},.88);
  }
  /* statements fill word by word as you read */
  wordSets.forEach(p=>{const w=p.querySelectorAll('.w');G.set(w,{opacity:.14});G.to(w,{opacity:1,stagger:.08,ease:'none',scrollTrigger:{trigger:p,start:'top 82%',end:'bottom 42%',scrub:true}})});
  /* the lodge image opens from a framed crop to full bleed */
  const bl=document.querySelector('[data-bleed]');
  if(bl){G.fromTo(bl,{clipPath:'inset(0% 14% 0% 14%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:bl,start:'top 90%',end:'top 10%',scrub:true}});G.fromTo(bl.querySelector('img'),{scale:1.16},{scale:1,ease:'none',scrollTrigger:{trigger:bl,start:'top bottom',end:'bottom top',scrub:true}})}
  /* journey: the route rule draws, the map route traces to the lodge */
  G.fromTo('.route-line',{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.j-photo',start:'top 75%',end:'bottom 70%',scrub:true}});
  G.fromTo('.j-photo img',{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:'.j-photo',start:'top bottom',end:'bottom top',scrub:true}});
  const rJ=document.querySelector('.r1'),rT=document.querySelector('.r2'),mover=document.querySelector('.mover'),card=document.querySelector('.j-card');
  const lJ=rJ.getTotalLength(),lT=rT.getTotalLength();
  G.set(rJ,{strokeDasharray:lJ,strokeDashoffset:lJ});G.set(rT,{strokeDasharray:lT,strokeDashoffset:lT});G.set(card,{opacity:0,y:24});
  const st={trigger:'.j-map',start:pin?'top top':'top 70%',end:pin?'bottom bottom':'bottom 60%',scrub:pin?.6:false};
  const mt=G.timeline(pin?{scrollTrigger:st}:{paused:true});
  const pos={p:0};
  mt.to(rJ,{strokeDashoffset:0,ease:'none',duration:.7},0)
    .to(pos,{p:1,ease:'none',duration:.7,onUpdate:()=>{const q=rJ.getPointAtLength(pos.p*lJ);mover.setAttribute('cx',q.x);mover.setAttribute('cy',q.y);mover.style.opacity=pos.p>0&&pos.p<1?1:0}},0)
    .to(rT,{strokeDashoffset:0,ease:'none',duration:.6},.12)
    .to(card,{opacity:1,y:0,duration:.25},.55);
  if(!pin){mt.duration(2.4);ST.create({trigger:'.j-map',start:'top 70%',once:true,onEnter:()=>mt.play()})}
  /* sister lodges: the photograph assembles in strips, cards travel across */
  if(pin||mpin){
    const camps=document.querySelector('.camps'),track=$('campsTrack'),strips=[...document.querySelectorAll('.strip')],head=document.querySelector('.camps-head');
    const dist=()=>Math.max(0,track.scrollWidth-innerWidth);
    const size=()=>{camps.style.setProperty('--tt',Math.round(head.offsetTop+head.offsetHeight+44)+'px');camps.style.height=(innerHeight*1.6+dist())+'px'};size();
    const sx=pin?strips:[camps.querySelector('.camps-bg')];   // phones: the whole photograph rises in
    G.set(sx,{clipPath:'inset(0% 0% 100% 0%)'});
    G.to(sx,{clipPath:'inset(0% 0% 0% 0%)',stagger:.05,ease:'power2.out',scrollTrigger:{trigger:camps,start:'top 70%',end:'top top',scrub:.6}});
    const ct=G.timeline({scrollTrigger:{trigger:camps,start:'top top',end:'bottom bottom',scrub:.6,invalidateOnRefresh:true,onRefreshInit:size}});
    ct.fromTo(head,{opacity:0,y:30},{opacity:1,y:0,duration:.1},.08)
      .fromTo(track,{x:()=>innerWidth*.35},{x:()=>-dist(),ease:'none',duration:.8},.2);
  }
  /* lodge film: a framed film on paper that opens to full screen, then hands into the dark lodges */
  if(pin&&desk){
    const reel=document.querySelector('.reel'),fr=reel.querySelector('.reel-frame'),cta=reel.querySelector('.reel-cta');reel.dataset.tone='light';
    const rtl=G.timeline({scrollTrigger:{trigger:reel,start:'top top',end:'bottom bottom',scrub:.6,invalidateOnRefresh:true,onUpdate:s=>{reel.dataset.tone=s.progress>.3?'dark':'light'}}});
    rtl.fromTo(fr,{clipPath:'inset(14% 16% 14% 16% round 18px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'power1.inOut',duration:.7},0)
      .fromTo('#reelVid',{scale:1.14},{scale:1,ease:'none',duration:.7},0)
      .fromTo(reel,{backgroundColor:'#F4F1EA'},{backgroundColor:'#0D130F',ease:'none',duration:.45},.2)
      .fromTo(cta,{opacity:0,y:24},{opacity:1,y:0,duration:.14},.7)
      .to({},{duration:.16});
  }
  if(mpin){
    const y0=el=>el.getBoundingClientRect().top+scrollY,vh=()=>innerHeight;
    /* rooms: each photograph settles back as the next one slides over it */
    const stack=document.querySelector('.rm-stack'),rc=[...document.querySelectorAll('.rm-card')];
    rc.forEach((c,k)=>{const n=k+1;if(n>=rc.length)return;
      const at=()=>y0(stack)+n*(c.offsetHeight+parseFloat(getComputedStyle(c).marginBottom));
      const st={start:()=>at()-vh(),end:()=>at()-88-n*9,scrub:true,invalidateOnRefresh:true};
      G.timeline({scrollTrigger:st}).to(c,{scale:.9,ease:'none'},0).to(c.querySelector('.rm-dim'),{opacity:.42,ease:'none'},0)});
    /* the five bathrooms: one frame, the artwork changes as you scroll */
    const five=document.querySelector('.rm-five'),r5=[...document.querySelectorAll('.r5')],nm=[...document.querySelectorAll('.rm-five-names span')];
    if(five&&r5.length){
      const show=i=>nm.forEach((x,j)=>x.classList.toggle('on',j===i));show(0);
      const ft=G.timeline({scrollTrigger:{trigger:five,start:'top 88px',end:'bottom bottom',scrub:.5,onUpdate:s=>show(Math.min(r5.length-1,Math.floor(s.progress*r5.length)))}});
      r5.forEach((im,k)=>{if(k)ft.fromTo(im,{opacity:0,scale:1.06},{opacity:1,scale:1,ease:'power1.inOut',duration:.5},k-.5)});
      ft.to({},{duration:.5});
    }
    /* experiences: full-screen chapters, each slides over the last */
    const flick=$('flick'),fc=[...flick.querySelectorAll('.fcard')];
    flick.dataset.tone='dark';
    fc.forEach(c=>c.insertAdjacentHTML('beforeend','<i class="fc-dim"></i>'));
    fc.forEach((c,k)=>{if(!k)return;const prev=fc[k-1];
      const st={start:()=>y0(flick)+(k-1)*vh(),end:()=>y0(flick)+k*vh(),scrub:true,invalidateOnRefresh:true};
      G.timeline({scrollTrigger:st}).to(prev,{scale:.92,ease:'none'},0).to(prev.querySelector('.fc-dim'),{opacity:.55,ease:'none'},0)
        .fromTo(c.querySelector(':scope>img'),c.classList.contains('small')?{opacity:0}:{yPercent:-10},c.classList.contains('small')?{opacity:1,ease:'none'}:{yPercent:0,ease:'none'},0)
        .fromTo([c.querySelector('.fc-title'),c.querySelector('.fc-foot')],{opacity:0,y:30},{opacity:1,y:0,ease:'power2.out',duration:.35,stagger:.06},.6)});
    /* every other photograph opens out of a frame as it arrives */
    document.querySelectorAll('.ic-img img,.scard>img,.host-photo img,.map-card img,.award-photo img').forEach(im=>{
      G.fromTo(im,{clipPath:'inset(14% 7% 0% 7%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top 96%',end:'top 52%',scrub:.4}})});
  }
  G.fromTo('.award-photo img',{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:'.award',start:'top bottom',end:'bottom top',scrub:true}});
  addEventListener('load',()=>ST.refresh());
}

/* experience: the card flick */
const cards=[...document.querySelectorAll('.fcard')];let ci=0;
const flickWide=()=>matchMedia('(min-width: 900px)').matches;
function act(i){ci=(i+cards.length)%cards.length;cards.forEach((c,k)=>c.classList.toggle('on',k===ci))}
cards.forEach((c,i)=>{c.addEventListener('mouseenter',()=>{if(flickWide())act(i)});c.addEventListener('focus',()=>{if(flickWide())act(i)});c.addEventListener('click',()=>{if(!flickWide()||c.classList.contains('on'))openDetail(c.dataset.exp,c);else act(i)})});
$('expPrev').onclick=()=>act(ci-1);$('expNext').onclick=()=>act(ci+1);

/* gallery film: drag, arrows, counter */
const film=$('film');let down=null,moved=false;
film.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down={x:e.clientX,s:film.scrollLeft};moved=false;film.classList.add('dragging')});
addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.abs(dx)>4)moved=true;film.scrollLeft=down.s-dx});
addEventListener('pointerup',()=>{down=null;film.classList.remove('dragging')});
const fstep=d=>film.scrollBy({left:d*film.clientWidth*.7,behavior:reduce?'auto':'smooth'});
$('gPrev').onclick=()=>fstep(-1);$('gNext').onclick=()=>fstep(1);
const frames=[...film.children];
/* stories row: drag with the mouse, arrows step a few cards */
const sRow=$('stRow');let sDown=null,sMoved=false;
sRow.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;sDown={x:e.clientX,s:sRow.scrollLeft};sMoved=false;sRow.classList.add('dragging')});
addEventListener('pointermove',e=>{if(!sDown)return;const dx=e.clientX-sDown.x;if(Math.abs(dx)>4)sMoved=true;sRow.scrollLeft=sDown.s-dx});
addEventListener('pointerup',()=>{sDown=null;sRow.classList.remove('dragging')});
sRow.addEventListener('click',e=>{if(sMoved){e.stopPropagation();e.preventDefault();sMoved=false}},true);
const sstep=d=>sRow.scrollBy({left:d*sRow.clientWidth*.7,behavior:reduce?'auto':'smooth'});
$('sPrev').onclick=()=>sstep(-1);$('sNext').onclick=()=>sstep(1);
film.addEventListener('click',e=>{const b=e.target.closest('.frame');if(b&&!moved)openLb(+b.dataset.i)});

/* menu */
const tg=$('menuToggle'),mm=$('menu');
function openMenu(){mm.hidden=false;tg.setAttribute('aria-expanded','true');lock(true);$('menuClose').focus()}
function closeMenu(){if(mm.hidden)return;mm.hidden=true;tg.setAttribute('aria-expanded','false');lock(false)}
tg.onclick=openMenu;$('menuClose').onclick=()=>{closeMenu();tg.focus()};

/* lightbox */
const lb=$('lightbox'),lbImg=$('lightboxImg');let LB=GAL,lbI=0,lbFocus=null;
function showLb(i){lbI=(i+LB.length)%LB.length;const g=LB[lbI];lbImg.onload=()=>{lbImg.style.maxWidth=Math.min(lbImg.naturalWidth,1100)+'px'};lbImg.src=g.src;lbImg.alt=(LB===GAL?'Umoya Safari Lodge photo ':'TripAdvisor review ')+(lbI+1)+' of '+LB.length}
function openLb(i,list){LB=list||GAL;lbFocus=document.activeElement;showLb(i);lb.classList.add('open');lock(true);$('closeLightbox').focus()}
function closeLb(){lb.classList.remove('open');lock(false);if(lbFocus)lbFocus.focus()}
$('closeLightbox').onclick=closeLb;$('lbPrev').onclick=()=>showLb(lbI-1);$('lbNext').onclick=()=>showLb(lbI+1);lb.addEventListener('click',e=>{if(e.target===lb)closeLb()});
$('rvOriginals').onclick=()=>openLb(0,REV);
/* reviews: one guest moment at a time; pauses while hovered or off screen, never auto-plays with reduced motion */
const rvS=[...document.querySelectorAll('.rs')],rvB=[...document.querySelectorAll('.rs-bar')],rvStage=$('rvStage');let rvI=0,rvHold=false,rvSeen=false;
function rvGo(k){rvI=(k+rvS.length)%rvS.length;rvS.forEach((x,j)=>x.classList.toggle('on',j===rvI));rvB.forEach((x,j)=>{x.classList.toggle('on',j===rvI);x.setAttribute('aria-current',String(j===rvI))})}
rvB.forEach(b=>b.onclick=()=>rvGo(+b.dataset.k));
rvStage.addEventListener('mouseenter',()=>rvHold=true);rvStage.addEventListener('mouseleave',()=>rvHold=false);
new IntersectionObserver(es=>es.forEach(x=>rvSeen=x.isIntersecting),{threshold:.35}).observe(rvStage);
if(!reduce)setInterval(()=>{if(rvSeen&&!rvHold&&!document.hidden)rvGo(rvI+1)},5600);

/* detail overlay: gallery, exact copy, enquiry carrying the item name */
const dt=$('detail'),panel=$('detailPanel'),main=$('detailMain'),thumbs=$('detailThumbs');let cur=null,pi=0,dFocus=null;
function setPhoto(i){const imgs=cur.images;if(!imgs.length)return;pi=(i+imgs.length)%imgs.length;const g=imgs[pi];main.style.opacity=0;const t=new Image();t.onload=()=>{main.src=g.src;$('detailBg').src=g.src;main.style.maxWidth=`min(100%,${g.w||t.naturalWidth}px)`;main.alt=cur.title+', photo '+(pi+1)+' of '+imgs.length;main.style.opacity=1};t.src=g.src;[...thumbs.children].forEach((b,k)=>b.classList.toggle('on',k===pi));const on=thumbs.children[pi];if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'})}
function openDetail(id,from){const it=BY[id];if(!it)return;cur=it;dFocus=from||document.activeElement;
  $('detailLabel').textContent=it.label;$('detailTitle').textContent=it.title;$('detailText').innerHTML=it.html;$('detailNote').textContent='';
  const f=$('detailForm');f.reset();f.hidden=true;f.parentElement.classList.remove('open');$('enqToggle').setAttribute('aria-expanded','false');$('enqName').textContent=it.title;$('detailEnquiry').value=it.label+': '+it.title;
  const L=$('detailLink');if(it.link){L.href=it.link;L.firstChild.nodeValue=(it.linkText||(/pdf$/i.test(it.link)?'View the menu':'Read the full story'))+' ';L.hidden=false}else L.hidden=true;
  dt.classList.toggle('no-gallery',!it.images.length);dt.classList.toggle('single',it.images.length<2);
  thumbs.innerHTML=it.images.map((g,k)=>`<button type="button" class="thumb" data-k="${k}" aria-label="Photo ${k+1}"><img src="${g.t||g.src}" alt="" loading="lazy" decoding="async"></button>`).join('');
  dt.hidden=false;lock(true);
  const pr=panel.getBoundingClientRect(),cr=dFocus&&dFocus.getBoundingClientRect?dFocus.getBoundingClientRect():null;if(cr&&cr.width)panel.style.transformOrigin=(cr.left+cr.width/2-pr.left)+'px '+(cr.top+cr.height/2-pr.top)+'px';
  panel.scrollTop=0;dt.querySelector('.detail-body').scrollTop=0;setPhoto(0);
  setTimeout(()=>dt.classList.add('open'),30);dt.querySelector('.detail-close').focus()}
function closeDetail(){dt.classList.remove('open');lock(false);setTimeout(()=>{dt.hidden=true},reduce?0:460);if(dFocus&&dFocus.focus)dFocus.focus()}
thumbs.addEventListener('click',e=>{const b=e.target.closest('.thumb');if(b)setPhoto(+b.dataset.k)});
/* the gallery moves with the hand: hover a thumbnail to see it, wheel or trackpad over the photo to move through, swipe on touch */
const fine=matchMedia('(hover: hover) and (pointer: fine)');
thumbs.addEventListener('mouseover',e=>{const b=e.target.closest('.thumb');if(b&&fine.matches&&+b.dataset.k!==pi)setPhoto(+b.dataset.k)});
thumbs.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){thumbs.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
const stage=dt.querySelector('.detail-stage');let wAcc=0,wLock=0;
stage.addEventListener('wheel',e=>{if(!cur||cur.images.length<2||!desk)return;e.preventDefault();const now=Date.now();if(now<wLock)return;
  wAcc+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(wAcc)>40){setPhoto(pi+(wAcc>0?1:-1));wAcc=0;wLock=now+420}},{passive:false});
let sx=null,sy=0;
stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
stage.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)&&cur&&cur.images.length>1)setPhoto(pi+(dx<0?1:-1))},{passive:true});$('stPrev').onclick=()=>setPhoto(pi-1);$('stNext').onclick=()=>setPhoto(pi+1);
dt.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeDetail()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-detail]');if(b){e.preventDefault();openDetail(b.dataset.detail,b)}});
$('enqToggle').onclick=()=>{const f=$('detailForm'),open=f.hidden;f.hidden=!open;f.parentElement.classList.toggle('open',open);$('enqToggle').setAttribute('aria-expanded',String(open));if(open){f.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});const i=f.querySelector('input[name=name]');if(i)setTimeout(()=>i.focus({preventScroll:true}),250)}};

/* keyboard */
function trap(e,box){const f=[...box.querySelectorAll('a[href],button:not([disabled]),input,textarea,summary')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
addEventListener('keydown',e=>{const dOpen=!dt.hidden&&dt.classList.contains('open'),lOpen=lb.classList.contains('open'),mOpen=!mm.hidden;const typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if(e.key==='Escape'){if(lOpen)closeLb();else if(dOpen)closeDetail();else if(mOpen){closeMenu();tg.focus()}}
  if(e.key==='Tab'){if(lOpen)trap(e,lb);else if(dOpen)trap(e,panel);else if(mOpen)trap(e,mm)}
  if(lOpen){if(e.key==='ArrowRight')showLb(lbI+1);if(e.key==='ArrowLeft')showLb(lbI-1)}
  else if(dOpen&&!typing&&cur.images.length>1){if(e.key==='ArrowRight')setPhoto(pi+1);if(e.key==='ArrowLeft')setPhoto(pi-1)}});

/* forms: no backend in this build, so show what would be sent */
$('detailForm').onsubmit=e=>{e.preventDefault();$('detailNote').textContent='Preview only: nothing has been sent. This enquiry would carry the subject "'+$('detailEnquiry').value+'" together with the details you entered.'};
$('contactForm').onsubmit=e=>{e.preventDefault();$('formNote').textContent='Preview only: your information has not been sent. The live form and reCAPTCHA need the original CA Microsites backend.'};

/* lodge film: plays only while on screen, never starts by itself with reduced motion; the toggle pauses it */
const rv=$('reelVid'),rt=$('reelToggle');
if(rv){let held=reduce;
  const set=()=>{rt.textContent=rv.paused?'Play':'Pause';rt.setAttribute('aria-pressed',String(rv.paused))};
  rv.addEventListener('play',set);rv.addEventListener('pause',set);
  rt.onclick=()=>{if(rv.paused){held=false;rv.play().catch(()=>{})}else{held=true;rv.pause()}};
  const chk=()=>{const b=rv.getBoundingClientRect(),on=b.bottom>innerHeight*.15&&b.top<innerHeight*.85;if(on&&!held&&rv.paused)rv.play().catch(()=>{});else if(!on&&!rv.paused)rv.pause()};
  addEventListener('scroll',chk,{passive:true});addEventListener('resize',chk);chk();
  set()}
/* the footer wordmark: sized to fit the screen whatever font the viewer ends up showing */
const wm=document.querySelector('.wordmark');
const fitWm=()=>{if(!wm)return;wm.style.fontSize='';const cs=getComputedStyle(wm),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),room=wm.clientWidth-pad,need=wm.scrollWidth-pad;if(need>room)wm.style.fontSize=parseFloat(cs.fontSize)*room/need*.98+'px'};
fitWm();addEventListener('resize',fitWm);if(document.fonts)document.fonts.ready.then(fitWm);
/* rooms on phones: what is included opens and closes */
document.querySelectorAll('.rm-incl-t').forEach(b=>b.addEventListener('click',()=>{const o=b.parentNode.classList.toggle('open');b.setAttribute('aria-expanded',String(o))}));

/* * ---------- v21 privacy: cookie consent (Head over Hills protocol, lightweight, no plugin) ----------
   How to add a tracking script later, without code changes here:
     a script tag with type="text/plain" data-consent="analytics" (src or inline code)
     <iframe data-consent="marketing" data-src="..."></iframe>
   then set inUse: true on that category below and bump VERSION so visitors are asked again. */
(function(){
  const KEY='umoya-consent',VERSION='2026-12-01';
  const CATS=[
    {id:'essential',name:'Essential',required:true,inUse:true,text:'Needed for the website to work and to remember your cookie choice. These cannot be switched off.'},
    {id:'maps',name:'Maps',inUse:true,cookies:[],text:'Shows where we are with Google Maps. Google may set its own cookies when the map loads.'},
    {id:'analytics',name:'Analytics',inUse:false,cookies:[/^_ga/,/^_gid$/,/^_gat/],text:'Help us understand how visitors use the website so we can improve it.'},
    {id:'marketing',name:'Marketing',inUse:false,cookies:[/^_fbp$/,/^_fbc$/,/^_gcl/],text:'Used to show relevant offers from Umoya Safari Lodge on other platforms.'}
  ];
  const ck=$('ck'),pol=$('pol'),list=$('ckpList');
  if(!ck)return;
  let state=null,opener=null;
  const views={main:ck.querySelector('[data-ck-view="main"]'),pick:ck.querySelector('[data-ck-view="pick"]')};
  const read=()=>{try{const r=JSON.parse(localStorage.getItem(KEY));return r&&r.v===VERSION&&r.choices?r:null}catch(e){return null}};
  const choices=all=>{const c={};CATS.forEach(k=>c[k.id]=!!(k.required||all));return c};
  const allowed=id=>!!(state&&state.choices[id]);
  // run consented scripts once; data-ck-done stops duplicates; iframes wait in data-src
  function activate(){
    document.querySelectorAll('script[type="text/plain"][data-consent]:not([data-ck-done])').forEach(old=>{
      if(!allowed(old.dataset.consent))return;
      old.setAttribute('data-ck-done','');
      const n=document.createElement('script');
      Array.prototype.forEach.call(old.attributes,a=>{if(a.name!=='type'&&a.name!=='data-ck-done')n.setAttribute(a.name,a.value)});
      if(!old.src)n.text=old.text;
      old.parentNode.insertBefore(n,old.nextSibling);
    });
    document.querySelectorAll('iframe[data-consent][data-src]').forEach(fr=>{
      const on=allowed(fr.dataset.consent);
      if(on&&!fr.getAttribute('src'))fr.src=fr.dataset.src;
      fr.closest('.map-wrap')?.classList.toggle('map-on',on);
    });
  }
  // withdrawing: clear that category's cookies; scripts already running need a reload to stop
  function clearCookies(cat){
    const host=location.hostname,parts=host.split('.'),doms=['',host];
    for(let i=1;i<parts.length-1;i++)doms.push('.'+parts.slice(i).join('.'));
    document.cookie.split(';').forEach(c=>{
      const name=c.split('=')[0].trim();
      if(!cat.cookies||!cat.cookies.some(r=>r.test(name)))return;
      doms.forEach(d=>{document.cookie=name+'=; Max-Age=0; path=/'+(d?'; domain='+d:'')});
    });
  }
  function save(c){
    const before=state?state.choices:null;
    state={v:VERSION,ts:new Date().toISOString(),choices:c};
    try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
    let withdrew=false;
    CATS.forEach(k=>{if(before&&before[k.id]&&!c[k.id]){clearCookies(k);if(document.querySelector('[data-consent="'+k.id+'"][data-ck-done],iframe[data-consent="'+k.id+'"][src]'))withdrew=true}});
    dispatchEvent(new CustomEvent('umoya:consent',{detail:c}));
    if(withdrew){location.reload();return}
    activate();hide();
  }
  // small card in the corner, like the Conversion Advantage site: no overlay, page stays usable
  function view(name){if(name==='pick')renderPrefs();views.main.hidden=name!=='main';views.pick.hidden=name!=='pick'}
  function show(name,from){
    opener=from||null;view(name||'main');ck.hidden=false;ck.classList.remove('is-out');
    if(!reduce){void ck.offsetWidth;ck.classList.add('is-in')}
    // only move focus when someone asked for the card; never steal it on first visit
    if(from){const f=ck.querySelector('[data-ck-view]:not([hidden]) [role="switch"]:not([disabled]), [data-ck-view]:not([hidden]) .ck__btn');if(f)f.focus({preventScroll:true})}
  }
  function hide(){
    if(ck.hidden)return;
    const had=ck.contains(document.activeElement);
    const done=()=>{ck.hidden=true;ck.classList.remove('is-in','is-out')};
    if(reduce)done();else{ck.classList.remove('is-in');ck.classList.add('is-out');setTimeout(done,400)}
    if(had){if(opener&&document.contains(opener))opener.focus({preventScroll:true});else document.activeElement.blur()}
  }
  function renderPrefs(){
    const cur=state?state.choices:choices(false);
    list.innerHTML=CATS.map(k=>{const on=!!(k.required||cur[k.id]);
      return '<li class="ck__row"><span id="ckc-'+k.id+'"><b>'+k.name+'</b><i>'+k.text+'</i></span>'+(k.required?'<span class="ck__on">Always on</span>':'<button type="button" class="ck__sw" role="switch" aria-checked="'+on+'" aria-labelledby="ckc-'+k.id+'" data-cat="'+k.id+'"><i></i></button>')+'</li>'}).join('');
  }
  function openPolicy(from){opener=from;lock(true);pol.showModal();pol.querySelector('.pol__body').scrollTop=0}
  pol.addEventListener('close',()=>{const busy=!$('detail').hidden||$('lightbox').classList.contains('open');if(!busy)lock(false);if(opener&&document.contains(opener))opener.focus({preventScroll:true})});
  pol.addEventListener('click',e=>{if(e.target===pol)pol.close()});
  document.addEventListener('click',e=>{
    const sw=e.target.closest('.ck__sw');
    if(sw){sw.setAttribute('aria-checked',sw.getAttribute('aria-checked')==='true'?'false':'true');return}
    const b=e.target.closest('[data-ck]');if(!b)return;
    const a=b.dataset.ck;
    if(a==='accept')save(choices(true));
    else if(a==='reject')save(choices(false));
    else if(a==='save'){const c=choices(false);ck.querySelectorAll('.ck__sw').forEach(i=>c[i.dataset.cat]=i.getAttribute('aria-checked')==='true');save(c)}
    else if(a==='maps'){const c=state?Object.assign({},state.choices):choices(false);c.maps=true;save(c)}  // Show the map: switches on Maps only
    else if(a==='manage'){if(ck.contains(b)){view('pick');const f=views.pick.querySelector('[role="switch"], .ck__btn');if(f)f.focus({preventScroll:true})}else{if(pol.open)pol.close();show('pick',b)}}
    else if(a==='policy')openPolicy(b);
    else if(a==='polclose')pol.close();
  });
  // Escape inside the card closes it with optional cookies off (or just closes it when reopened from the footer)
  ck.addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(state)hide();else save(choices(false))});
  // small public hook: window.umoyaConsent.open(), .get(), .has('maps')
  window.umoyaConsent={open:()=>show('pick',document.activeElement),get:()=>state,has:allowed};
  state=read();
  if(state)activate();else show('main');
})();
})();
