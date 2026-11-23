import test from 'node:test';import assert from 'node:assert/strict';
import {safariForminhaDocument,SAFARI_FORMINHA_ID} from '../public/studio-safari-forminha.mjs';
import {validateDocument,artAreas,blankStudioDocument} from '../public/studio-model.mjs';
import {faceLinkGroups,replicateFaces,frameForArea} from '../public/studio-face-links.mjs';
import {impositionPlan} from '../public/studio-imposition.mjs';
import {renderStudioPDF} from '../server/studio-pdf.mjs';
import {studioThumbnail} from '../server/studio-thumbnail.mjs';
import {ensureSafariForminha} from '../server/studio-safari-preset.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('four selectable opposing walls alternate paw and rounded profiles; source floor retained',()=>{
 const d=safariForminhaDocument(),faces=d.paths.filter(p=>p.editableFace);assert.equal(faces.length,4);
 assert.equal(faces.filter(p=>p.label.includes('patinha')).length,2);assert.equal(faces.filter(p=>p.label.includes('arredondada')).length,2);
 assert.deepEqual(faces.map(p=>p.rotation||0),[0,90,180,270]);assert.notEqual(faces[0].points.length,faces[1].points.length);
 const floor=d.paths.find(p=>p.id==='safari-floor');near(floor.w,39.1);near(floor.h,39.15);
 assert.equal(d.paths.filter(p=>p.usage==='fold').length,4);assert.equal(d.paths.filter(p=>p.usage==='cut').length,1);
 for(const p of faces){const a=artAreas(d.structure,{paths:d.paths}).find(a=>a.id==='shape-'+p.id);assert.ok(a.points.length>40);}
 assert.equal(d.catalog.family,'brigadeiro');assert.equal(d.catalog.baseModel,SAFARI_FORMINHA_ID);assert.equal(d.images.length,0);
});
test('shared replication preserves opposite wall orientation, independent edits, cuts and save/reopen',()=>{
 const d=safariForminhaDocument(),ids=faceLinkGroups(d)[0].areas.map(a=>a.id);assert.equal(ids.length,4);
 const linked=replicateFaces(d,'shape-safari-face-1',['shape-safari-face-1','shape-safari-face-3']);
 assert.deepEqual(linked.paths.filter(p=>p.usage!=='art'),d.paths.filter(p=>p.usage!=='art'));
 const a=frameForArea(linked,'shape-safari-face-1'),b=frameForArea(linked,'shape-safari-face-3');near(Math.abs(b.angle-a.angle),Math.PI);
 delete linked.faceLinks;const original=linked.paths.find(p=>p.id==='pad-0'),copy=linked.paths.find(p=>p.linkKey==='pad-0'&&p.id!==original.id);assert.ok(copy);copy.fill='#123456';assert.notEqual(original.fill,copy.fill);
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(linked))),linked);
 const blank=blankStudioDocument(d);assert.equal(blank.paths.filter(p=>p.editableFace).length,4);assert.equal(faceLinkGroups(blank)[0].areas.length,4);
});
test('A4 layout is full scale; vector-only thumbnail and PDF need no remote assets',async()=>{
 const d=safariForminhaDocument(),plan=impositionPlan(d);assert.equal(plan.scale,1);assert.ok(plan.capacity>=2);
 const thumb=await studioThumbnail(d,()=>{throw Error('Unexpected image download')});assert.ok(thumb.includes('clipPath'));assert.ok(!thumb.includes('<image'));
 const pdf=await renderStudioPDF(d,{name:'Bruno',age:'1'},()=>{throw Error('Unexpected image download')},{title:'Forminha Safari'});assert.ok(pdf.length>1000);
});
test('existing preset is never overwritten or unarchived',async()=>{
 let reads=0;const db={prepare(sql){assert.match(sql,/^SELECT id FROM studio_templates/);return {bind(id){assert.equal(id,SAFARI_FORMINHA_ID);return {async first(){reads++;return {id};}}}};}};await ensureSafariForminha(db);assert.equal(reads,1);
});
