import React from "react";
const shapes = {
  home: [
    {
      tag: "path",
      attrs: {
        d: "m3 10 9-7 9 7v10H3Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M9 20v-7h6v7",
      },
    },
  ],
  menu: [
    {
      tag: "path",
      attrs: {
        d: "M3 9h14v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M17 10h1.5a3 3 0 0 1 0 6H17M3 22h16M8 6c-2-2 2-2 0-4M12 6c-2-2 2-2 0-4",
      },
    },
  ],
  bag: [
    {
      tag: "path",
      attrs: {
        d: "M5 7h14l1 14H4Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M9 8V6a3 3 0 0 1 6 0v2",
      },
    },
  ],
  profile: [
    {
      tag: "circle",
      attrs: {
        cx: "12",
        cy: "8",
        r: "4",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M4 21a8 8 0 0 1 16 0",
      },
    },
  ],
  sun: [
    {
      tag: "circle",
      attrs: {
        cx: "12",
        cy: "12",
        r: "4",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M12 2v2M12 20v2M2 12h2M20 12h2m-3-8-1.5 1.5M5.5 18.5 4 20M4 4l1.5 1.5M18.5 18.5 20 20",
      },
    },
  ],
  moon: [
    {
      tag: "path",
      attrs: {
        d: "M20 14a8 8 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z",
      },
    },
  ],
  cup: [
    {
      tag: "path",
      attrs: {
        d: "M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M16 9h2a3 3 0 0 1 0 6h-2M7 3v2M11 2v3M3 22h15",
      },
    },
  ],
  bean: [
    {
      tag: "ellipse",
      attrs: {
        cx: "12",
        cy: "12",
        rx: "7",
        ry: "10",
        transform: "rotate(35 12 12)",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M16 4c-8 3-1 11-8 16",
      },
    },
  ],
  pin: [
    {
      tag: "path",
      attrs: {
        d: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z",
      },
    },
    {
      tag: "circle",
      attrs: {
        cx: "12",
        cy: "10",
        r: "2.5",
      },
    },
  ],
  clock: [
    {
      tag: "circle",
      attrs: {
        cx: "12",
        cy: "12",
        r: "9",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M12 6v6l4 2",
      },
    },
  ],
  leaf: [
    {
      tag: "path",
      attrs: {
        d: "M20 3C10 2 3 7 4 13c1 7 14 7 16-10Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M3 21 15 9",
      },
    },
  ],
  plus: [
    {
      tag: "path",
      attrs: {
        d: "M12 5v14M5 12h14",
      },
    },
  ],
  check: [
    {
      tag: "path",
      attrs: {
        d: "m5 12 4 4L19 6",
      },
    },
  ],
  arrow: [
    {
      tag: "path",
      attrs: {
        d: "M5 12h14m-6-6 6 6-6 6",
      },
    },
  ],
  heart: [
    {
      tag: "path",
      attrs: {
        d: "M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z",
      },
    },
  ],
  user: [
    {
      tag: "circle",
      attrs: {
        cx: "12",
        cy: "8",
        r: "4",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M4 21a8 8 0 0 1 16 0",
      },
    },
  ],
  coffee: [
    {
      tag: "path",
      attrs: {
        d: "M3 9h14v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z",
      },
    },
    {
      tag: "path",
      attrs: {
        d: "M17 10h1.5a3 3 0 0 1 0 6H17M3 22h16M8 6c-2-2 2-2 0-4M12 6c-2-2 2-2 0-4",
      },
    },
  ],
  left: [{ tag: "path", attrs: { d: "M19 12H5m6-6-6 6 6 6" } }],
  right: [{ tag: "path", attrs: { d: "M5 12h14m-6-6 6 6-6 6" } }],
  minus: [{ tag: "path", attrs: { d: "M5 12h14" } }],
  close: [
    {
      tag: "path",
      attrs: {
        d: "m6 6 12 12M6 18 18 6",
      },
    },
  ],
  zoom: [
    {
      tag: "circle",
      attrs: {
        cx: 10,
        cy: 10,
        r: 6,
      },
    },
    {
      tag: "path",
      attrs: {
        d: "m15 15 5 5M7 10h6M10 7v6",
      },
    },
  ],
};
export default function Icon({ name, ...props }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {(shapes[name] || shapes.cup).map(({ tag, attrs }, i) =>
        React.createElement(tag, { ...attrs, key: i }),
      )}
    </svg>
  );
}
