import { AWAY, gsap, SHOWN, SQUEEZE } from "@/lib/gsap";
import { surface } from "@/lib/shapes";

/**
 * Text cut into words, each of which can come up out of its own line. It wraps as it likes, and is read out whole.
 * A timeline moves the words, unless `rise` is given: then they come up by themselves, that many seconds from now.
 */
export function Words({ children, piece = "", rise }) {
  const alone = rise !== undefined;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, i) => (
          <span key={i}>
            <span className="mask -mt-[0.1em] inline-block pt-[0.1em] pb-[0.06em] align-bottom">
              <span data-word className={`inline-block ${alone ? "rise" : ""} ${piece}`} style={alone ? { animationDelay: `${(rise + i * 0.025).toFixed(3)}s` } : undefined}>
                {word}
              </span>
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}

/** Words or letters that spring up at one moment of a film and are pressed out of it at another. */
export function speak(film, pieces, start, end, { lead = 0.24, stagger = 0.02 } = {}) {
  // All at once first: one by one, the browser would have to work out the whole page again for each of them
  gsap.set(pieces, { ...SQUEEZE });
  const { yPercent, scaleX, scaleY } = SQUEEZE;
  film.fromTo(pieces, { yPercent, scaleX, scaleY }, { yPercent: 0, scaleX: 1, scaleY: 1, duration: lead, stagger, ease: "back.out(1.7)" }, start);
  if (end !== undefined) film.to(pieces, { yPercent: -118, scaleY: 0.55, duration: lead * 0.75, stagger: stagger * 0.6, ease: "power2.in" }, end);
}

/** Shows a chapter's elements for its own time only, so that nothing hidden can be pressed. */
export function during(film, element, start, end) {
  film.set(element, { ...SHOWN }, start);
  if (end !== undefined) film.set(element, { ...AWAY }, end);
}

/** Brings a tide up, or lets it run off again. */
export const flow = (film, tide, up, at, duration = 0.55) => film.fromTo(tide, { yPercent: up ? 118 : 0, ...SHOWN }, { yPercent: up ? 0 : 118, duration, ease: "power1.inOut", immediateRender: false }, at);

/** Juice that rises behind everything as the page is scrolled. Its surface never stops moving. */
export function Tide({ name, colour, waves = 2, height = 60, reverse = false }) {
  return (
    <div data-tide={name} className={`away absolute inset-0 ${colour}`}>
      <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className={`absolute bottom-[calc(100%-2px)] left-0 h-[13vh] w-[200%] fill-current stacked:h-[8.5vh] ${reverse ? "animate-[drift_9s_linear_infinite_reverse]" : "animate-[drift_7s_linear_infinite]"}`}>
        <path d={surface(2880, { waves: waves * 2, height, depth: 100, top: 90 })} />
      </svg>
    </div>
  );
}
