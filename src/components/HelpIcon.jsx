export default function HelpIcon({ text }) {
  return (
    <span className="hint" tabIndex={0}>
      i
      <span className="hint-tooltip">{text}</span>
    </span>
  );
}
