import course from './course.json';
import highBeginner from './high-beginner.json';
import intermediate from './intermediate.json';
import { parsePerspectivesData, WORKPLACE_PERSPECTIVES_COURSE } from '../../../shared/workplacePerspectives';

export function buildPerspectiveMaterials() {
  return [
    { level: 1, label: 'High Beginner', lessons: highBeginner },
    { level: 2, label: 'Intermediate', lessons: intermediate },
  ].flatMap(group => group.lessons.map(lesson => ({
    id: lesson.id,
    course: WORKPLACE_PERSPECTIVES_COURSE,
    level: group.level,
    chapter: Math.floor((lesson.number - 1) / 10) + 1,
    lessonNumber: (lesson.number - 1) % 10 + 1,
    skill: 'speaking',
    chapterName: group.label,
    lessonName: lesson.title,
    goalTextEn: lesson.goal,
    goalTextJp: '',
    status: 'draft',
    supportLanguage: 'en',
    backgroundImage: '',
    overlayColor: '#173a30',
    perspectivesData: parsePerspectivesData({
      version: 1,
      levelLabel: group.label,
      number: lesson.number,
      warmup: lesson.warmup,
      vocabulary: lesson.vocabulary,
      phrase: lesson.phrase,
      reading: lesson.reading,
      discussion: lesson.discussion,
      tutorGuidance: course.tutorGuidance,
      feedback: course.feedback,
    }),
  })));
}
