const paths = {
  logistics:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M8 10l9-5M8 10v5l-2-1V9M15 16l4-2M15 18l4-2',
  stability:'M12 2Q9 5 3 5q0 13 9 17 9-4 9-17-6 0-9-3z M12 5Q9 7 6 7q0 8 6 12 6-4 6-12-3 0-6-2zM12 6v12M8 10h8',
  military:'M4 2l4 2 11 13-2 2L4 6zM14 20l6-6M18 18l4 4M20 2l-4 2-3 4 2 2 5-5zM9 12l-4 5 2 2 4-5M4 14l6 6M2 22l4-4',
  faith:'M12 1l2 4-1 2h4l2-1 3 3-3 2-2-1h-4l1 9-2 4-2-4 1-9H7l-2 1-3-2 3-3 2 1h4l-1-2z M6 4a8 8 0 1 1-1 10M4 6l3-3',
  scroll:'M6 4h13q3 0 3 5h-5M18 5q-2 1-2 5v8q0 3-3 3H5q-3 0-3-5h10q0 5 2 5M5 16V7q0-3 2-3M8 8h5m-5 4h4',
  book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
  gear:'M10 2h4l.6 3 2 .8L19 4l2 3-1.6 2 .6 1 3 .5v3L20 14l-.6 2 1.6 2-2 2-2.5-1-2 1-.5 2h-4l-.5-2-2-1L5 20l-2-2 1.6-2-.6-2-3-.5v-3l3-.5.6-1L3 7l2-3 2.4 1.8 2-.8z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  coins:'M3 6a7 3 0 1 0 14 0 7 3 0 1 0-14 0v9q0 3 6 3M3 10q1 3 7 3M17 6v4M10 14a6 3 0 1 0 12 0 6 3 0 1 0-12 0v4a6 3 0 0 0 12 0v-4',
  ship:'M2 13l5-4h9l6 4-5 4H5zM10 9V5h4v4M12 5V2M3 20h16M4 13h15M8 9V7h8v2',
  cross:'M9 2h6M9 22h6M11 2v20m2-20v20M4 8h16M4 16h16M8 10l-3 2 3 2m8-4 3 2-3 2',
  vault:'M3 21V8l9-6 9 6v13zM6 21V10h12v11M6 13h12M6 16h12M6 19h12M11 7h2',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  calendar:'M3 5h18v16H3zM3 10h18M8 2v5m8-5v5M8 14h2m4 0h2M8 17h2',
  down:'M5 9l7 7 7-7',
  seal:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-2 7 6-3 6 3-2-7M10 9l2-3 2 3-2 3z',
  crown:'M3 6l5 5 4-8 4 8 5-5-2 11H5zM5 20h14M10 13l2-2 2 2-2 2z'
};
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
const wing = '<path d="M45 18 1 9l6 6 35 6zM41 22 6 16l7 6 27 3zM38 26l-25-3 6 5 18 1zM37 30l-17-1 6 5 12-2zM38 33l-11 3 6 3 7-5zM41 35l-7 6 6-1 4-4z"/>';
export const crest = '<svg viewBox="0 0 100 52" fill="currentColor">'+wing+'<g transform="translate(100) scale(-1 1)">'+wing+'</g><path d="M50 0l2 8 5-3-2 6h-10l-2-6 5 3zM46 40h8l-4 11z"/><circle cx="50" cy="25" r="13" fill="#111513" stroke="currentColor"/><path fill-rule="evenodd" d="M44 31Q37 16 50 16T56 31l-2 1-1 4h-6l-1-4z M43 24q1 8 6 3zM57 24q-1 8-6 3zM50 28l-2 4h4z"/></svg>';
