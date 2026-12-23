// Guldpengen: ett lejon på en klippa och en örn i präglad relief. Samma teckning i räknaren, i butiken och på mynten i banorna.

// lejonet reser sig mot vänster och ryter, svansen slår upp bakom
const KROPP = 'M62 96 C74 88 92 92 104 100 C118 108 134 104 144 112 C154 120 154 134 147 141 L152 156 C156 159 160 160 160 165 L142 166 C141 160 140 156 137 150 L128 140 C120 140 112 138 104 134 L100 146 L108 160 C112 162 116 164 115 168 L97 168 L94 152 L88 136 C82 132 78 128 74 122 L58 128 L44 140 C45 144 42 148 38 147 L32 136 L48 120 L66 108 L52 110 L36 116 C34 120 28 120 27 115 L30 106 L50 98 Z';
const SVANS = 'M145 115 C166 112 176 96 168 84 C161 74 148 80 152 89 C155 95 163 93 162 88';
const MAN = 'M70 44 C79 38 90 40 94 48 C103 47 109 55 106 63 C114 68 114 79 107 83 C112 92 106 102 97 100 C97 111 85 117 77 109 C71 118 59 113 61 103 C51 103 47 94 53 87 C45 82 46 72 54 70 C49 61 56 52 64 55 C62 49 65 46 70 44 Z';
const HUVUD = 'M72 55 C82 54 89 61 88 71 C87 80 80 85 72 84 L66 92 C60 95 52 93 50 89 L62 82 L52 80 C45 81 41 77 43 72 L50 64 C54 58 63 55 72 55 Z';
// manlockar, ansikte, muskler och tassar ristas in
const RIST = 'M70 48 C78 47 84 50 87 55 M94 53 C98 58 98 63 95 67 M103 72 C104 78 101 82 96 84 M98 93 C95 97 90 98 86 96 M82 107 C78 108 74 105 73 101 M63 98 C59 96 57 93 58 90 M54 78 C52 75 53 72 56 70 M60 59 C61 55 65 52 70 52 M80 90 C86 88 90 83 91 78 M63 66 L70 65 M46 71 L53 71 L56 76 M56 82 L66 82 M108 108 C120 112 124 124 118 136 M140 118 C132 122 130 132 134 142 M92 106 C92 118 88 128 88 134 M31 113 L34 108 M36 143 L41 139 M103 164 L104 168 M148 162 L149 166';
// örnen: utslagna vingar med fingerfjädrar, huvudet mot lejonet
const ORN = 'M128 72 C124 66 116 64 112 66 L106 72 L112 72 L113 76 C116 80 121 81 125 80 L134 88 L130 100 L138 95 L140 104 L146 92 L144 84 C152 80 158 74 162 68 L174 70 L167 63 L178 60 L168 56 L177 49 L165 49 L171 39 L160 42 L162 31 L152 39 L150 30 L143 44 C139 54 137 62 134 68 C133 66 131 66 130 67 L120 52 L122 42 L114 46 L112 36 L107 45 L100 40 L102 50 L94 50 L101 57 L96 61 L108 62 C116 65 122 69 128 72 Z';
const ORNRIST = 'M140 66 C148 58 156 50 160 44 M142 74 C152 68 162 60 170 52 M143 80 C152 77 160 72 166 66 M124 66 C118 56 112 50 106 46 M130 76 C136 80 140 86 140 92';
const KLIPPA = 'M28 164 L46 150 L58 156 L72 146 L84 158 L96 168 L112 168 L126 162 L140 166 L162 165 L174 170 C156 186 128 193 100 193 C72 193 46 184 28 164 Z';

const relief = fyll => `<g transform="translate(1.6 2.2)" fill="#7a4a06" stroke="#7a4a06">${fyll}</g><g transform="translate(-1.1 -1.3)" fill="#fff3b4" stroke="#fff3b4">${fyll}</g><g fill="url(#r)" stroke="url(#r)">${fyll}</g>`;
const form = d => `<path d="${d}" stroke-width="1"/>`;
export const MYNT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="512" height="512">
<defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a6"/><stop offset=".45" stop-color="#e6ac24"/><stop offset="1" stop-color="#a86c08"/></linearGradient>
<radialGradient id="f" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffdf6a"/><stop offset="1" stop-color="#d79a14"/></radialGradient>
<linearGradient id="r" gradientUnits="userSpaceOnUse" x1="50" y1="30" x2="150" y2="190"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#f0bb30"/><stop offset="1" stop-color="#c88c10"/></linearGradient></defs>
<circle cx="100" cy="100" r="99" fill="url(#k)"/><circle cx="100" cy="100" r="91" fill="url(#f)" stroke="#9a6408" stroke-width="2"/>
<circle cx="100" cy="100" r="88" fill="none" stroke="#9a6408" stroke-width="3" stroke-dasharray="0 6.6" stroke-linecap="round"/><circle cx="99.2" cy="99.2" r="88" fill="none" stroke="#fff3b4" stroke-width="1.6" stroke-dasharray="0 6.6" stroke-linecap="round"/>
<g transform="translate(100 102) scale(.7) translate(-103 -106)">${relief(form(KLIPPA) + `<path d="${SVANS}" fill="none" stroke-width="6" stroke-linecap="round"/>` + form(KROPP))}
${relief(form(MAN))}${relief(form(HUVUD))}<g transform="translate(14 -10)">${relief(form(ORN))}</g>
<g fill="none" stroke="#8a5606" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${RIST}"/><path d="${ORNRIST}" transform="translate(14 -10)"/><path d="M46 160 L60 170 L58 178 M84 168 L92 180 L112 182 M140 172 L130 184"/></g>
<circle cx="64" cy="70" r="2.400" fill="#5a3404"/><circle cx="131" cy="60" r="1.800" fill="#5a3404"/><path d="M43 72 L49 67 L51 72 Z" fill="#8a5606"/></g>
<path id="t" d="M100 176 A76 76 0 1 1 100.100 176" fill="none"/>${[['#fff3b4', -.8], ['#7a4a06', .5]].map(([c, d]) => `<text font-family="Georgia,serif" font-weight="700" font-size="13.500" fill="${c}" transform="translate(${d} ${d})"><textPath href="#t" textLength="472" lengthAdjust="spacing">ALMA OCH LUNA • 2027 • GULDPENNING • </textPath></text>`).join('')}
</svg>`;
export const MYNTURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MYNT);
export const MYNTIKON = `<svg viewBox="0 0 200 200"><image href="${MYNTURL}" width="200" height="200"/></svg>`;
// den lilla penningen i text och på knappar
if (typeof document !== 'undefined') document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `i.slant.slant{background:url("${MYNTURL}") center/contain no-repeat;box-shadow:none}` }));
