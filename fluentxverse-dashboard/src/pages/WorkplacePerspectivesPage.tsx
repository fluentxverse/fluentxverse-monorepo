import { useEffect, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { listLessonsByCourse, updateLessonHeader, type LessonMaterial } from '../api/lessonMaterial.api';
import { toast } from '../Components/Toast/Toast';
import TextField from '../Components/LessonTextField';
import { WORKPLACE_PERSPECTIVES_COURSE, PERSPECTIVES_SECTIONS, parsePerspectivesData, type WorkplacePerspectivesData } from '../../../shared/workplacePerspectives';
import mina from '../assets/workplace-perspectives/mina.webp';
import joel from '../assets/workplace-perspectives/joel.webp';
import hana from '../assets/workplace-perspectives/hana.webp';
import luis from '../assets/workplace-perspectives/luis.webp';
import './WorkplaceCommunicationPage.css';
import './WorkplacePerspectivesPage.css';

const portraits: Record<string, string> = { mina, joel, hana, luis };
type SectionId = typeof PERSPECTIVES_SECTIONS[number]['id'];

function StudentSection({ section, lesson, data }: {
  section: SectionId; lesson: LessonMaterial; data: WorkplacePerspectivesData;
}) {
  if (section === 'goal') return <>
    <p><strong>{lesson.goalTextEn}</strong></p>
    <p className="fx-support"><strong>Warm-up.</strong> {data.warmup}</p>
  </>;
  if (section === 'vocabulary') return <>
    <p>Listen and repeat. Capitals in the pronunciation guides show stressed syllables.</p>
    <dl className="fx-vocab">{data.vocabulary.map((word, index) => <div className="fx-word" key={index}>
      <dt>{word.term}<span className="fx-pronunciation">{word.pronunciation}</span></dt>
      <dd>{word.meaning}<span className="fx-example">{word.example}</span></dd>
    </div>)}</dl>
  </>;
  if (section === 'phrase') return <>
    <p>{data.phrase.purpose}</p>
    <blockquote className="fx-phrase"><strong>{data.phrase.pattern}</strong>{data.phrase.example}</blockquote>
    <p><strong>Try it.</strong> {data.phrase.practice}</p>
  </>;
  if (section === 'reading') return <>
    <p>Read each paragraph aloud. Answer the question below it.</p>
    <div className="fx-reading">
      <p>{data.reading.intro}</p><p className="fx-question">{data.reading.question}</p>
      {data.reading.viewpoints.map((view, index) => <div key={index}>
        <figure><img className="fx-scene" src={portraits[view.portrait]} alt={view.name} width={88} height={88} /></figure>
        <h3>{view.name}, {view.role}</h3><p>{view.text}</p><p className="fx-question">{view.question}</p>
      </div>)}
    </div>
  </>;
  if (section === 'discussion') return <>
    <p>Share your opinion. Support your answers with reasons and examples.</p>
    <ol className="fx-prompts">{data.discussion.map((item, index) => <li key={index}>
      <strong>{item.question}</strong>{item.followups.map((question, followup) => <p className="fx-follow" key={followup}>{question}</p>)}
    </li>)}</ol>
  </>;
  return <>
    <p>Your tutor will give you feedback on these four areas.</p>
    <div className="fx-feedback-topics">{data.feedback.map(item => <div key={item.title}>
      <h3>{item.title}</h3><p>{item.description}</p>
    </div>)}</div>
    <p className="fx-support">Listen to your tutor’s feedback, then try one improved sentence or answer.</p>
  </>;
}

export default function WorkplacePerspectivesPage() {
  const location = useLocation();
  const [lessons, setLessons] = useState<LessonMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [level, setLevel] = useState('High Beginner');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<LessonMaterial | null>(null);
  const [editing, setEditing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState<'tutor' | 'student'>('tutor');
  const [appearance, setAppearance] = useState<'light' | 'dark'>('light');
  const [activeSection, setActiveSection] = useState<SectionId>('goal');

  async function loadLessons() {
    setLoading(true);
    setError('');
    try {
      setLessons(await listLessonsByCourse(WORKPLACE_PERSPECTIVES_COURSE));
    } catch {
      setError('Could not load Workplace Perspectives. Please try again.');
    } finally { setLoading(false); }
  }
  useEffect(() => { void loadLessons(); }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function openLesson(lesson: LessonMaterial) {
    try {
      setSelected({ ...lesson, perspectivesData: parsePerspectivesData(lesson.perspectivesData) });
      setEditing(false);
      setDirty(false);
      setActiveSection('goal');
    } catch {
      toast.error('This lesson has an unsupported document. Please reload the library.');
    }
  }
  function closeLesson() {
    if (dirty && !window.confirm('Discard your unsaved changes?')) return;
    setSelected(null);
    setDirty(false);
  }
  function changeData(change: (data: WorkplacePerspectivesData) => void) {
    setSelected(current => {
      if (!current?.perspectivesData) return current;
      const next = structuredClone(current.perspectivesData);
      change(next);
      return { ...current, perspectivesData: next };
    });
    setDirty(true);
  }
  function changeHeader(field: 'lessonName' | 'goalTextEn', value: string) {
    setSelected(current => current ? { ...current, [field]: value } : current);
    setDirty(true);
  }
  async function save(event: Event) {
    event.preventDefault();
    if (!selected || saving) return;
    if (!selected.lessonName.trim() || !selected.goalTextEn.trim()) {
      toast.error('Add a title and goal before saving.');
      return;
    }
    setSaving(true);
    try {
      const saved = await updateLessonHeader(selected.id, {
        lessonName: selected.lessonName.trim(),
        goalTextEn: selected.goalTextEn.trim(),
        perspectivesData: parsePerspectivesData(selected.perspectivesData),
        expectedUpdatedAt: selected.updatedAt,
      });
      parsePerspectivesData(saved.perspectivesData);
      setSelected(saved);
      setLessons(current => current.map(item => item.id === saved.id ? saved : item));
      setDirty(false);
      toast.success('Workplace Perspectives saved.');
    } catch (failure: any) {
      toast.error(failure?.response?.data?.error || failure?.message || 'Could not save this lesson.');
    } finally { setSaving(false); }
  }

  if (!selected) {
    const filtered = lessons.filter(lesson => lesson.perspectivesData?.levelLabel === level &&
      lesson.lessonName.toLowerCase().includes(search.toLowerCase()))
      .sort((left, right) => (left.perspectivesData?.number || 0) - (right.perspectivesData?.number || 0));
    return <div className="wc-page">
      <header className="wc-header"><div>
        <button type="button" className="wc-back" onClick={() => location.route('/lesson-material-maker')}><span aria-hidden="true">←</span> Material categories</button>
        <h1>Workplace Perspectives</h1><p>Lesson library <span className="wc-status">{lessons.length} lessons</span></p>
      </div></header>
      <div className="wc-library-toolbar">
        <div className="wc-modes" role="group" aria-label="Lesson level">{['High Beginner', 'Intermediate'].map(label =>
          <button type="button" key={label} aria-pressed={level === label} onClick={() => setLevel(label)}>{label}</button>
        )}</div>
        <label className="wc-search"><input type="search" aria-label="Search lessons" placeholder="Search lessons" value={search} onInput={event => setSearch(event.currentTarget.value)} /></label>
      </div>
      {loading ? <p role="status">Loading lessons…</p> : error ? <div className="wc-empty" role="alert"><p>{error}</p><button type="button" onClick={loadLessons}>Retry</button></div>
        : !filtered.length ? <p className="wc-empty">{search ? 'No matching lessons.' : 'No lessons in this level yet.'}</p>
        : <div className="wc-table-scroll"><table className="wc-lesson-table"><thead><tr><th>Lesson</th><th>Goal</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map(lesson => <tr key={lesson.id}>
            <td><strong>{lesson.lessonName}</strong><small>Lesson {lesson.perspectivesData?.number} · 25 minutes</small></td>
            <td>{lesson.goalTextEn}</td><td><span className="wc-status">{lesson.status}</span></td>
            <td><button type="button" onClick={() => openLesson(lesson)} aria-label={'Open ' + lesson.lessonName}>Open lesson</button></td>
          </tr>)}</tbody></table></div>}
    </div>;
  }

  const data = selected.perspectivesData!;
  const field = (label: string, value: string, change: (value: string) => void, multiline = false) =>
    <TextField label={label} value={value} change={change} multiline={multiline} />;
  let fields;
  if (activeSection === 'goal') fields = <>
    {field('Lesson title', selected.lessonName, value => changeHeader('lessonName', value))}
    {field('Goal', selected.goalTextEn, value => changeHeader('goalTextEn', value), true)}
    {field('Warm-up question', data.warmup, value => changeData(next => { next.warmup = value; }))}
  </>;
  if (activeSection === 'vocabulary') fields = data.vocabulary.map((word, index) => <div className="wp-edit-group" key={index}>
    <h3>Word or phrase {index + 1}</h3>
    {(['term', 'pronunciation', 'meaning', 'example'] as const).map(key =>
      <TextField key={key} label={key === 'term' ? 'Word or phrase' : key[0].toUpperCase() + key.slice(1)} value={word[key]}
        change={value => changeData(next => { next.vocabulary[index][key] = value; })} />)}
  </div>);
  if (activeSection === 'phrase') fields = <>
    {field('Opinion phrase', data.phrase.pattern, value => changeData(next => { next.phrase.pattern = value; }))}
    {field('Purpose', data.phrase.purpose, value => changeData(next => { next.phrase.purpose = value; }))}
    {field('Example', data.phrase.example, value => changeData(next => { next.phrase.example = value; }), true)}
    {field('Practice question', data.phrase.practice, value => changeData(next => { next.phrase.practice = value; }))}
  </>;
  if (activeSection === 'reading') fields = <>
    {field('Introduction', data.reading.intro, value => changeData(next => { next.reading.intro = value; }), true)}
    {field('Comprehension question', data.reading.question, value => changeData(next => { next.reading.question = value; }))}
    {field('Tutor answer', data.reading.answer, value => changeData(next => { next.reading.answer = value; }))}
    {data.reading.viewpoints.map((item, index) => <div className="wp-edit-group" key={index}>
      <h3>Perspective {index + 1}</h3>
      {(['name', 'role', 'text', 'question', 'answer'] as const).map(key => <TextField key={key}
        label={{ name: 'Speaker name', role: 'Role', text: 'Perspective', question: 'Comprehension question', answer: 'Tutor answer' }[key]}
        value={item[key]} multiline={key === 'text'} change={value => changeData(next => { next.reading.viewpoints[index][key] = value; })} />)}
    </div>)}
  </>;
  if (activeSection === 'discussion') fields = data.discussion.map((item, index) => <div className="wp-edit-group" key={index}>
    <h3>Question {index + 1}</h3>
    {field('Main question', item.question, value => changeData(next => { next.discussion[index].question = value; }))}
    {item.followups.map((question, followup) => <TextField key={followup} label={'Follow-up ' + (followup + 1)} value={question}
      change={value => changeData(next => { next.discussion[index].followups[followup] = value; })} />)}
  </div>);
  if (activeSection === 'feedback') fields = <div className="wp-edit-group">
    {data.feedback.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}
  </div>;

  return <div className="wp-page">
    <div className="wc-page"><header className="wc-header"><div>
      <button className="wc-back" type="button" disabled={saving} onClick={closeLesson}><span aria-hidden="true">←</span> All lessons</button>
      <h1>Workplace Perspectives</h1><p>{data.levelLabel} · Lesson {data.number}<span className="wc-status">{dirty ? 'Unsaved' : selected.status}</span></p>
    </div><div className="wc-actions">
      <button type="button" disabled={saving} onClick={() => setEditing(value => !value)}>{editing ? 'Preview lesson' : 'Edit content'}</button>
      {editing && <button type="submit" form="wp-edit-form" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>}
    </div></header></div>
    {editing ? <form id="wp-edit-form" onSubmit={save} className="wc-page"><fieldset disabled={saving} className="wc-editor-fields">
      <div className="wc-editor-layout"><nav className="wc-section-nav" aria-label="Edit lesson sections">
        {PERSPECTIVES_SECTIONS.map(item => <button type="button" key={item.id} aria-current={activeSection === item.id ? 'step' : undefined}
          onClick={() => setActiveSection(item.id)}>{item.heading}</button>)}
      </nav><section className="wp-fields"><h2>{PERSPECTIVES_SECTIONS.find(item => item.id === activeSection)?.heading}</h2>
        {fields}
        {field('Tutor guidance', data.tutorGuidance[activeSection], value => changeData(next => { next.tutorGuidance[activeSection] = value; }), true)}
      </section></div>
    </fieldset></form> : <article id="fx-discussion-sample" data-view={view} style={{ colorScheme: appearance }} aria-label={selected.lessonName}>
      <header className="fx-top"><span className="fx-brand">FluentXVerse</span><div className="fx-tools">
        <div className="fx-switch" role="group" aria-label="Lesson view">
          <button type="button" aria-pressed={view === 'tutor'} onClick={() => setView('tutor')}>Tutor view</button>
          <button type="button" aria-pressed={view === 'student'} onClick={() => setView('student')}>Student view</button>
        </div>
        <label className="fx-theme">Appearance<select aria-label="Appearance" value={appearance} onChange={event => setAppearance(event.currentTarget.value as 'light' | 'dark')}><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </div></header>
      <div className="fx-hero"><p className="fx-kicker">Workplace Perspectives</p><h1>{selected.lessonName}</h1><div className="fx-meta"><span>{data.levelLabel} · Lesson {data.number}</span><span>25 minutes</span></div></div>
      <nav className="fx-nav" aria-label="Lesson sections">{PERSPECTIVES_SECTIONS.map(section => <a key={section.id} href={'#wp-' + section.id}>{section.heading}</a>)}</nav>
      {PERSPECTIVES_SECTIONS.map(section => <section key={section.id} id={'wp-' + section.id}
        className={'fx-stage' + (section.id === 'discussion' ? ' fx-discuss' : section.id === 'feedback' ? ' fx-footer-section' : '')}>
        <div className="fx-material"><header className="fx-section-title"><h2>{section.heading}</h2><span className="fx-time">{section.minutes} min</span></header><StudentSection section={section.id} lesson={selected} data={data} /></div>
        {view === 'tutor' && <aside className="fx-notes"><h3>Tutor guide</h3><p>{data.tutorGuidance[section.id]}</p>
          {section.id === 'reading' && <><h3 className="fx-support">Comprehension answers</h3><ol>{[data.reading.answer, ...data.reading.viewpoints.map(item => item.answer)].map((answer, index) => <li key={index}>{answer}</li>)}</ol></>}
        </aside>}
      </section>)}
    </article>}
  </div>;
}
