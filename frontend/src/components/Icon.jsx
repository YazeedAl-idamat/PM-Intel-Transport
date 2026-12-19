import React from "react";
const paths = {
  bus: '<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M5 7h14M7 19v2m10-2v2M8 15.5h.1m7.9 0h.1"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15"/>',
  routes:
    '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 15V9q0-3 3-3h6m-6 12h6q3 0 3-3V9"/>',
  ticket:
    '<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 6v3m0 3v2m0 2v2"/>',
  pin: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  seat: '<path d="M5 15h13q2 0 2 3H7q-3 0-3-3L3 6q0-2 3-2l2 9m0 5-1 3m10-3 1 3"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
export function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: paths[name] || "" }}
    />
  );
}
