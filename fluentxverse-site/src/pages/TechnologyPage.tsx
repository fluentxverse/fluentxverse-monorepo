import { A } from '@solidjs/router';
import { For } from 'solid-js';
import { ArrowRight, CalendarDays, MessagesSquare, Sparkles } from 'lucide-solid';
import { Dynamic } from 'solid-js/web';
import { ArticleHero } from '../components/ArticleHero';
import { TechnologyNav } from '../components/TechnologyNav';
import { ContactBand } from '../components/ContactBand';

const layers = [
  {
    icon: CalendarDays,
    title: 'Scheduling across time zones',
    text: 'Browse available times and tutor profiles together. Your schedule keeps the confirmed lesson and the classroom link in one place.',
    purpose: 'A learner in Tokyo and a tutor in Manila see different local times for the same appointment. The booking connects both calendars.',
  },
  {
    icon: MessagesSquare,
    title: 'A shared classroom',
    text: 'Talk face to face, follow the same activity, and use chat to check a spelling or keep a new expression in view.',
    purpose: 'Tutors can see teaching prompts while students focus on the conversation. Each person sees the part of the activity they need.',
  },
  {
    icon: Sparkles,
    title: 'Language support for tutors',
    text: 'AI can suggest a definition, a grammar explanation, or a different way to phrase a sentence.',
    purpose: 'The tutor chooses which suggestion fits the learner’s level and checks that it sounds natural in context.',
  },
];

export default function TechnologyPage() {
  return (
    <>
      <ArticleHero eyebrow="FLUENTXVERSE / OUR TECHNOLOGY" title="Technology for real learning" description="From booking a time to reviewing a correction, our tools help students and tutors stay connected between lessons." image="/assets/img/office.webp" alt="A bright shared workspace" caption="LEARNING FIRST. TECHNOLOGY WITH A PURPOSE." />
      <TechnologyNav />
      <section class="section-space" aria-labelledby="layers-title">
        <div class="container">
          <div class="section-heading"><div><span class="eyebrow">CLASSROOM TOOLS</span><h2 id="layers-title">Less time on setup.<br /><span class="muted-heading">More time to speak.</span></h2></div><p>One appointment connects the student app<br />and the tutor workspace.</p></div>
          <div class="technology-layers">
            <For each={layers}>{(layer, index) => (
              <article class="technology-layer">
                <div class="layer-index"><span>0{index() + 1}</span><Dynamic component={layer.icon} size={27} strokeWidth={1.5} /></div>
                <div class="layer-content"><h3>{layer.title}</h3><p>{layer.text}</p><p class="layer-purpose">{layer.purpose}</p></div>
              </article>
            )}</For>
          </div>
        </div>
      </section>
      <section class="research-band section-space" aria-labelledby="together-title">
        <div class="container research-split">
          <div><span class="eyebrow">AFTER CLASS</span><h2 id="together-title">A note worth<br /><span class="muted-heading">coming back to.</span></h2></div>
          <div class="article-copy"><p class="lead-copy">Imagine you’re practicing how to reschedule a meeting. You know the words, but you want to sound a little less direct.</p><p>Your tutor might suggest “Could we move our call to Friday?” You can revisit that suggestion in your lesson notes before your next call.</p></div>
        </div>
      </section>
      <section class="section-space" aria-labelledby="explore-tech-title">
        <div class="container">
          <div class="section-heading"><div><span class="eyebrow">GO DEEPER</span><h2 id="explore-tech-title">The thinking behind the tools.</h2></div></div>
          <div class="research-links">
            <A href="/technology/ai"><Sparkles size={25} /><div><h3>AI in learning</h3><p>Where assistance helps, where it can fail, and why educators remain essential.</p></div><ArrowRight size={22} /></A>
            <A href="/how-it-works"><MessagesSquare size={25} /><div><h3>Inside a lesson</h3><p>Follow a lesson from booking to feedback and try a sample conversation.</p></div><ArrowRight size={22} /></A>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
