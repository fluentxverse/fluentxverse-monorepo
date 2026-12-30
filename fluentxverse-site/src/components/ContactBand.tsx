import { ArrowUpRight } from 'lucide-solid';
import { contactEmail } from '../data/site';

export function ContactBand() {
  return (
    <section class="contact-band">
      <div class="container contact-inner">
        <div><span class="eyebrow">GET IN TOUCH</span><h2>How can we help?</h2></div>
        <div class="contact-copy"><p>Have a question about lessons, teaching, or working with FluentXVerse? Send our team a message.</p><a class="button button-primary" href={`mailto:${contactEmail}`}>Email our team <ArrowUpRight size={18} /></a></div>
      </div>
    </section>
  );
}
