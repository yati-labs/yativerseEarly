import { Link } from "react-router-dom";

/** One sentence and one button, so an empty page tells people what to do next. */
export default function EmptyState({ icon: Icon, title, text, action, secondary }) {
  const btn = "inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold";
  const render = (a, cls) => (a.to
    ? <Link to={a.to} className={`${btn} ${cls}`}>{a.label}</Link>
    : <button type="button" onClick={a.onClick} className={`${btn} ${cls}`}>{a.label}</button>);
  return (
    <div className="flex flex-col items-center gap-3 rounded-flow-md bg-flow-white px-6 py-14 text-center">
      {Icon && <Icon size={28} className="text-flow-ink/45" aria-hidden="true" />}
      <p className="font-display text-base font-bold">{title}</p>
      <p className="max-w-md text-sm leading-6 text-flow-ink/75">{text}</p>
      {(action || secondary) && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {action && render(action, "bg-flow-yellow text-flow-ink")}
          {secondary && render(secondary, "border border-flow-ink/20 text-flow-ink")}
        </div>
      )}
    </div>
  );
}
