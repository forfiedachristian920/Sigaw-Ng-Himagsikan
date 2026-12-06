(function(){
var paper=document.getElementById('paper'),track=document.getElementById('track'),dotsEl=document.getElementById('dots'),
prev=document.getElementById('prev'),next=document.getElementById('next'),n=track.children.length,i=0,dots=[];
for(var k=0;k<n;k++){(function(k){var b=document.createElement('button');b.setAttribute('aria-label','Pahina '+(k+1));b.onclick=function(){go(k)};dotsEl.appendChild(b);dots.push(b)})(k)}
function go(x){i=Math.max(0,Math.min(n-1,x));track.style.transform='translateX('+(-i*100)+'%)';
dots.forEach(function(d,k){d.classList.toggle('on',k===i)});prev.disabled=i===0;next.disabled=i===n-1}
prev.onclick=function(){go(i-1)};next.onclick=function(){go(i+1)};
document.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')go(i-1);if(e.key==='ArrowRight')go(i+1)});
var sx=0,sy=0,dx=0,down=false,lock=null;
paper.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;down=true;sx=e.clientX;sy=e.clientY;dx=0;lock=null;track.classList.add('nodrag');paper.classList.add('drag')});
window.addEventListener('pointermove',function(e){if(!down)return;dx=e.clientX-sx;var dy=e.clientY-sy;
if(lock===null&&(Math.abs(dx)>6||Math.abs(dy)>6))lock=Math.abs(dx)>Math.abs(dy);
if(lock){var w=paper.clientWidth,off=dx;if((i===0&&dx>0)||(i===n-1&&dx<0))off=dx/3;track.style.transform='translateX('+(-i*w+off)+'px)'}});
function end(){if(!down)return;down=false;track.classList.remove('nodrag');paper.classList.remove('drag');
var t=paper.clientWidth*0.15;if(lock&&dx<-t)go(i+1);else if(lock&&dx>t)go(i-1);else go(i)}
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
paper.addEventListener('wheel',function(e){e.preventDefault()},{passive:false});
go(0);
})();
