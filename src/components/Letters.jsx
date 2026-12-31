/** Words cut into letters that a timeline can move one by one. Screen readers get them whole. */
export default function Letters({ children, className = "", letter = "" }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className={`mask inline-block pt-[0.12em] -mt-[0.12em] whitespace-pre ${className}`}>
        {[...children].map((one, i) => (
          <span key={i} data-letter className={`inline-block ${letter}`}>
            {one}
          </span>
        ))}
      </span>
    </>
  );
}
