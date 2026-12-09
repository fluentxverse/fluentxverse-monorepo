import course from './course.json';
import highBeginner from './high-beginner.json';
import intermediate from './intermediate.json';
import { parseConnectionsData, WORKPLACE_CONNECTIONS_COURSE } from '../../../shared/workplaceConnections';

export function buildConnectionMaterials() {
  return [
    { level: 1, label: 'High Beginner', lessons: highBeginner },
    { level: 2, label: 'Intermediate', lessons: intermediate },
  ].flatMap(group => group.lessons.map(lesson => ({
    id: lesson.id,
    course: WORKPLACE_CONNECTIONS_COURSE,
    level: group.level,
    chapter: Math.floor((lesson.number - 1) / 10) + 1,
    lessonNumber: (lesson.number - 1) % 10 + 1,
    skill: 'speaking',
    chapterName: lesson.theme,
    lessonName: lesson.title,
    goalTextEn: lesson.goal,
    goalTextJp: '',
    status: 'draft',
    supportLanguage: 'en',
    backgroundImage: '',
    overlayColor: '#173a30',
    connectionsData: parseConnectionsData({
      version: 1,
      levelLabel: group.label,
      number: lesson.number,
      theme: lesson.theme,
      situation: lesson.situation,
      studentRole: lesson.studentRole,
      tutorRole: lesson.tutorRole,
      portrait: lesson.portrait,
      warmup: lesson.warmup,
      targets: lesson.targets,
      prompts: lesson.prompts,
      tutorGuidance: course.tutorGuidance,
      feedback: course.feedback,
    }),
  })));
}
