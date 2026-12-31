import Go from "./Go";
import Roll from "./Roll";

/** The way on: a dark pill with its arrow in the colour of the juice. */
export default function Discover({ children, className = "", ...rest }) {
  return (
    <Go className={`group inline-flex h-11 items-center gap-3 rounded-full bg-dark pr-2 pl-5 text-[0.86rem] font-extrabold whitespace-nowrap text-cream ${className}`} {...rest}>
      <Roll>{children}</Roll>
      <span className="dress grid size-7 place-items-center rounded-full bg-top text-dark">
        <svg viewBox="0 0 16 14" aria-hidden="true" className="h-3 w-3.5 fill-none stroke-current" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1.5 7h13M9 1.5 14.5 7 9 12.5" className="transition-transform duration-500 ease-glide group-hover:translate-x-0.5" />
        </svg>
      </span>
    </Go>
  );
}
