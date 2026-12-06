(function(){
var track=document.getElementById('track'),paper=document.getElementById('paper'),dotsEl=document.getElementById('dots'),
prev=document.getElementById('prev'),next=document.getElementById('next'),tpl=document.getElementById('source'),i=0,dots=[];
/* ---- split your content into pages: front page, then one page per article-section ---- */
var nodes=[].slice.call(tpl.content.children);
if(nodes.length===1&&nodes[0].tagName==='MAIN')nodes=[].slice.call(nodes[0].children);
var pages=[],cur=null;
function newPage(){cur=document.createElement('div');cur.className='newspaper';pages.push(cur)}
nodes.forEach(function(n){
 if(n.classList.contains('article-section')){newPage();cur.appendChild(n)}
 else if(n.classList.contains('paper-footer')){if(!cur)newPage();cur.appendChild(n)}
 else{if(!cur)newPage();cur.appendChild(n)}
});
pages.forEach(function(p){var s=document.createElement('section');s.className='slide';s.appendChild(p);track.appendChild(s)});
document.querySelectorAll('.reveal-ready,.article-section,.front-grid').forEach(function(e){e.classList.add('is-visible')});
/* ---- media (videos / images) ---- */
if(typeof mediaSettings!=='undefined')document.querySelectorAll('[data-media]').forEach(function(f){
 var m=mediaSettings[f.dataset.media],st=f.querySelector('.media-stage');if(!m||!m.src||!st)return;
 var el=document.createElement(m.type==='video'?'video':'img');el.src=m.src;el.alt=m.alt||'Larawang pangkasaysayan';
 if(m.type==='video'){el.autoplay=el.muted=el.loop=el.playsInline=el.controls=true}st.replaceChildren(el)});
/* ---- carousel ---- */
var slides=[].slice.call(track.children),n=slides.length;
for(var k=0;k<n;k++)(function(k){var b=document.createElement('button');b.setAttribute('aria-label','Pahina '+(k+1));b.onclick=function(){go(k)};dotsEl.appendChild(b);dots.push(b)})(k);
function go(x){i=Math.max(0,Math.min(n-1,x));track.style.transform='translateX('+(-i*100)+'%)';slides[i].scrollTop=0;
 dots.forEach(function(d,k){d.classList.toggle('on',k===i)});prev.disabled=i===0;next.disabled=i===n-1}
prev.onclick=function(){go(i-1)};next.onclick=function(){go(i+1)};
document.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')go(i-1);if(e.key==='ArrowRight')go(i+1)});
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
 var t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();
 var s=t.closest('.slide');go(slides.indexOf(s))})});
var sx=0,sy=0,dx=0,down=false,lock=null;
paper.addEventListener('pointerdown',function(e){if(e.target.closest('button,a,video,input'))return;down=true;sx=e.clientX;sy=e.clientY;dx=0;lock=null});
window.addEventListener('pointermove',function(e){if(!down)return;dx=e.clientX-sx;var dy=e.clientY-sy;
 if(lock===null&&(Math.abs(dx)>8||Math.abs(dy)>8)){lock=Math.abs(dx)>Math.abs(dy)*1.3;if(lock){track.classList.add('nodrag');getSelection().removeAllRanges()}}
 if(lock){var w=paper.clientWidth,off=dx;if((i===0&&dx>0)||(i===n-1&&dx<0))off=dx/3;track.style.transform='translateX('+(-i*w+off)+'px)'}});
function end(){if(!down)return;down=false;track.classList.remove('nodrag');var t=paper.clientWidth*.15;
 if(lock&&dx<-t)go(i+1);else if(lock&&dx>t)go(i-1);else go(i)}
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
go(0);
/* ---- top nav: sliding line follows hover / active ---- */
var nav=document.getElementById('nav'),line=document.getElementById('navLine'),links=[].slice.call(nav.querySelectorAll('a')),
active=nav.querySelector('a.active')||links[0];
function place(a){line.style.left=(a.offsetLeft+a.offsetWidth*.15)+'px';line.style.width=(a.offsetWidth*.7)+'px'}
function hot(a){links.forEach(function(l){l.classList.toggle('hot',l===a&&a!==active)})}
links.forEach(function(a){
 a.addEventListener('mouseenter',function(){place(a)});
 a.addEventListener('focus',function(){place(a)});
 a.addEventListener('click',function(e){if(a===active){e.preventDefault();return}
  e.preventDefault();place(a);links.forEach(function(l){l.classList.remove('active')});a.classList.add('active');active=a;
  setTimeout(function(){location.href=a.getAttribute('href')},380)})});
nav.addEventListener('mouseleave',function(){place(active)});
window.addEventListener('resize',function(){place(active)});
document.fonts&&document.fonts.ready.then(function(){place(active)});
line.style.transition='none';place(active);requestAnimationFrame(function(){line.style.transition=''});
})();
