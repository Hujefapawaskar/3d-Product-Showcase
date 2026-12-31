import Go from "./Go";
import Roll from "./Roll";

/** The way back: a solid pill that stands out from everything behind it, with its arrow in the colour of the juice. */
export default function Back({ href, children, className = "" }) {
  return (
    <Go href={href} className={`group inline-flex h-11 w-fit shrink-0 items-center gap-2.5 rounded-full bg-ink pr-5 pl-1.5 text-[0.86rem] font-extrabold whitespace-nowrap text-paper narrow:pr-1.5 ${className}`}>
      <span className="dress grid size-8 place-items-center rounded-full bg-top text-dark">
        <svg viewBox="0 0 16 14" aria-hidden="true" className="h-3.5 w-4 fill-none stroke-current" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 7h-13M7 1.5 1.5 7 7 12.5" className="transition-transform duration-500 ease-glide group-hover:-translate-x-0.5" />
        </svg>
      </span>
      <span className="narrow:sr-only">
        <Roll>{children}</Roll>
      </span>
    </Go>
  );
}
