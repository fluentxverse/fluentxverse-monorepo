export const WORKPLACE_PERSPECTIVES_COURSE = 'workplace-perspectives';
export const PERSPECTIVES_SECTIONS = [
  { id: 'goal', heading: 'Goal', minutes: 2 },
  { id: 'vocabulary', heading: 'Words at Work', minutes: 3 },
  { id: 'phrase', heading: 'Build Your Opinion', minutes: 2 },
  { id: 'reading', heading: 'Two Perspectives', minutes: 5 },
  { id: 'discussion', heading: 'Share Your View', minutes: 11 },
  { id: 'feedback', heading: 'Tutor Feedback', minutes: 2 },
] as const;

export interface PerspectiveVocabulary {
  term: string;
  pronunciation: string;
  meaning: string;
  example: string;
}
export interface PerspectiveViewpoint {
  name: string;
  role: string;
  portrait: string;
  text: string;
  question: string;
  answer: string;
}
export interface WorkplacePerspectivesData {
  version: 1;
  number: number;
  levelLabel: 'High Beginner' | 'Intermediate';
  warmup: string;
  vocabulary: PerspectiveVocabulary[];
  phrase: { pattern: string; purpose: string; example: string; practice: string };
  reading: { intro: string; question: string; answer: string; viewpoints: PerspectiveViewpoint[] };
  discussion: { question: string; followups: string[] }[];
  tutorGuidance: Record<typeof PERSPECTIVES_SECTIONS[number]['id'], string>;
  feedback: { title: string; description: string }[];
}

export function parsePerspectivesData(value: unknown): WorkplacePerspectivesData {
  const data = typeof value === 'string' ? JSON.parse(value) : value;
  function object(item: any): asserts item is Record<string, any> {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Invalid Workplace Perspectives document.');
    }
  }
  function text(item: unknown) {
    if (typeof item !== 'string' || !item.trim() || item.length > 20000) {
      throw new Error('Workplace Perspectives text must be complete and under 20,000 characters.');
    }
  }
  function list(item: unknown, count: number): asserts item is any[] {
    if (!Array.isArray(item) || item.length !== count) {
      throw new Error('Workplace Perspectives section has an invalid item count.');
    }
  }
  object(data);
  if (data.version !== 1 || !Number.isInteger(data.number) || data.number < 1 || data.number > 12 ||
      !['High Beginner', 'Intermediate'].includes(data.levelLabel)) {
    throw new Error('Unsupported Workplace Perspectives version, level, or lesson number.');
  }
  text(data.warmup);
  list(data.vocabulary, 5);
  for (const item of data.vocabulary) {
    object(item);
    for (const field of ['term', 'pronunciation', 'meaning', 'example']) text(item[field]);
  }
  object(data.phrase);
  for (const field of ['pattern', 'purpose', 'example', 'practice']) text(data.phrase[field]);
  object(data.reading);
  for (const field of ['intro', 'question', 'answer']) text(data.reading[field]);
  list(data.reading.viewpoints, 2);
  for (const item of data.reading.viewpoints) {
    object(item);
    for (const field of ['name', 'role', 'text', 'question', 'answer']) text(item[field]);
    if (!['mina', 'joel', 'hana', 'luis'].includes(item.portrait)) {
      throw new Error('Choose a supported speaker portrait.');
    }
  }
  list(data.discussion, 3);
  for (const item of data.discussion) {
    object(item);
    text(item.question);
    list(item.followups, 2);
    item.followups.forEach(text);
  }
  object(data.tutorGuidance);
  for (const section of PERSPECTIVES_SECTIONS) text(data.tutorGuidance[section.id]);
  list(data.feedback, 4);
  const labels = ['Vocabulary', 'Grammar', 'Pronunciation', 'Response relevance'];
  data.feedback.forEach((item, index) => {
    object(item);
    if (item.title !== labels[index]) throw new Error('Keep the four agreed feedback categories.');
    text(item.description);
  });
  return data as WorkplacePerspectivesData;
}
