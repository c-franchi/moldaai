import test from 'node:test';
import assert from 'node:assert/strict';
import {safariCakeDocument,SAFARI_CAKE_ID} from '../public/studio-safari-cake.mjs';
import {ensureSafariCake} from '../server/studio-safari-cake-preset.mjs';
import {validateDocument,blankStudioDocument} from '../public/studio-model.mjs';
import {renderStudioPDF} from '../server/studio-pdf.mjs';
import {readFileSync} from 'node:fs';
import contours from '../public/studio-safari-cake-contours.json' with {type:'json'};
test('safari cake preserves seven independent assets, personalization and printable connected contour',async()=>{
 const d=safariCakeDocument(contours);assert.equal(d.images.length,7);assert.equal(new Set(d.images.map(i=>i.asset)).size,7);
 assert.equal(d.catalog.family,'cake');assert.equal(d.catalog.baseModel,SAFARI_CAKE_ID);
 assert.equal(d.paths.filter(p=>p.usage==='cut').length,1);
 assert.deepEqual(d.fields.map(f=>f.key),['name','age']);assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(d))),d);
 const blank=blankStudioDocument(d);assert.equal(blank.images.length,0);assert.equal(blank.paths.filter(p=>p.usage==='cut').length,1);
 const data=await renderStudioPDF(d,{name:'Bruno',age:'1 aninho'},async id=>({mime:'image/png',data:readFileSync(new URL('../public/assets/safari-bosque-baby/'+id.replace('safari-cake-asset-','')+'.png',import.meta.url))}));
 assert.equal(Buffer.from(data).subarray(0,4).toString(),'%PDF');
});
test('existing safari cake is never overwritten or reinstalled',async()=>{
 let reads=0;await ensureSafariCake({DB:{prepare(sql){assert.match(sql,/SELECT id/);return {bind(id){assert.equal(id,SAFARI_CAKE_ID);return {async first(){reads++;return {id}}}}}}},BUCKET:{put(){throw Error('must not reset saved images')}}});assert.equal(reads,1);
});
