// Hand-drawn SVG sprites: one distinct silhouette per foe, plus the cartographer hero.
// Every shape is generated here — no image files, no borrowed art. Each body is shaded
// with its own radial gradient (light from the upper left), rimmed with a soft ink
// outline, and finished with small storytelling details: cracks, feathers, rivets,
// drips, extra eyes. Gradient ids are unique per rendered instance.

let spriteSeq = 0;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function eyes(x1, x2, y, r = 7, color = "#fff6da", glow = "") {
  const halo = glow
    ? `<circle cx="${x1}" cy="${y}" r="${r * 2.1}" fill="${glow}" opacity=".35"/>
       <circle cx="${x2}" cy="${y}" r="${r * 2.1}" fill="${glow}" opacity=".35"/>` : "";
  return `${halo}<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#1c0f06"/>
          <circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#1c0f06"/>
          <circle cx="${x1 - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff"/>
          <circle cx="${x2 - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff"/>`;
}

// soft top-light + ground shade laid over any body, clipped to nothing but kept
// inside the silhouette by using low opacity ellipses near the core
function sheen(cx = 96, cy = 78) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="44" ry="34" fill="#fff" opacity=".08"/>
          <ellipse cx="120" cy="226" rx="70" ry="13" fill="#000" opacity=".15"/>`;
}

const INK = `stroke="rgba(20,8,2,.38)" stroke-width="3" stroke-linejoin="round"`;

const BODIES = {
  imp: (c, g) => `
    <path d="M58 108 Q8 84 4 34 Q44 44 70 78 Q82 94 76 116 Z" fill="${shade(c, -46)}" ${INK}/>
    <path d="M182 108 Q232 84 236 34 Q196 44 170 78 Q158 94 164 116 Z" fill="${shade(c, -46)}" ${INK}/>
    <path d="M40 66 Q56 84 62 104 M200 66 Q184 84 178 104" stroke="${shade(c, -80)}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M100 30 L78 4 L92 44 Z" fill="${shade(c, -30)}" ${INK}/><path d="M140 30 L162 4 L148 44 Z" fill="${shade(c, -30)}" ${INK}/>
    <path d="M92 24 L84 12 M148 24 L156 12" stroke="${shade(c, 60)}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="120" cy="105" rx="62" ry="78" fill="url(#${g})" ${INK}/>
    <ellipse cx="120" cy="134" rx="38" ry="46" fill="#ffd9a8" opacity=".9"/>
    <path d="M94 118 q26 10 52 0 M92 140 q28 11 56 0 M96 162 q24 9 48 0" stroke="#d99a5e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M62 120 Q18 150 30 196 L58 178 Q52 148 74 134 Z" fill="url(#${g})" ${INK}/>
    <path d="M178 120 Q222 150 210 196 L182 178 Q188 148 166 134 Z" fill="url(#${g})" ${INK}/>
    <path d="M34 192 l-8 14 M46 184 l-4 15 M206 192 l8 14 M194 184 l4 15" stroke="${shade(c, -40)}" stroke-width="5" stroke-linecap="round"/>
    <path d="M96 182 L88 224 L112 224 L114 190 Z" fill="url(#${g})" ${INK}/>
    <path d="M144 182 L152 224 L128 224 L126 190 Z" fill="url(#${g})" ${INK}/>
    <path d="M84 226 h32 M124 226 h32" stroke="${shade(c, -50)}" stroke-width="7" stroke-linecap="round"/>
    <path d="M176 168 Q232 198 216 236 Q210 214 192 202 L214 204 Q196 186 168 192 Z" fill="${shade(c, -24)}" ${INK}/>
    ${eyes(98, 142, 82, 9, "#fff6da", "#ffb03a")}
    <path d="M84 64 Q98 54 112 62 M128 62 Q142 54 156 64" stroke="${shade(c, -70)}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M96 116 Q120 134 144 116 L136 132 L128 118 L120 134 L112 118 L104 132 Z" fill="#fff6da"/>
    <circle cx="80" cy="104" r="8" fill="#ff9a7a" opacity=".55"/><circle cx="160" cy="104" r="8" fill="#ff9a7a" opacity=".55"/>
    ${sheen(94, 70)}`,
  husk: (c, g) => `
    <path d="M70 226 L82 84 Q84 34 120 30 Q156 34 158 84 L170 226 L146 208 L132 228 L118 206 L102 228 L88 208 Z" fill="url(#${g})" ${INK}/>
    <path d="M84 96 L92 200 M156 96 L148 200" stroke="${shade(c, -44)}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <path d="M82 84 Q120 62 158 84 L154 118 Q120 98 86 118 Z" fill="#8fa5ad" ${INK}/>
    <path d="M88 78 Q120 60 152 78" stroke="#c7d8de" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="86" rx="30" ry="36" fill="#20282c"/>
    ${eyes(108, 132, 80, 6, "#bfe8ff", "#7fc4e8")}
    <path d="M104 108 Q120 100 136 108" stroke="#bfe8ff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 130 L34 188 L56 198 L84 152 Z" fill="url(#${g})" ${INK}/>
    <path d="M170 130 L206 188 L184 198 L156 152 Z" fill="url(#${g})" ${INK}/>
    <path d="M38 192 l-6 16 M50 196 l0 16 M202 192 l6 16 M190 196 l0 16" stroke="${shade(c, -36)}" stroke-width="5" stroke-linecap="round"/>
    <path d="M96 150 l10 22 M132 142 l-8 26 M112 182 l14 16" stroke="#7d939d" stroke-width="5" stroke-linecap="round"/>
    <path d="M104 128 l6 14 l-8 10 M140 168 l-10 12 l6 12" stroke="#bfe8ff" stroke-width="3.5" fill="none" opacity=".75" stroke-linecap="round"/>
    <circle cx="120" cy="156" r="7" fill="#bfe8ff" opacity=".9"/><circle cx="120" cy="156" r="15" fill="#bfe8ff" opacity=".22"/>
    ${sheen(98, 66)}`,
  wraith: (c, g) => `
    <circle cx="120" cy="118" r="104" fill="${shade(c, 30)}" opacity=".14"/>
    <path d="M120 16 Q176 30 178 104 Q179 168 196 224 L162 198 L146 230 L128 200 L110 232 L94 200 L76 228 L62 196 L44 222 Q60 164 62 104 Q64 30 120 16 Z" fill="url(#${g})" opacity=".95" ${INK}/>
    <path d="M84 60 Q74 130 84 196 M156 60 Q166 130 156 196" stroke="${shade(c, 66)}" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>
    <ellipse cx="120" cy="84" rx="36" ry="44" fill="#1c0f33"/>
    ${eyes(106, 134, 76, 7, "#d9c8ff", "#a678ff")}
    <ellipse cx="120" cy="112" rx="10" ry="16" fill="#d9c8ff"/>
    <path d="M64 128 Q22 118 14 84 L40 96 Q44 116 68 112 Z" fill="url(#${g})" ${INK}/>
    <path d="M176 128 Q218 118 226 84 L200 96 Q196 116 172 112 Z" fill="url(#${g})" ${INK}/>
    <path d="M20 92 l-10 -12 M30 102 l-14 -6 M220 92 l10 -12 M210 102 l14 -6" stroke="${shade(c, 40)}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="160" r="5" fill="#d9c8ff" opacity=".8"/><circle cx="150" cy="178" r="4" fill="#d9c8ff" opacity=".8"/>
    <circle cx="124" cy="146" r="3.5" fill="#d9c8ff" opacity=".9"/>
    <path d="M96 186 q6 -12 12 0 q6 12 12 0 q6 -12 12 0" stroke="#d9c8ff" stroke-width="3.5" fill="none" opacity=".6" stroke-linecap="round"/>
    ${sheen(96, 62)}`,
  brute: (c, g) => `
    <ellipse cx="120" cy="140" rx="82" ry="76" fill="url(#${g})" ${INK}/>
    <path d="M52 108 L24 58 L74 84 Z" fill="#2e6e62" ${INK}/><path d="M188 108 L216 58 L166 84 Z" fill="#2e6e62" ${INK}/>
    <path d="M84 74 L104 30 L120 70 L138 28 L154 74 Q120 56 84 74 Z" fill="#e8f2ee" ${INK}/>
    <path d="M104 44 L112 66 M138 42 L130 66" stroke="#9fc4b8" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="120" cy="118" rx="48" ry="42" fill="#bfe0d4"/>
    ${eyes(100, 140, 108, 8)}
    <path d="M82 92 Q100 82 114 90 M126 90 Q140 82 158 92" stroke="${shade(c, -60)}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M88 146 Q120 162 152 146 L144 164 L132 150 L120 166 L108 150 L96 164 Z" fill="#fff6da"/>
    <ellipse cx="38" cy="168" rx="30" ry="44" fill="url(#${g})" ${INK}/><ellipse cx="202" cy="168" rx="30" ry="44" fill="url(#${g})" ${INK}/>
    <path d="M22 202 q16 12 32 0 M186 202 q16 12 32 0" stroke="${shade(c, -52)}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 210 L70 232 L104 232 L104 212 Z" fill="url(#${g})" ${INK}/>
    <path d="M164 210 L170 232 L136 232 L136 212 Z" fill="url(#${g})" ${INK}/>
    <path d="M74 232 l-6 6 M92 232 l0 7 M148 232 l0 7 M166 232 l6 6" stroke="#e8f2ee" stroke-width="5" stroke-linecap="round"/>
    <circle cx="70" cy="96" r="10" fill="#e88aa0"/><circle cx="176" cy="88" r="8" fill="#e88aa0"/>
    <circle cx="158" cy="196" r="9" fill="#e88aa0"/><circle cx="84" cy="188" r="7" fill="#e88aa0" opacity=".8"/>
    <path d="M58 150 q10 6 8 18 M182 146 q-10 8 -6 20" stroke="${shade(c, -46)}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${sheen(90, 92)}`,
  harpy: (c, g) => `
    <path d="M84 96 Q16 60 8 8 Q58 26 88 62 Z" fill="url(#${g})" ${INK}/>
    <path d="M156 96 Q224 60 232 8 Q182 26 152 62 Z" fill="url(#${g})" ${INK}/>
    <path d="M30 44 Q58 62 78 88 M210 44 Q182 62 162 88 M22 70 Q50 84 72 102 M218 70 Q190 84 168 102" stroke="${shade(c, -58)}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M84 120 Q30 118 12 92 Q52 88 86 100 Z" fill="#b57f2e" ${INK}/>
    <path d="M156 120 Q210 118 228 92 Q188 88 154 100 Z" fill="#b57f2e" ${INK}/>
    <ellipse cx="120" cy="140" rx="44" ry="66" fill="url(#${g})" ${INK}/>
    <ellipse cx="120" cy="156" rx="27" ry="42" fill="#ffe9c4"/>
    <path d="M102 132 q18 10 36 0 M100 152 q20 11 40 0 M104 172 q16 9 32 0" stroke="#d9a95e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M96 196 L84 232 L104 224 L112 236 L120 222 L128 236 L136 224 L156 232 L144 196 Q120 208 96 196 Z" fill="${shade(c, -30)}" ${INK}/>
    <circle cx="120" cy="66" r="34" fill="#f2d5a0" ${INK}/>
    <path d="M92 44 L104 14 L118 40 L132 12 L144 44 Q120 30 92 44 Z" fill="url(#${g})" ${INK}/>
    ${eyes(108, 132, 62, 6.5, "#fff6da", "#ffb03a")}
    <path d="M94 52 Q106 44 116 50 M124 50 Q134 44 146 52" stroke="#8c5a12" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M108 78 L132 78 L120 98 Z" fill="#8c5a12" ${INK}/>
    <path d="M112 80 L120 92 L128 80" stroke="#5c3a08" stroke-width="3" fill="none"/>
    <circle cx="94" cy="76" r="7" fill="#f2a97e" opacity=".6"/><circle cx="146" cy="76" r="7" fill="#f2a97e" opacity=".6"/>
    ${sheen(100, 118)}`,
  cultist: (c, g) => `
    <path d="M66 230 L78 96 Q82 40 120 34 Q158 40 162 96 L174 230 L148 214 L134 232 L120 212 L104 232 L90 214 Z" fill="url(#${g})" ${INK}/>
    <path d="M86 110 L92 206 M154 110 L148 206" stroke="${shade(c, -42)}" stroke-width="5" opacity=".75" stroke-linecap="round"/>
    <path d="M74 216 l14 -10 l12 12 l14 -12 l12 12 l14 -12 l12 10" stroke="#d8a45a" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M84 92 Q120 66 156 92 L150 128 Q120 108 90 128 Z" fill="#274b7d" ${INK}/>
    <path d="M90 84 Q120 64 150 84" stroke="#d8a45a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="92" rx="29" ry="35" fill="#0e1e33"/>
    ${eyes(108, 132, 86, 6, "#a8dcff", "#5ab0e8")}
    <path d="M106 112 Q120 120 134 112" stroke="#a8dcff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="120" cy="152" r="21" fill="none" stroke="#d8a45a" stroke-width="4"/>
    <path d="M120 136 v32 M104 152 h32 M109 141 l22 22 M131 141 l-22 22" stroke="#a8dcff" stroke-width="3.5"/>
    <circle cx="120" cy="152" r="5" fill="#a8dcff"/>
    <path d="M98 128 q22 12 44 0" stroke="#d8a45a" stroke-width="4" fill="none"/>
    <circle cx="104" cy="134" r="4" fill="#d8a45a"/><circle cx="120" cy="138" r="4" fill="#d8a45a"/><circle cx="136" cy="134" r="4" fill="#d8a45a"/>
    <path d="M72 138 L30 178 L50 192 L84 158 Z" fill="url(#${g})" ${INK}/>
    <path d="M168 138 L204 104 L220 122 L182 158 Z" fill="url(#${g})" ${INK}/>
    <circle cx="212" cy="100" r="13" fill="#a8dcff"/><circle cx="212" cy="100" r="23" fill="#a8dcff" opacity=".25"/>
    <circle cx="207" cy="95" r="4" fill="#fff"/>
    ${sheen(98, 70)}`,
  tortoise: (c, g) => `
    <path d="M26 196 Q30 92 120 84 Q210 92 214 196 Q120 222 26 196 Z" fill="url(#${g})" ${INK}/>
    <path d="M52 188 Q58 116 120 108 Q182 116 188 188 Q120 206 52 188 Z" fill="#8c3319" ${INK}/>
    <path d="M84 118 L120 104 L156 118 L148 160 L120 172 L92 160 Z" fill="#e86a3a" ${INK}/>
    <path d="M120 104 v68 M84 118 l64 42 M156 118 l-64 42" stroke="#5c1f0c" stroke-width="5"/>
    <path d="M62 140 q14 -10 26 2 M152 140 q14 -10 26 2" stroke="#ffb03a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M74 176 q10 -14 24 -12 M142 164 q14 -2 24 12 M104 188 q16 -8 32 0" stroke="#ffb03a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>
    <circle cx="120" cy="138" r="9" fill="#ffd76a"/><circle cx="120" cy="138" r="18" fill="#ffb03a" opacity=".3"/>
    <path d="M44 150 l14 8 M196 150 l-14 8" stroke="#5c1f0c" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="120" cy="66" rx="34" ry="30" fill="#a8b89a" ${INK}/>
    <path d="M92 52 Q120 36 148 52" stroke="#7d8f6e" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eyes(106, 134, 60, 7)}
    <path d="M96 46 Q106 40 114 44 M126 44 Q134 40 144 46" stroke="#3d4a34" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M104 84 Q120 92 136 84" stroke="#3d4a34" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="94" cy="76" r="6" fill="#e8a87a" opacity=".6"/><circle cx="146" cy="76" r="6" fill="#e8a87a" opacity=".6"/>
    <path d="M40 198 L34 230 L74 230 L76 204 Z" fill="#a8b89a" ${INK}/>
    <path d="M200 198 L206 230 L166 230 L164 204 Z" fill="#a8b89a" ${INK}/>
    <path d="M44 230 l-4 6 M60 230 l0 7 M180 230 l0 7 M196 230 l4 6" stroke="#e8f2ee" stroke-width="5" stroke-linecap="round"/>
    ${sheen(88, 116)}`,
  serpent: (c, g) => `
    <path d="M52 230 Q40 168 96 158 Q168 146 158 96 Q150 52 196 34 L206 58 Q172 72 178 108 Q186 168 108 184 Q66 192 76 230 Z" fill="url(#${g})" ${INK}/>
    <path d="M64 214 Q58 178 100 170" stroke="#e6fff6" stroke-width="9" fill="none" opacity=".65" stroke-linecap="round"/>
    <path d="M84 196 q12 8 26 4 M104 176 q14 4 28 -2 M140 158 q14 -6 20 -20 M164 128 q6 -14 2 -28" stroke="${shade(c, -48)}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M96 158 l-16 -26 M128 150 l-8 -30 M156 128 l2 -30" stroke="#e6fff6" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    <path d="M80 132 l-18 -14 M120 120 l-10 -22 M158 98 l0 -24" stroke="${shade(c, 44)}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="198" cy="44" rx="30" ry="24" fill="url(#${g})" transform="rotate(-18 198 44)" ${INK}/>
    <path d="M222 34 L244 26 L228 46 Z" fill="#e6fff6" ${INK}/>
    <path d="M216 52 L232 56 L220 64 Z" fill="#e6fff6"/>
    ${eyes(192, 210, 38, 6, "#fff6da", "#7ae8c4")}
    <path d="M182 26 Q192 18 202 24" stroke="${shade(c, -56)}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M224 56 q16 4 24 -4 M248 52 l8 -8 M248 52 l10 2" stroke="#e04a6a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="196" r="6" fill="#fff" opacity=".8"/><circle cx="126" cy="184" r="5" fill="#fff" opacity=".8"/>
    <circle cx="106" cy="212" r="4" fill="#fff" opacity=".6"/>
    ${sheen(92, 150)}`,
  knight: (c, g) => `
    <path d="M70 128 L30 96 L44 78 L82 108 Z" fill="#5a6068" ${INK}/>
    <path d="M26 40 L44 34 L52 104 L34 110 Z" fill="#dfe6ec" ${INK}/>
    <path d="M35 44 L43 100" stroke="#9fb2c4" stroke-width="4" stroke-linecap="round"/>
    <path d="M120 8 Q150 34 138 62 L102 62 Q90 34 120 8 Z" fill="#ffb03a" ${INK}/>
    <path d="M120 16 Q136 36 130 58 M120 16 Q104 36 110 58" stroke="#d97e14" stroke-width="4" fill="none"/>
    <rect x="84" y="58" width="72" height="64" rx="16" fill="#5a6068" ${INK}/>
    <path d="M90 66 h60" stroke="#aeb9c4" stroke-width="5" stroke-linecap="round"/>
    <rect x="96" y="84" width="48" height="9" rx="4" fill="#ffb03a"/>
    <circle cx="108" cy="88" r="3.5" fill="#571f04"/><circle cx="132" cy="88" r="3.5" fill="#571f04"/>
    <path d="M104 104 h32 M104 112 h32" stroke="#3a3f46" stroke-width="4" stroke-linecap="round"/>
    <path d="M120 62 v58" stroke="#3a3f46" stroke-width="6"/>
    <circle cx="94" cy="70" r="3.5" fill="#dfe6ec"/><circle cx="146" cy="70" r="3.5" fill="#dfe6ec"/>
    <path d="M66 226 L76 132 Q80 116 120 114 Q160 116 164 132 L174 226 L142 226 L136 168 L104 168 L98 226 Z" fill="url(#${g})" ${INK}/>
    <path d="M84 150 L90 220 M156 150 L150 220" stroke="${shade(c, -46)}" stroke-width="5" opacity=".8"/>
    <path d="M76 140 h88" stroke="#7d1f12" stroke-width="8"/>
    <circle cx="120" cy="140" r="13" fill="#ffb03a" ${INK}/>
    <path d="M120 131 v18 M111 140 h18" stroke="#8c3d08" stroke-width="3.5"/>
    <path d="M104 176 h32" stroke="#d8a45a" stroke-width="6" stroke-linecap="round"/>
    <path d="M170 128 L206 168 L188 186 L156 150 Z" fill="#5a6068" ${INK}/>
    <path d="M196 150 q34 10 30 52 q-28 16 -52 0 q-6 -38 22 -52 Z" fill="#7d1f12" ${INK}/>
    <path d="M196 162 q20 8 17 34 q-16 9 -30 0 q-4 -26 13 -34 Z" fill="#ffb03a"/>
    <path d="M196 170 q10 4 8 18 q-8 5 -15 0 q-2 -13 7 -18 Z" fill="#7d1f12"/>
    ${sheen(96, 130)}`,
  drowned: (c, g) => `
    <path d="M64 230 L76 100 Q80 42 120 36 Q160 42 164 100 L176 230 L150 212 L136 232 L120 210 L102 232 L88 212 Z" fill="url(#${g})" ${INK}/>
    <path d="M86 112 L92 204 M154 112 L148 204" stroke="${shade(c, -40)}" stroke-width="5" opacity=".8"/>
    <path d="M92 150 q-6 22 2 40 M148 150 q6 22 -2 40" stroke="#3f7d5e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="120" cy="88" rx="31" ry="38" fill="#c9d8e8" ${INK}/>
    ${eyes(108, 132, 82, 6, "#274b7d", "#7fb6e8")}
    <path d="M96 66 Q108 58 116 64 M124 64 Q132 58 144 66" stroke="#5a7a9c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M104 112 q8 8 16 0 q8 -8 16 0" stroke="#274b7d" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M84 52 Q120 30 156 52 L148 70 Q120 54 92 70 Z" fill="#2e4a78" ${INK}/>
    <path d="M92 44 q-4 18 2 30 M148 44 q4 18 -2 30" stroke="#3f7d5e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M70 140 L24 118 L34 96 L80 116 Z" fill="url(#${g})" ${INK}/>
    <rect x="8" y="78" width="52" height="40" rx="5" fill="#e8dcc0" transform="rotate(-14 34 98)" ${INK}/>
    <path d="M16 92 q18 -8 36 2 M16 104 q18 -8 36 2" stroke="#7a5a30" stroke-width="3" fill="none"/>
    <path d="M170 140 L212 176 L194 194 L158 160 Z" fill="url(#${g})" ${INK}/>
    <path d="M96 168 q24 -14 48 0 M96 192 q24 -14 48 0" stroke="#a8dcff" stroke-width="5" fill="none" opacity=".85"/>
    <path d="M104 208 q4 10 0 16 M136 208 q-4 10 0 16" stroke="#a8dcff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    ${sheen(98, 74)}`,
  devourer: (c, g) => `
    <circle cx="120" cy="122" r="108" fill="#7d249c" opacity=".16"/>
    <circle cx="120" cy="122" r="92" fill="none" stroke="#e8b0ff" stroke-width="2.5" stroke-dasharray="4 10" opacity=".5"/>
    <path d="M70 44 L52 8 L92 32 Z" fill="#7d249c" ${INK}/><path d="M170 44 L188 8 L148 32 Z" fill="#7d249c" ${INK}/>
    <path d="M120 22 Q196 40 202 124 Q206 190 176 232 L150 202 L132 234 L114 204 L94 232 L76 200 L52 228 Q34 182 40 120 Q46 40 120 22 Z" fill="url(#${g})" ${INK}/>
    <path d="M66 70 Q56 140 68 200 M174 70 Q184 140 172 200" stroke="${shade(c, 58)}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
    <ellipse cx="120" cy="118" rx="58" ry="66" fill="#3d1452"/>
    <circle cx="120" cy="92" r="27" fill="#fff6da"/><circle cx="120" cy="92" r="12" fill="#1c0f06"/>
    <circle cx="124" cy="86" r="4.5" fill="#fff"/>
    <path d="M93 92 h-14 M147 92 h14 M120 65 v-12" stroke="#e8b0ff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <circle cx="72" cy="74" r="10" fill="#fff6da"/><circle cx="72" cy="74" r="4.5" fill="#1c0f06"/>
    <circle cx="168" cy="74" r="10" fill="#fff6da"/><circle cx="168" cy="74" r="4.5" fill="#1c0f06"/>
    <circle cx="60" cy="128" r="7" fill="#fff6da"/><circle cx="60" cy="128" r="3" fill="#1c0f06"/>
    <circle cx="180" cy="128" r="7" fill="#fff6da"/><circle cx="180" cy="128" r="3" fill="#1c0f06"/>
    <path d="M72 150 Q120 196 168 150 L156 184 L140 158 L124 188 L108 158 L92 184 Z" fill="#fff6da"/>
    <path d="M84 162 L96 178 L108 164 L120 180 L132 164 L144 178 L156 162" stroke="#c9a8d8" stroke-width="3.5" fill="none"/>
    <path d="M46 110 Q4 92 2 48 L34 66 Q36 92 54 96 Z" fill="url(#${g})" ${INK}/>
    <path d="M194 110 Q236 92 238 48 L206 66 Q204 92 186 96 Z" fill="url(#${g})" ${INK}/>
    <path d="M8 56 l-6 -14 M22 64 l-2 -15 M232 56 l6 -14 M218 64 l2 -15" stroke="${shade(c, 36)}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="76" cy="196" r="6" fill="#e8b0ff"/><circle cx="164" cy="202" r="5" fill="#e8b0ff"/>
    <circle cx="120" cy="212" r="4" fill="#e8b0ff"/>
    ${sheen(92, 66)}`,
};

export function enemySprite(kind, hue, size = 238) {
  const g = `body-${kind}-${++spriteSeq}`;
  const body = (BODIES[kind] || BODIES.imp)(hue, g);
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="38%" cy="26%" r="85%">
      <stop offset="0%" stop-color="${shade(hue, 52)}"/>
      <stop offset="55%" stop-color="${hue}"/>
      <stop offset="100%" stop-color="${shade(hue, -52)}"/>
    </radialGradient></defs>${body}</svg>`;
}

export function heroSprite(size = 238) {
  const g = `hero-${++spriteSeq}`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="38%" cy="24%" r="88%">
      <stop offset="0%" stop-color="#4a8a70"/><stop offset="55%" stop-color="#2e5e4e"/>
      <stop offset="100%" stop-color="#17382c"/>
    </radialGradient></defs>
    <path d="M84 96 Q52 152 62 216 L92 204 Q84 148 98 108 Z" fill="#b4632a" ${INK}/>
    <path d="M74 140 Q68 176 74 204" stroke="#7e3f16" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M78 232 L92 118 Q96 96 120 94 Q144 96 148 118 L162 232 L134 232 L128 172 L112 172 L106 232 Z" fill="url(#${g})" ${INK}/>
    <path d="M104 150 L100 226 M136 150 L140 226" stroke="#17382c" stroke-width="5" opacity=".8"/>
    <path d="M92 118 Q120 132 148 118 L146 146 Q120 158 94 146 Z" fill="#d8a45a" ${INK}/>
    <circle cx="120" cy="140" r="11" fill="#ffb03a" ${INK}/>
    <path d="M120 132 v16 M112 140 h16 M115 134 l10 12 M125 134 l-10 12" stroke="#8c3d08" stroke-width="2.6"/>
    <rect x="96" y="160" width="48" height="12" rx="5" fill="#5c2d0c"/>
    <rect x="112" y="159" width="16" height="14" rx="3" fill="#d8a45a"/>
    <path d="M132 172 h22 l-3 24 h-16 Z" fill="#7e3f16" ${INK}/>
    <path d="M132 180 h21" stroke="#d8a45a" stroke-width="3.5"/>
    <circle cx="120" cy="66" r="34" fill="#f2c79b" ${INK}/>
    <path d="M78 58 Q84 14 128 12 Q166 16 164 54 Q138 36 108 42 Q88 46 78 58 Z" fill="#7e3f16" ${INK}/>
    <path d="M96 26 Q118 16 142 26 M90 40 Q116 28 150 40" stroke="#a85e28" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 60 Q120 38 172 60 L167 70 Q120 52 75 70 Z" fill="#5c2d0c" ${INK}/>
    <circle cx="158" cy="56" r="7" fill="#ffb03a"/><circle cx="158" cy="56" r="13" fill="#ffb03a" opacity=".28"/>
    ${eyes(108, 132, 74, 6)}
    <path d="M98 62 Q108 56 116 60 M124 60 Q132 56 142 62" stroke="#7e3f16" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M108 88 Q120 96 132 88" stroke="#8c5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="96" cy="84" r="6" fill="#f2a97e" opacity=".65"/><circle cx="144" cy="84" r="6" fill="#f2a97e" opacity=".65"/>
    <path d="M94 122 L52 168 L70 186 L104 148 Z" fill="url(#${g})" ${INK}/>
    <rect x="14" y="146" width="62" height="48" rx="6" fill="#e8dcc0" transform="rotate(-12 45 170)" ${INK}/>
    <path d="M24 162 q20 -10 40 0 M24 176 q20 -10 40 0" stroke="#7a5a30" stroke-width="3.5" fill="none"/>
    <path d="M30 186 q12 -16 26 -18" stroke="#b4632a" stroke-width="3.5" fill="none" stroke-dasharray="5 4"/>
    <circle cx="58" cy="166" r="4" fill="#c62f1d"/>
    <path d="M146 122 L190 92 L204 112 L160 146 Z" fill="url(#${g})" ${INK}/>
    <path d="M196 96 L228 30 L238 38 L210 108 Z" fill="#dfe6ec" ${INK}/>
    <path d="M210 92 L230 44" stroke="#9fb2c4" stroke-width="4" stroke-linecap="round"/>
    <path d="M188 108 L212 96 L218 108 L194 120 Z" fill="#d8a45a" ${INK}/>
    <path d="M88 232 h24 M128 232 h24" stroke="#3a2110" stroke-width="9" stroke-linecap="round"/>
    ${sheen(96, 60)}
  </svg>`;
}

export function ridgeSvg() {
  const stars = [[90, 26], [240, 14], [410, 34], [560, 18], [720, 30], [880, 12],
    [1030, 28], [1180, 18], [330, 52], [640, 48], [960, 54], [150, 58]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffe9c4" opacity=".75"/>`).join("");
  return `<svg width="1280" height="190" viewBox="0 0 1280 190" preserveAspectRatio="none" aria-hidden="true">
    ${stars}
    <circle cx="622" cy="42" r="25" fill="#ffdfae" opacity=".92"/>
    <circle cx="622" cy="42" r="40" fill="#ffdfae" opacity=".15"/>
    <circle cx="612" cy="34" r="5" fill="#e8cfa3" opacity=".8"/><circle cx="632" cy="52" r="3.5" fill="#e8cfa3" opacity=".8"/>
    <path d="M0 190 L0 128 L150 62 L300 122 L470 38 L640 118 L820 52 L990 126 L1140 70 L1280 124 L1280 190 Z" fill="#2c1c3d"/>
    <path d="M150 62 L186 84 L150 96 L118 82 Z M470 38 L512 62 L470 76 L432 60 Z M820 52 L858 74 L820 86 L786 72 Z" fill="#4a3263" opacity=".8"/>
    <path d="M0 190 L0 158 L210 104 L420 152 L640 96 L880 150 L1080 108 L1280 152 L1280 190 Z" fill="#1a1026"/>
    <path d="M210 104 L244 124 L210 134 L180 122 Z M640 96 L678 118 L640 128 L606 116 Z" fill="#33204a" opacity=".85"/>
    <path d="M300 168 q30 -8 58 2 M760 176 q34 -8 64 2 M1040 166 q28 -7 54 2" stroke="#ff7a2e" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>
  </svg>`;
}
