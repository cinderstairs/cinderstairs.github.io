'use strict';
// Unique original line icons; paths are trusted static source, never imported HTML.
const EFFECT_PATHS=[
'M12 2C9 7 5 11 5 16a7 7 0 0 0 14 0c0-5-4-9-7-14Z',
'M7 3h10M9 3v5L4 19q0 2 2 2h12q2 0 2-2L15 8V3M8 15h8M10 18h4',
'M12 21S2 14 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 6-10 13-10 13ZM8 10h3V7h2v3h3v2h-3v3h-2v-3H8Z',
'M14 2 4 14h7l-1 8 10-13h-7Z',
'M13 2c2 7-4 7-1 12 2-2 4-4 4-7 8 8 4 15-4 15S1 12 7 7c-1 6 3 6 4 2Z',
'M12 2v20M3 7l18 10M3 17 21 7M8 4l4 4 4-4M8 20l4-4 4 4',
'M5 5q-6 7 0 14M10 7q-4 5 0 10M15 9q-2 3 0 6M20 11v2',
'M5 3 19 17M19 3 5 17M4 20h16M8 20v-4h8v4',
'M3 21 21 3M6 18 3 11l7 3M12 12 9 5l7 3M18 6l-1-5',
'M12 2 21 6v7q0 6-9 9-9-3-9-9V6ZM7 12h10M12 7v10',
'M12 2v7l5 3-5 3v7M3 6l6 4M21 6l-6 4M3 18l6-4M21 18l-6-4',
'M3 14 8 19 21 6M3 5h7M6 2v6M15 18h6M18 15v6',
'M4 4h7v16H4ZM13 4h7v16h-7ZM11 8l2 4-2 4',
'M12 2 15 8l7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1ZM12 7v7',
'M12 2 14 9l8 3-8 2-2 8-2-8-8-2 8-3ZM5 3v3M3 5h4M18 18v4M16 20h4',
'M3 21V9l9-7 9 7v12M7 21v-9h10v9M10 16h4',
'M2 14c4 1 4-10 10-12-1 7 4 5 5 10 3-3 4-2 5-4 1 10-5 14-10 14S3 20 2 14ZM8 18l4-4 4 4',
'M3 18c7 1 4-8 10-9 0 5 4 4 8 3M3 13h5M13 4h7M16 2v4M5 22h12',
'M4 8h16v14H4ZM2 4h20v4H2ZM12 4v18M12 4C7-3 2 3 12 4ZM12 4c10-1 5-7 0 0Z',
'M12 22V9M12 16C2 17 2 7 3 5c7 0 9 6 9 11ZM12 12c0-8 5-9 9-9 1 6-3 10-9 9',
'M12 2c5 3 6 6 4 9s-2 6 0 10H7c2-5 2-6 0-9S6 5 12 2ZM7 17h9',
'M3 2h18l-7 10 7 10H3l7-10ZM7 4l5 5 5-5M7 20l5-5 5 5',
'M4 6h16v14H4ZM7 3v6M17 3v6M4 12h16M9 16h6',
'M4 3h16v18H4ZM7 6l10 12M17 6 7 18M8 12h8',
'M12 2 22 12 12 22 2 12ZM12 6v8M12 18h.01',
'M5 3h14v18H5ZM9 7h6M9 11h6M9 15h2M15 14v4M13 16h4',
'M12 2 21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10M8 4l9 5',
'M4 3h16v18H4ZM7 7h3v3H7ZM14 7h3v3h-3ZM7 14h10M12 14v4',
'M3 21 9 3h6l6 18M6 13h12M8 7h8M10 18h4',
'M4 5h16M7 2v6M17 2v6M5 11l7 10 7-10ZM9 11l3 5 3-5'
];
const SYMBOL_TABLES=[EFFECTS,WEAPON_GIFTS,ARMOR_GIFTS,CURSES,ARMOR_BARGAINS];let symbolIndex=0;for(const table of SYMBOL_TABLES)for(const row of Object.values(table))row.symbol=EFFECT_PATHS[symbolIndex++];EFFECTS.bleed.icon='♠';
function effectSymbol(row){const icon=textNode('span','','effect-symbol');icon.setAttribute?.('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><path d="'+row.symbol+'"/></svg>';return icon;}
function manualEffectSection(parent,row){const section=manualSection(parent,'',tr(row.desc)),heading=section.children[0];heading.appendChild(effectSymbol(row));heading.appendChild(document.createTextNode(tr(row.name)));return section;}

