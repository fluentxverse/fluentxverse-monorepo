import { expect, test } from 'bun:test';
import { buildConnectionMaterials } from '../content/workplace-connections/build';
import { parseConnectionsData, CONNECTIONS_SECTIONS } from '../../shared/workplaceConnections';

test('twenty-four complete lessons preserve the four-section format through stored JSON', () => {
  const lessons = buildConnectionMaterials();
  expect(lessons).toHaveLength(24);
  expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(24);
  expect(new Set(lessons.map(lesson => [lesson.level, lesson.chapter, lesson.lessonNumber].join('-'))).size).toBe(24);
  expect(CONNECTIONS_SECTIONS.map(section => section.heading)).toEqual([
    'Workplace Moment', 'Conversation Targets', 'Keep the Conversation Going', 'Tutor Feedback',
  ]);
  expect(CONNECTIONS_SECTIONS.reduce((sum, section) => sum + section.minutes, 0)).toBe(25);
  for (const level of [1, 2]) {
    const group = lessons.filter(lesson => lesson.level === level);
    expect(group.map(lesson => lesson.connectionsData.number)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);
    expect(new Set(group.map(lesson => lesson.connectionsData.theme)).size).toBe(4);
  }
  for (const lesson of lessons) {
    const data = lesson.connectionsData;
    expect(parseConnectionsData(JSON.stringify(data))).toEqual(data);
    expect(new Set(data.targets).size).toBe(3);
    expect(new Set(data.prompts.map(prompt => prompt.opening)).size).toBe(10);
    expect(lesson.lessonNumber).toBeLessThanOrEqual(10);
    expect(lesson.status).toBe('draft');
    expect(data.tutorGuidance.conversation).toContain('begin with the first opening');
    expect(data.tutorGuidance.conversation).toContain('Save corrections for feedback');
  }
  for (let index = 0; index < 12; index++) {
    expect(lessons[index]!.connectionsData.prompts).not.toEqual(lessons[index + 12]!.connectionsData.prompts);
    expect(lessons[index]!.connectionsData.targets).not.toEqual(lessons[index + 12]!.connectionsData.targets);
  }
});

test('incomplete prompts, missing roles and altered feedback labels fail validation', () => {
  const source = buildConnectionMaterials()[0]!.connectionsData;
  for (const mutate of [
    (data: any) => { data.tutorRole = ''; },
    (data: any) => { data.targets.pop(); },
    (data: any) => { data.prompts[0] = null; },
    (data: any) => { data.prompts[1].followups.pop(); },
    (data: any) => { data.portrait = 'unknown'; },
    (data: any) => { data.feedback[0].title = 'Score'; },
    (data: any) => { data.number = 13; },
  ]) {
    const changed = structuredClone(source);
    mutate(changed);
    expect(() => parseConnectionsData(changed)).toThrow();
  }
});
