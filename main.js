import {SPOTS,LAYER,LH,geo} from './forms.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const st={seat:1,way:'us',year:0,sep:3015};let dirty=2;

// menu
const nav=$('#nav'),mb=$('#menu'),setNav=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
mb.addEventListener('click',()=>setNav(!nav.classList.contains('open')));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setNav(false);mb.focus()}});
// a link to a chapter lands where its form is complete
const goTo=(s,smooth)=>{const y=s.getBoundingClientRect().top+scrollY,room=s.offsetHeight-innerHeight;scrollTo({top:s.id==='top'?0:y+(s.classList.contains('ch')&&s.id!=='apply'?room*(s.id==='year'?.12:.5):0),behavior:smooth&&!calm?'smooth':'instant'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip'))return;const s=document.getElementById(a.hash.slice(1));if(!s)return;e.preventDefault();setNav(false);history.replaceState(null,'',a.hash);goTo(s,Math.abs(s.getBoundingClientRect().top)<innerHeight*5)});
const byHash=()=>{const s=location.hash&&document.getElementById(location.hash.slice(1));if(s)goTo(s)};addEventListener('load',byHash);addEventListener('hashchange',byHash);

// choices on the page
const pick=(box,f)=>{const bs=$$('button',box),set=b=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));f(b);dirty=2};bs.forEach(b=>{b.addEventListener('click',()=>set(b));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&box.dataset.hover!==undefined&&set(b))});set(bs[0])};
pick($('#seats'),b=>{st.seat=+b.dataset.n;$('#seatnote').textContent=b.dataset.t});
pick($('#ways'),b=>{st.way=b.dataset.way;$$('[data-for]').forEach(x=>x.hidden=x.dataset.for!==st.way)});
const usd=n=>'$'+Math.round(n).toLocaleString('en-US'),cfo=$('#cfo');
const price=()=>{const c=+cfo.value;st.sep=915+c;cfo.style.setProperty('--v',(c-1400)/14+'%');$('#cfov').textContent=usd(c)+' a month';$('#less').textContent=Math.round((1-1250/st.sep)*100)+'% less';$('#keep').textContent=usd((st.sep-1250)*12);$('#lsep b').textContent=usd(st.sep);dirty=2};cfo.addEventListener('input',price);price();

// chapters
const ch=$$('.ch'),names=ch.map(c=>c.dataset.form),steps=$$('#steps li');let tops=[],rooms=[],goal=0;
const measure=()=>{tops=ch.map(s=>s.getBoundingClientRect().top+scrollY);rooms=ch.map(s=>{const p=$('.panel',s);return p.offsetTop})};
const cover=$$('.solid');let hidden=false;
const read=()=>{const v=innerHeight,c=scrollY+v*.5;let s=0;for(let i=1;i<tops.length;i++)s+=clamp((c-tops[i])/(v*.9)+.5);goal=s;
 ch.forEach((x,i)=>{const r=x.getBoundingClientRect();x.classList.toggle('on',(i===0||r.top<v*.42)&&r.bottom>(x.id==='apply'?0:v*.84))});
 const y=$('#year').getBoundingClientRect();st.year=clamp((-y.top)/(y.height-v)*1.12-.04);const k=st.year<.03?0:st.year<.14?1:st.year<.93?2:3;steps.forEach((l,i)=>l.classList.toggle('now',i===k));
 // colour of the ground
 let g=ch[0].dataset.ground;for(const x of $$('[data-ground]'))if(x.getBoundingClientRect().top<v*.55)g=x.dataset.ground;document.body.dataset.g=g;document.body.classList.toggle('bar',$$('#leaders,#apply').some(x=>{const r=x.getBoundingClientRect();return r.top<20&&r.bottom>64}));
 hidden=cover.some(x=>{const r=x.getBoundingClientRect();return r.top<=0&&r.bottom>=v});dirty=2};
root.classList.add('js');measure();read();addEventListener('scroll',read,{passive:true});

// labels that follow the model
const pl=$$('#plabels span'),lsep=$('#lsep'),lwp=$('#lwp'),ldal=$('#ldal'),lind=$('#lind');
const put=(el,[x,y],o)=>{el.style.opacity=o;if(o>0){const w=el.offsetWidth/2+8;el.style.transform=`translate(${clamp(x,w,innerWidth-w).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}};
const near=(n,s)=>clamp(1-Math.abs(s-names.indexOf(n))*3.2);

let paused=false;const pb=$('#pause');pb.addEventListener('click',()=>{paused=!paused;pb.classList.toggle('off',paused);pb.setAttribute('aria-label',paused?'Play motion':'Pause motion')});if(calm)pb.hidden=true;
const start=async()=>{let E;try{const {scene}=await import('./scene.js');E=scene($('#model'),names,{keep:location.hash==='#frames'})}catch(e){console.error(e);root.classList.add('still');return}
 let s=goal,t=calm?4:0,last=0,t0=0,px=0,py=0,tx=0,ty=0,spin=0,tspin=0,grip=null,run=0,runs=0,intro=!calm&&scrollY<80&&!location.hash;
 new ResizeObserver(()=>{measure();read()}).observe(document.body);
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(grip!==null)tspin=grip.s+(e.clientX-grip.x)/innerWidth*4;dirty=2},{passive:true});
 // take hold of the model and turn it
 addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||e.target.closest('a,button,input,textarea,label,.panel>*,.solid,header,footer'))return;e.preventDefault();grip={x:e.clientX,s:tspin};root.classList.add('grip')});for(const n of['pointerup','blur'])addEventListener(n,()=>{grip=null;root.classList.remove('grip')});
 $('#model').addEventListener('webglcontextlost',()=>root.classList.add('still'));
 const tick=now=>{requestAnimationFrame(tick);const raw=now-last,dt=clamp(raw/1000,.001,.05);last=now;t0||=now;if(document.hidden||hidden)return;
  const moving=Math.abs(goal-s)>.001;if((paused||calm)&&!moving&&dirty<=0&&!grip&&Math.abs(spin-tspin)<.001)return;
  if(raw<300){run+=raw;if(++runs>=30){if(run/runs>22)E.lighter();run=runs=0}}
  if(!paused&&!calm)t+=dt;const ez=k=>1-Math.exp(-dt*k);
  if(calm){s=Math.round(goal);dirty=0}else{s+=(goal-s)*ez(6);dirty-=paused?dt:0}
  px+=((calm?0:tx)-px)*ez(3);py+=((calm?0:ty)-py)*ez(3);if(grip===null)tspin*=Math.exp(-dt*1.1);spin+=(tspin-spin)*ez(8);
  let burst=0;if(intro){const x=(now-t0)/1900;if(x>=1||goal>.1)intro=false;else burst=Math.pow(1-x,2.2)}
  E.frame(s,t,calm?0:dt,st,{px,py,spin,burst,tops:rooms});
  const a=near('pieces',s);pl.forEach((l,i)=>put(l,E.at(SPOTS[i][0],SPOTS[i][2],SPOTS[i][1]),a));
  const c=near('cost',s);put(lsep,E.at(-1.9,st.sep/LAYER*LH+.35,0),c);put(lwp,E.at(1.9,10*LH+.35,0),c);
  const m=near('map',s),d=geo(-96.8,32.8),n=geo(78,21);put(ldal,E.at(d[0],1.75,d[1]),m);put(lind,E.at(n[0],1.75,n[1]),m);
  root.classList.add('ready')};
 requestAnimationFrame(tick);
 // prepare the other forms while nothing else happens
 const rest=[...names],idle=self.requestIdleCallback||(f=>setTimeout(f,80)),next=()=>{const n=rest.shift();if(n)idle(()=>{E.get(n);next()})};setTimeout(next,300)};
start();

// application: written here, sent from the visitor's own email
const form=$('#form'),ADDR='info@workplusnow.com';const text=()=>{const v=i=>$('#'+i).value.trim();return`Name: ${v('f-name')}\nCompany: ${v('f-company')}\nEmail: ${v('f-email')}\n\n${v('f-need')}`};
form.addEventListener('submit',e=>{e.preventDefault();let bad=null;$$('[required]',form).forEach(i=>{const m=i.validity.valueMissing?'Please fill this in.':i.validity.typeMismatch?'Please check this address.':'';i.setAttribute('aria-invalid',!!m);$('#'+i.id+'-e').textContent=m;if(m&&!bad)bad=i});if(bad){bad.focus();return}
 $('#after').hidden=false;location.href=`mailto:${ADDR}?subject=${encodeURIComponent('Application: '+$('#f-company').value.trim())}&body=${encodeURIComponent(text())}`});
$('#copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(text());b.textContent='Copied'}catch{b.textContent='Copy did not work'}setTimeout(()=>b.textContent='Copy the application',2200)});
