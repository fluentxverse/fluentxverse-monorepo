import { A } from '@solidjs/router';
import { ArrowUpRight, Cpu, MessagesSquare, Sparkles } from 'lucide-solid';

export function TechnologyNav() {
  return (
    <div class="technology-nav-band">
      <nav class="container technology-nav" aria-label="Technology topics">
        <A href="/technology" end activeClass="topic-active"><Cpu size={17} /> Technology</A>
        <A href="/technology/ai" activeClass="topic-active"><Sparkles size={17} /> AI in learning</A>
        <A href="/how-it-works" activeClass="topic-active"><MessagesSquare size={17} /> How it works</A>
        <A href="/#ecosystem" class="topic-ecosystem">Our apps <ArrowUpRight size={16} /></A>
      </nav>
    </div>
  );
}
