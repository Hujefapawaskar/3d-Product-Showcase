"use client";

import Link from "next/link";
import { opensElsewhere, useNavigate } from "@/lib/navigation";

/** A link that leaves through a screenful of juice. */
export default function Go({ href, onClick, children, ...rest }) {
  const navigate = useNavigate();
  return (
    <Link
      href={href}
      draggable={false}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || opensElsewhere(event)) return;
        event.preventDefault();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
