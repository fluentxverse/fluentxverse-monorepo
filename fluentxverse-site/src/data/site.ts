import { BookOpen, GraduationCap } from 'lucide-solid';

export const projects = [
  {
    id: 'student',
    number: '01',
    name: 'ESL student app',
    category: 'FOR LEARNERS',
    description: 'Watch tutor introductions, find a time that works for you, and revisit your notes after class.',
    details: ['Tutor search', 'One-to-one lessons', 'Progress & feedback'],
    href: 'https://student.fluentxverse.com',
    cta: 'Explore the ESL student app',
    image: '/assets/img/esl-japanese-student-v2.webp',
    alt: 'A Japanese student learning English at a laptop in a bright home study space',
    icon: BookOpen,
  },
  {
    id: 'tutor',
    number: '02',
    name: 'ESL tutor app',
    category: 'FOR EDUCATORS',
    description: 'Open your schedule, prepare for each student, and leave feedback they can use between lessons.',
    details: ['Lesson scheduling', 'Teaching resources', 'Student feedback'],
    href: 'https://tutor.fluentxverse.com',
    cta: 'Explore the ESL tutor app',
    image: '/assets/img/esl-filipino-tutor.webp',
    alt: 'An English tutor wearing a headset and teaching from a laptop in a home workspace',
    icon: GraduationCap,
  },
];

export const founder = {
  name: 'Paul Anthony Arriola',
  role: 'CEO',
  image: '/assets/img/team/paul.webp',
  linkedin: 'https://www.linkedin.com/in/paul-anthony-arriola-a0436321b/',
};

export const teamMembers: {
  name: string;
  role: string;
  bio: string;
  image?: string;
  imagePosition?: string;
  linkedin?: string;
}[] = [
  { ...founder, bio: "Paul teaches English and leads development of the classroom, lesson materials and progress tools." },
  {
    name: 'Mark Anthony Vibas',
    role: 'Head of Operations',
    bio: "Mark coordinates tutor onboarding, scheduling and support for learners and tutors.",
    image: '/assets/img/team/mark.webp',
    imagePosition: 'center top',
    linkedin: 'https://www.linkedin.com/in/mark-anthony-vibas-306356b5/',
  },
];

export const contactEmail = 'support@fluentxverse.com';
