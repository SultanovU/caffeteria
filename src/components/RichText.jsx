import React from "react";
// Only the editorial tags in our own translation catalog are supported.
export default function RichText({ text }) {
  return String(text)
    .split(/(<br\s*\/?>|<em>.*?<\/em>|<strong>.*?<\/strong>)/g)
    .map((part, i) => {
      if (/^<br/.test(part)) return <br key={i} />;
      if (part.startsWith("<em>")) return <em key={i}>{part.slice(4, -5)}</em>;
      if (part.startsWith("<strong>"))
        return <strong key={i}>{part.slice(8, -9)}</strong>;
      return part;
    });
}
