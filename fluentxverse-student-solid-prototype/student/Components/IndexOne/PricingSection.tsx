import { ArrowRight } from 'lucide-solid';
import MonthlyLessonPlans from '../MonthlyLessonPlans';
import './PricingSection.css';

const PricingSection = () => <section class="pricing-section" id="pricing">
  <div class="pricing-container">
    <MonthlyLessonPlans/>
    <div class="pricing-trial-banner">
      <div class="trial-copy">
        <span>Free Trial</span>
        <strong>New here?</strong>
        <p>Try a focused English lesson before choosing a plan.</p>
      </div>
      <a href="/register" class="trial-btn"><span>Start Free Trial</span><ArrowRight size={18}/></a>
    </div>
  </div>
</section>;

export default PricingSection;
