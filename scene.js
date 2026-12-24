// Draws the blocks and moves them from one form to the next as the page scrolls.
import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {N,COL,LAYER,LH,geo,build} from './forms.js';
// where the model sits (sx, sy: share of the screen), how it is turned, how much of the height it takes
const POSE={plus:{m:9.6,sx:.23,sy:-.02,ry:-.52,el:.2,h:11.2,cy:3.6,w:9},pieces:{m:9.6,sx:.2,sy:0,ry:.12,el:.6,h:11.4,cy:1.1,w:9.4},tower:{m:9.4,sx:-.22,sy:0,ry:.6,el:.42,h:9.6,cy:2.7,w:9},board:{m:8.6,sx:.21,sy:.01,ry:0,el:.66,h:10,cy:.6,w:11.4},
 map:{m:7,sx:0,sy:-.115,ry:0,el:.72,h:10.8,cy:0,w:14},year:{m:6.6,sx:.17,sy:.02,ry:-.42,el:.3,h:8.6,cy:2.1,w:10.4},cost:{m:11.6,sx:.2,sy:0,ry:-.38,el:.24,h:11.4,cy:4,w:8.6},six:{m:7,sx:-.21,sy:0,ry:.5,el:.6,h:9.4,cy:.9,w:10},plusw:{m:9.8,sx:-.24,sy:.19,ry:.5,el:.2,h:17.5,cy:3.6,w:10}};
export function scene(cv,names,opt={}){
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!opt.keep});R.setClearAlpha(0);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const S=new T.Scene(),G=new T.Group();S.add(G);const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.05).texture;S.environmentIntensity=.42;
 const sun=new T.DirectionalLight(0xfff6ec,2.15);sun.position.set(-7,13,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:10,bottom:-8,near:1,far:34});sun.shadow.radius=5;sun.shadow.normalBias=.03;S.add(sun);
 const floorM=new T.ShadowMaterial({opacity:.2,color:0x1c140c}),floor=new T.Mesh(new T.PlaneGeometry(60,60),floorM);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
 const M=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.07),new T.MeshStandardMaterial({roughness:.5,metalness:0}),N);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;M.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);G.add(M);
 const cam=new T.PerspectiveCamera(22,1,1,120),F={},get=n=>F[n]||=build[n]();
 const cur=new Float32Array(N*9),spin=new Float32Array(N),sd=new Float32Array(N*4);for(let i=0;i<N*4;i++)sd[i]=Math.random();
 const ax=new Float32Array(N*3);for(let i=0;i<N;i++){const a=sd[i*4]*6.283,z=sd[i*4+1]*2-1,r=Math.sqrt(1-z*z);ax.set([Math.cos(a)*r,Math.sin(a)*r,z],i*3)}
 let W=0,H=0,q=1;const size=()=>{const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,1.75,Math.sqrt(3.2e6/(w*h||1)))*q;if(w+h*1e4+d*1e-3===W)return;W=w+h*1e4+d*1e-3;R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;H=h};
 const P=[geo(78,21),geo(-96.8,32.8)],out=new Float32Array(9),lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);const tone=(o,c)=>{o[6]=COL[c][0];o[7]=COL[c][1];o[8]=COL[c][2]};
 // what each form does while it is on screen: st holds the choices made on the page
 const live=(n,i,o,g,t,st)=>{const s0=sd[i*4],s1=sd[i*4+1];
  if(n==='plus'||n==='plusw'){if(g>=100&&g<150){const u=(t*.085+s0)%1,e=u*u*(3-2*u),k=1-e,h=.4+s1*6.2;o[0]=o[0]*k+(s1-.5)*3.6*e;o[2]=o[2]*k+(sd[i*4+2]-.5)*.8*e;o[1]=o[1]*k+h*e+Math.sin(u*Math.PI)*1.6;const z=Math.min(1,u*9)*Math.min(1,(1-u)*7);o[3]*=z;o[4]*=z;o[5]*=z}}
  else if(n==='pieces'){if(g>=0)o[1]+=.05+.05*Math.sin(t*.9+g*1.7)}
  else if(n==='tower'){if(g>=50){const on=Math.sin(t*.35+s0*40)>.86;if(on)tone(o,'y')}}
  else if(n==='board'){if(g>1&&st.seat===g-1){tone(o,'o');o[1]+=.16}}
  else if(n==='map'){const to=st.way==='us'?1:2;if(g===to){tone(o,'o')}
   if(g===10||g===11){const u=g===10?s0:(s0+t*.09*(1))%1,v=st.way==='us'?u:1-u,h=Math.sin(v*Math.PI);o[0]=P[0][0]+(P[1][0]-P[0][0])*v;o[2]=P[0][1]+(P[1][1]-P[0][1])*v;o[1]=1.35+h*1.35;if(g===11){const z=Math.min(1,h*4);o[3]*=z;o[4]*=z;o[5]*=z}}}
  else if(n==='year'){if(g>0){const p=st.year*12.6-g+1;if(p>0)tone(o,g===12?'y':'o')}}
  else if(n==='cost'){if(g>=100){const two=g>=200,l=g-(two?200:100),top=two?1250:st.sep,v=Math.min(1,Math.max(0,top/LAYER-l));if(v<=0){o[3]=o[4]=o[5]=0;o[1]=top/LAYER*LH}else{o[4]*=v;o[1]=(l+v/2)*LH;if(!two&&(l+.5)*LAYER<915)tone(o,'s')}}}
  else if(n==='six'&&g===5)o[1]+=.75+.12*Math.sin(t*1.1)};
 const lp=(a,b,k)=>a+(b-a)*k,ta=new Float32Array(9),tb=new Float32Array(9),mt=M.instanceMatrix.array,mc=M.instanceColor.array;let first=true;const v3=new T.Vector3();
 const api={get,frame(s,t,dt,st,o){size();const i=Math.max(0,Math.min(names.length-2,Math.floor(s))),m=Math.min(1,Math.max(0,s-i)),na=names[i],nb=names[i+1],A=get(na),B=m>0||!first?get(nb):A;
   const ez=dt?1-Math.exp(-dt*8.5):1;
   for(let j=0;j<N;j++){const j9=j*9,s0=sd[j*4+3];let k=Math.min(1,Math.max(0,m*1.7-s0*.7));k=k*k*(3-2*k);
    if(k<1){ta.set(A.a.subarray(j9,j9+9));live(na,j,ta,A.tag[j],t,st)}if(k>0){tb.set(B.a.subarray(j9,j9+9));live(nb,j,tb,B.tag[j],t,st)}
    const c=k===0?ta:k===1?tb:out;if(c===out){for(let e=0;e<9;e++)out[e]=lp(ta[e],tb[e],k);const h=Math.sin(k*Math.PI);if(na!=='plus'){out[1]+=h*(.5+s0*2.6)}else out[1]+=h*.9}
    if(o.burst){const b=o.burst*(.35+s0),y=c[1];c===out||out.set(c);out[0]=c[0]*(1+b*1.3)+(sd[j*4]-.5)*b*9;out[1]=lp(y,.12+sd[j*4+1]*5*b,Math.min(1,b));out[2]=c[2]+(sd[j*4+2]-.5)*b*9}
    const d=o.burst?out:c,e1=first?1:ez;for(let e=0;e<9;e++)cur[j9+e]+=(d[e]-cur[j9+e])*e1;
    const want=(o.burst?o.burst*2*(s0-.2):0)+(na==='plus'&&nb==='pieces'?0:Math.sin(k*Math.PI)*(s0*2.4+.4));spin[j]+=(want-spin[j])*e1;
    const X=ax[j*3],Y=ax[j*3+1],Z=ax[j*3+2],an=spin[j],sx=cur[j9+3],sy=cur[j9+4],sz=cur[j9+5],w=j*16;
    if(Math.abs(an)<.002){mt[w]=sx;mt[w+1]=mt[w+2]=mt[w+4]=mt[w+6]=mt[w+8]=mt[w+9]=0;mt[w+5]=sy;mt[w+10]=sz}
    else{const cs=Math.cos(an),sn=Math.sin(an),c1=1-cs;mt[w]=(cs+X*X*c1)*sx;mt[w+1]=(X*Y*c1+Z*sn)*sx;mt[w+2]=(X*Z*c1-Y*sn)*sx;mt[w+4]=(X*Y*c1-Z*sn)*sy;mt[w+5]=(cs+Y*Y*c1)*sy;mt[w+6]=(Y*Z*c1+X*sn)*sy;mt[w+8]=(X*Z*c1+Y*sn)*sz;mt[w+9]=(Y*Z*c1-X*sn)*sz;mt[w+10]=(cs+Z*Z*c1)*sz}
    mt[w+12]=cur[j9];mt[w+13]=cur[j9+1];mt[w+14]=cur[j9+2];mt[w+15]=1;mc[j*3]=lin(cur[j9+6]);mc[j*3+1]=lin(cur[j9+7]);mc[j*3+2]=lin(cur[j9+8])}
   first=false;M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true;
   // camera
   const a=POSE[na],b=POSE[nb],e=m*m*(3-2*m),asp=cam.aspect,nar=asp<.95,tan=Math.tan(11*Math.PI/180);
   const hh=cv.clientHeight,room=k=>Math.max(120,(o.tops[k]??hh*.5)-66),fit=(p,k)=>nar?Math.max(p.m*hh/room(k),p.w/asp*.98):Math.max(p.h,p.w/asp*(p.w>13?1.18:1.9));const h=lp(fit(a,i),fit(b,i+1),e),D=h/2/tan,el=lp(a.el,b.el,e)+o.py*.05,cy=lp(a.cy,b.cy,e);
   cam.position.set(0,cy+Math.sin(el)*D,Math.cos(el)*D);cam.far=D+60;cam.near=Math.max(1,D-30);cam.lookAt(0,cy,0);
   const w=cv.clientWidth,sx=nar?0:lp(a.sx,b.sx,e),sy=nar?lp(62+room(i)/2,62+room(i+1)/2,e)/hh-.5:lp(a.sy,b.sy,e);cam.setViewOffset(w,hh,-sx*w,-sy*hh,w,hh);cam.updateMatrixWorld();
   const still=(na==='map'?1-e:0)+(nb==='map'?e:0);G.rotation.y=lp(a.ry,b.ry,e)+(o.px*.14+Math.sin(t*.22)*.07)*(1-still*.75)+o.spin;
   R.render(S,cam)},
  // screen position of a point in the model
  at(x,y,z){v3.set(x,y,z).applyEuler(G.rotation).project(cam);return[(v3.x*.5+.5)*cv.clientWidth,(.5-v3.y*.5)*cv.clientHeight]},
  lighter(){if(q>.6){q*=.85;return true}if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;return true}return false}};
 return api}
