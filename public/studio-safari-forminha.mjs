import {validateDocument} from './studio-model.mjs';

// Source: user-supplied Canva SVG (A4 landscape). Its 170 px square floor is
// 39.10 × 39.15 mm after the embedded 0.652165/0.652985 transforms.
// The assembled reference overrides two opposite scalloped walls with round ones.
export const SAFARI_FORMINHA_ID='safari-baby-patinha-redonda-v1';
export const SAFARI_FORMINHA_TITLE='Forminha patinha e arredondada · Safari Baby Moderno';
export function safariForminhaDocument(){
 const d={schema:1,structure:'art-a4',background:'#ffffff',baseLines:false,catalog:{family:'brigadeiro',modelName:'Patinha e arredondada · 4 lados',variant:'2 faces patinha + 2 arredondadas',size:'Base 39,10 × 39,15 mm · A4',baseModel:SAFARI_FORMINHA_ID},images:[],fields:[],paths:[],order:[],imposition:{enabled:true,margin:10,gap:3,quantity:0}};
 const cream='#fff6e7',olive='#9fa83c',brown='#a26421',edge='#ad947a';
 const cx=148.5,cy=105,half=19.55,depth=35.2;
 const rotate=(p,n)=>{let [x,y]=p;for(let i=0;i<n;i++)[x,y]=[-y,x];return [cx+x,cy+y*19.575/half];};
 const add=(id,label,points,opts={})=>{
  const x=Math.min(...points.map(p=>p[0])),y=Math.min(...points.map(p=>p[1])),w=Math.max(...points.map(p=>p[0]))-x,h=Math.max(...points.map(p=>p[1]))-y;
  const p={id,label,kind:'polygon',usage:'art',color:opts.fill||cream,stroke:.1,x,y,w:Math.max(w,1),h:Math.max(h,1),points:points.map(([a,b])=>[(a-x)/Math.max(w,1),(b-y)/Math.max(h,1)]),...opts};d.paths.push(p);d.order.push(id);return p;
 };
 const curve=(start,control,end,n=24)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n,s=1-t;return [s*s*start[0]+2*s*t*control[0]+t*t*end[0],s*s*start[1]+2*s*t*control[1]+t*t*end[1]];});
 // Profile is expressed from the left base corner, across its outside rim,
 // to the right base corner. Smooth quadratic segments preserve rounded shoulders.
 const profile=paw=>{
  let out=[[0,depth],[0,depth*.47]],p=out.at(-1);const q=(c,e)=>{out.push(...curve(p,c,e));p=e;};
  if(paw){q([0,depth*.22],[half*.49,depth*.20]);q([half*.57,0],[half,0]);q([half*1.43,0],[half*1.51,depth*.20]);q([half*2,depth*.22],[half*2,depth*.47]);}
  else{q([0,0],[half,0]);q([half*2,0],[half*2,depth*.47]);}
  out.push([half*2,depth]);return out.map(([x,y])=>[x-half,y-half-depth]);
 };
 const contours=[];
 for(let n=0;n<4;n++){
  const paw=n%2===0,id='safari-face-'+(n+1),rim=profile(paw).map(p=>rotate(p,n));contours.push(...rim);
  const mx=(Math.min(...rim.map(p=>p[0]))+Math.max(...rim.map(p=>p[0])))/2,my=(Math.min(...rim.map(p=>p[1]))+Math.max(...rim.map(p=>p[1])))/2,a=-n*Math.PI/2;
  const local=rim.map(([x,y])=>[mx+(x-mx)*Math.cos(a)-(y-my)*Math.sin(a),my+(x-mx)*Math.sin(a)+(y-my)*Math.cos(a)]);
  add(id,'Face '+(n+1)+' · '+(paw?'patinha':'arredondada'),local,{editableFace:true,fill:paw?olive:cream,color:edge,stroke:.15,...(n?{rotation:n*90}:{})});
 }
 add('safari-floor','Base quadrada · 39,10 × 39,15 mm',[[cx-half,cy-19.575],[cx+half,cy-19.575],[cx+half,cy+19.575],[cx-half,cy+19.575]],{fill:cream,color:cream});
 for(let n=0;n<4;n++){
  const paw=n%2===0,face='shape-safari-face-'+(n+1),transform=ps=>ps.map(p=>rotate(p,n)),mid=-half-depth*.46;
  const oval=(id,label,x,y,rx,ry,color,angle=0)=>{
   const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
   return add(id,label,transform(Array.from({length:64},(_,i)=>{const t=i*Math.PI/32,u=rx*Math.cos(t),v=ry*Math.sin(t);return [x+u*c-v*s,y+u*s+v*c];})),{fill:color,face});
  };
  if(paw){
   add('badge-'+n,'Moldura creme da patinha · face '+(n+1),transform(Array.from({length:240},(_,i)=>{const a=i*Math.PI/120,r=13.2+.65*Math.cos(a*12);return [Math.cos(a)*r,mid+Math.sin(a)*r];})),{fill:cream,face});
   const pad=[[-5,mid+5],...curve([-5,mid+5],[-5.7,mid+2],[-2.1,mid-1.7]),...curve([-2.1,mid-1.7],[0,mid-4],[2.1,mid-1.7]),...curve([2.1,mid-1.7],[5.7,mid+2],[5,mid+5]),...curve([5,mid+5],[3.8,mid+7],[0,mid+5.9]),...curve([0,mid+5.9],[-3.8,mid+7],[-5,mid+5])];
   add('pad-'+n,'Almofadinha da pata · face '+(n+1),transform(pad),{fill:brown,face});
   for(const [k,x,y,rx,ry,a] of [[0,-6.1,-2.3,2.05,2.8,-22],[1,-2.6,-6,2.05,3.25,-7],[2,2.6,-6,2.05,3.25,7],[3,6.1,-2.3,2.05,2.8,22]])oval('toe-'+n+'-'+k,'Dedinho '+(k+1)+' · face '+(n+1),x,mid+y,rx,ry,brown,a);
  }else{
   // Independently selectable leaves and stem; no flattened artwork or external asset.
   const stem=transform([[-4,mid+13],[-3.5,mid-12],[-2.8,mid-12],[-3.2,mid+13]]);add('stem-'+n,'Haste da folhagem · face '+(n+1),stem,{fill:'#718326',face});
   for(const [k,x,y,a] of [[0,-7,7,48],[1,.8,4,-35],[2,-7,-1,48],[3,1,-4,-35],[4,-5,-8,65],[5,.4,-11,-45]]){
    const angle=a*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),leaf=[[-4.8,0],...curve([-4.8,0],[0,-4.4],[4.8,0]),...curve([4.8,0],[0,4.4],[-4.8,0])].map(([u,v])=>[x+u*c-v*s,mid+y+u*s+v*c]);
    add('leaf-'+n+'-'+k,'Folha '+(k+1)+' · face '+(n+1),transform(leaf),{fill:k%2?'#899b30':'#a5b83d',face});
   }
  }
 }
 add('safari-cut','Corte externo · patinha e arredondado',contours,{usage:'cut',color:edge,stroke:.15});
 for(let n=0;n<4;n++){
  const a=rotate([-half,-half],n),b=rotate([half,-half],n);const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);
  const p={id:'safari-fold-'+n,label:'Vinco '+(n+1)+' · não cortar',kind:'line',usage:'fold',x,y,w:Math.max(Math.abs(b[0]-a[0]),1),h:Math.max(Math.abs(b[1]-a[1]),1),points:[[a[0]===x?0:1,a[1]===y?0:1],[b[0]===x?0:1,b[1]===y?0:1]],color:'#b5aaa0',stroke:.1,dash:'dashed'};d.paths.push(p);d.order.push(p.id);
 }
 return validateDocument(d);
}
