import layout from './studio-safari-cake-layout.json' with {type:'json'};
import {validateDocument} from './studio-model.mjs';
export const SAFARI_CAKE_ID='safari-bosque-baby-topo-v1';
export const SAFARI_CAKE_TITLE='Topo de bolo · Safari / Bosque Baby Moderno';
// A4 landscape; every character remains an independent PNG layer.
export const SAFARI_CAKE_LAYOUT=[
 ['arvore','Árvore',135,12,100,130],
 ['girafa','Girafa',128,53,57,96],
 ['macaco','Macaquinho',89,70,57,62],
 ['elefante','Elefantinho',58,110,71,65],
 ['urso','Ursinho',175,113,61,62],
 ['leao','Leãozinho',117,116,66,62],
 ['vegetacao','Vegetação e flores',45,139,205,42]
];
export function safariCakeDocument(contours=[]){
 const images=layout.map(({key,...box})=>({id:'safari-cake-'+key,asset:'safari-cake-asset-'+key,face:'page',...box}));
 const plate={id:'safari-cake-placa',label:'Placa para nome e idade',kind:'ellipse',usage:'art',fill:'#fff6e7',color:'#899343',stroke:.6,x:52,y:24,w:91,h:48,points:[[0,0],[1,1]]};
 const bridge={id:'safari-cake-ligacao',label:'Ligação branca · placa aos bichinhos',kind:'polygon',usage:'art',fill:'#ffffff',color:'#ffffff',stroke:.1,x:106,y:65,w:8,h:35,points:[[0,0],[1,0],[1,1],[0,1]]};
 const fields=[{id:'safari-cake-nome',key:'name',x:59,y:32,w:77,h:17,size:32,minSize:12,color:'#744323',font:'script',align:'center'},{id:'safari-cake-idade',key:'age',x:65,y:51,w:65,h:11,size:18,minSize:9,color:'#748038',align:'center'}];
 return validateDocument({schema:1,structure:'art-a4',background:'#ffffff',baseLines:false,catalog:{family:'cake',modelName:'Composição com bichinhos e árvore',variant:'Safari / Bosque Baby · 7 PNGs independentes',size:'A4 paisagem · composição de aproximadamente 205 × 170 mm',baseModel:SAFARI_CAKE_ID},images,fields,paths:[...contours,bridge,plate],order:[...contours.map(p=>p.id),bridge.id,...images.slice(0,1).map(p=>p.id),plate.id,...images.slice(1).map(p=>p.id),...fields.map(p=>p.id)],imposition:{enabled:false,margin:10,gap:3,quantity:0}});
}
