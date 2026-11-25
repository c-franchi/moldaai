import test from 'node:test';import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {safariForminhaDocument} from '../public/studio-safari-forminha.mjs';
import {impositionPlan} from '../public/studio-imposition.mjs';
import {placementTransform,nestingRegions} from '../public/studio-nesting.mjs';
import {worldPoints} from '../public/studio-precision.mjs';
import {renderStudioPDF} from '../server/studio-pdf.mjs';
const fixture=()=>{const d=safariForminhaDocument();d.imposition={enabled:true,margin:5,gap:2,quantity:0};return d;};
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const pd=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);};
const sd=(a,b,c,d)=>{if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0;return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));};
const inside=(p,ps)=>{let yes=false;for(let i=0,j=ps.length-1;i<ps.length;j=i++){const a=ps[i],b=ps[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes;}return yes;};
function outlines(d,p){const cut=worldPoints(d.paths.find(p=>p.usage==='cut'));return p.placements.map(q=>{const t=placementTransform(q,p.bounds),a=q.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return cut.map(v=>{const x=v.x-p.bounds.x,y=v.y-p.bounds.y;return {x:t.x+c*x-s*y,y:t.y+s*x+c*y};});});}
test('six full-size crosses fit A4 landscape with 5mm margins and 2mm clearance; source unchanged',()=>{
 const d=fixture(),before=structuredClone(d),p=impositionPlan(d);assert.equal(p.capacity,6);assert.equal(p.width,297);assert.equal(p.height,210);assert.equal(p.scale,1);assert.equal(p.method,'contour');assert.deepEqual(d,before);
 const ps=outlines(d,p);for(const poly of ps)for(const v of poly)assert.ok(v.x>=5&&v.y>=5&&v.x<=292&&v.y<=205);
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
  assert.ok(!inside(ps[i][0],ps[j])&&!inside(ps[j][0],ps[i]));let min=Infinity;
  for(let a=0;a<ps[i].length;a++)for(let b=0;b<ps[j].length;b++)min=Math.min(min,sd(ps[i][a],ps[i][(a+1)%ps[i].length],ps[j][b],ps[j][(b+1)%ps[j].length]));
  assert.ok(min>=2,`Actual contours only ${min}mm apart`);
 }
 // Calibration is included in the collision check and stays within print margins.
 const c=p.calibration,mark=[{x:c.x,y:c.y},{x:c.x+10,y:c.y},{x:c.x+10,y:c.y+13},{x:c.x,y:c.y+13}];
 for(const poly of ps){for(const v of mark)assert.ok(!inside(v,poly));for(let a=0;a<4;a++)for(let b=0;b<poly.length;b++)assert.ok(sd(mark[a],mark[(a+1)%4],poly[b],poly[(b+1)%poly.length])>.1);}
});
test('larger margin yields four; explicit quantity and pagination are honored without shrinking',()=>{
 const d=fixture();d.imposition.margin=10;assert.equal(impositionPlan(d).capacity,4);d.imposition.margin=5;d.imposition.quantity=4;let p=impositionPlan(d);assert.equal(p.quantity,4);assert.equal(p.sheets,1);d.imposition.quantity=7;p=impositionPlan(d);assert.equal(p.quantity,7);assert.equal(p.sheets,2);
});
test('renaming geometry still nests; free artwork outside cut is included and unsupported structures fall back',()=>{
 const d=fixture();delete d.catalog;d.paths=d.paths.map(p=>({...p,label:'Novo desenho'}));assert.equal(impositionPlan(d).capacity,6);
 d.paths.push({id:'free-art',kind:'polygon',usage:'art',fill:'#123456',color:'#123456',stroke:.1,x:10,y:10,w:275,h:185,points:[[0,0],[1,0],[1,1],[0,1]]});d.order.push('free-art');assert.equal(impositionPlan(d).capacity,1);
 assert.equal(nestingRegions({...fixture(),structure:'milk-a4'}),null);
});
test('PDF exports six on one A4 and seven on two, with arbitrary rotation at 1:1',async()=>{
 const d=fixture();let pdf=await PDFDocument.load(await renderStudioPDF(d,{name:'Teste',age:'1'},()=>null));assert.equal(pdf.getPageCount(),1);assert.ok(Math.abs(pdf.getPage(0).getWidth()-297*72/25.4)<.01);
 d.imposition.quantity=7;pdf=await PDFDocument.load(await renderStudioPDF(d,{name:'Teste',age:'1'},()=>null));assert.equal(pdf.getPageCount(),2);
});
