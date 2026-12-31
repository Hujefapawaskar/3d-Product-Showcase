import { JUICES } from "@/data/juices";
import Emblem from "./Emblem";
import Go from "./Go";

/** Six slices to press, in the order of the wheel. Without `onPick` each leads to the page of its juice. */
export default function Picker({ label, now, onPick }) {
  return (
    <ul data-side aria-label={label} className="flex items-center gap-1 rounded-full bg-cream/90 p-1.5 shadow-[0_6px_24px_rgb(0_0_0/0.12)]">
      {JUICES.map(({ id, name }, i) => {
        const look = `grid size-9 place-items-center rounded-full transition-[scale,background-color] duration-500 ease-pop hover:scale-115 squat:size-8 ${i === now ? "scale-115 bg-light" : ""}`;
        const emblem = <Emblem id={id} className="size-7.5 squat:size-6.5" />;
        return (
          <li key={id}>
            {onPick ? (
              <button type="button" aria-label={name} aria-current={i === now} onClick={() => onPick(i)} className={look}>
                {emblem}
              </button>
            ) : (
              <Go href={`/juice/${id}`} aria-label={name} aria-current={i === now ? "page" : undefined} className={look}>
                {emblem}
              </Go>
            )}
          </li>
        );
      })}
    </ul>
  );
}
