/** The fruit from the label, as a small picture. */
export default function Emblem({ id, className = "", ...rest }) {
  return <img src={`/emblems/${id}.svg`} alt="" draggable={false} decoding="async" className={`select-none ${className}`} {...rest} />;
}
