import layout from '../public/studio-safari-cake-layout.json' with {type:'json'};
import {SAFARI_CAKE_ID,SAFARI_CAKE_TITLE,safariCakeDocument} from '../public/studio-safari-cake.mjs';
import {ensureStudioClassifications} from './studio-classifications.mjs';
// Idempotent: preserve saved edits, revisions and archive/trash state.
export async function ensureSafariCake(env,requestURL){
 const db=env.DB;
 if(await db.prepare('SELECT id FROM studio_templates WHERE id=?').bind(SAFARI_CAKE_ID).first())return;
 const {default:contours}=await import('../public/studio-safari-cake-contours.json',{with:{type:'json'}});
 const statements=[];
 for(const a of layout){
  const id='safari-cake-asset-'+a.key,key='studio/'+SAFARI_CAKE_ID+'/'+id;
  const response=await env.ASSETS.fetch(new Request(new URL('/assets/safari-bosque-baby/'+a.key+'.png',requestURL)));
  if(!response.ok)throw new Error('SAFARI_ASSET_'+a.key+'_'+response.status);
  const bytes=new Uint8Array(await response.arrayBuffer());
  await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:'image/png'}});
  statements.push(db.prepare('INSERT OR IGNORE INTO studio_assets(id,template_id,object_key,filename,mime,bytes) VALUES(?,?,?,?,?,?)').bind(id,SAFARI_CAKE_ID,key,a.key+'.png','image/png',bytes.length));
 }
 const d=safariCakeDocument(contours),at=new Date().toISOString();
 // Template precedes assets for the foreign key; D1 batch is transactional.
 statements.unshift(db.prepare('INSERT OR IGNORE INTO studio_templates(id,title,theme,source_note,document_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(SAFARI_CAKE_ID,SAFARI_CAKE_TITLE,'Safari / Bosque Baby Moderno','Referência enviada pelo usuário. Sete PNGs transparentes independentes: elefante, leão, macaco, girafa, urso, árvore e vegetação. Nome e idade editáveis. Recortes acompanham a composição inicial; gerar novamente após mover as artes. Conferir impressão em 100% e montagem física.',JSON.stringify(d),at,at));
 await db.batch(statements);
 await ensureStudioClassifications(db,d,SAFARI_CAKE_TITLE,'Safari / Bosque Baby Moderno');
}
