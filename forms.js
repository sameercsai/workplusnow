// Every picture on the page is built from the same set of blocks.
// A form is a list of blocks: x, y, z, width, height, depth, colour, tag. Ground is y = 0.
import {LAND} from './land.js';
export const N=2600;
const C={o:[0xD2/255,0x36/255,0x0E/255],w:[.98,.985,.99],y:[1,.9,0],s:[.70,.765,.665],k:[.17,.15,.13],d:[.60,.67,.56]};
export const COL=C;
let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
class Form{constructor(){this.b=[]}
 add(x,y,z,w,h,d,c,tag=0){this.b.push([x,y,z,w,h,d,c,tag])}
 // fill up to N with blocks of no size, sitting where real blocks are, so every form has the same count
 done(mix=true){const n=this.b.length;if(n>N)throw Error('too many blocks '+n);while(this.b.length<N){const s=this.b[rnd()*n|0];this.b.push([s[0],s[1],s[2],0,0,0,s[6],-1])}
  if(mix)for(let i=N-1;i>0;i--){const j=rnd()*(i+1)|0;[this.b[i],this.b[j]]=[this.b[j],this.b[i]]}
  const a=new Float32Array(N*9),tag=new Int16Array(N);this.b.forEach((s,i)=>{const c=C[s[6]],v=1+(rnd()-.5)*(s[6]==='o'?.13:.05);a.set([s[0],s[1],s[2],s[3],s[4],s[5],c[0]*v,c[1]*v,c[2]*v],i*9);tag[i]=s[7]});return{a,tag}}}

// the logo: a tile with a plus on it, cut into the seven things a company usually buys one by one
const U=.36,PART=[[1,1,2],[3,0,4],[5,6,4]],TILE=[];for(let y=0;y<21;y++)for(let x=0;x<21;x++){const X=Math.min(x,20-x),Y=Math.min(y,20-y);if(X<4&&Y<4&&Math.hypot(4-X,4-Y)>4.3)continue;
 const p=(Math.abs(x-10)<2&&Math.abs(y-10)<6)||(Math.abs(y-10)<2&&Math.abs(x-10)<6),id=PART[2-(y/7|0)][x/7|0];for(let z=0;z<(p?5:4);z++)TILE.push([x-10,y,z-1.5,id,p])}
const tile=(col,cross,loose)=>{const f=new Form();for(const [x,y,z,id,p] of TILE)f.add(x*U,(y+.5)*U,z*U,U*.97,U*.97,U*.97,p?cross:col,id);
 // loose blocks around the foot, on their way in
 for(let i=0;i<130;i++){const a=rnd()*6.283,r=1+rnd()*rnd()*3.4,s=.16+rnd()*.2;f.add(Math.cos(a)*(3.1+r*.45),s/2,Math.sin(a)*(1.2+r),s,s,s,loose[rnd()*loose.length|0],100+i)}
 return f};
// place of each part when they stand apart, and its height
export const SPOTS=[[-.35,.2],[-2.3,-3],[1.25,-3.3],[-3.6,.1],[3.3,-.1],[-1.9,3],[1.5,3]].map((s,i)=>[...s,i===4?4.5:2.35]);
const pieces=()=>{const f=new Form(),box={};for(const [x,y,z,id] of TILE){const b=box[id]||=[99,-99,99];b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y)}
 const col=['w','s','w','s','w','s','w'];for(const [x,y,z,id] of TILE){const b=box[id];f.add((x-(b[0]+b[1])/2)*U*.84+SPOTS[id][0],(y-b[2]+.5)*U*.84,z*U*.84+SPOTS[id][1],U*.81,U*.81,U*.81,col[id],id)}
 return f};
// the plus on its own, for the last chapter
const plus=()=>{const f=new Form();for(let y=0;y<21;y++)for(let x=0;x<21;x++)if((x>6&&x<14)||(y>6&&y<14))for(let z=0;z<5;z++)f.add((x-10)*U,(y+.5)*U,(z-2)*U,U*.97,U*.97,U*.97,'w',0);
 for(let i=0;i<130;i++){const a=rnd()*6.283,r=1+rnd()*rnd()*3.4,s=.16+rnd()*.2;f.add(Math.cos(a)*(2.2+r),s/2,Math.sin(a)*(1.2+r),s,s,s,rnd()<.35?'y':'w',100+i)}return f};
const tower=()=>{const f=new Form(),u=.44,n=13,inn=(x,z)=>x>=0&&z>=0&&x<n&&z<n&&((x>3&&x<9)||(z>3&&z<9));let y=0;
 for(let s=0;s<7;s++){for(let x=0;x<n;x++)for(let z=0;z<n;z++)if(inn(x,z)){f.add((x-6)*u,y+.11,(z-6)*u,u*.99,.22,u*.99,'w',s);
   const edge=!inn(x-1,z)||!inn(x+1,z)||!inn(x,z-1)||!inn(x,z+1);if(edge&&s<6)f.add((x-6)*u*.93,y+.22+.33,(z-6)*u*.93,u*.8,.66,u*.8,'o',50+s)}y+=.88}
 return f};
const board=()=>{const f=new Form();for(let x=-15;x<16;x++)for(let z=-15;z<16;z++){const r=Math.hypot(x,z);if(r<15.2)f.add(x*.345,.04,z*.345,.335,.08,.335,r>13.9?'o':'s',-2)}
 for(let x=-8;x<9;x++)for(let z=-8;z<9;z++)if(Math.hypot(x,z)<8.3)f.add(x*.28,1.42,z*.28,.276,.2,.276,'w',-3);
 for(let y=0;y<5;y++)for(let x=-1;x<2;x++)for(let z=-1;z<2;z++)f.add(x*.26,.2+y*.25,z*.26,.25,.25,.25,'w',-3);
 for(let i=0;i<7;i++){const a=Math.PI/2+i*Math.PI*2/7,R=3.55,cx=Math.cos(a),cz=Math.sin(a),c=i?'w':'y';const put=(u,v,y,h)=>f.add(cx*(R+v)-cz*u,y,cz*(R+v)+cx*u,.25,h,.25,c,i+1);
  for(let u=-2;u<2;u++)for(let v=-2;v<2;v++)put((u+.5)*.255,(v+.5)*.255,.86,.16);
  for(let u=-2;u<2;u++)for(let y=0;y<5;y++)put((u+.5)*.255,.6,1.05+y*.25,.245);
  for(let y=0;y<3;y++)put(0,0,.2+y*.24,.24)}
 return f};
const G=.137;export const geo=(lon,lat)=>[(lon-12)*G/3,-(lat-14)*G/3];
const map=()=>{const f=new Form();LAND.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1'){const lon=-129+i*3,lat=64-j*3,us=lat>25&&lat<49.5&&lon>-125&&lon<-66,ind=lat>7&&lat<33&&lon>69&&lon<88.5&&!(lat>26&&lon>81);const [x,z]=geo(lon,lat);f.add(x,us||ind?.14:.07,z,G*.93,us||ind?.28:.14,G*.93,us||ind?'w':'s',us?1:ind?2:0)}});
 for(let i=0;i<60;i++)f.add(0,0,0,.06,.06,.06,'k',10);for(let i=0;i<26;i++)f.add(0,0,0,.15,.15,.15,'y',11);
 for(let k=0;k<2;k++){const [x,z]=k?geo(78,21):geo(-96.8,32.8);for(let y=0;y<6;y++)f.add(x,.38+y*.17,z,.17,.165,.17,'o',12)}return f};
const year=()=>{const f=new Form(),u=.25;for(let m=0;m<12;m++)for(let y=0;y<m*1.35+2;y++)for(let x=0;x<3;x++)for(let z=0;z<4;z++)f.add((m-5.5)*.9+(x-1)*u,(y+.5)*u,(z-1.5)*u,u*.97,u*.97,u*.97,'w',m+1);return f};
export const LAYER=125,LH=.27;
const cost=()=>{const f=new Form(),u=.44;for(let t=0;t<2;t++)for(let l=0;l<(t?12:31);l++)for(let x=0;x<5;x++)for(let z=0;z<5;z++)f.add((x-2)*u+(t?1.9:-1.9),(l+.5)*LH,(z-2)*u,u*.985,LH*.96,u*.985,t?'o':'w',(t?200:100)+l);return f};
const six=()=>{const f=new Form(),u=.36;for(let k=0;k<6;k++){const cx=(k%3-1)*2.55,cz=(k/3|0)*2.55-1.25;for(let x=0;x<5;x++)for(let y=0;y<5;y++)for(let z=0;z<5;z++)if(!(x%4&&y%4&&z%4))f.add(cx+(x-2)*u,(y+.5)*u,cz+(z-2)*u,u*.97,u*.97,u*.97,k===4?'y':'w',k+1)}return f};
export const build={plus:()=>tile('o','w',['o','o','o','y','s','w']).done(false),pieces:()=>pieces().done(false),tower:()=>tower().done(),board:()=>board().done(),map:()=>map().done(),year:()=>year().done(),cost:()=>cost().done(),six:()=>six().done(),plusw:()=>plus().done()};
