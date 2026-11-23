import {safariForminhaDocument,SAFARI_FORMINHA_ID,SAFARI_FORMINHA_TITLE} from '../public/studio-safari-forminha.mjs';
import {ensureStudioClassifications} from './studio-classifications.mjs';
// Install once; never reset saved art, revisions, archive or trash state.
export async function ensureSafariForminha(db){
 if(await db.prepare('SELECT id FROM studio_templates WHERE id=?').bind(SAFARI_FORMINHA_ID).first())return;
 const d=safariForminhaDocument(),at=new Date().toISOString();
 await db.prepare('INSERT OR IGNORE INTO studio_templates(id,title,theme,source_note,document_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').bind(SAFARI_FORMINHA_ID,SAFARI_FORMINHA_TITLE,'Safari Baby Moderno','SVG fornecido pelo usuário: caixinha brigadeiro.svg. Base mantida em aproximadamente 39,10 × 39,15 mm. Foto montada: duas faces patinha e duas arredondadas. Sem réguas. Arte vetorial em camadas; impressão e montagem física pendentes.',JSON.stringify(d),at,at).run();
 await ensureStudioClassifications(db,d,SAFARI_FORMINHA_TITLE,'Safari Baby Moderno');
}
