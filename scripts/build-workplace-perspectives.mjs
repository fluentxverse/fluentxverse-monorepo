import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const content = resolve(repo, 'fluentxverse-server/content/workplace-perspectives');
const output = resolve(repo, 'output/workplace-perspectives');
const readJson = async name => JSON.parse(await readFile(resolve(content, name), 'utf8'));
const course = await readJson('course.json');
const levels = [
  { key: 'high-beginner', label: 'High Beginner' },
  { key: 'intermediate', label: 'Intermediate' },
];
const lessons = [];
for (const level of levels) {
  const entries = await readJson(level.key + '.json');
  if (entries.length !== 12) throw new Error('Expected twelve lessons in ' + level.label);
  for (const [index, lesson] of entries.entries()) {
    if (lesson.number !== index + 1) throw new Error('Lesson sequence is incomplete');
    for (const field of ['id', 'title', 'goal', 'warmup']) {
      if (!lesson[field]?.trim()) throw new Error('Missing ' + field + ' in ' + lesson.id);
    }
    if (lesson.vocabulary.length !== 5) throw new Error('Expected five vocabulary items in ' + lesson.id);
    for (const item of lesson.vocabulary) {
      for (const field of ['term', 'pronunciation', 'meaning', 'example']) {
        if (!item[field]?.trim()) throw new Error('Missing vocabulary ' + field + ' in ' + lesson.id);
      }
      if (!/^\[[A-Za-z -]+\]$/.test(item.pronunciation)) throw new Error('Invalid pronunciation in ' + lesson.id);
    }
    for (const field of ['pattern', 'purpose', 'example', 'practice']) {
      if (!lesson.phrase[field]?.trim()) throw new Error('Missing phrase ' + field + ' in ' + lesson.id);
    }
    for (const field of ['intro', 'question', 'answer']) {
      if (!lesson.reading[field]?.trim()) throw new Error('Missing reading ' + field + ' in ' + lesson.id);
    }
    if (lesson.reading.viewpoints.length !== 2) throw new Error('Expected two viewpoints in ' + lesson.id);
    for (const view of lesson.reading.viewpoints) {
      for (const field of ['name', 'role', 'text', 'question', 'answer']) {
        if (!view[field]?.trim()) throw new Error('Missing viewpoint ' + field + ' in ' + lesson.id);
      }
    }
    if (lesson.discussion.length !== 3) throw new Error('Expected three discussion questions in ' + lesson.id);
    for (const question of lesson.discussion) {
      if (!question.question?.endsWith('?') || question.followups.length !== 2 ||
          !question.followups.every(followup => followup.endsWith('?'))) {
        throw new Error('Incomplete discussion questions in ' + lesson.id);
      }
    }
    lessons.push({ ...lesson, level: level.label });
  }
}
if (new Set(lessons.map(lesson => lesson.id)).size !== 24) throw new Error('Duplicate lesson IDs');
if (new Set(lessons.map(lesson => lesson.title)).size !== 24) throw new Error('Duplicate lesson titles');
if (course.sections.reduce((total, section) => total + section.minutes, 0) !== 25) {
  throw new Error('Lesson timing must total twenty-five minutes');
}
const expectedFeedback = ['Vocabulary', 'Grammar', 'Pronunciation', 'Response relevance'];
if (JSON.stringify(course.feedback.map(item => item.title)) !== JSON.stringify(expectedFeedback)) {
  throw new Error('Unexpected feedback categories');
}
const portraits = {};
for (const name of ['mina', 'joel', 'hana', 'luis']) {
  portraits[name] = 'data:image/webp;base64,' + (await readFile(resolve(content, 'images', name + '.webp'))).toString('base64');
}
const css = await readFile(resolve(content, 'preview.css'), 'utf8');
const markup = await readFile(resolve(content, 'preview.html'), 'utf8');
const script = await readFile(resolve(content, 'preview.js'), 'utf8');
const payload = JSON.stringify({ course, lessons, portraits }).replace(/</g, '\\u003c');
const fragment = '<style>\n' + css + '\n</style>\n' + markup +
  '\n<script type="application/json" id="wp-course-data">' + payload + '</script>\n<script>\n' + script + '\n</script>\n';
const standalone = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Workplace Perspectives · 24 lesson drafts</title>' +
  '<style>body{margin:0}main{max-width:1024px;margin:auto}</style></head><body><main>' +
  fragment + '</main></body></html>\n';
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'index.html'), standalone);
await writeFile(resolve(output, 'preview-fragment.html'), fragment);
console.log(JSON.stringify({
  lessons: lessons.length,
  highBeginner: 12,
  intermediate: 12,
  vocabularyItems: lessons.reduce((total, lesson) => total + lesson.vocabulary.length, 0),
  comprehensionQuestions: lessons.length * 3,
  discussionQuestions: lessons.length * 3,
  followups: lessons.length * 6,
  minutesPerLesson: 25,
  status: course.status,
  output,
}, null, 2));
