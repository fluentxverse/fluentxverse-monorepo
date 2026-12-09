import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { chapter3ArtworkCorrections as assets, chapter3ArtworkCorrectionUpdates as updates } from '../content/conversational-skills/ja/level-3-chapter-3/artwork-corrections';
import followup from '../content/conversational-skills/ja/level-3-chapter-3/artwork-corrections-20261206-followup-manifest.json';

const fixture = (n: number) => {
  const row = JSON.parse(readFileSync(new URL(`../../output/chapter3-artwork/corrections-2026-12-06/before/lesson-${n}.json`, import.meta.url), 'utf8'));
  for (const key of ['introductionData','applyData','learnData','missionData']) row[key] = JSON.stringify(row[key]);
  return { ...row, studentNotes:'keep notes', exerciseMarks:{1:false}, savedCheckpoint:{goal:'keep'}, fixedFeedback:'keep feedback' };
};

test('five immutable replacements retain original assets and match generated image hashes', () => {
  expect(assets).toHaveLength(5);
  expect(new Set(assets.map(a => a.url)).size).toBe(5);
  for (const a of assets) {
    expect(createHash('sha256').update(readFileSync(a.localPng)).digest('hex')).toBe(a.approvedPreviewSha256);
    expect(createHash('sha256').update(readFileSync(a.localWebp)).digest('hex')).toBe(a.webpSha256);
    expect(a.url).not.toBe(a.previousUrl);
    expect(a.url).toBe(`https://api.fluentxverse.com/lesson/files${a.storagePath}`);
    const previous = new URL(a.previousUrl).pathname.split('/').at(-1)!;
    expect(createHash('sha256').update(readFileSync(new URL(`../content/conversational-skills/ja/level-3-chapter-3/images/${previous}`, import.meta.url))).digest('hex')).toBe(a.previousWebpSha256);
  }
});

test('exactly five figures change; all text, other media, IDs, status and learner data survive', () => {
  for (const n of [2,3,4]) {
    const before=fixture(n), original=JSON.stringify(before), patch=updates(before), after={...before,...patch};
    expect(Object.keys(patch).sort()).toEqual(n===2 ? ['learnData'] : n===3 ? ['backgroundImage','introductionData'] : ['applyData']);
    // Reverting only the five requested URL substitutions must recover the full original record.
    let restored=JSON.stringify(after);
    for (const a of assets.filter(a=>a.lesson===n)) restored=restored.replaceAll(a.url,a.previousUrl);
    expect(JSON.parse(restored)).toEqual(before);
    expect(JSON.stringify(before)).toBe(original);
    expect(updates(after)).toEqual({});
  }
  const row=fixture(3); row.backgroundImage='custom-student-image.webp';
  expect(updates(row)).not.toHaveProperty('backgroundImage');
});

test('concurrent media, title and vocabulary edits and unrelated lesson slots fail safely', () => {
  for (const change of [{course:'other'},{level:4},{chapter:4},{lessonNumber:5},{lessonName:'Changed'}]) expect(()=>updates({...fixture(2),...change})).toThrow();
  const row=fixture(2),learn=JSON.parse(row.learnData);
  learn.steps.find((s:any)=>s.stepType==='vocabulary').vocabularyItems[0].image='someone-elses-new-image.webp';
  expect(()=>updates({...row,learnData:JSON.stringify(learn)})).toThrow('Artwork changed since review');
  learn.steps.find((s:any)=>s.stepType==='vocabulary').vocabularyItems[0].englishText='Changed example.';
  expect(()=>updates({...row,learnData:JSON.stringify(learn)})).toThrow('Vocabulary changed since review');
});

test('approved small clocks and OK sign replace only the three superseded images', () => {
  for (const a of followup.assets) {
    expect(createHash('sha256').update(readFileSync(a.localPng)).digest('hex')).toBe(a.approvedPreviewSha256);
    expect(createHash('sha256').update(readFileSync(a.localWebp)).digest('hex')).toBe(a.webpSha256);
  }
  for (const n of [2,4]) {
    const row=JSON.parse(readFileSync(new URL(`../../output/chapter3-artwork/corrections-2026-12-06/followup/before/lesson-${n}.json`, import.meta.url),'utf8'));
    for (const key of ['introductionData','applyData','learnData','missionData']) row[key]=JSON.stringify(row[key]);
    const patch=updates(row,followup.assets),after={...row,...patch};
    expect(Object.keys(patch)).toEqual(n===2?['learnData']:['applyData']);
    let restored=JSON.stringify(after);
    for (const a of followup.assets.filter(a=>a.lesson===n)) restored=restored.replaceAll(a.url,a.previousUrl);
    expect(JSON.parse(restored)).toEqual(row);
    expect(updates(after,followup.assets)).toEqual({});
  }
});
