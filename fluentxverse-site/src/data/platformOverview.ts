export type OverviewTopic = 'Business' | 'Operations' | 'Technology' | 'Privacy';
export type OverviewBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'steps'; items: string[] }
  | { kind: 'note'; title: string; text: string }
  | { kind: 'table'; headings: string[]; rows: string[][] };
export interface OverviewChapter { id: string; title: string; topic: OverviewTopic; summary: string; blocks: OverviewBlock[] }
const p = (text: string): OverviewBlock => ({ kind: 'paragraph', text });
const list = (...items: string[]): OverviewBlock => ({ kind: 'list', items });
const steps = (...items: string[]): OverviewBlock => ({ kind: 'steps', items });
const note = (title: string, text: string): OverviewBlock => ({ kind: 'note', title, text });
const table = (headings: string[], rows: string[][]): OverviewBlock => ({ kind: 'table', headings, rows });

export const overviewSourceDate = '2026-10-13';
export const overviewChapters: OverviewChapter[] = [
  { id: 'business-model', title: 'A useful English lesson comes first', topic: 'Business', summary: 'The product is human-led learning. The apps help tutors prepare, meet their students, and follow up.', blocks: [
    p('FluentXVerse connects students with tutors for live, one-to-one English lessons. The learning experience brings together a suitable tutor, a reliable appointment, useful materials, conversation practice, and feedback. Software supports that relationship rather than replacing the teacher.'),
    p('The initial positioning connects Filipino English tutors with learners in markets such as Japan, Korea, and Vietnam. These are intended audiences, not measured market share or a claim of established operations in every country.'),
    list('For students: tutor discovery, convenient scheduling, structured practice, and lesson history.', 'For tutors: published availability, teaching resources, student feedback, and clear operating expectations.', 'For the service: reviewable lesson records, consistent delivery, and a way to investigate problems.'),
    note('Setting goals', 'Agree on a situation to practice and an example of what success sounds like. A student preparing for a meeting might want to explain a delay and propose a new deadline.'),
  ] },
  { id: 'workspaces', title: 'Two apps. One coordinated service.', topic: 'Operations', summary: 'Learners, tutors, and authorized staff have distinct workspaces and responsibilities.', blocks: [
    table(['Workspace', 'Purpose'], [
      ['Student app', 'Discover tutors, book lessons, enter the classroom, study materials, and review lesson information.'],
      ['Tutor app', 'Apply and complete screening, manage availability, teach lessons, submit notes, and review performance.'],
      ['Administration', 'Review applications, maintain content, investigate service issues, and carry out permitted account or finance actions.'],
    ]),
    p('These are not interchangeable accounts. The application server checks identity, ownership, and permission for protected actions. A hidden button is not a security control, and a successful technical operation does not replace a required business approval.'),
  ] },
  { id: 'lesson-journey', title: 'From first booking to follow-up', topic: 'Operations', summary: 'A lesson is a connected workflow, not simply a video call.', blocks: [
    steps('Discover a tutor and an available schedule. Sign-in is required when a visitor proceeds to booking.', 'Choose a slot. The server checks availability, overlapping appointments, tutor eligibility, and the applicable access rules.', 'Reserve and confirm. A temporary hold is not yet a confirmed lesson; the final booking must pass server checks.', 'Prepare and learn. The assigned learner and tutor meet in the authorized classroom window with materials and chat.', 'Follow up. Attendance and lesson outcomes are recorded, tutors provide required notes, and eligible learners can leave feedback.'),
    p('A standard lesson is 25 minutes within a 30-minute calendar slot. A bounded wrap-up window does not change the advertised lesson duration. Timezones are display choices: an 18:00 Philippine-time lesson and a 19:00 Japan-time lesson can be the same appointment.'),
    note('Keep the records distinct', 'Booking, attendance, completion, notes, feedback, and payment are separate events. Optional feedback is not required for a lesson to have taken place.'),
  ] },
  { id: 'tutor-screening', title: 'How tutors qualify', topic: 'Operations', summary: 'Written and speaking assessments, a profile review, and an interview help us evaluate a tutor’s readiness.', blocks: [
    p('Tutor onboarding combines an application and profile, written assessment, speaking assessment, and a human interview or approval process. Registration alone is not permission to teach. Decisions should identify the reviewed attempt, the reviewer, and the approval time.'),
    p('Written assessments use stored questions and answers. Speaking submissions are transcribed and assessed using the transcript; interview and profile approvals involve human judgment. A transcript can omit words or mishear a response. Reviewers need to consider those limits when assessing an applicant.'),
    list('Check that your profile and contact details are up to date.', 'Use a quiet space and test your microphone before the speaking assessment.', 'Prepare to explain an idea in more than one way during your interview.'),
  ] },
  { id: 'scheduling', title: 'Reliable scheduling and lesson access', topic: 'Operations', summary: 'The server enforces deadlines and ownership so both apps refer to the same appointment.', blocks: [
    p('Tutors publish 30-minute slots. An unpublished calendar cell is not bookable supply. Offered slots can be open, held, booked, closed, or past. Availability confirmation and actual attendance are different checks.'),
    table(['Boundary in the source guide', 'Purpose'], [
      ['11 minutes before start', 'Unconfirmed open slots stop being bookable.'],
      ['5 minutes before start', 'Tutor-confirmed slots reach their final booking cutoff; student cancellation is closed.'],
      ['Up to 5 minutes early', 'Assigned participants may enter to prepare; lesson communication starts at the scheduled time.'],
      ['3 minutes after scheduled end', 'The classroom authorization window closes.'],
    ]),
    p('The server serializes competing claims on a slot and rejects conflicts. A cancelled or rescheduled booking must also lose its old classroom authorization. Browser clocks and calendar colors do not override stored booking times or server rules.'),
  ] },
  { id: 'service-quality', title: 'Attendance, support, and accountability', topic: 'Operations', summary: 'Evidence should explain what happened before an operator decides what it means.', blocks: [
    p('Attendance uses classroom-entry evidence during the scheduled lesson. Schedule confirmation alone does not establish attendance, and a late arrival is not immediately a final absence. Students and tutors can submit eligible lesson reports for concerns such as lateness or connection trouble.'),
    p('Reports enter a review process with assignment, priority, private staff updates, and a reporter-visible resolution. Manual corrections require a reason, and revoked penalties retain history rather than disappearing from the record.'),
    list('Support reviews the exact lesson, timing, attendance, and reported problem.', 'Operations distinguishes a provider outage, a technical fault, and a business-rule rejection.', 'Quality review and finance decisions remain permission-restricted and leave an audit trail.'),
    note('Evidence is not a verdict', 'Room entry, reported media connection, a complaint, and a recording are different sources. None alone proves teaching quality or fault.'),
  ] },
  { id: 'commercial-model', title: 'Trial lessons and regular bookings', topic: 'Business', summary: 'Students see the booking options available to their account when they choose a slot.', blocks: [
    p('An eligible student may have a trial lesson available. Check the appointment details before class and ask what the learner would like to accomplish. Treat a trial as an opportunity to agree on a goal and try an activity together.'),
    list('For a first meeting, ask what the student wants to use English for.', 'For a returning student, check earlier notes and ask how practice went.', 'Refer questions about prices, refunds, or lesson credits to support.'),
    note('Booking terms', 'Current offers and account eligibility determine lesson access. Refer to your tutor agreement for the compensation rules that apply to a particular booking.'),
  ] },
  { id: 'compensation', title: 'Compensation and financial controls', topic: 'Business', summary: 'A rate, an earned amount, and a completed payout are three different records.', blocks: [
    p('The source guide describes administrator-set tutor rates in USD, stored precisely with rate-change history, reasons, and version checks. An unset rate differs from a zero rate. Rate administration alone is not automatic payroll or confirmation of a completed payment.'),
    steps('Define the agreed terms and which lesson outcomes are payable.', 'Create lesson-level earnings records using the appropriate rate version and adjustment rules.', 'Review and authorize payouts and destinations.', 'Execute and reconcile the actual transfer before marking it complete.'),
    note('Implementation boundary', 'These stages describe the controls needed for a complete system, not a claim that automatic earnings and payroll are running. An uncertain transfer must be reconciled against its original identifier, not blindly resent.'),
  ] },
  { id: 'materials-ai', title: 'Teaching materials and AI assistance', topic: 'Technology', summary: 'The tutor leads; content tools support preparation and feedback.', blocks: [
    p('Materials are organized into courses, levels, chapters, and lesson pages. Tracks include conversational practice, Business English, Young Learners, discussion questions, and Daily Dispatch. A track in an editor does not mean every possible lesson is published.'),
    p('Tutors and students can receive different views of the same material. Answer keys, teaching guidance, and internal notes should not appear in a learner view. AI can assist with structured drafts, grammar, vocabulary explanations, pronunciation guidance, and transcript-based assessment support.'),
    list('Human review checks the learning objective, level, accuracy, and cultural suitability.', 'Assessment follows a rubric and retains the attempt and its approval evidence.', 'Providers receive only the information needed for the particular task.'),
    note('Review the suggestion', 'Models can make plausible mistakes. Check that an explanation fits the sentence the student actually used and invite them to try it in another example.'),
  ] },
  { id: 'architecture', title: 'Get the classroom ready', topic: 'Technology', summary: 'Check the connection, sound and materials before you begin.', blocks: [
    table(['Before class', 'What to check'], [
      ['Sound', 'Choose the microphone you plan to use. A connected headset may have a different input from the laptop.'],
      ['Video', 'Check your preview and browser permissions. Close other apps that are using your camera.'],
      ['Shared material', 'Open the activity you want to use and check which prompts are visible to your student.'],
    ]),
    p('If the connection drops, return to the booked lesson from your schedule. If the problem continues, note the time and what each participant could hear or see for a support report.'),
  ] },
  { id: 'privacy-consent', title: 'Privacy, recordings, and consent', topic: 'Privacy', summary: 'A live lesson and a retained recording are separate activities with separate safeguards.', blocks: [
    p('Account sessions do not confer unlimited authority. Role-based checks restrict sensitive actions, including finance changes and recording access. Use the account assigned to you and sign out after working on a shared device.'),
    p('Recording controls check permission from both assigned participants, their declared authority, media presence, and the authorized lesson window. A tutor engagement agreement does not authorize recording a student who declines or withdraws required consent. Follow the current consent requirements for learners who need guardian permission.'),
    p('QA recordings are for restricted service review, not public marketing. The guide describes encrypted archives and authenticated administrator playback, with review and deletion activity recorded. Provider copies, backups, and delayed deletion require their own handling.'),
    note('No blanket privacy claims', 'Do not treat the service as completely anonymous or recordings as end-to-end encrypted from the media provider. Authorized processing, provider visibility, retention rules, and operational responsibilities still matter.'),
  ] },
  { id: 'lesson-privacy', title: 'Keep feedback personal', topic: 'Privacy', summary: 'Write notes that help a learner practice while keeping personal details out of examples.', blocks: [
    p('A learner may describe a difficult conversation at work. In the follow-up, record the useful language and omit names, client details, and sensitive information about the workplace.'),
    list('Describe a phrase the learner used well.', 'Suggest a more natural alternative for one sentence.', 'Give an example they can practice without sharing personal information.'),
    note('An example note', 'You explained the delay clearly. Next time, try adding “Would Friday work for you?” so the other person can suggest a different time.'),
  ] },
  { id: 'classroom-troubleshooting', title: 'When a lesson is interrupted', topic: 'Technology', summary: 'A simple check can help distinguish a device issue from an appointment problem.', blocks: [
    p('Check the scheduled time and booking status first. A cancelled lesson or a class outside its entry window cannot be reopened by changing your computer clock.'),
    steps('If the room opens but there is no sound, check the selected device and microphone permissions.', 'Use chat to ask whether your student can hear you. Rejoin from the schedule if necessary.', 'Report persistent problems from the appointment and include when the interruption started.'),
    note('Check current information', 'This guide is not a live deployment audit. Current app notices, support decisions, and the terms of your agreement take precedence.'),
  ] },
  { id: 'measurement', title: 'What responsible growth looks like', topic: 'Business', summary: 'Useful learning and reliable service matter more than unqualified activity counts.', blocks: [
    p('The operating funnel is discovery, booking, attendance, useful learning, and repeat engagement. More bookings accompanied by more cancellations can increase support costs without improving the service. Published availability, booked lessons, completed lessons, and payouts should not be counted as the same outcome.'),
    list('Track bookable supply and tutor utilization with clear time ranges.', 'Review attendance, cancellations, note timeliness, unresolved issues, and feedback sample sizes.', 'Distinguish purchased credits, recognized revenue, operating fees, tutor earnings, refunds, and completed payouts.', 'Evaluate repeat booking, trial conversion where enabled, acquisition costs, and learning outcomes with a defined methodology.'),
    p('For funders and partners, meaningful next steps include strengthening curriculum quality, reviewing security and privacy independently, validating service outcomes, and establishing sound financial reconciliation before expanding pilots.'),
    note('Evidence before impact claims', 'These are evaluation priorities, not published traction, measured learning gains, audited financial results, or guaranteed grant outcomes. Synthetic engineering tests are not real customers or delivered lessons.'),
  ] },
];

export const overviewGlossary = [
  ['Open slot', 'A time a tutor has made available for a student to book.'],
  ['Reservation', 'A temporary hold while the student completes a booking.'],
  ['Confirmed lesson', 'An appointment that appears on the assigned tutor and student schedules.'],
  ['Classroom preview', 'A chance to check devices before joining a live conversation.'],
  ['Lesson notes', 'A written follow-up with feedback and suggestions for practice.'],
  ['Issue report', 'A request for staff to look into a problem with a particular appointment.'],
] as const;

export function overviewText(chapter: OverviewChapter): string {
  return [chapter.title, chapter.summary, ...chapter.blocks.flatMap(block => block.kind === 'list' || block.kind === 'steps' ? block.items : block.kind === 'table' ? [...block.headings, ...block.rows.flat()] : block.kind === 'note' ? [block.title, block.text] : [block.text])].join(' ');
}
export function filterOverview(query: string, topic: OverviewTopic | 'All' = 'All') {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return overviewChapters.filter(chapter => (topic === 'All' || chapter.topic === topic) && words.every(word => overviewText(chapter).toLowerCase().includes(word)));
}
export const overviewReadingMinutes = Math.ceil(overviewChapters.map(overviewText).join(' ').split(/\s+/).length / 220);
