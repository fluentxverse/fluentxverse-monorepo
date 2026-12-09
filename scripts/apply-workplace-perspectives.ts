import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ssh, quote } from './lib/cloud-ssh.mjs';
import { buildPerspectiveMaterials } from '../fluentxverse-server/content/workplace-perspectives/build';

const output = resolve(import.meta.dir, '../output/workplace-perspectives/persistence');
const materials = buildPerspectiveMaterials();
const stable = (value: any): any => Array.isArray(value) ? value.map(stable) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value;
const digest = (value: any) => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');
const snapshot = `async function snapshot(runner) {
  const lessons=await runner.run('MATCH (l:LessonMaterial {course:"workplace-perspectives"}) RETURN l ORDER BY l.id');
  const metadata=await runner.run('MATCH (m:CourseMetadata {course:"workplace-perspectives"}) RETURN m ORDER BY m.type,m.level,m.chapter');
  return {lessons:lessons.records.map(r=>r.get('l').properties),metadata:metadata.records.map(r=>r.get('m').properties)};
}`;
function remote(body: string, payload?: unknown) {
  const code = `import neo4j from 'neo4j-driver';import{createHash}from'node:crypto';
  import{initDriver,getDriver,closeDriver}from'./src/db/memgraph';
  await initDriver(process.env.MEMGRAPH_URI,process.env.MEMGRAPH_USER,process.env.MEMGRAPH_PASSWORD);
  const s=getDriver().session();${snapshot}
  try{${payload === undefined ? '' : 'const payload=JSON.parse(await Bun.stdin.text());'}${body}}
  finally{await s.close();await closeDriver();}`;
  const result = ssh('docker exec -i fluentxverse-server bun -e ' + quote(code),
    payload === undefined ? {} : { input: JSON.stringify(payload) });
  const line = result.split('\n').find(line => line.startsWith('WP_RESULT '));
  if (!line) throw new Error('Missing Workplace Perspectives persistence result');
  return JSON.parse(line.slice('WP_RESULT '.length));
}
const read = () => remote("console.log('WP_RESULT '+JSON.stringify(await snapshot(s)));");
const before = read();
const numberOf = (value: any) => typeof value === 'number' ? value : value?.low;
for (const existing of before.lessons) {
  if (!materials.some(lesson => lesson.id === existing.id &&
      lesson.level === numberOf(existing.level) && lesson.chapter === numberOf(existing.chapter) &&
      lesson.lessonNumber === numberOf(existing.lessonNumber) && existing.skill === 'speaking')) {
    throw new Error('An unexpected existing lesson occupies this course. Review before adding materials.');
  }
}
const pending = materials.filter(lesson => !before.lessons.some((existing: any) => existing.id === lesson.id));
const snapshotDigest = digest(before);
const expected = digest({ snapshotDigest, pending });
await mkdir(output, { recursive: true });
if (!process.argv.includes('--write')) {
  console.log(JSON.stringify({ dryRun: true, expected, create: pending.length, preserveExisting: before.lessons.length, total: materials.length }, null, 2));
} else {
  if (process.argv.find(arg => arg.startsWith('--expected='))?.slice(11) !== expected) {
    throw new Error('Source or database changed. Run the dry-run again.');
  }
  const now = new Date().toISOString();
  await writeFile(resolve(output, 'before-' + now.replace(/[:.]/g, '-') + '.json'),
    JSON.stringify(before, null, 2), { flag: 'wx', mode: 0o600 });
  const items = pending.map(lesson => ({
    ...lesson,
    perspectivesData: JSON.stringify(lesson.perspectivesData),
    authoringSource: 'workplace-perspectives-direct-v1',
    createdBy: 'codex-lesson-authoring',
    createdByName: 'Lesson Authoring',
    createdAt: now,
    updatedAt: now,
  }));
  remote(`
    const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'
      ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
    const hash=v=>createHash('sha256').update(JSON.stringify(stable(v))).digest('hex');
    const tx=s.beginTransaction();
    try{
      if(hash(await snapshot(tx))!==payload.snapshotDigest)throw Error('Concurrent edit detected; no materials changed');
      for(const item of payload.items){
        const match=await tx.run('MATCH (l:LessonMaterial {id:$id}) RETURN l',{id:item.id});
        if(match.records.length)throw Error('Lesson identity collision');
        const props={...item,level:neo4j.int(item.level),chapter:neo4j.int(item.chapter),lessonNumber:neo4j.int(item.lessonNumber)};
        await tx.run('CREATE (l:LessonMaterial) SET l=$props',{props});
      }
      await tx.commit();console.log('WP_RESULT '+JSON.stringify({created:payload.items.length}));
    }catch(error){await tx.rollback();throw error;}
  `, { snapshotDigest, items });
  const after = read();
  if (after.lessons.length !== materials.length || digest(after.metadata) !== digest(before.metadata)) {
    throw new Error('Saved lesson count or course metadata differs from expectations.');
  }
  for (const existing of before.lessons) {
    if (digest(existing) !== digest(after.lessons.find((item: any) => item.id === existing.id))) {
      throw new Error('An existing lesson changed during verification.');
    }
  }
  for (const item of items) {
    const actual = after.lessons.find((lesson: any) => lesson.id === item.id);
    if (!actual || digest(actual) !== digest({ ...item, level: actual.level, chapter: actual.chapter, lessonNumber: actual.lessonNumber })) {
      throw new Error('Saved material failed full record read-back.');
    }
  }
  console.log(JSON.stringify({ saved: true, verified: true, created: items.length, preserved: before.lessons.length, total: after.lessons.length }, null, 2));
}
