import { useEffect, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { listLessonsByCourse, updateLessonHeader, type LessonMaterial } from '../api/lessonMaterial.api';
import { toast } from '../Components/Toast/Toast';
import TextField from '../Components/LessonTextField';
import { WORKPLACE_CONNECTIONS_COURSE, CONNECTIONS_SECTIONS, parseConnectionsData, type WorkplaceConnectionsData } from '../../../shared/workplaceConnections';
import mina from '../assets/workplace-perspectives/mina.webp';
import joel from '../assets/workplace-perspectives/joel.webp';
import hana from '../assets/workplace-perspectives/hana.webp';
import luis from '../assets/workplace-perspectives/luis.webp';
import './WorkplaceCommunicationPage.css';
import './WorkplacePerspectivesPage.css';
import './WorkplaceConnectionsPage.css';

const portraits = { mina, joel, hana, luis };
type SectionId = typeof CONNECTIONS_SECTIONS[number]['id'];

function StudentSection({ section, data }: { section: SectionId; data: WorkplaceConnectionsData }) {
  if (section === 'moment') return <>
    <div className="cn-setting">
      <figure><img className="fx-scene" src={portraits[data.portrait]} alt={data.tutorRole} width={88} height={88} /></figure>
      <p>{data.situation}</p>
      <p className="fx-support"><strong>Your role.</strong> {data.studentRole}</p>
      <p className="fx-support"><strong>Your tutor’s role.</strong> {data.tutorRole}</p>
    </div>
    <p className="fx-support"><strong>Warm-up.</strong> {data.warmup}</p>
    <p className="fx-support">You can invent names, work details, and experiences for this conversation.</p>
  </>;
  if (section === 'targets') return <>
    <p>During the conversation, aim to do these three things.</p>
    <ol className="fx-prompts cn-targets">{data.targets.map((target, index) => <li key={index}>{target}</li>)}</ol>
  </>;
  if (section === 'conversation') return <>
    <p>Talk with your tutor in the roles above. Your tutor will open the exchange. Respond to their ideas, add details, and ask questions of your own.</p>
    <p className="fx-support">Use the prompts that fit your conversation, and follow interesting details as they come up.</p>
    <ol className="fx-prompts cn-prompts">{data.prompts.map((prompt, index) => <li key={index}>
      <strong>{prompt.opening}</strong>
      {prompt.followups.map((followup, followupIndex) => <p className="fx-follow" key={followupIndex}>{followup}</p>)}
    </li>)}</ol>
  </>;
  return <>
    <p>Your tutor will use examples from the conversation to give you feedback.</p>
    <div className="fx-feedback-topics">{data.feedback.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}</div>
    <p className="fx-support">Think back to the three conversation targets. Listen to your tutor’s feedback, then try one improved sentence or response.</p>
  </>;
}

export default function WorkplaceConnectionsPage() {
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
  const [activeSection, setActiveSection] = useState<SectionId>('moment');

  async function loadLessons() {
    setLoading(true);
    setError('');
    try { setLessons(await listLessonsByCourse(WORKPLACE_CONNECTIONS_COURSE)); }
    catch { setError('Could not load Workplace Connections. Please try again.'); }
    finally { setLoading(false); }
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
      setSelected({ ...lesson, connectionsData: parseConnectionsData(lesson.connectionsData) });
      setEditing(false);
      setDirty(false);
      setActiveSection('moment');
    } catch { toast.error('This lesson has an unsupported document. Please reload the library.'); }
  }
  function closeLesson() {
    if (dirty && !window.confirm('Discard your unsaved changes?')) return;
    setSelected(null);
    setDirty(false);
  }
  function changeData(change: (data: WorkplaceConnectionsData) => void) {
    setSelected(current => {
      if (!current?.connectionsData) return current;
      const next = structuredClone(current.connectionsData);
      change(next);
      return { ...current, connectionsData: next };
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
      toast.error('Add a title and objective before saving.');
      return;
    }
    setSaving(true);
    try {
      const saved = await updateLessonHeader(selected.id, {
        lessonName: selected.lessonName.trim(),
        goalTextEn: selected.goalTextEn.trim(),
        connectionsData: parseConnectionsData(selected.connectionsData),
        expectedUpdatedAt: selected.updatedAt,
      });
      parseConnectionsData(saved.connectionsData);
      setSelected(saved);
      setLessons(current => current.map(item => item.id === saved.id ? saved : item));
      setDirty(false);
      toast.success('Workplace Connections saved.');
    } catch (failure: any) {
      toast.error(failure?.response?.data?.error || failure?.message || 'Could not save this lesson.');
    } finally { setSaving(false); }
  }

  if (!selected) {
    const filtered = lessons.filter(lesson => lesson.connectionsData?.levelLabel === level &&
      (lesson.lessonName + ' ' + lesson.chapterName).toLowerCase().includes(search.toLowerCase()))
      .sort((left, right) => (left.connectionsData?.number || 0) - (right.connectionsData?.number || 0));
    return <div className="wc-page">
      <header className="wc-header"><div>
        <button type="button" className="wc-back" onClick={() => location.route('/lesson-material-maker')}><span aria-hidden="true">←</span> Material categories</button>
        <h1>Workplace Connections</h1><p>Lesson library <span className="wc-status">{lessons.length} lessons</span></p>
      </div></header>
      <div className="wc-library-toolbar">
        <div className="wc-modes" role="group" aria-label="Lesson level">{['High Beginner', 'Intermediate'].map(label =>
          <button type="button" key={label} aria-pressed={level === label} onClick={() => setLevel(label)}>{label}</button>
        )}</div>
        <label className="wc-search"><input type="search" aria-label="Search lessons" placeholder="Search titles or themes" value={search} onInput={event => setSearch(event.currentTarget.value)} /></label>
      </div>
      {loading ? <p role="status">Loading lessons…</p> : error ? <div className="wc-empty" role="alert"><p>{error}</p><button type="button" onClick={loadLessons}>Retry</button></div>
        : !filtered.length ? <p className="wc-empty">{search ? 'No matching lessons.' : 'No lessons in this level yet.'}</p>
        : <div className="wc-table-scroll"><table className="wc-lesson-table"><thead><tr><th>Lesson</th><th>Theme</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map(lesson => <tr key={lesson.id}>
            <td><strong>{lesson.lessonName}</strong><small>Lesson {lesson.connectionsData?.number} · 25 minutes</small></td>
            <td>{lesson.connectionsData?.theme}</td><td><span className="wc-status">{lesson.status}</span></td>
            <td><button type="button" onClick={() => openLesson(lesson)} aria-label={'Open ' + lesson.lessonName}>Open lesson</button></td>
          </tr>)}</tbody></table></div>}
    </div>;
  }
  const data = selected.connectionsData!;
  const field = (label: string, value: string, change: (value: string) => void, multiline = false) =>
    <TextField label={label} value={value} change={change} multiline={multiline} />;
  let fields;
  if (activeSection === 'moment') fields = <>
    {field('Lesson title', selected.lessonName, value => changeHeader('lessonName', value))}
    {field('Lesson objective', selected.goalTextEn, value => changeHeader('goalTextEn', value), true)}
    {(['theme', 'situation', 'studentRole', 'tutorRole', 'warmup'] as const).map(key => <TextField key={key}
      label={{ theme: 'Theme', situation: 'Situation', studentRole: 'Student role', tutorRole: 'Tutor role', warmup: 'Warm-up question' }[key]}
      value={data[key]} multiline={key === 'situation'} change={value => changeData(next => { next[key] = value; })} />)}
  </>;
  if (activeSection === 'targets') fields = data.targets.map((target, index) => <TextField key={index}
    label={'Target ' + (index + 1)} value={target} change={value => changeData(next => { next.targets[index] = value; })} />);
  if (activeSection === 'conversation') fields = data.prompts.map((prompt, index) => <div className="wp-edit-group" key={index}>
    <h3>Prompt {index + 1}</h3>
    {field('Tutor opening', prompt.opening, value => changeData(next => { next.prompts[index].opening = value; }), true)}
    {prompt.followups.map((question, followup) => <TextField key={followup} label={'Follow-up ' + (followup + 1)} value={question}
      change={value => changeData(next => { next.prompts[index].followups[followup] = value; })} />)}
  </div>);
  if (activeSection === 'feedback') fields = <div className="wp-edit-group">{data.feedback.map(item =>
    <div key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}</div>;
  return <div className="wp-page">
    <div className="wc-page"><header className="wc-header"><div>
      <button className="wc-back" type="button" disabled={saving} onClick={closeLesson}><span aria-hidden="true">←</span> All lessons</button>
      <h1>Workplace Connections</h1><p>{data.levelLabel} · Lesson {data.number}<span className="wc-status">{dirty ? 'Unsaved' : selected.status}</span></p>
    </div><div className="wc-actions">
      <button type="button" disabled={saving} onClick={() => setEditing(value => !value)}>{editing ? 'Preview lesson' : 'Edit content'}</button>
      {editing && <button type="submit" form="cn-edit-form" disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save changes'}</button>}
    </div></header></div>
    {editing ? <form id="cn-edit-form" onSubmit={save} className="wc-page"><fieldset disabled={saving} className="wc-editor-fields">
      <div className="wc-editor-layout"><nav className="wc-section-nav" aria-label="Edit lesson sections">
        {CONNECTIONS_SECTIONS.map(item => <button type="button" key={item.id} aria-current={activeSection === item.id ? 'step' : undefined}
          onClick={() => setActiveSection(item.id)}>{item.heading}</button>)}
      </nav><section className="wp-fields"><h2>{CONNECTIONS_SECTIONS.find(item => item.id === activeSection)?.heading}</h2>
        {fields}{field('Tutor guidance', data.tutorGuidance[activeSection], value => changeData(next => { next.tutorGuidance[activeSection] = value; }), true)}
      </section></div>
    </fieldset></form> : <article id="fx-discussion-sample" data-view={view} style={{ colorScheme: appearance }} aria-label={selected.lessonName}>
      <header className="fx-top"><span className="fx-brand">FluentXVerse</span><div className="fx-tools">
        <div className="fx-switch" role="group" aria-label="Lesson view">
          <button type="button" aria-pressed={view === 'tutor'} onClick={() => setView('tutor')}>Tutor view</button>
          <button type="button" aria-pressed={view === 'student'} onClick={() => setView('student')}>Student view</button>
        </div><label className="fx-theme">Appearance<select aria-label="Appearance" value={appearance} onChange={event => setAppearance(event.currentTarget.value as 'light' | 'dark')}><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </div></header>
      <div className="fx-hero"><p className="fx-kicker">Workplace Connections</p><h1>{selected.lessonName}</h1><div className="fx-meta"><span>{data.levelLabel} · Lesson {data.number}</span><span>{data.theme}</span><span>25 minutes</span></div></div>
      <nav className="fx-nav" aria-label="Lesson sections">{CONNECTIONS_SECTIONS.map(section => <a key={section.id} href={'#cn-' + section.id}>{section.heading}</a>)}</nav>
      {CONNECTIONS_SECTIONS.map(section => <section key={section.id} id={'cn-' + section.id}
        className={'fx-stage' + (section.id === 'conversation' ? ' fx-discuss' : section.id === 'feedback' ? ' fx-footer-section' : '')}>
        <div className="fx-material"><header className="fx-section-title"><h2>{section.heading}</h2><span className="fx-time">{section.minutes} min</span></header><StudentSection section={section.id} data={data} /></div>
        {view === 'tutor' && <aside className="fx-notes"><h3>Tutor guide</h3><p>{data.tutorGuidance[section.id]}</p></aside>}
      </section>)}
    </article>}
  </div>;
}
