import { For } from 'solid-js';
import { Check, CalendarDays, Ticket } from 'lucide-solid';
import './MonthlyLessonPlans.css';

const monthlyPlans = [
  { name: 'Flexible', tickets: 8, price: 3840, description: 'Build a steady learning habit.' },
  { name: 'Regular', tickets: 15, price: 6720, description: 'Practice throughout the month.' },
  { name: 'Daily', tickets: 30, price: 12000, description: 'Our lowest monthly per-lesson rate.' },
];
const pesos = (amount: number) => '₱' + amount.toLocaleString('en-PH');

export default function MonthlyLessonPlans() {
  return <section class="monthly-plans" aria-labelledby="monthly-plans-title">
    <div class="monthly-plans-heading">
      <div><span class="monthly-plans-eyebrow">Your learning routine</span><h2 id="monthly-plans-title">Monthly lesson plans</h2></div>
      <span class="monthly-plans-status">Coming soon</span>
    </div>
    <p class="monthly-plans-intro">One ticket gives you one 25-minute standard lesson with a Filipino tutor.</p>
    <div class="monthly-plans-grid">
      <For each={monthlyPlans}>{plan => <article class={`monthly-plan${plan.name === 'Daily' ? ' monthly-plan-daily' : ''}`} aria-label={`${plan.name} monthly plan`}>
        <div class="monthly-plan-top"><h3>{plan.name}</h3>{plan.name === 'Daily' && <span class="monthly-plan-value">Best per-lesson rate</span>}</div>
        <div class="monthly-plan-art"><img src="/assets/img/home-icons/basic-ticket-v2.png" width="96" height="54" alt=""/><span><strong>{plan.tickets}</strong> tickets / month</span></div>
        <p class="monthly-plan-description">{plan.description}</p>
        <p class="monthly-plan-price"><strong>{pesos(plan.price)}</strong><span> / month</span></p>
        <p class="monthly-plan-rate">{pesos(plan.price / plan.tickets)} per included lesson</p>
        <ul>
          <li><Check size={15}/><span>25-minute one-to-one lessons</span></li>
          <li><Check size={15}/><span>Personal, non-transferable tickets</span></li>
          <li><Check size={15}/><span>Monthly expiry, no rollover</span></li>
        </ul>
        <button type="button" disabled aria-label={`${plan.name} subscription coming soon`} aria-describedby="monthly-plans-availability"><CalendarDays size={16}/>Subscription coming soon</button>
      </article>}</For>
    </div>
    <div class="monthly-plans-terms"><p><Ticket size={17}/><span><strong>Need more lessons?</strong> Ticket reloads are planned at a higher per-ticket rate.</span></p><p>Premium Business English and kids’ plans with qualified specialist tutors are also planned.</p></div>
    <p id="monthly-plans-availability" class="monthly-plans-availability">Proposed monthly plans. Subscriptions and reloads are not available to purchase yet. These terms do not change your existing tickets or passes.</p>
  </section>;
}
