import {artAreas,orderedLayers} from './studio-model.mjs';
import {worldPoints} from './studio-precision.mjs';
import {layerBounds} from './studio-selection.mjs';

const cache=new Map();
const boxPoints=b=>[[b.x,b.y],[b.right,b.y],[b.right,b.bottom],[b.x,b.bottom]];
// Include everything printable, not just the cut: unmasked added artwork must
// never be covered by a neighbour. Unsupported shapes retain conservative boxes.
export function nestingRegions(d){
 const cuts=(d.paths||[]).filter(p=>p.usage==='cut'&&p.kind==='polygon');
 if(d.structure!=='art-a4'||cuts.length!==1)return null;
 const areas=artAreas(d.structure,{paths:d.paths}),regions=[];
 for(const l of orderedLayers(d)){
  if(l.opacity===0||l.editableFace&&!l.fill)continue;
  if(!l.face&&(l.curve||l.asset&&l.shadow))return null;
  const clipped=l.face&&areas.find(a=>a.id===l.face);
  if(clipped){regions.push(clipped.points);continue;}
  if(l.face==='mold')return null;
  if(l.kind==='polygon')regions.push(worldPoints(l).map(p=>[p.x,p.y]));
  else regions.push(boxPoints(layerBounds(l)));
 }
 return regions;
}
export function placementTransform(q,b){
 if(Number.isFinite(q.tx)&&Number.isFinite(q.ty))return {x:q.tx,y:q.ty};
 const a=q.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),ps=[[0,0],[b.w,0],[b.w,b.h],[0,b.h]].map(([x,y])=>[x*c-y*s,x*s+y*c]);
 return {x:q.x-Math.min(...ps.map(p=>p[0])),y:q.y-Math.min(...ps.map(p=>p[1]))};
}
function distance2(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return (x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2;}
// A 1 mm conservative occupancy mask: every cell touched by the filled shape
// or its safety envelope is occupied. Half a cell diagonal prevents slivers
// between samples; half the requested clearance is applied to each piece.
function raster(regions,b,angle,gap,stroke){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),ps=regions.map(r=>r.map(([x,y])=>{x-=b.x;y-=b.y;return [x*c-y*s,x*s+y*c];})),all=ps.flat();
 const radius=gap/2+stroke/2+Math.SQRT1_2+.01,minX=Math.floor(Math.min(...all.map(p=>p[0]))-radius),minY=Math.floor(Math.min(...all.map(p=>p[1]))-radius),w=Math.ceil(Math.max(...all.map(p=>p[0]))+radius)-minX,h=Math.ceil(Math.max(...all.map(p=>p[1]))+radius)-minY;
 const rows=Array(h).fill(0n),set=(x,y)=>{if(x>=0&&x<w&&y>=0&&y<h)rows[y]|=1n<<BigInt(x);};
 for(const poly0 of ps){const poly=poly0.map(([x,y])=>[x-minX,y-minY]);
  for(let y=0;y<h;y++){const yy=y+.5,hits=[];for(let i=0,j=poly.length-1;i<poly.length;j=i++){const p=poly[i],q=poly[j];if((p[1]>yy)!==(q[1]>yy))hits.push(p[0]+(yy-p[1])*(q[0]-p[0])/(q[1]-p[1]));}hits.sort((x,y)=>x-y);for(let k=0;k+1<hits.length;k+=2)for(let x=Math.max(0,Math.floor(hits[k]));x<=Math.min(w-1,Math.ceil(hits[k+1]));x++)set(x,y);}
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];for(let y=Math.max(0,Math.floor(Math.min(p[1],q[1])-radius));y<=Math.min(h-1,Math.ceil(Math.max(p[1],q[1])+radius));y++)for(let x=Math.max(0,Math.floor(Math.min(p[0],q[0])-radius));x<=Math.min(w-1,Math.ceil(Math.max(p[0],q[0])+radius));x++)if(distance2(x+.5,y+.5,p,q)<=radius*radius)set(x,y);}
 }
 return {rows,w,h,minX,minY,angle};
}
export function masksOverlap(mask,dx,dy){
 if(dy<0){dx=-dx;dy=-dy;}if(dy>=mask.h||Math.abs(dx)>=mask.w)return false;
 for(let y=dy;y<mask.h;y++)if(mask.rows[y]&(dx>=0?mask.rows[y-dy]<<BigInt(dx):mask.rows[y-dy]>>BigInt(-dx)))return true;
 return false;
}
export function nestedImposition(d,b,s,baseline){
 const regions=nestingRegions(d);if(!regions||baseline?.capacity>=12||b.w<30||b.h<30)return baseline;
 const stroke=Math.max(.15,...(d.paths||[]).map(p=>p.stroke||0)),key=JSON.stringify([regions,b,s.gap,stroke]);let masks=cache.get(key);
 if(!masks){masks=Array.from({length:19},(_,i)=>raster(regions,b,i*5,s.gap,stroke));if(cache.size>=2)cache.delete(cache.keys().next().value);cache.set(key,masks);}
 let best=baseline;
 for(const mask of masks)for(const [width,height] of [[297,210],[210,297]]){
  const W=width-2*s.margin,H=height-2*s.margin;
  for(let cols=1;cols<=6;cols++)for(let countRows=1;countRows<=6;countRows++){
   const count=cols*countRows,tie=count===best?.capacity&&width>height&&best.width<best.height;if(count>12||count<(best?.capacity||0)||count===(best?.capacity||0)&&!tie||mask.w>W||mask.h>H)continue;
   const dxMax=cols>1?Math.floor((W-mask.w)/(cols-1)):0,dy=countRows>1?Math.floor((H-mask.h)/(countRows-1)):0;
   if(cols>1&&dxMax<1||countRows>1&&dy<1)continue;
   for(const fraction of [0,.25,.5]){
    const offset=countRows>1?Math.floor(dxMax*fraction):0,dx=cols>1?Math.floor((W-mask.w-offset)/(cols-1)):0;if(cols>1&&dx<1)continue;
    const points=[];let valid=true;
    for(let row=0;row<countRows&&valid;row++)for(let col=0;col<cols&&valid;col++){const x=col*dx+(row%2)*offset,y=row*dy;if(x+mask.w>W||y+mask.h>H||points.some(p=>masksOverlap(mask,x-p.x,y-p.y))){valid=false;break;}points.push({x,y});}
    if(!valid)continue;
    const free=([x,y])=>!points.some(p=>{for(let yy=Math.max(0,Math.floor(y-p.y));yy<Math.min(mask.h,Math.ceil(y+15-p.y));yy++)for(let xx=Math.max(0,Math.floor(x-p.x));xx<Math.min(mask.w,Math.ceil(x+11-p.x));xx++)if(mask.rows[yy]&(1n<<BigInt(xx)))return true;return false;});
    const corner=[[0,0],[W-11,0],[0,H-15],[W-11,H-15]].find(free);if(!corner)continue;
    const placements=points.map(p=>({x:s.margin+p.x,y:s.margin+p.y,w:mask.w,h:mask.h,rotation:mask.angle,tx:s.margin+p.x-mask.minX,ty:s.margin+p.y-mask.minY}));
    best={width,height,bounds:b,placements,capacity:count,method:'contour',clearance:s.gap,calibration:{x:s.margin+corner[0]+.5,y:s.margin+corner[1]+.5}};break;
   }
  }
 }
 return best;
}
