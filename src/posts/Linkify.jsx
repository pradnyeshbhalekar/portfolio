import React from "react";

/* Plain text with its web addresses made clickable. */
export default function Linkify({ children }) {
  return children.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline break-words">{part}</a> : part
  );
}
