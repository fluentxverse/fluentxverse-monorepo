import { A } from '@solidjs/router';
import { For } from 'solid-js';
import { ArrowRight, ArrowUpRight, CalendarDays, MessagesSquare, NotebookPen } from 'lucide-solid';
import { Dynamic } from 'solid-js/web';
import { projects } from '../data/site';
import { ContactBand } from '../components/ContactBand';
import './HomePage.css';

export function HomePage() {
  return (
    <>
      <section class="home-hero" aria-labelledby="home-title">
        <picture>
          <source media="(max-width: 760px)" srcset="/assets/img/esl-platform-overview-mobile.webp" />
          <img class="hero-photo" src="/assets/img/esl-platform-overview-wide.webp" alt="An English tutor talking with a student on a video call" width="2048" height="683" fetchpriority="high" />
        </picture>
        <div class="hero-photo-wash" />
        <div class="container hero-content">
          <span class="eyebrow"><span class="small-line" /> FLUENTXVERSE ESL</span>
          <h1 id="home-title">English for your<br /><span class="brand-x">next conversation.</span></h1>
          <p class="hero-description">Work one-to-one with a Filipino tutor. Practice introducing yourself, leading a meeting, or asking for directions in a new city.</p>
          <div class="hero-actions">
            <a class="button button-primary" href={`${projects[0].href}/browse-tutors`}>Find a tutor</a>
            <A class="text-link" href="/how-it-works">How lessons work</A>
          </div>
        </div>
      </section>

      <section class="lesson-highlights" aria-label="What each lesson offers">
        <div class="container">
          <div><CalendarDays /><div><h3>25-minute lessons</h3><p>Choose a time that fits your day.</p></div></div>
          <div><MessagesSquare /><div><h3>One-to-one practice</h3><p>Take your time and ask questions.</p></div></div>
          <div><NotebookPen /><div><h3>Personal feedback</h3><p>Review your tutor’s notes after class.</p></div></div>
        </div>
      </section>

      <section id="ecosystem" class="ecosystem-section section-space" aria-labelledby="ecosystem-title">
        <div class="container">
          <div class="section-heading">
            <div><span class="eyebrow">OUR APPS</span><h2 id="ecosystem-title">FluentXVerse ESL.<br /><span class="muted-heading">Two apps. One classroom.</span></h2></div>
            <p>Plan a lesson, meet online, and pick up<br />where you left off next time.</p>
          </div>
          <div class="project-grid">
            <For each={projects}>{(project) => (
              <article class={`project-card project-${project.id}`}>
                <A class="project-photo-link" href={`/esl-${project.id}-app`} aria-label={`Learn how the ESL ${project.id} app works`}>
                  <img src={project.image} alt={project.alt} width="900" height="600" loading="lazy" />
                  <span class="photo-category"><Dynamic component={project.icon} size={16} />{project.category}</span>
                  <span class="photo-arrow"><ArrowUpRight size={23} /></span>
                </A>
                <div class="project-body">
                  <span class="project-number">FLUENTXVERSE / {project.number}</span>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <ul class="project-details"><For each={project.details}>{(detail) => <li>{detail}</li>}</For></ul>
                  <div class="project-guide-link"><A class="text-link" href={`/esl-${project.id}-app`}>{project.id === 'student' ? 'How the student app works' : 'How the platform works'} <ArrowRight size={18}/></A><a class="text-link" href={project.href} target="_blank" rel="noopener noreferrer">Open {project.id} app <ArrowUpRight size={16}/></a></div>
                </div>
              </article>
            )}</For>
          </div>
        </div>
      </section>
      <section class="purpose-section section-space" aria-labelledby="purpose-title">
        <div class="container purpose-grid">
          <div class="purpose-heading"><span class="eyebrow">INSIDE A LESSON</span><h2 id="purpose-title">What would you like<br />to say in English?</h2><A class="text-link" href="/how-it-works#examples">Try a sample conversation</A></div>
          <div class="purpose-list">
            <article><div><h3>Ask for more time at work</h3><p>Explain a delay to a colleague, suggest a new deadline, and practice responding to a follow-up question.</p></div></article>
            <article><div><h3>Get around a new city</h3><p>Ask which train to take and check that you understood the directions before you leave.</p></div></article>
            <article><div><h3>Keep a conversation going</h3><p>Turn a short answer about your weekend into a story, then ask about the other person’s plans.</p></div></article>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
