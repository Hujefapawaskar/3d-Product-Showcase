import { surface } from "@/lib/shapes";

/**
 * Juice in whatever it is put into, which has to be a `group`. It stands as high
 * as `--level` says, from 0 to 1, and comes up to the brim when that is pointed at.
 */
export default function Brim() {
  return (
    <span aria-hidden="true" className="absolute inset-0 -z-1 overflow-hidden rounded-full">
      <span className="brim absolute inset-0 bg-fill text-fill">
        <svg viewBox="0 0 240 20" preserveAspectRatio="none" className="absolute bottom-[calc(100%-1px)] left-0 h-2 w-60 max-w-none fill-current">
          <path d={surface(240, { waves: 4, height: 16, depth: 12, top: 9 })} />
        </svg>
      </span>
    </span>
  );
}
