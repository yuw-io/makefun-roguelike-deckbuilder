// Hand-drawn SVG sprites: one distinct silhouette per foe, plus the cartographer hero.
// Every shape is generated here — no image files, no borrowed art.

function eyes(x1, x2, y, r = 7, color = "#fff6da") {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#1c0f06"/>
          <circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#1c0f06"/>`;
}

const BODIES = {
  imp: (c) => `
    <path d="M100 30 L78 4 L92 44 Z" fill="${c}"/><path d="M140 30 L162 4 L148 44 Z" fill="${c}"/>
    <ellipse cx="120" cy="105" rx="62" ry="78" fill="${c}"/>
    <ellipse cx="120" cy="132" rx="38" ry="46" fill="#ffd9a8" opacity=".85"/>
    <path d="M62 120 Q18 150 30 196 L58 178 Q52 148 74 134 Z" fill="${c}"/>
    <path d="M178 120 Q222 150 210 196 L182 178 Q188 148 166 134 Z" fill="${c}"/>
    <path d="M96 182 L88 224 L112 224 L114 190 Z" fill="${c}"/>
    <path d="M144 182 L152 224 L128 224 L126 190 Z" fill="${c}"/>
    <path d="M176 168 Q228 196 214 232 Q196 204 168 192 Z" fill="${c}"/>
    ${eyes(98, 142, 82, 9)}
    <path d="M96 116 Q120 134 144 116 L136 132 L128 118 L120 134 L112 118 L104 132 Z" fill="#fff6da"/>`,
  husk: (c) => `
    <path d="M70 226 L82 84 Q84 34 120 30 Q156 34 158 84 L170 226 L146 208 L132 228 L118 206 L102 228 L88 208 Z" fill="${c}"/>
    <path d="M82 84 Q120 62 158 84 L154 118 Q120 98 86 118 Z" fill="#8fa5ad"/>
    <ellipse cx="120" cy="86" rx="30" ry="36" fill="#2c3438"/>
    ${eyes(108, 132, 80, 6, "#bfe8ff")}
    <path d="M104 108 Q120 100 136 108" stroke="#bfe8ff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 130 L34 188 L56 198 L84 152 Z" fill="${c}"/>
    <path d="M170 130 L206 188 L184 198 L156 152 Z" fill="${c}"/>
    <path d="M96 150 l10 22 M132 142 l-8 26 M112 182 l14 16" stroke="#7d939d" stroke-width="5" stroke-linecap="round"/>`,
  wraith: (c) => `
    <path d="M120 16 Q176 30 178 104 Q179 168 196 224 L162 198 L146 230 L128 200 L110 232 L94 200 L76 228 L62 196 L44 222 Q60 164 62 104 Q64 30 120 16 Z" fill="${c}" opacity=".92"/>
    <ellipse cx="120" cy="84" rx="36" ry="44" fill="#241640"/>
    ${eyes(106, 134, 76, 7, "#d9c8ff")}
    <ellipse cx="120" cy="112" rx="10" ry="16" fill="#d9c8ff"/>
    <path d="M64 128 Q22 118 14 84 L40 96 Q44 116 68 112 Z" fill="${c}"/>
    <path d="M176 128 Q218 118 226 84 L200 96 Q196 116 172 112 Z" fill="${c}"/>
    <circle cx="88" cy="160" r="5" fill="#d9c8ff" opacity=".7"/><circle cx="150" cy="178" r="4" fill="#d9c8ff" opacity=".7"/>
    <circle cx="124" cy="146" r="3.5" fill="#d9c8ff" opacity=".8"/>`,
  brute: (c) => `
    <ellipse cx="120" cy="140" rx="82" ry="76" fill="${c}"/>
    <path d="M52 108 L24 58 L74 84 Z" fill="#2e6e62"/><path d="M188 108 L216 58 L166 84 Z" fill="#2e6e62"/>
    <path d="M84 74 L104 30 L120 70 L138 28 L154 74 Q120 56 84 74 Z" fill="#e8f2ee"/>
    <ellipse cx="120" cy="118" rx="48" ry="42" fill="#bfe0d4"/>
    ${eyes(100, 140, 108, 8)}
    <path d="M88 146 Q120 162 152 146 L144 164 L132 150 L120 166 L108 150 L96 164 Z" fill="#fff6da"/>
    <ellipse cx="38" cy="168" rx="30" ry="44" fill="${c}"/><ellipse cx="202" cy="168" rx="30" ry="44" fill="${c}"/>
    <path d="M76 210 L70 232 L104 232 L104 212 Z" fill="${c}"/>
    <path d="M164 210 L170 232 L136 232 L136 212 Z" fill="${c}"/>
    <circle cx="70" cy="96" r="10" fill="#e88aa0"/><circle cx="176" cy="88" r="8" fill="#e88aa0"/>
    <circle cx="158" cy="196" r="9" fill="#e88aa0"/>`,
  harpy: (c) => `
    <path d="M84 96 Q16 60 8 8 Q58 26 88 62 Z" fill="${c}"/>
    <path d="M156 96 Q224 60 232 8 Q182 26 152 62 Z" fill="${c}"/>
    <path d="M84 120 Q30 118 12 92 Q52 88 86 100 Z" fill="#b57f2e"/>
    <path d="M156 120 Q210 118 228 92 Q188 88 154 100 Z" fill="#b57f2e"/>
    <ellipse cx="120" cy="140" rx="44" ry="66" fill="${c}"/>
    <ellipse cx="120" cy="156" rx="27" ry="42" fill="#ffe9c4"/>
    <circle cx="120" cy="66" r="34" fill="#f2d5a0"/>
    <path d="M92 44 L104 14 L118 40 L132 12 L144 44 Q120 30 92 44 Z" fill="${c}"/>
    ${eyes(108, 132, 62, 6.5)}
    <path d="M108 78 L132 78 L120 98 Z" fill="#8c5a12"/>
    <path d="M100 204 L92 232 M140 204 L148 232" stroke="#8c5a12" stroke-width="7" stroke-linecap="round"/>
    <path d="M78 232 h30 M132 232 h30" stroke="#8c5a12" stroke-width="6" stroke-linecap="round"/>`,
  cultist: (c) => `
    <path d="M66 230 L78 96 Q82 40 120 34 Q158 40 162 96 L174 230 L148 214 L134 232 L120 212 L104 232 L90 214 Z" fill="${c}"/>
    <path d="M84 92 Q120 66 156 92 L150 128 Q120 108 90 128 Z" fill="#274b7d"/>
    <ellipse cx="120" cy="92" rx="29" ry="35" fill="#12263f"/>
    ${eyes(108, 132, 86, 6, "#a8dcff")}
    <path d="M120 140 m-17 0 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0" fill="none" stroke="#a8dcff" stroke-width="4"/>
    <path d="M120 124 v32 M104 140 h32" stroke="#a8dcff" stroke-width="4"/>
    <path d="M72 138 L30 178 L50 192 L84 158 Z" fill="${c}"/>
    <path d="M168 138 L204 104 L220 122 L182 158 Z" fill="${c}"/>
    <circle cx="212" cy="100" r="13" fill="#a8dcff"/><circle cx="212" cy="100" r="22" fill="#a8dcff" opacity=".25"/>`,
  tortoise: (c) => `
    <path d="M26 196 Q30 92 120 84 Q210 92 214 196 Q120 222 26 196 Z" fill="${c}"/>
    <path d="M52 188 Q58 116 120 108 Q182 116 188 188 Q120 206 52 188 Z" fill="#8c3319"/>
    <path d="M84 118 L120 104 L156 118 L148 160 L120 172 L92 160 Z" fill="#e86a3a"/>
    <path d="M120 104 v68 M84 118 l64 42 M156 118 l-64 42" stroke="#5c1f0c" stroke-width="5"/>
    <path d="M62 140 q14 -10 26 2 M152 140 q14 -10 26 2" stroke="#ffb03a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="66" rx="34" ry="30" fill="#a8b89a"/>
    ${eyes(106, 134, 60, 7)}
    <path d="M104 84 Q120 92 136 84" stroke="#3d4a34" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 198 L34 230 L74 230 L76 204 Z" fill="#a8b89a"/>
    <path d="M200 198 L206 230 L166 230 L164 204 Z" fill="#a8b89a"/>`,
  serpent: (c) => `
    <path d="M52 230 Q40 168 96 158 Q168 146 158 96 Q150 52 196 34 L206 58 Q172 72 178 108 Q186 168 108 184 Q66 192 76 230 Z" fill="${c}"/>
    <path d="M64 214 Q58 178 100 170" stroke="#e6fff6" stroke-width="9" fill="none" opacity=".65" stroke-linecap="round"/>
    <ellipse cx="198" cy="44" rx="30" ry="24" fill="${c}" transform="rotate(-18 198 44)"/>
    <path d="M222 34 L244 26 L228 46 Z" fill="#e6fff6"/>
    ${eyes(192, 210, 38, 6)}
    <path d="M224 56 q16 4 24 -4 M248 52 l8 -8 M248 52 l10 2" stroke="#e04a6a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M96 158 l-16 -26 M128 150 l-8 -30 M156 128 l2 -30" stroke="#e6fff6" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    <circle cx="88" cy="196" r="6" fill="#fff" opacity=".75"/><circle cx="126" cy="184" r="5" fill="#fff" opacity=".75"/>`,
  knight: (c) => `
    <path d="M120 8 Q150 34 138 62 L102 62 Q90 34 120 8 Z" fill="#ffb03a"/>
    <rect x="84" y="58" width="72" height="64" rx="16" fill="#5a6068"/>
    <rect x="96" y="84" width="48" height="9" rx="4" fill="#ffb03a"/>
    <path d="M120 62 v58" stroke="#3a3f46" stroke-width="6"/>
    <path d="M66 226 L76 132 Q80 116 120 114 Q160 116 164 132 L174 226 L142 226 L136 168 L104 168 L98 226 Z" fill="${c}"/>
    <path d="M76 140 h88" stroke="#7d1f12" stroke-width="8"/>
    <circle cx="120" cy="140" r="13" fill="#ffb03a"/>
    <path d="M70 128 L30 96 L44 78 L82 108 Z" fill="#5a6068"/>
    <path d="M26 40 L44 34 L52 104 L34 110 Z" fill="#dfe6ec"/>
    <path d="M170 128 L206 168 L188 186 L156 150 Z" fill="#5a6068"/>
    <path d="M196 150 q34 10 30 52 q-28 16 -52 0 q-6 -38 22 -52 Z" fill="#7d1f12"/>
    <path d="M196 162 q20 8 17 34 q-16 9 -30 0 q-4 -26 13 -34 Z" fill="#ffb03a"/>`,
  drowned: (c) => `
    <path d="M64 230 L76 100 Q80 42 120 36 Q160 42 164 100 L176 230 L150 212 L136 232 L120 210 L102 232 L88 212 Z" fill="${c}"/>
    <ellipse cx="120" cy="88" rx="31" ry="38" fill="#c9d8e8"/>
    ${eyes(108, 132, 82, 6, "#274b7d")}
    <path d="M104 112 q8 8 16 0 q8 -8 16 0" stroke="#274b7d" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M84 52 Q120 30 156 52 L148 70 Q120 54 92 70 Z" fill="#2e4a78"/>
    <path d="M70 140 L24 118 L34 96 L80 116 Z" fill="${c}"/>
    <rect x="8" y="78" width="52" height="40" rx="5" fill="#e8dcc0" transform="rotate(-14 34 98)"/>
    <path d="M16 92 q18 -8 36 2 M16 104 q18 -8 36 2" stroke="#7a5a30" stroke-width="3" fill="none"/>
    <path d="M170 140 L212 176 L194 194 L158 160 Z" fill="${c}"/>
    <path d="M96 168 q24 -14 48 0 M96 192 q24 -14 48 0" stroke="#a8dcff" stroke-width="5" fill="none" opacity=".8"/>`,
  devourer: (c) => `
    <path d="M120 22 Q196 40 202 124 Q206 190 176 232 L150 202 L132 234 L114 204 L94 232 L76 200 L52 228 Q34 182 40 120 Q46 40 120 22 Z" fill="${c}"/>
    <ellipse cx="120" cy="118" rx="58" ry="66" fill="#3d1452"/>
    <circle cx="120" cy="92" r="26" fill="#fff6da"/><circle cx="120" cy="92" r="12" fill="#1c0f06"/>
    <circle cx="124" cy="86" r="4" fill="#fff"/>
    <path d="M72 150 Q120 196 168 150 L156 184 L140 158 L124 188 L108 158 L92 184 Z" fill="#fff6da"/>
    <path d="M46 110 Q4 92 2 48 L34 66 Q36 92 54 96 Z" fill="${c}"/>
    <path d="M194 110 Q236 92 238 48 L206 66 Q204 92 186 96 Z" fill="${c}"/>
    <path d="M70 44 L52 8 L92 32 Z" fill="#7d249c"/><path d="M170 44 L188 8 L148 32 Z" fill="#7d249c"/>
    <circle cx="76" cy="196" r="6" fill="#e8b0ff"/><circle cx="164" cy="202" r="5" fill="#e8b0ff"/>
    <circle cx="120" cy="212" r="4" fill="#e8b0ff"/>`,
};

export function enemySprite(kind, hue, size = 238) {
  const body = (BODIES[kind] || BODIES.imp)(hue);
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" aria-hidden="true">${body}</svg>`;
}

export function heroSprite(size = 238) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" aria-hidden="true">
    <path d="M78 232 L92 118 Q96 96 120 94 Q144 96 148 118 L162 232 L134 232 L128 172 L112 172 L106 232 Z" fill="#2e5e4e"/>
    <path d="M92 118 Q120 132 148 118 L146 146 Q120 158 94 146 Z" fill="#d8a45a"/>
    <circle cx="120" cy="140" r="11" fill="#ffb03a"/>
    <circle cx="120" cy="66" r="34" fill="#f2c79b"/>
    <path d="M78 58 Q84 14 128 12 Q166 16 164 54 Q138 36 108 42 Q88 46 78 58 Z" fill="#7e3f16"/>
    <path d="M70 60 Q120 38 172 60 L167 70 Q120 52 75 70 Z" fill="#5c2d0c"/>
    ${eyes(108, 132, 74, 6)}
    <path d="M108 88 Q120 96 132 88" stroke="#8c5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M94 122 L52 168 L70 186 L104 148 Z" fill="#2e5e4e"/>
    <rect x="18" y="150" width="58" height="44" rx="6" fill="#e8dcc0" transform="rotate(-12 47 172)"/>
    <path d="M28 166 q20 -10 38 0 M28 180 q20 -10 38 0" stroke="#7a5a30" stroke-width="3.5" fill="none"/>
    <path d="M146 122 L190 92 L204 112 L160 146 Z" fill="#2e5e4e"/>
    <path d="M196 96 L228 30 L238 38 L210 108 Z" fill="#dfe6ec"/>
    <path d="M188 108 L212 96 L218 108 L194 120 Z" fill="#d8a45a"/>
    <path d="M84 96 Q60 150 70 210 L92 200 Q86 146 98 108 Z" fill="#b4632a"/>
  </svg>`;
}

export function ridgeSvg() {
  return `<svg width="1280" height="190" viewBox="0 0 1280 190" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 190 L0 128 L150 62 L300 122 L470 38 L640 118 L820 52 L990 126 L1140 70 L1280 124 L1280 190 Z" fill="#241631"/>
    <path d="M0 190 L0 158 L210 104 L420 152 L640 96 L880 150 L1080 108 L1280 152 L1280 190 Z" fill="#180f22"/>
  </svg>`;
}
