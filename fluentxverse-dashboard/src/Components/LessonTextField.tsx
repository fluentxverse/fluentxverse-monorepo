export default function LessonTextField({ label, value, change, multiline = false }: {
  label: string; value: string; change: (value: string) => void; multiline?: boolean;
}) {
  return <label>{label}{multiline
    ? <textarea rows={4} maxLength={20000} value={value} required onInput={event => change(event.currentTarget.value)} />
    : <input maxLength={20000} value={value} required onInput={event => change(event.currentTarget.value)} />}</label>;
}
