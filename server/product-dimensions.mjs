// Measurements in mm; labels are rendered from validated values over the product photo.
export function readDimensions(value,strict=false){
 if(value==null)return null;
 const keys=['length','height','width'];if(keys.every(k=>value[k]===null||value[k]===undefined||value[k]===''))return null;
 if(keys.some(k=>typeof value[k]!=='number'||!Number.isFinite(value[k])||value[k]<1||value[k]>5000)){if(strict)throw new Error('Preencha comprimento, altura e largura com medidas de 0,1 a 500 cm.');return null;}
 return Object.fromEntries(keys.map(k=>[k,Math.round(value[k]*100)/100]));
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function dimensionPhotoURI(data,mime){
 if(!['image/png','image/jpeg','image/webp'].includes(mime))throw new Error('Imagem de produto inválida.');
 let binary='';for(let i=0;i<data.length;i+=8192)binary+=String.fromCharCode(...data.subarray(i,i+8192));
 return 'data:'+mime+';base64,'+btoa(binary);
}
export function dimensionSVG(d,title,photo){
 const cm=n=>(n/10).toLocaleString('pt-BR',{maximumFractionDigits:2})+' cm';
 const arrow=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="#84394f" stroke-width="2.5" marker-start="url(#a)" marker-end="url(#a)"/>`;
 const label=(x,y,t,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${esc(t)}</text>`;
 const guide=(p,q,delta)=>{
  const a=[p[0]+delta[0],p[1]+delta[1]],b=[q[0]+delta[0],q[1]+delta[1]];
  const extension=(from,to)=>`<path d="M${from[0]} ${from[1]}L${to[0]} ${to[1]}" fill="none" stroke="#b47a8a" stroke-width="1.6" stroke-dasharray="5 5"/>`;
  return extension(p,a)+extension(q,b)+arrow(a[0],a[1],b[0],b[1]);
 };
 const axisLabel=(x,y,value,vertical=false)=>label(x,y,value,vertical?`transform="rotate(-90 ${x} ${y})"`:'');
 const axesFor=(g)=>guide(...g.h)+guide(...g.l)+guide(...g.w);
 const labelsFor=(g)=>axisLabel(...g.hl,'Altura: '+cm(d.height),true)+axisLabel(...g.ll,'Comprimento: '+cm(d.length))+axisLabel(...g.wl,'Largura: '+cm(d.width));
 if(!/caixa bala/i.test(title)){
 const kind=/caixa milk|caixa casinha|caixa cone/i.test(title)?'milk':/forminha|brigadeiro|cachep[oô]/i.test(title)?'cup':/tag|topper|topo de bolo/i.test(title)?'flat':'box';
 // Measurements follow the projected front edge, lateral edge and vertical edge.
 const presets={
  milk:{h:[[750,243],[750,781],[95,0]],l:[[543,787],[751,781],[0,52]],w:[[543,787],[452,747],[-35,28]],hl:[909,512],ll:[658,882],wl:[339,794]},
  cup:{h:[[850,462],[850,760],[65,0]],l:[[517,770],[824,754],[0,53]],w:[[517,770],[422,698],[-30,27]],hl:[959,607],ll:[681,862],wl:[365,783]},
  flat:{h:[[787,247],[787,778],[70,0]],l:[[465,783],[787,778],[0,52]],w:[[465,783],[447,767],[-33,31]],hl:[908,506],ll:[632,882],wl:[356,824]},
  box:{h:[[790,276],[790,755],[75,0]],l:[[520,780],[790,754],[0,53]],w:[[520,780],[422,709],[-34,26]],hl:[916,523],ll:[662,870],wl:[354,795]}
 };
 const g=presets[kind];
 const photoBox=kind==='milk'?'x="300" y="165" width="600" height="635"':kind==='cup'?'x="240" y="185" width="720" height="610"':'x="220" y="170" width="760" height="620"';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1000" viewBox="0 0 1200 1000" role="img" aria-label="Peça montada com cotas"><defs><marker id="a" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M7 0L0 3.5L7 7" fill="none" stroke="#84394f" stroke-width="1.1"/></marker></defs><rect width="1200" height="1000" fill="white"/>
 <g font-family="Arial,sans-serif" fill="#713349" text-anchor="middle"><text x="600" y="55" font-size="18" letter-spacing="3">MOLDAÊ PERSONALIZADOS</text><text x="600" y="100" font-size="30">Dimensões da peça montada</text><text x="600" y="137" font-size="22">${esc(title)}</text></g>
 ${photo?`<image href="${esc(photo)}" ${photoBox} preserveAspectRatio="xMidYMid meet"/>`:''}
 ${axesFor(g)}
 <g font-family="Arial,sans-serif" fill="#713349" font-size="26" font-weight="600">${labelsFor(g)}</g>
 <g font-family="Arial,sans-serif" text-anchor="middle" fill="#806771" font-size="17"><text x="600" y="950">Medidas da peça montada informadas pelo ateliê · Imagem ilustrativa</text></g></svg>`;
 }
 const candy={h:[[999,340],[999,582],[65,0]],l:[[225,586],[987,586],[0,60]],w:[[865,335],[984,279],[9,-25]],hl:[1115,464],ll:[605,708],wl:[873,211]};
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" role="img" aria-label="Caixa montada com cotas"><defs><marker id="a" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M7 0L0 3.5L7 7" fill="none" stroke="#84394f" stroke-width="1.1"/></marker></defs><rect width="1200" height="800" fill="white"/>
 <g font-family="Arial,sans-serif" fill="#713349"><text x="600" y="65" text-anchor="middle" font-size="17" letter-spacing="3">MOLDAÊ PERSONALIZADOS</text><text x="600" y="110" text-anchor="middle" font-size="32" font-weight="600">Dimensões da caixa montada</text><text x="600" y="147" text-anchor="middle" font-size="21">${esc(title)}</text></g>
 ${photo?`<image href="${esc(photo)}" x="100" y="160" width="1000" height="500" preserveAspectRatio="xMidYMid meet"/>`:''}
 ${axesFor(candy)}
 <g font-family="Arial,sans-serif" fill="#713349" font-size="25" font-weight="600">${labelsFor(candy)}</g>
 <g font-family="Arial,sans-serif" text-anchor="middle" fill="#806771" font-size="17"><text x="600" y="719">Comprimento de ponta a ponta · Nome ilustrativo</text><text x="600" y="749">Medidas da peça montada informadas pelo ateliê.</text></g></svg>`;
}
