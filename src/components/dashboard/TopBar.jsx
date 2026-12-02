// Ring is out of the current lineup, so the header greets the founder without a Ring status chip.
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function TopBar({ email, onLogout }) {
  const name = email ? email.split("@")[0] : "Founder";
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-flow-ink/75">{today}</p>
        <h1 className="dsp mt-2 text-[2.25rem] font-bold text-flow-ink sm:text-[3rem]">
          {greeting()}, <span className="capitalize">{name}</span>.
        </h1>
      </div>
      {onLogout && <button type="button" onClick={onLogout} className="self-start rounded-full border border-flow-ink/20 px-4 py-2 text-sm font-semibold lg:hidden">Log out</button>}
    </div>
  );
}
