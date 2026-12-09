import { expect, test } from 'bun:test';
import { buildPerspectiveMaterials } from '../content/workplace-perspectives/build';
import { parsePerspectivesData, PERSPECTIVES_SECTIONS } from '../../shared/workplacePerspectives';

test('all authored materials survive persistence with twelve lessons per level in valid slots', () => {
  const materials = buildPerspectiveMaterials();
  expect(materials).toHaveLength(24);
  expect(new Set(materials.map(lesson => lesson.id)).size).toBe(24);
  expect(new Set(materials.map(lesson => [lesson.level, lesson.chapter, lesson.lessonNumber].join('-'))).size).toBe(24);
  for (const level of [1, 2]) {
    expect(materials.filter(lesson => lesson.level === level).map(lesson => lesson.perspectivesData.number))
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  }
  for (const lesson of materials) {
    expect(lesson.lessonNumber).toBeGreaterThanOrEqual(1);
    expect(lesson.lessonNumber).toBeLessThanOrEqual(10);
    expect(parsePerspectivesData(JSON.stringify(lesson.perspectivesData))).toEqual(lesson.perspectivesData);
    expect(lesson.status).toBe('draft');
  }
  expect(PERSPECTIVES_SECTIONS.reduce((total, section) => total + section.minutes, 0)).toBe(25);
});

test('corrupt nested documents and changed feedback labels are rejected before persistence', () => {
  const source = buildPerspectiveMaterials()[0]!.perspectivesData;
  for (const mutate of [
    (data: any) => { data.vocabulary[0] = null; },
    (data: any) => { data.reading.viewpoints[0].answer = ''; },
    (data: any) => { data.discussion[0].followups.pop(); },
    (data: any) => { data.reading.viewpoints[0].portrait = 'javascript:bad'; },
    (data: any) => { data.feedback[0].title = 'Score'; },
    (data: any) => { data.number = 13; },
  ]) {
    const changed = structuredClone(source);
    mutate(changed);
    expect(() => parsePerspectivesData(changed)).toThrow();
  }
  expect(source.feedback.map(item => item.title)).toEqual(['Vocabulary', 'Grammar', 'Pronunciation', 'Response relevance']);
});
