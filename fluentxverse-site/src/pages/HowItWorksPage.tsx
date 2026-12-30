import { A } from '@solidjs/router';
import { createSignal, For, onMount } from 'solid-js';
import { Plus } from 'lucide-solid';
import { ArticleHero } from '../components/ArticleHero';
import { projects } from '../data/site';
import './HowItWorksPage.css';

const examples = [
  {
    topic: 'At work', goal: 'Ask for a little more time',
    prompt: 'Can you send me the report before lunch?',
    response: 'I’m still checking the figures. Could I send it by three instead?',
    tip: 'Offering a specific time makes it easier for your colleague to plan. Try again with a deadline that works for you.',
    followUp: 'I have a meeting at two. Could you send me the first page by noon?',
  },
  {
    topic: 'Travel', goal: 'Double-check your directions',
    prompt: 'Take the local train and change at Central Station.',
    response: 'Just to check, do I get off at Central and take a different train?',
    tip: 'Start with “Just to check” and repeat the part you’re unsure about. Try asking which platform you need next.',
    followUp: 'That’s right. The airport train leaves from platform six. Do you have a ticket?',
  },
  {
    topic: 'Everyday life', goal: 'Keep a conversation going',
    prompt: 'How was your weekend?',
    response: 'I tried a new bakery near the park. Have you ever been there?',
    tip: 'A detail gives the other person something to respond to. Pick one thing you did last weekend and add a question.',
    followUp: 'I’ve walked past it a few times. What would you recommend?',
  },
];

const questions = [
  ['How long is a lesson?', 'A standard lesson lasts 25 minutes. Your schedule shows the start time. You can use the preview before class to check your camera and microphone.'],
  ['Can I choose my tutor?', 'Yes. Browse profiles and available times in the student app. You can watch introduction videos where available and save favorite tutors when signed in.'],
  ['What if I get stuck while speaking?', 'Ask your tutor to slow down, type a phrase in the chat, or show you another way to say it. You can repeat the same exchange at your own pace.'],
  ['Where can I find feedback?', 'Open the completed lesson in your schedule to review available notes. Pick one expression to use again at your next lesson.'],
];

export default function HowItWorksPage() {
  const [example, select] = createSignal(examples[0]);
  let examplesSection!: HTMLElement;
  onMount(() => {
    if (location.hash === '#examples') examplesSection.scrollIntoView({ behavior: 'instant' });
  });
  return <>
    <ArticleHero eyebrow="FLUENTXVERSE ESL" title="How lessons work" description="Choose a tutor, practice a conversation together, and take a useful phrase into your day." image="/assets/img/esl-platform-overview-wide.webp" alt="A tutor and student meeting online" caption="ONE-TO-ONE ENGLISH LESSONS" />
    <section class="container section-space research-split" aria-labelledby="lesson-title">
      <div><span class="eyebrow">YOUR FIRST LESSON</span><h2 id="lesson-title">25 minutes<br />with your tutor.</h2><a class="button button-primary lesson-start" href={`${projects[0].href}/browse-tutors`}>Find a tutor</a></div>
      <ol class="editorial-steps">
        <li><span>01</span><div><h3>Choose a time</h3><p>Browse tutor introductions and schedules. Sign in to book an available time and check your confirmation.</p></div></li>
        <li><span>02</span><div><h3>Bring a goal</h3><p>Join from your schedule. Tell your tutor about a situation you find difficult, or choose an activity together.</p></div></li>
        <li><span>03</span><div><h3>Try it out loud</h3><p>Take turns speaking. Ask your tutor to write a useful phrase in chat, then try the conversation again with a new question.</p></div></li>
        <li><span>04</span><div><h3>Review and repeat</h3><p>Look back at your lesson notes. Use one suggestion in a real conversation, then tell your tutor how it went.</p></div></li>
      </ol>
    </section>
    <section ref={examplesSection} id="examples" class="research-band section-space" aria-labelledby="sample-title">
      <div class="container research-split">
        <div><span class="eyebrow">SAMPLE CONVERSATIONS</span><h2 id="sample-title">What would you say?</h2>
          <div class="sample-choices" role="group" aria-label="Conversation topic">
            <For each={examples}>{item => <button type="button" aria-pressed={item === example()} onClick={() => select(item)}>{item.topic}</button>}</For>
          </div>
        </div>
        <div class="sample-dialogue" aria-live="polite" aria-atomic="true">
          <h3>{example().goal}</h3>
          <p><strong>Tutor</strong>{example().prompt}</p>
          <p><strong>You</strong>{example().response}</p>
          <p><strong>Tutor</strong>{example().followUp}</p>
          <aside><strong>Try it yourself</strong>{example().tip}</aside>
        </div>
      </div>
    </section>
    <section class="container section-space research-split" aria-labelledby="questions-title">
      <div><span class="eyebrow">BEFORE YOU BOOK</span><h2 id="questions-title">Common questions</h2></div>
      <div class="research-faq"><For each={questions}>{([question, answer]) => <details><summary>{question}<Plus size={18} /></summary><p>{answer}</p></details>}</For>
        <A class="text-link" href="/esl-student-app">Read the student guide</A>
      </div>
    </section>
  </>;
}
