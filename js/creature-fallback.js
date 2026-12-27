'use strict';

// Loaded only if a motion atlas is unavailable.
function createCreatureFallback(cx, motionQuery, clamp, smooth, lerp){
const makePath = d => new Path2D(d);
/* ── نهنگ‌ها ── */
// A white-pencil drawing on black paper — intentionally illustrative, not photorealistic.
// Shape faces right; the raised tail and long flippers make a gently curved, floating pose.
// A single continuous outline includes the flukes, peduncle, torso and both fins.
// No independently attached tail or fin pieces can separate from the body.
const P_WHALE = makePath(
 'M -83 -47 C -77 -29 -69 -16 -53 -6 C -31 8 -14 10 5 7 '+
 'C 24 4 41 -1 55 -5 Q 63 -6 68 -8 Q 75 -12 82 -8 C 92 -10 102 -4 110 0 '+
 'Q 115 4 111 9 C 106 14 99 19 89 26 C 72 39 49 47 30 48 C 5 51 -17 41 -35 29 '+
 'C -60 13 -77 -2 -90 -30 Q -93 -41 -88 -49 '+
 'C -92 -58 -98 -65 -108 -70 Q -116 -77 -120 -82 Q -123 -87 -119 -87 '+
 'C -111 -84 -104 -81 -96 -82 Q -88 -83 -84 -70 '+
 'C -77 -80 -70 -83 -63 -84 Q -56 -86 -52 -90 Q -51 -82 -57 -74 '+
 'C -64 -66 -74 -62 -79 -56 Q -83 -51 -83 -47 Z'
);
const P_FIN_NEAR = makePath(
 'M 31 25 C 39 29 40 36 37 45 C 32 57 29 67 21 78 '+
 'C 12 92 -1 102 -8 104 Q -12 105 -11 99 C -8 85 -7 75 -4 64 '+
 'Q 0 46 12 35 Q 20 25 31 25 Z'
);
const P_FIN_NEAR_EDGE = makePath(
 'M 31 25 C 39 29 40 36 37 45 C 32 57 29 67 21 78 C 12 92 -1 102 -8 104 '+
 'Q -12 105 -11 99 C -8 85 -7 75 -4 64 Q 0 46 12 35 '
);
const P_FIN_FAR = makePath(
 'M 46 30 Q 52 42 49 57 C 46 74 35 91 23 98 Q 17 102 18 95 '+
 'C 20 83 18 72 20 60 Q 24 42 32 33 Z'
);
const P_FIN_FAR_EDGE = makePath(
 'M 46 30 Q 52 42 49 57 C 46 74 35 91 23 98 Q 17 102 18 95 '+
 'C 20 83 18 72 20 60 Q 24 42 32 33'
);
const P_WHALE_MOUTH = makePath(
 'M 111 7 C 95 1 77 9 68 18 Q 63 21 56 22 M 107 11 Q 96 12 85 17'
);
const P_WHALE_GROOVES = makePath(
 'M 108 11 Q 92 25 73 32 Q 53 41 35 41 '+
 'M 104 15 Q 84 34 66 40 Q 49 46 31 46 '+
 'M 97 20 Q 81 37 62 44 M 93 23 Q 76 41 51 46 '+
 'M 99 12 Q 78 21 66 31 Q 53 38 32 38 '+
 'M 86 13 Q 70 20 56 28 Q 47 34 34 34 '+
 'M 78 13 Q 63 19 48 28 Q 40 31 24 32 '+
 'M 67 16 Q 50 21 35 27 Q 26 29 16 28'
);
const P_WHALE_BACK = makePath(
 'M -85 -46 Q -80 -26 -62 -10 Q -30 16 1 10 '+
 'Q 24 7 47 0 Q 60 -2 69 -8 Q 76 -14 85 -7 Q 98 -7 111 3 '+
 'M -86 -37 Q -80 -9 -52 15 Q -33 28 -12 38 '+
 'M -56 -6 Q -35 10 -15 12 Q 7 15 30 8 '+
 'M 70 -5 Q 79 -2 82 1 Q 91 -3 102 2'
);
const P_WHALE_ACCENTS = makePath(
 'M -63 -7 Q -50 4 -41 5 M -58 2 Q -43 13 -31 17 M -45 15 Q -31 23 -22 27 '+
 'M -31 11 Q -19 20 -7 21 M -12 15 Q -2 21 12 19 M 5 12 Q 17 18 33 13 '+
 'M 20 22 Q 35 20 44 14 M 42 6 Q 52 3 62 2 M 39 17 Q 48 15 55 12 '+
 'M 71 1 Q 74 2 76 4 M 83 0 L 91 2 M 95 3 L 100 5'
);
const P_FIN_NEAR_LINES = makePath(
 'M 31 30 Q 39 34 37 45 C 32 57 29 67 21 78 Q 16 86 10 90 M 27 35 Q 19 46 14 63 Q 10 80 -6 99 M 18 35 Q 9 51 5 68 '+
 'M 31 42 Q 25 59 20 68 Q 7 89 -4 97 M 12 47 L 7 60 M 4 75 L -2 87'
);
const P_FIN_FAR_LINES = makePath('M 33 39 Q 34 54 28 69 Q 23 85 15 93 M 25 42 Q 21 59 20 71 M 39 49 Q 39 70 27 84');
const P_TAIL_LINES = makePath('M -84 -69 Q -96 -78 -108 -79 L -117 -84 M -85 -63 Q -101 -70 -111 -78 M -81 -65 Q -72 -77 -61 -82 M -79 -60 Q -66 -65 -57 -77 M -84 -52 Q -87 -60 -87 -66');

// Each hand-drawn layer is rasterized once at 2×, so graphite grain does not flicker or cost animation frames.
const SKETCH_BOX={left:-130,top:-118,width:260,height:232};
const sketchRand=n=>{const q=Math.sin(n*127.1+41.78)*43758.5453;return q-Math.floor(q);};
function graphiteLayer(path,details,kind,outline=path){
 if(!path)return null;
 const c=document.createElement('canvas'),box=SKETCH_BOX;
 c.width=box.width*2;c.height=box.height*2;
 const g=c.getContext('2d');if(!g)return null;
 g.scale(2,2);g.translate(-box.left,-box.top);g.lineCap='round';g.lineJoin='round';
 // Almost-black paper visible inside the drawing, not a solid coloured silhouette.
 g.fillStyle='rgba(6,7,10,.94)';g.fill(path);
 g.save();g.clip(path);
 const ranges=kind==='body'?[-123,-92,238,143]:kind==='tail'?[-37,-45,74,55]:kind==='near'?[-13,25,54,81]:[15,30,39,72];
 const [x0,y0,w,h]=ranges;
 for(let i=0;i<(kind==='body'?900:kind==='tail'?180:220);i++){
   const X=x0+sketchRand(i+100)*w,Y=y0+sketchRand(i+611)*h;
   const rand=sketchRand(i+272),len=.45+Math.pow(rand,2.1)*9;
   // sparse dry-pencil grain, with larger bright fragments around the belly and tail
   const nearEdge=kind==='body'?Math.min(1,Math.abs(Y-6)/36):.9;
   if(sketchRand(i+1201)>.38+nearEdge*.53)continue;
   const theta=(kind==='body'?.22:kind==='tail'?-.61:1.04)+(sketchRand(i+49)-.5)*.8;
   g.globalAlpha=(.07+sketchRand(i+1701)*.38)*(kind==='body'?.64:1);
   g.strokeStyle=i%8===0?'#f4f4f4':'#c3c4c6';g.lineWidth=.25+sketchRand(i+599)*.74;
   g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(theta)*len,Y+Math.sin(theta)*len);g.stroke();
 }
 // clusters of rougher, overlapping pencil shading; the untouched dark areas remain airy.
 const clusters=kind==='body'?[[89,3,13,5],[68,12,16,6],[48,28,18,8],[15,34,18,9],[-21,23,17,7],[-58,3,12,6],[-76,-21,6,10],[11,10,14,4],[-66,-76,8,4],[-102,-76,9,5]]:kind==='tail'?[[-18,-28,13,5],[18,-29,12,4]]:kind==='near'?[[16,44,7,9],[7,72,5,12],[-4,93,4,5]]:[[30,49,6,8],[23,81,5,8]];
 for(let c0=0;c0<clusters.length;c0++){
   const [px,py,rx,ry]=clusters[c0];
   for(let j=0;j<39;j++){
     const seed=4000+c0*83+j,u=sketchRand(seed),v=sketchRand(seed+426);
     const angle=u*Math.PI*2,dist=Math.sqrt(v),xx=px+Math.cos(angle)*rx*dist,yy=py+Math.sin(angle)*ry*dist;
     const len=.65+sketchRand(seed+271)*4.8,slant=kind==='body'?.35:kind==='tail'?-.35:1.04;
     const th=slant+(sketchRand(seed+441)-.5)*1.25;
     g.globalAlpha=.13+sketchRand(seed+631)*.41;g.strokeStyle=j%3===0?'#f0f0ef':'#8e9296';g.lineWidth=.25+sketchRand(seed+204)*.83;
     g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+Math.cos(th)*len,yy+Math.sin(th)*len);g.stroke();
   }
 }
 g.restore();
 // Contours carry the uneven layered white-pencilled edges of the reference.
 g.strokeStyle='#c9cbcf';g.lineWidth=1.16;g.globalAlpha=.76;g.stroke(outline);
 g.save();g.translate(.55,-.4);g.strokeStyle='#f0f0f0';g.globalAlpha=.31;g.lineWidth=.55;g.stroke(outline);g.restore();
 g.save();g.translate(-.65,.53);g.strokeStyle='#9b9da1';g.globalAlpha=.23;g.lineWidth=1.05;g.stroke(outline);g.restore();
 details.forEach((detail,i)=>{
   if(!detail)return;
   g.strokeStyle='#dddee0';g.globalAlpha=kind==='body'?(i===0?.73:.45):.62;g.lineWidth=i===0?1.05:.75;g.stroke(detail);
   g.save();g.translate(.37,.51);g.globalAlpha=.21;g.lineWidth=.48;g.stroke(detail);g.restore();
 });
 if(kind==='body'){
  g.globalAlpha=.88;g.fillStyle='#dedfe2';g.beginPath();g.ellipse(80,4,1.8,1.25,-.2,0,Math.PI*2);g.fill();
  g.globalAlpha=.9;g.fillStyle='#121318';g.beginPath();g.arc(80.7,4,.65,0,Math.PI*2);g.fill();
  [[103,2],[97,-2],[89,-5],[70,-7],[61,-2]].forEach(([x,y],i)=>{g.globalAlpha=.45;g.fillStyle='#dadbdd';g.beginPath();g.arc(x,y,.9+(i%2)*.3,0,Math.PI*2);g.fill();});
 }
 // Dry strokes: tiny random paper flecks break up the continuous ink-like outlines.
 g.globalCompositeOperation='destination-out';g.fillStyle='#000';
 const speckCount=kind==='body'?4800:1800;
 for(let i=0;i<speckCount;i++){
   const n=i+17120,xx=x0+sketchRand(n)*w,yy=y0+sketchRand(n+731)*h;
   g.globalAlpha=.14+sketchRand(n+397)*.42;
   g.fillRect(xx,yy,.18+sketchRand(n+483)*.62,.18+sketchRand(n+881)*.62);
 }
 g.globalCompositeOperation='source-over';g.globalAlpha=1;return c;
}
let whaleSketch=null,whaleWarp=null;
const WARP_PAD=25, WARP_W=SKETCH_BOX.width+WARP_PAD*2, WARP_H=SKETCH_BOX.height+WARP_PAD*2;
function makeArtCanvas(w,h){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;return c;}
function prepareWhaleSketch(){
 if(!whaleSketch){
   const torso=graphiteLayer(P_WHALE,[P_WHALE_MOUTH,P_WHALE_GROOVES,P_WHALE_BACK,P_WHALE_ACCENTS,P_TAIL_LINES],'body');
   const near=graphiteLayer(P_FIN_NEAR,[P_FIN_NEAR_LINES],'near',P_FIN_NEAR_EDGE);
   const far=graphiteLayer(P_FIN_FAR,[P_FIN_FAR_LINES],'far',P_FIN_FAR_EDGE);
   whaleSketch={torso,near,far};whaleWarp=makeArtCanvas(WARP_W,WARP_H);
 }
 return whaleSketch;
}
function whaleWave(x,phase){
 if(motionQuery.matches)return 0;
 const u=clamp((100-x)/221,0,1);
 // The movement starts imperceptibly near the head and grows towards the tail.
 return Math.sin(phase-u*2.7)*(1.2+16.5*Math.pow(u,2.1));
}
function flexWhale(phase){
 const sprite=prepareWhaleSketch().torso,b=SKETCH_BOX;
 if(!sprite||!whaleWarp||motionQuery.matches)return sprite;
 const g=whaleWarp.getContext('2d');if(!g)return sprite;
 const baseX=-b.left+WARP_PAD,baseY=-b.top+WARP_PAD;
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,WARP_W,WARP_H);
 const columns=20,step=b.width/columns;
 for(let i=0;i<columns;i++){
   const x0=b.left+i*step,x1=x0+step,d0=whaleWave(x0,phase),d1=whaleWave(x1,phase),m=(d1-d0)/step;
   const eps=.20,srcL=Math.max(0,i*step-eps),srcR=Math.min(b.width,(i+1)*step+eps);
   g.save();g.translate(baseX,baseY);g.transform(1,m,0,1,0,d0-m*x0);
   const cropTop=-96,cropBottom=54;
   g.drawImage(sprite,srcL*2,(cropTop-b.top)*2,(srcR-srcL)*2,(cropBottom-cropTop)*2,b.left+srcL,cropTop,srcR-srcL,cropBottom-cropTop);g.restore();
 }
 return whaleWarp;
}
// Each fin is painted as a long articulated pectoral with a fixed shoulder.
// Its root follows the exact same torso deformation, the tips lag through a soft S-bend.
function paintWhaleFin(sprite,far,phase,alpha){
 if(!sprite)return;
 const b=SKETCH_BOX,rootX=far?38:23,rootY=far?35:30;
 const lag=phase-(far?1.42:.57),sweep=motionQuery.matches?0:Math.sin(lag);
 // visibly wide, but leisurely strokes; the two flippers are slightly out of phase
 const angle=(far?-.40:.08)+(motionQuery.matches?0:(far?.35:.64)*sweep);
 const length=motionQuery.matches?1:.86+.14*Math.cos(lag-.43);
 const breadth=motionQuery.matches?1:.88+.12*Math.cos(lag+.35);
 const localSlope=(whaleWave(rootX+1,phase)-whaleWave(rootX-1,phase))*.5;
 cx.save();cx.translate(rootX,rootY+whaleWave(rootX,phase));cx.rotate(angle+Math.atan(localSlope));cx.scale(breadth,length);
 // Bend distal tissue instead of moving a stiff fin like a flat hinged plate.
 const rows=8,top=rootY-9,bottom=110,step=(bottom-top)/rows;
 const cropL=far?14:-15,cropR=far?55:44,cropW=cropR-cropL;
 for(let j=0;j<rows;j++){
   const y0=top+j*step,y1=y0+step;
   const off=y=>{
     const v=clamp((y-rootY)/75,0,1);
     return motionQuery.matches?0:Math.sin(lag-v*1.3)*(far?6.0:10.0)*v*v;
   };
   const d0=off(y0),d1=off(y1),m=(d1-d0)/step,srcT=Math.max(b.top,y0-.18),srcB=Math.min(b.top+b.height,y1+.18);
   if(srcB<=srcT)continue;
   cx.save();cx.translate(-rootX,-rootY);cx.transform(1,0,m,1,d0-m*y0,0);
   cx.globalAlpha=alpha;cx.drawImage(sprite,(cropL-b.left)*2,(srcT-b.top)*2,cropW*2,(srcB-srcT)*2,cropL,srcT,cropW,srcB-srcT);cx.restore();
 }
 cx.restore();
}
// Ink-wash raven: bold silhouette, separated finger-like flight feathers and a tiny glint in the eye.
// The artwork is an original interpretation of the supplied brush-painted reference.
const RAVEN_BODY = makePath(
 'M -76 24 L -58 12 Q -46 7 -36 7 C -25 0 -18 -3 -5 -4 '+
 'C 8 -4 15 -7 22 -13 Q 29 -18 35 -17 Q 44 -16 49 -11 '+
 'Q 57 -13 67 -10 Q 76 -9 81 -6 Q 80 -5 72 -4 '+
 'C 61 -2 55 2 50 5 Q 43 12 35 14 C 24 24 8 24 -4 23 '+
 'Q -14 27 -24 22 L -35 19 L -46 26 L -43 21 L -65 34 L -60 27 L -76 32 L -67 24 Z'
);
// Wing control points are shared by all phases. The long primaries fan apart like a loaded ink brush.
const RAVEN_WING = [
 ['M',10,3],['C',7,-11,0,-24,-14,-35],['C',-26,-40,-33,-48,-38,-66],
 ['L',-43,-88],['Q',-46,-103,-51,-107],['L',-53,-98],['L',-50,-81],
 ['C',-49,-68,-46,-57,-38,-46],['Q',-45,-48,-51,-57],['L',-65,-79],
 ['L',-70,-85],['L',-68,-73],['L',-63,-60],['Q',-54,-44,-43,-39],
 ['Q',-54,-39,-63,-47],['L',-76,-62],['L',-84,-65],['L',-79,-52],
 ['Q',-73,-42,-65,-37],['L',-58,-33],['Q',-53,-30,-44,-28],
 ['Q',-55,-24,-68,-33],['L',-79,-38],['L',-74,-29],['L',-68,-23],
 ['Q',-57,-17,-43,-15],['Q',-49,-9,-60,-9],['L',-56,-4],['L',-49,-6],
 ['L',-53,0],['L',-46,-1],['L',-49,4],['Q',-41,9,-33,9],
 ['C',-24,15,-12,16,-3,11],['Q',6,10,10,3],['Z']
];
const RAVEN_WING_LINES=[
 [[-5,-3],[-17,-19],[-31,-36],[-48,-72]],
 [[-8,0],[-26,-13],[-43,-29],[-63,-46]],
 [[-13,5],[-31,-4],[-49,-17],[-68,-24]],
 [[-11,-9],[-21,-28],[-32,-40],[-39,-54]]
];
function ravenWingPose(phase,far){
 // Project the curved wing from shoulder to wrist. Outermost feathers follow with delayed flex.
 const pos=(x,y)=>{
   const u=clamp((Math.abs(y)+Math.abs(x)*.25)/102,0,1);
   const lift=Math.sin(phase-u*.40);
   const sweep=Math.cos(phase-u*.35);
   const span=.79+.20*Math.abs(Math.sin(phase));
   const px=x*span+u*u*10*sweep;
   const py=y*(.10+.91*lift)+u*u*7*Math.sin(phase-.8);
   return far?[6-px*.72,-4+py*.77]:[px,py];
 };
 const path=new Path2D();
 for(const cmd of RAVEN_WING){
  const [op,...values]=cmd;if(op==='Z'){path.closePath();continue;}
  const points=[];for(let i=0;i<values.length;i+=2)points.push(...pos(values[i],values[i+1]));
  if(op==='M')path.moveTo(...points);else if(op==='L')path.lineTo(...points);else if(op==='Q')path.quadraticCurveTo(...points);else path.bezierCurveTo(...points);
 }
 return {path,pos};
}
let ravenInkGrain=null;
function getRavenInkGrain(){
 if(ravenInkGrain)return ravenInkGrain;
 const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');if(!g)return null;
 const n=160,im=g.createImageData(n,n);
 const grid=(x,y,k)=>sketchRand(x*9271+y*15731+k);
 const noise=(x,y,k)=>{
   const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);
   return lerp(lerp(grid(ix,iy,k),grid(ix+1,iy,k),fx),lerp(grid(ix,iy+1,k),grid(ix+1,iy+1,k),fx),fy);
 };
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const coarse=noise(x/21,y/21,91),fine=noise(x/5,y/5,311),fiber=sketchRand(x+y*n+591);
   const v=clamp(28+coarse*86+fine*54+fiber*27,0,255),i=(y*n+x)*4;
   im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v+2;im.data[i+3]=255;
 }
 g.putImageData(im,0,0);ravenInkGrain=c;return c;
}
function drawCrowArt(c,x,y,scale,ts,alpha){
 if(!RAVEN_BODY)return;
 const cycle=motionQuery.matches?1.45:ts*5.0+c.ph;
 const bank=motionQuery.matches?0:-.075+Math.cos(cycle-.31)*.045+Math.sin(ts*.53+c.ph)*.04;
 cx.save();cx.translate(x,y);cx.rotate(bank*c.dir);cx.scale(c.dir*scale,scale);
 const wing=(far)=>{
   const phase=cycle-(far?.13:0),pose=ravenWingPose(phase,far),p=pose.path;
   cx.globalAlpha=alpha*(far?.83:1);cx.fillStyle=far?'#74777b':'#8c8d90';cx.fill(p);
   // An ink-paper grain overlay is clipped to the wing. No drawn stripes or metallic gradient.
   cx.save();cx.clip(p);
   const texture=getRavenInkGrain();
   if(texture){cx.globalAlpha=alpha*(far?.24:.31);cx.drawImage(texture,-100,-130,200,260);}
   for(const chain of RAVEN_WING_LINES){
    cx.globalAlpha=alpha*(far?.06:.09);cx.lineWidth=.6;cx.strokeStyle='#c9cacc';cx.beginPath();
    chain.forEach(([a,b],i)=>{const [px,py]=pose.pos(a,b);i?cx.lineTo(px,py):cx.moveTo(px,py);});cx.stroke();
   }
   cx.restore();
 };
 // Far wing is behind the torso; the broad near wing overlaps the shoulder like a single ink silhouette.
 wing(true);
 cx.globalAlpha=alpha;cx.fillStyle='#8c8d90';cx.fill(RAVEN_BODY);
 cx.save();cx.clip(RAVEN_BODY);
 const texture=getRavenInkGrain();if(texture){cx.globalAlpha=alpha*.31;cx.drawImage(texture,-80,-55,160,110);}
 cx.restore();
 wing(false);
 // The head is kept legible as a striking, sharply tapered brush silhouette.
 cx.globalAlpha=alpha*.90;cx.fillStyle='#d5d9de';cx.beginPath();cx.arc(37,-11,1.55,0,Math.PI*2);cx.fill();
 cx.restore();
}
function drawWhaleArt(wh,x,y,sc,heading,ts,alpha){
 const phase=motionQuery.matches?0:ts*1.38+wh.ph,parts=prepareWhaleSketch(),art=flexWhale(phase),b=SKETCH_BOX;
 if(!art)return;
 const padded=art===whaleWarp;
 cx.save();cx.translate(x,y);
 cx.rotate((motionQuery.matches?0:Math.sin(phase-.45)*.065)*heading);
 cx.scale(heading*sc,sc);
 paintWhaleFin(parts.far,true,phase,alpha*.67);
 cx.globalAlpha=alpha;
 if(padded)cx.drawImage(art,b.left-WARP_PAD,b.top-WARP_PAD,WARP_W,WARP_H);
 else cx.drawImage(art,b.left,b.top,b.width,b.height);
 paintWhaleFin(parts.near,false,phase,alpha);
 cx.restore();
}

return { drawWhaleArt, drawCrowArt };
}
