import { formatRange, roles, type Role } from "@/config/work-history";

const at = (point: string) => {
  const [year, month] = point.split("-").map(Number);
  return year + (month ? (month - 1) / 12 : 0);
};
const FROM = Math.min(...roles.map((r) => Math.floor(at(r.start))));
const TO = Math.max(...roles.map((r) => Math.floor(at(r.end ?? r.start)))) + 2;
const pct = (n: number) => `${((n - FROM) / (TO - FROM)) * 100}%`;

/** Where a role stops: a bare year has no month, so it ends mid-year. Current ones run on. */
const stop = (r: Role) => (r.end ? at(r.end) + (r.end.includes("-") ? 0 : 0.5) : TO);

/** One strand per path, so a role reads as a small piece of the current. */
const strands = Array.from({ length: 5 }, (_, s) => {
  let d = "";
  for (let x = 0; x <= 400; x += 8) d += `${d ? "L" : "M"}${x} ${(8 + s * 8 + Math.sin(x / 34 + s * 0.55) * (3.5 + s * 0.6)).toFixed(1)}`;
  return d;
});

/** The roles on one time line: each runs from the year it began. */
export function Lanes() {
  const years = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
  return (
    <div>
      <div aria-hidden="true" data-rock="6" className="axis tabular-nums" style={{ gridTemplateColumns: `repeat(${years.length}, 1fr)` }}>
        {years.map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>
      <ol>
        {roles.map((r) => (
          <li key={r.company} className="pt-10">
            <div data-rock="8" className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
              <h3 className="d d-md">{r.title ?? r.company}</h3>
              <p className="tabular-nums">{formatRange(r)}</p>
              {r.title || r.note ? (
                <p className="w-full max-w-[60ch]">
                  {r.title ? <strong>{r.company}. </strong> : null}
                  {r.note}
                </p>
              ) : null}
            </div>
            <div aria-hidden="true" className="lane">
              <svg viewBox="0 0 400 48" preserveAspectRatio="none" style={{ left: pct(at(r.start)), width: `calc(${pct(stop(r))} - ${pct(at(r.start))})` }}>
                {strands.map((d) => (
                  <path key={d} d={d} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
