import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { artworkCorrectionUpdates as updates } from '../content/conversational-skills/ja/artwork-correction-updates';

const manifests = [4,5].map(chapter => JSON.parse(readFileSync(new URL(`../content/conversational-skills/ja/level-3-chapter-${chapter}/artwork-corrections-20261206-manifest.json`, import.meta.url),'utf8')));
const fixture = (chapter: number,n: number) => {
  const row=JSON.parse(readFileSync(new URL(`../../output/chapter${chapter}-artwork/corrections-2026-12-06/before/lesson-${n}.json`, import.meta.url),'utf8'));
  for(const key of ['introductionData','applyData','learnData','missionData']) row[key]=JSON.stringify(row[key]);
  return {...row,studentNotes:'retain personalized notes',exerciseMarks:{1:false},savedCheckpoint:{goal:'retain'},fixedFeedback:'retain feedback'};
};

test('all 21 approved PNGs and versioned WebPs match the reviewed hashes and retain older assets',()=>{
  expect(manifests.flatMap(m=>m.assets)).toHaveLength(21);
  const hash=(path:string)=>createHash('sha256').update(readFileSync(path)).digest('hex');
  for(const m of manifests){
    const review=JSON.parse(readFileSync(new URL(`../../output/chapter${m.chapter}-artwork/corrections-2026-12-06/review/manifest.json`,import.meta.url),'utf8'));
    for(const a of m.assets){
      expect(hash(a.localPng)).toBe(a.approvedPreviewSha256);
      expect(hash(a.localWebp)).toBe(a.webpSha256);
      expect(a.approvedPreviewSha256).toBe(review.items.find((r:any)=>r.lesson===a.lesson&&r.key===a.key).sha256);
      expect(a.url).not.toBe(a.previousUrl);
      const oldFilename=new URL(a.previousUrl).pathname.split('/').at(-1)!;
      expect(hash(new URL(`../content/conversational-skills/ja/level-3-chapter-${m.chapter}/images/${oldFilename}`,import.meta.url).pathname)).toBe(a.previousWebpSha256);
    }
  }
});

test('only approved image substitutions change across eight lessons; all text and learner data survive',()=>{
  for(const m of manifests)for(const n of new Set<number>(m.assets.map((a:any)=>a.lesson))){
    const before=fixture(m.chapter,n),original=JSON.stringify(before),patch=updates(before,m,m.assets),after={...before,...patch};
    expect(Object.keys(patch).every(k=>['introductionData','backgroundImage','applyData','missionData','learnData'].includes(k))).toBe(true);
    let restored=JSON.stringify(after);
    for(const a of m.assets.filter((a:any)=>a.lesson===n)) restored=restored.replaceAll(a.url,a.previousUrl);
    expect(JSON.parse(restored)).toEqual(before);
    expect(JSON.stringify(before)).toBe(original);
    expect(updates(after,m,m.assets)).toEqual({});
  }
});

test('reading mission retains every block and supplemental image when its primary image changes',()=>{
  const m=manifests[0],row=fixture(4,8),mission=JSON.parse(row.missionData);
  mission.readingPassage.blocks.push({type:'images',images:['retained-supplement.webp']});
  const original=JSON.stringify(mission),patch=updates({...row,missionData:original},m,m.assets),changed=JSON.parse(patch.missionData!);
  const asset=m.assets.find((a:any)=>a.lesson===8&&a.key==='challenge1');
  expect(JSON.stringify(changed).replaceAll(asset.url,asset.previousUrl)).toBe(original);
  expect(changed.readingPassage.blocks.at(-1).images).toEqual(['retained-supplement.webp']);
});

test('unreviewed media, changed vocabulary, wrong titles and checkpoint slots are rejected',()=>{
  const m=manifests[0],row=fixture(4,8);
  for(const edit of [{chapter:5},{level:4},{lessonNumber:5},{lessonNumber:10},{lessonName:'Changed title'}]) expect(()=>updates({...row,...edit},m,m.assets)).toThrow();
  const intro=JSON.parse(row.introductionData);intro.introImage='concurrently-edited.webp';
  expect(()=>updates({...row,introductionData:JSON.stringify(intro)},m,m.assets)).toThrow('Artwork changed since review');
  const learn=JSON.parse(row.learnData);learn.steps.find((s:any)=>s.stepType==='vocabulary').vocabularyItems[0].englishText='Changed example.';
  expect(()=>updates({...row,learnData:JSON.stringify(learn)},m,m.assets)).toThrow('Vocabulary changed since review');
});
