const DAY_LABELS = ["一", "二", "三", "四", "五", "六", "日"];
const PART_LABELS = ["上午", "下午", "晚上"];

export function HoursGrid({
  bits,
  note = "依健保署公布的固定看診時段，實際請以院所公告為準。",
}: {
  bits: string;
  note?: string;
}) {
  const open = (d: number, p: number) => bits[d * 3 + p] === "1";
  const evening = DAY_LABELS.some((_, d) => open(d, 2));
  const sunday = [0, 1, 2].some((p) => open(6, p));
  return (
    <div className="mt-3">
      {(evening || sunday) && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {evening && <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">有夜診</span>}
          {sunday && <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">週日有診</span>}
        </div>
      )}
      <div className="grid grid-cols-[2.4rem_repeat(7,1fr)] gap-y-1 items-center text-[11px] text-slate-500 max-w-xs">
        <span></span>
        {DAY_LABELS.map((d) => (
          <span key={d} className={`text-center font-medium ${d === "日" ? "text-amber-600" : ""}`}>{d}</span>
        ))}
        {PART_LABELS.flatMap((label, p) => [
          <span key={`l${p}`}>{label}</span>,
          ...DAY_LABELS.map((d, di) => (
            <span key={`${p}-${di}`} className="flex justify-center">
              <span
                aria-label={`${label}星期${d}${open(di, p) ? "看診" : "休診"}`}
                className={`inline-block w-3.5 h-3.5 rounded-full ${open(di, p) ? "bg-teal-500" : "bg-slate-200"}`}
              ></span>
            </span>
          )),
        ])}
      </div>
      <p className="text-[11px] text-slate-400 mt-1.5">{note}</p>
    </div>
  );
}