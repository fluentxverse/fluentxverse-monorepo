/** Read only public authoring fields for the next illustration review. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ssh, quote } from './lib/cloud-ssh.mjs';
const output=resolve(import.meta.dir,'../output/level4-chapter2-art-previews/review-2026-12-06');
mkdirSync(output,{recursive:true});
const code=`import {initDriver,getDriver,closeDriver} from './src/db/memgraph';await initDriver(process.env.MEMGRAPH_URI,process.env.MEMGRAPH_USER,process.env.MEMGRAPH_PASSWORD);const s=getDriver().session();try{const r=await s.run('MATCH(l:LessonMaterial {course:"conversational-skills"}) WHERE l.level=4 AND l.chapter=2 RETURN l ORDER BY l.lessonNumber');const fields=['id','course','level','chapter','lessonNumber','lessonName','skill','status','levelBadge','introductionData','learnData','applyData','missionData','storyData'];const rows=r.records.map(r=>Object.fromEntries(fields.map(k=>[k,r.get('l').properties[k]]).filter(([k,v])=>v!==undefined)));console.log('ART_SOURCE '+JSON.stringify(rows));}finally{await s.close();await closeDriver();}`;
const result=ssh(`docker exec -i fluentxverse-server bun -e ${quote(code)}`,{maxBuffer:16*1024*1024});
const line=result.split('\n').find(l=>l.startsWith('ART_SOURCE '));
if(!line)throw Error('Missing read-only authoring result');
const rows=JSON.parse(line.slice(11)).map((row:any)=>{
  for(const k of ['level','chapter','lessonNumber'])row[k]=typeof row[k]==='number'?row[k]:row[k]?.low;
  for(const k of ['introductionData','learnData','applyData','missionData','storyData'])if(typeof row[k]==='string')row[k]=JSON.parse(row[k]);
  return row;
}).filter((r:any)=>[1,2,3,4,6,7,8,9].includes(r.lessonNumber));
if(rows.length!==8)throw Error('Expected eight regular lessons');
writeFileSync(resolve(output,'lessons-source.json'),JSON.stringify(rows,null,2)+'\n');
console.log(JSON.stringify(rows.map((r:any)=>({id:r.id,lesson:r.lessonNumber,title:r.lessonName,status:r.status}))));
