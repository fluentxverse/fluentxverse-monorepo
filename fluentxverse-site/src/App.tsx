import { A, Navigate, Route, Router, useLocation } from '@solidjs/router';
import { createEffect, lazy, Suspense } from 'solid-js';
import type { ParentProps } from 'solid-js';
import { ArrowLeft } from 'lucide-solid';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';

const TechnologyPage = lazy(() => import('./pages/TechnologyPage'));
const AiPage = lazy(() => import('./pages/AiPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const EslTutorAppPage = lazy(() => import('./pages/EslTutorAppPage'));
const EslStudentAppPage = lazy(() => import('./pages/EslStudentAppPage'));
const ChangelogPage = lazy(() => import('./pages/ChangelogPage'));

const metadata: Record<string, { title: string; description: string }> = {
  '/changelog': {
    title: 'Changelog | FluentXVerse',
    description: 'Product updates for students, tutors, and the teams who support their lessons.',
  },
  '/esl-student-app': {
    title: 'ESL Student App Guide | FluentXVerse',
    description: 'How the FluentXVerse student app works: find a tutor, book English lessons, join the classroom, study materials, review notes, and understand privacy and access rules.',
  },
  '/esl-tutor-app': {
    title: 'ESL Tutor App & Platform Overview | FluentXVerse',
    description: 'How to apply as a tutor, prepare for a lesson, manage your schedule and give useful feedback.',
  },
  '/': {
    title: 'FluentXVerse | One-to-one English lessons',
    description: 'Practice English with a Filipino tutor in a live, 25-minute lesson. Choose a time, work on a conversation that matters to you, and review your tutor’s notes.',
  },
  '/about': {
    title: 'About | FluentXVerse',
    description: 'Meet the teachers and operators behind FluentXVerse, an English learning platform built in the Philippines.',
  },
  '/technology': {
    title: 'Technology | FluentXVerse',
    description: 'Explore how scheduling, the live classroom, and tutor notes work together across FluentXVerse.',
  },
  '/technology/ai': {
    title: 'AI in Learning | FluentXVerse',
    description: 'See how tutors use AI to explain English and why human review matters.',
  },
  '/how-it-works': {
    title: 'How lessons work | FluentXVerse',
    description: 'See what happens in a one-to-one English lesson and try examples for everyday conversation, work and travel.',
  },
};

function Layout(props: ParentProps) {
  const location = useLocation();
  createEffect(() => {
    const pathname = location.pathname.replace(/\/$/, '') || '/';
    const page = metadata[pathname] ?? { title: 'Page Not Found | FluentXVerse', description: 'Find a tutor or explore how English lessons work.' };
    document.title = page.title;
    const description = page.description;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    const url = `https://fluentxverse.com${pathname}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
  });
  return (
    <>
      <a class="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" tabindex="-1"><Suspense fallback={<div class="container route-loading" role="status">Loading...</div>}>{props.children}</Suspense></main>
      <Footer />
    </>
  );
}

function NotFound() {
  return (
    <section class="container not-found">
      <span class="eyebrow">404 / PAGE NOT FOUND</span>
      <h1>A different direction.</h1>
      <p>This page has moved. Explore our English lessons from the homepage.</p>
      <A class="button button-primary" href="/"><ArrowLeft size={18} /> Back to home</A>
    </section>
  );
}

function LegacyPage() {
  return <Navigate href="/how-it-works" />;
}

export default function App() {
  return (
    <Router root={Layout}>
      <Route path="/" component={HomePage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/technology" component={TechnologyPage} />
      <Route path="/technology/ai" component={AiPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/onchain-learning" component={LegacyPage} />
      <Route path="/onchain-education" component={LegacyPage} />
      <Route path="/esl-tutor-app" component={EslTutorAppPage} />
      <Route path="/esl-student-app" component={EslStudentAppPage} />
      <Route path="/changelog" component={ChangelogPage} />
      <Route path="*" component={NotFound} />
    </Router>
  );
}
