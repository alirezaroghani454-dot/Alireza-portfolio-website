(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fa=n=>Number(n).toLocaleString('fa-IR');
$('#year').textContent=new Date().toLocaleDateString('fa-IR',{year:'numeric'});

/* header, progress, active link */
const header=$('#header'),prog=$('#progress'),links=$$('.nav a[href^="#"]:not(.btn)');
const secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
const onScroll=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
header.classList.toggle('scrolled',y>30);prog.style.width=(h>0?y/h*100:0)+'%';
let cur=null;secs.forEach(s=>{if(s.offsetTop-140<=y)cur=s.id});
links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur))};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* mobile menu */
const burger=$('#burger'),nav=$('#nav');
const closeMenu=()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded','false')};
burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

/* typing effect */
const words=['طراح وب','توسعه‌دهنده فرانت‌اند','برنامه‌نویس Python','سازنده تجربه‌های روان'],el=$('#typed');
if(reduce){el.textContent=words[0]}else{let w=0,c=0,del=false;(function t(){const s=words[w];
el.textContent=s.slice(0,c);
if(!del&&c<s.length){c++;setTimeout(t,95)}else if(!del){del=true;setTimeout(t,1600)}
else if(c>0){c--;setTimeout(t,45)}else{del=false;w=(w+1)%words.length;setTimeout(t,300)}})()}

/* reveal + counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target)}),{threshold:.15});
$$('.reveal').forEach((n,i)=>{n.style.transitionDelay=(i%4)*90+'ms';io.observe(n)});
$$('.skills').forEach(n=>io.observe(n));
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
const b=e.target,to=+b.dataset.count,suf=b.dataset.suffix||'';
if(reduce){b.textContent=fa(to)+suf;return}
const t0=performance.now();(function f(t){const p=Math.min((t-t0)/1500,1);b.textContent=fa(Math.round(to*(1-Math.pow(1-p,3))))+suf;if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
$$('[data-count]').forEach(n=>cio.observe(n));

/* 3D tilt (pointer devices only) */
if(!reduce&&matchMedia('(hover:hover)').matches){
$$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
c.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`});
c.addEventListener('pointerleave',()=>{c.style.transform=''})})}

/* particle network background — adaptive, throttled and paused in hidden tabs */
(()=>{
  if(reduce)return;
  const cv=$('#bg'),ctx=cv?.getContext('2d');
  if(!cv||!ctx)return;
  let W=0,H=0,particles=[],mouse={x:-999,y:-999},raf=0,lastFrame=0;
  const lowPower=matchMedia('(max-width: 700px)').matches || (navigator.deviceMemory||4)<=4;
  const frameInterval=1000/30;
  const resize=()=>{
    const d=Math.min(devicePixelRatio||1,1.5);
    W=innerWidth;H=innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
    ctx.setTransform(d,0,0,d,0,0);
    const count=Math.min(lowPower?24:46,Math.max(14,Math.floor(W/(lowPower?28:22))));
    particles=Array.from({length:count},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32}));
  };
  const draw=now=>{
    if(document.hidden){raf=0;return;}
    if(now-lastFrame<frameInterval){raf=requestAnimationFrame(draw);return;}
    lastFrame=now;ctx.clearRect(0,0,W,H);
    particles.forEach((p,i)=>{
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      ctx.fillStyle='rgba(167,139,250,.8)';ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,Math.PI*2);ctx.fill();
      for(let j=i+1;j<particles.length;j++){
        const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,dist=dx*dx+dy*dy;
        if(dist<10000){ctx.strokeStyle=`rgba(34,211,238,${.14*(1-dist/10000)})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
      }
      const dx=p.x-mouse.x,dy=p.y-mouse.y;
      if(dx*dx+dy*dy<16000){ctx.strokeStyle='rgba(251,191,36,.28)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke();}
    });
    raf=requestAnimationFrame(draw);
  };
  const start=()=>{if(!document.hidden&&!raf){lastFrame=0;raf=requestAnimationFrame(draw);}};
  const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}};
  addEventListener('resize',resize,{passive:true});
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  resize();start();
})();

/* contact form -> mailto */
$('#form').addEventListener('submit',e=>{e.preventDefault();const f=e.target,s=$('#status');
if(!f.checkValidity()){s.textContent='لطفاً همه فیلدها را کامل کنید.';return}
const d=new FormData(f),sub=encodeURIComponent('درخواست پروژه از '+d.get('name')),
body=encodeURIComponent(d.get('msg')+'\n\nراه تماس: '+d.get('contact'));
s.textContent='برنامه ایمیل شما باز می‌شود...';location.href=`mailto:alirezaroghani454@gmail.com?subject=${sub}&body=${body}`})
})();
