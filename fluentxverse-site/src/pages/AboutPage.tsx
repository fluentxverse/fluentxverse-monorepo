import { For, Show } from 'solid-js';
import { ArrowDown, ArrowUpRight, UserRound } from 'lucide-solid';
import { founder, teamMembers } from '../data/site';
import { ContactBand } from '../components/ContactBand';

export function AboutPage() {
  return (
    <>
      <section class="about-hero" aria-labelledby="about-title">
        <div class="container">
          <span class="eyebrow">ABOUT US</span>
          <h1 id="about-title">Fluent<span class="brand-x">X</span>Verse<span class="brand-period">.</span></h1>
          <p class="about-statement">Built in the Philippines. <span class="brand-x">Made for English learners.</span></p>
          <div class="about-hero-bottom"><p>We bring Filipino tutors and English learners together<br class="desktop-break" /> for live, one-to-one conversation.</p><a href="#our-story" class="circle-link" aria-label="Read our story" title="Read our story"><ArrowDown size={24} /></a></div>
        </div>
        <div class="about-panorama"><img src="/assets/img/office.webp" srcset="/assets/img/office-small.webp 960w, /assets/img/office.webp 1920w" sizes="100vw" alt="An open workspace with shared tables and natural light" width="1920" height="1280" fetchpriority="high" /><span>BUILT IN THE PHILIPPINES. THINKING GLOBALLY.</span></div>
      </section>

      <section id="our-story" class="section-space story-section" aria-labelledby="story-title">
        <div class="container story-grid">
          <div><span class="eyebrow">OUR STORY</span><h2 id="story-title">A teacher’s view<br />of the classroom.</h2></div>
          <div class="story-copy">
            <p class="large-copy">Our CEO, Paul Anthony Arriola, teaches English and leads development at FluentXVerse. His two roles bring a classroom question into our design work. What will a student feel ready to say after class?</p>
            <p>A learner might know every word in a meeting but still hesitate to ask a colleague to slow down. In a one-to-one lesson, we can pause, try a few ways to ask, and practice until one feels natural.</p>
            <p>We build tools that give tutors time for that conversation and help learners remember what worked. We also want tutors to be fairly compensated for the preparation and care they bring to each class.</p>
            <a class="story-signature" href={founder.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${founder.name}, ${founder.role}, on LinkedIn`}><img src={founder.image} width="56" height="56" alt={founder.name} loading="lazy" /><span>{founder.name}<span class="founder-role">{founder.role}</span></span><ArrowUpRight size={18} /></a>
          </div>
        </div>
      </section>

      <section class="values-section section-space" aria-labelledby="values-title">
        <div class="container">
          <div class="section-heading"><div><span class="eyebrow">WHAT GUIDES OUR WORK</span><h2 id="values-title">Built for learning.</h2></div><p>From the classroom experience<br />to the systems that support it.</p></div>
          <div class="values-grid">
            <article><span class="value-number">01 /</span><h3>Start with a situation.</h3><p>Ask what the learner needs to do in English this week. Use that moment to choose the words and questions to practice.</p></article>
            <article><span class="value-number">02 /</span><h3>Give room to speak.</h3><p>Let learners finish a thought, ask for a different explanation, and try again in their own words.</p></article>
            <article><span class="value-number">03 /</span><h3>Make feedback useful.</h3><p>Point out a phrase that worked and one small change to try the next time the conversation comes up.</p></article>
          </div>
        </div>
      </section>

      <section id="team" class="team-section section-space" aria-labelledby="team-title">
        <div class="container">
          <div class="section-heading"><div><span class="eyebrow">THE PEOPLE BUILDING FLUENTXVERSE</span><h2 id="team-title">Our <span class="muted-heading">team.</span></h2></div><p>Based in the Philippines, we build tools for English learners and tutors.</p></div>
          <div class="team-grid">
            <For each={teamMembers}>{(member, index) => (
              <article class="team-member">
                <div class="team-portrait">
                  <Show when={member.image} fallback={<div class="portrait-placeholder"><UserRound size={82} strokeWidth={0.8} /><span>FLUENTXVERSE / {String(index() + 1).padStart(2, '0')}</span></div>}>
                    <img src={member.image} alt={member.name} width="600" height="720" loading="lazy" style={{ 'object-position': member.imagePosition }} />
                  </Show>
                  <span class="portrait-index">0{index() + 1}</span>
                </div>
                <div class="team-name-row"><h3>{member.name}</h3><Show when={member.linkedin}><a href={member.linkedin} target="_blank" rel="noopener noreferrer" class="team-social" aria-label={`${member.name} on LinkedIn`} title="LinkedIn"><img src="/assets/img/linkedin.svg" width="19" height="19" alt="" aria-hidden="true" /></a></Show></div>
                <span class="team-role">{member.role}</span>
                <p>{member.bio}</p>
              </article>
            )}</For>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
