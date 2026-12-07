const palettes = [
  ["#f3d9b1", "#945e34", "#fff4df"],
  ["#cce8d9", "#2f7861", "#f3fbf5"],
  ["#f3d7e3", "#9d4b75", "#fff5f9"],
  ["#f1d7c6", "#a3563f", "#fff5ed"],
  ["#d9e3ed", "#456783", "#f5f9fd"],
  ["#d7e8ef", "#397e92", "#f4fbfc"],
  ["#e8dcf4", "#7054a0", "#fbf7ff"],
  ["#f2dfad", "#96702d", "#fff9e9"],
  ["#d6e8df", "#41775b", "#f5fbf6"],
  ["#dce4f6", "#4b5f9c", "#f6f8ff"],
  ["#f4d9d2", "#a95345", "#fff6f3"],
  ["#d6e9e9", "#3f7879", "#f4fbfb"],
  ["#e9d8c8", "#87654a", "#fdf8f3"],
  ["#e0e8ce", "#697a43", "#f8faef"],
  ["#ead8e9", "#855f88", "#fcf7fc"],
  ["#d5e5f3", "#3e668f", "#f3f8fd"],
  ["#f0d7b8", "#93632c", "#fff8ec"],
  ["#d9e4d4", "#547553", "#f7fbf4"],
  ["#f0d9df", "#995665", "#fff6f8"],
  ["#d9e5e8", "#4c6e7c", "#f5fafb"],
  ["#e8d8c2", "#866640", "#fcf8f1"],
  ["#d8dced", "#545f8d", "#f7f8fd"],
  ["#e9dfd0", "#7d6a53", "#fbf9f5"],
];

const escapeXml = (value) =>
  String(value).replace(/[<>&'"]/g, (character) => {
    const replacements = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };
    return replacements[character];
  });

function artworkFor(project, index, ink, paper) {
  const text = `${project.title} ${project.summary}`.toLowerCase();
  const cx = 400 + ((index * 37) % 70) - 35;
  const accent = palettes[(index + 7) % palettes.length][1];
  const gold = "#d9aa59";

  if (/puja|spiritual/.test(text)) {
    return `<path d="M240 435h320l-38 62H278z" fill="${gold}"/><path d="M280 432q120-190 240 0z" fill="${ink}"/><path d="M400 190c-48 65-48 99 0 124 48-25 48-59 0-124z" fill="${gold}"/><path d="M400 241c-22 31-20 50 0 62 20-12 22-31 0-62z" fill="#fff3cd"/><circle cx="400" cy="408" r="13" fill="#fff3cd"/><path d="M305 352q-58-53-88 4 38 41 88 4m190-8q58-53 88 4-38 41-88 4" fill="none" stroke="${gold}" stroke-width="14" stroke-linecap="round"/>`;
  }
  if (/tea|ritual/.test(text)) {
    return `<ellipse cx="${cx}" cy="475" rx="195" ry="45" fill="${ink}" opacity=".13"/><path d="M305 245h190l-16 233H321z" rx="24" fill="${paper}" stroke="${ink}" stroke-width="12"/><path d="M305 293h190v53H305z" fill="${ink}"/><path d="M340 386q60-54 120 0-60 73-120 0z" fill="${accent}"/><path d="M400 379q25-53 55-62m-61 59q-27-50-54-56" fill="none" stroke="${paper}" stroke-width="9" stroke-linecap="round"/><path d="M520 327q90 0 64 74h-70" fill="none" stroke="${ink}" stroke-width="13"/><path d="M346 225h108" stroke="${gold}" stroke-width="15" stroke-linecap="round"/>`;
  }
  if (/jewel|diamond|ornament|gem|crystal|bridal|gold/.test(text)) {
    return `<ellipse cx="${cx}" cy="467" rx="188" ry="43" fill="${ink}" opacity=".13"/><path d="M286 279l68-57h92l68 57-114 177z" fill="${paper}" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/><path d="M286 279h228m-160-57 46 57 46-57m-92 57 46 177 46-177" fill="none" stroke="${accent}" stroke-width="9"/><path d="M400 185l-23 27 23 25 23-25z" fill="${gold}"/><circle cx="281" cy="325" r="20" fill="${gold}"/><circle cx="519" cy="325" r="20" fill="${gold}"/><path d="M276 344q18 48 36 0m202 0q18 48 36 0" fill="none" stroke="${gold}" stroke-width="8"/>`;
  }
  if (/event|wedding/.test(text)) {
    return `<path d="M245 484V326q0-155 155-155t155 155v158" fill="${paper}" stroke="${ink}" stroke-width="14"/><path d="M282 484V329q0-118 118-118t118 118v155" fill="none" stroke="${accent}" stroke-width="10"/><path d="M265 485h270" stroke="${gold}" stroke-width="14" stroke-linecap="round"/><circle cx="302" cy="296" r="25" fill="${gold}"/><circle cx="498" cy="296" r="25" fill="${gold}"/><circle cx="400" cy="244" r="30" fill="${accent}"/><path d="M301 298q50 77 99 0m0-52q50 77 99 0" fill="none" stroke="${paper}" stroke-width="7"/>`;
  }
  if (/real estate|apartment|housing|plot|building|architect|construction|interior/.test(text)) {
    return `<path d="M227 484V300l86-72 87 72v184z" fill="${paper}" stroke="${ink}" stroke-width="12"/><path d="M400 484V244l88-73 85 73v240z" fill="${ink}"/><path d="M270 333h35v42h-35zm86 0h35v42h-35zm83-36h34v42h-34zm73 0h34v42h-34zm-73 90h34v42h-34zm73 0h34v42h-34z" fill="${gold}"/><path d="M371 484v-72h58v72" fill="${accent}"/><path d="M208 485h394" stroke="${ink}" stroke-width="14" stroke-linecap="round"/>`;
  }
  if (/flourish|mental health|wellness/.test(text)) {
    return `<circle cx="${cx}" cy="335" r="128" fill="${paper}" stroke="${ink}" stroke-width="10"/><path d="M400 423c-93-57-95-132-33-151 34-10 53 13 59 34 8-22 28-43 60-29 59 26 40 104-86 146z" fill="${accent}"/><path d="M400 393q-4-89-74-116m76 103q29-68 80-77m-79 93q-48-34-91-22" fill="none" stroke="${paper}" stroke-width="10" stroke-linecap="round"/><circle cx="400" cy="197" r="12" fill="${gold}"/><circle cx="260" cy="405" r="10" fill="${gold}"/><circle cx="539" cy="415" r="14" fill="${gold}"/>`;
  }
  if (/food|momo|dumpling|spring roll|restaurant|catering|waffle|dessert/.test(text)) {
    return `<ellipse cx="${cx}" cy="385" rx="180" ry="108" fill="${paper}" stroke="${ink}" stroke-width="13"/><ellipse cx="${cx}" cy="382" rx="132" ry="67" fill="${accent}" opacity=".18"/><path d="M286 374q20-87 67-22 23-74 54-7 34-85 67-8 42-61 61 24-37 80-127 69-87 20-122-56z" fill="${gold}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/><path d="M300 363l36 21m28-52 29 41m31-37 26 41m20-46 27 31" stroke="${paper}" stroke-width="8" stroke-linecap="round"/><path d="M275 508h250" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>`;
  }
  if (/academy|nda|defence/.test(text)) {
    return `<path d="M400 170l153 59v111q0 110-153 173-153-63-153-173V229z" fill="${ink}"/><path d="M400 204l119 46v87q0 83-119 137-119-54-119-137v-87z" fill="${paper}"/><path d="M328 333l72-53 72 53-72 54z" fill="${accent}"/><path d="M352 352v50q48 32 96 0v-50m47-16v60" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="495" cy="408" r="12" fill="${gold}"/>`;
  }
  if (/fragrance|perfume/.test(text)) {
    return `<ellipse cx="${cx}" cy="482" rx="146" ry="35" fill="${ink}" opacity=".15"/><rect x="323" y="264" width="154" height="218" rx="34" fill="${paper}" stroke="${ink}" stroke-width="12"/><path d="M353 264v-38q0-24 24-24h46q24 0 24 24v38" fill="${accent}" stroke="${ink}" stroke-width="10"/><rect x="375" y="178" width="50" height="26" rx="5" fill="${gold}"/><path d="M351 351h98v54h-98z" fill="${accent}"/><path d="M400 360l-15 18 15 18 15-18z" fill="${gold}"/><path d="M337 293q63-29 126 0" fill="none" stroke="#fff" stroke-width="9" opacity=".8"/>`;
  }
  if (/automaven|automation|smart home|marketing|wappx|smm|growth|whatsapp/.test(text)) {
    return `<rect x="287" y="176" width="226" height="330" rx="34" fill="${ink}"/><rect x="304" y="197" width="192" height="287" rx="22" fill="${paper}"/><rect x="329" y="232" width="142" height="83" rx="14" fill="${accent}"/><path d="M345 288l31-31 25 18 34-30" fill="none" stroke="${paper}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="330" y="343" width="63" height="92" rx="11" fill="${gold}"/><rect x="406" y="343" width="65" height="12" rx="6" fill="${ink}" opacity=".75"/><rect x="406" y="368" width="55" height="9" rx="4" fill="${ink}" opacity=".35"/><rect x="406" y="390" width="65" height="9" rx="4" fill="${ink}" opacity=".35"/><circle cx="400" cy="465" r="7" fill="${ink}"/>`;
  }
  if (/battery|automotive|wheel|tyre/.test(text)) {
    return `<path d="M245 390h56l50-80h166l67 80h48q24 0 24 24v55H244v-55q0-24 1-24z" fill="${paper}" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/><path d="M331 382l39-56h131l46 56z" fill="${accent}"/><circle cx="333" cy="466" r="36" fill="${ink}"/><circle cx="333" cy="466" r="15" fill="${gold}"/><circle cx="548" cy="466" r="36" fill="${ink}"/><circle cx="548" cy="466" r="15" fill="${gold}"/><path d="M276 414h42m238 0h41" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>`;
  }
  if (/camera|surveillance|techeye|secure/.test(text)) {
    return `<path d="M281 272h238l53 55-38 138H277l-45-83z" fill="${paper}" stroke="${ink}" stroke-width="13" stroke-linejoin="round"/><path d="M281 272l36-63h105l29 63" fill="${accent}" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/><circle cx="407" cy="371" r="65" fill="${ink}"/><circle cx="407" cy="371" r="42" fill="${accent}"/><circle cx="407" cy="371" r="20" fill="${paper}"/><circle cx="407" cy="371" r="8" fill="${ink}"/><path d="M494 300l33 34" stroke="${gold}" stroke-width="12" stroke-linecap="round"/>`;
  }
  if (/fertility|clinic|medical/.test(text)) {
    return `<circle cx="${cx}" cy="335" r="127" fill="${paper}" stroke="${ink}" stroke-width="11"/><path d="M400 222c-65 0-93 53-67 102 20 38 67 41 67 102 0-61 47-64 67-102 26-49-2-102-67-102z" fill="${accent}"/><path d="M400 294c-31-35-65-5-45 26l45 60 45-60c20-31-14-61-45-26z" fill="${paper}"/><path d="M400 203v-37m-116 84-29-24m261 24 29-24" stroke="${gold}" stroke-width="11" stroke-linecap="round"/>`;
  }
  if (/stationery|office supplies|growmate/.test(text)) {
    return `<path d="M294 247l76-28 89 245-76 28z" fill="${accent}" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/><path d="M294 247l76-28 18 50-76 28z" fill="${gold}"/><path d="M383 492l-10 56-23-51z" fill="${ink}"/><rect x="412" y="245" width="111" height="260" rx="12" fill="${paper}" stroke="${ink}" stroke-width="11"/><path d="M435 305h65m-65 37h65m-65 37h49m-49 37h65" stroke="${accent}" stroke-width="10" stroke-linecap="round"/><path d="M433 214h70" stroke="${gold}" stroke-width="18" stroke-linecap="round"/>`;
  }
  if (/saree|silk|weaveroots|heritage wear/.test(text)) {
    return `<path d="M327 218q73 49 146 0l38 64-49 44 31 155q-93 44-186 0l31-155-49-44z" fill="${accent}" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/><path d="M327 218q73 73 146 0m-165 64 63 44-33 155m171-199-63 44 33 155" fill="none" stroke="${gold}" stroke-width="11"/><path d="M343 293h114m-101 45h87m-96 45h105m-115 45h124" stroke="${paper}" stroke-width="7" opacity=".85"/>`;
  }
  if (/sneaker|streetwear|elepha/.test(text)) {
    return `<path d="M263 401q79 4 113-95l39 20q26 65 96 77 49 8 68 45l-6 34H254q-14-45 9-81z" fill="${paper}" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/><path d="M377 324l51 26m-68-8 51 27m-67-9 49 27m-54-16 43 27" stroke="${accent}" stroke-width="9" stroke-linecap="round"/><path d="M252 466h322" stroke="${gold}" stroke-width="14" stroke-linecap="round"/><path d="M446 350l34-13" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>`;
  }

  return `<rect x="265" y="205" width="270" height="278" rx="36" fill="${paper}" stroke="${ink}" stroke-width="12"/><path d="M315 392q85-163 170 0-85 91-170 0z" fill="${accent}"/><circle cx="400" cy="331" r="48" fill="${gold}"/><path d="M329 439h142" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>`;
}

export function createPortfolioArtwork(project, index) {
  const [background, ink, paper] = palettes[index % palettes.length];
  const accent = palettes[(index + 7) % palettes.length][1];
  const number = String(index + 1).padStart(2, "0");
  const title = escapeXml(project.title);
  const summary = escapeXml(project.summary);
  const label = project.summary.toUpperCase();
  const fontSize = label.length > 25 ? 19 : 23;
  const safeLabel = escapeXml(label);
  const drawing = artworkFor(project, index, ink, paper);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" role="img" aria-labelledby="title description">
  <title id="title">${title} — ${summary}</title>
  <desc id="description">Original illustrated portfolio artwork for ${title}, featuring ${summary}.</desc>
  <defs>
    <linearGradient id="wash" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="${background}"/></linearGradient>
    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7" fill="${ink}" opacity=".12"/></pattern>
  </defs>
  <rect width="800" height="1000" fill="url(#wash)"/>
  <rect width="800" height="690" fill="url(#grid)"/>
  <circle cx="690" cy="122" r="178" fill="${accent}" opacity=".11"/>
  <circle cx="93" cy="568" r="145" fill="${ink}" opacity=".055"/>
  <path d="M0 620q194-52 402 0t398 0v380H0z" fill="${paper}" opacity=".72"/>
  <rect x="48" y="48" width="704" height="600" rx="36" fill="#ffffff" opacity=".45"/>
  <g>${drawing}</g>
  <path d="M62 697h676" stroke="${ink}" stroke-opacity=".18" stroke-width="2"/>
  <text x="64" y="755" fill="${ink}" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="4">DIGITAL SOLUTION  /  ${number}</text>
  <text x="64" y="824" fill="${ink}" font-family="Arial, Helvetica, sans-serif" font-size="49" font-weight="800" letter-spacing="-1">${title}</text>
  <text x="64" y="877" fill="${accent}" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="1.2">${safeLabel}</text>
  <rect x="64" y="923" width="78" height="7" rx="4" fill="${accent}"/>
  <circle cx="717" cy="924" r="22" fill="${ink}"/>
  <path d="M708 924h18m-8-8 8 8-8 8" fill="none" stroke="${paper}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}
