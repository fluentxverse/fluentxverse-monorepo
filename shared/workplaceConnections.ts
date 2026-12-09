export const WORKPLACE_CONNECTIONS_COURSE = 'workplace-connections';
export const CONNECTIONS_SECTIONS = [
  { id: 'moment', heading: 'Workplace Moment', minutes: 2 },
  { id: 'targets', heading: 'Conversation Targets', minutes: 2 },
  { id: 'conversation', heading: 'Keep the Conversation Going', minutes: 18 },
  { id: 'feedback', heading: 'Tutor Feedback', minutes: 3 },
] as const;

export interface WorkplaceConnectionsData {
  version: 1;
  number: number;
  levelLabel: 'High Beginner' | 'Intermediate';
  theme: string;
  situation: string;
  studentRole: string;
  tutorRole: string;
  portrait: 'mina' | 'joel' | 'hana' | 'luis';
  warmup: string;
  targets: string[];
  prompts: { opening: string; followups: string[] }[];
  tutorGuidance: Record<typeof CONNECTIONS_SECTIONS[number]['id'], string>;
  feedback: { title: string; description: string }[];
}

export function parseConnectionsData(value: unknown): WorkplaceConnectionsData {
  const data = typeof value === 'string' ? JSON.parse(value) : value;
  function object(item: any): asserts item is Record<string, any> {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Invalid Workplace Connections document.');
  }
  function text(item: unknown) {
    if (typeof item !== 'string' || !item.trim() || item.length > 20000) {
      throw new Error('Workplace Connections text must be complete and under 20,000 characters.');
    }
  }
  function list(item: unknown, count: number): asserts item is any[] {
    if (!Array.isArray(item) || item.length !== count) throw new Error('Workplace Connections section has an invalid item count.');
  }
  object(data);
  if (data.version !== 1 || !Number.isInteger(data.number) || data.number < 1 || data.number > 12 ||
      !['High Beginner', 'Intermediate'].includes(data.levelLabel) ||
      !['mina', 'joel', 'hana', 'luis'].includes(data.portrait)) {
    throw new Error('Unsupported Workplace Connections version, level, lesson number, or portrait.');
  }
  for (const field of ['theme', 'situation', 'studentRole', 'tutorRole', 'warmup']) text(data[field]);
  list(data.targets, 3);
  data.targets.forEach(text);
  list(data.prompts, 10);
  for (const prompt of data.prompts) {
    object(prompt);
    text(prompt.opening);
    list(prompt.followups, 2);
    prompt.followups.forEach(text);
  }
  object(data.tutorGuidance);
  for (const section of CONNECTIONS_SECTIONS) text(data.tutorGuidance[section.id]);
  list(data.feedback, 4);
  const labels = ['Vocabulary', 'Grammar', 'Pronunciation', 'Response relevance'];
  data.feedback.forEach((item, index) => {
    object(item);
    if (item.title !== labels[index]) throw new Error('Keep the four agreed feedback categories.');
    text(item.description);
  });
  return data as WorkplaceConnectionsData;
}
