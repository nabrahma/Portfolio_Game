// The mascot: a tired frog with headphones. Flat SVG for the loader, TV, player card, magazine and 404.
// A fan drawing in the spirit of Matt Furie's Pepe.
const K = 'stroke="#0d0c0c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const G = '#6d8f5c', L = '#8bab78', D = '#4c6841', LIP = '#a3765b';

const head = `
  <path d="M30 116C20 14 222 14 212 116" fill="none" stroke="#0d0c0c" stroke-width="21"/><path d="M30 116C20 14 222 14 212 116" fill="none" stroke="#d4231d" stroke-width="12"/>
  <path d="M34 130C26 94 36 62 64 52C84 38 108 42 119 56C133 40 166 38 182 56C206 66 216 96 208 132C204 174 170 198 120 198C72 198 40 174 34 130Z" fill="${G}" ${K}/>
  <path d="M70 60C84 48 104 50 113 62C100 58 84 58 70 60ZM130 62C142 48 166 48 180 62C164 56 146 57 130 62Z" fill="${L}"/>
  <path d="M39 140C44 176 78 194 120 194C164 194 198 176 203 140C196 172 160 184 120 184C82 184 48 172 39 140Z" fill="${D}"/>
  <g><path d="M48 100C62 78 100 76 114 96C102 118 64 120 48 100Z" fill="#efece7" ${K}/><path d="M66 96a18 16 0 0 1 36 -4q4 18 -16 22q-20 0 -20 -18Z" fill="#0d0c0c"/><rect x="72" y="95" width="9" height="9" rx="3" fill="#efece7" transform="rotate(-12 76 99)"/><rect x="85" y="101" width="7" height="7" rx="3" fill="#efece7"/>
    <path d="M42 102C52 72 102 66 118 94C98 86 70 90 42 102Z" fill="${G}" ${K}/></g>
  <g><path d="M126 96C142 76 182 78 198 100C184 120 140 118 126 96Z" fill="#efece7" ${K}/><path d="M142 92a18 16 0 0 1 36 4q0 18 -20 18q-20 -4 -16 -22Z" fill="#0d0c0c"/><rect x="150" y="94" width="9" height="9" rx="3" fill="#efece7" transform="rotate(12 154 98)"/><rect x="163" y="101" width="7" height="7" rx="3" fill="#efece7"/>
    <path d="M122 94C138 66 190 72 204 102C176 90 144 86 122 94Z" fill="${G}" ${K}/></g>
  <path d="M58 122q20 10 44 2M140 124q24 8 46 -2" fill="none" stroke="#0d0c0c" stroke-width="3" stroke-linecap="round"/>
  <path d="M42 160C46 146 84 142 120 146C158 142 194 146 202 160C206 170 196 178 178 178C140 172 100 172 64 178C48 178 38 170 42 160Z" fill="${LIP}" ${K}/>
  <path d="M46 163C80 155 162 155 198 163" fill="none" ${K}/>
  <rect x="14" y="98" width="32" height="56" rx="15" fill="#d4231d" ${K}/><rect x="196" y="98" width="32" height="56" rx="15" fill="#d4231d" ${K}/>
  <path d="M20 112v28M222 112v28" stroke="#8a1512" stroke-width="6" stroke-linecap="round"/>`;

/** Head only: viewBox 0 24 242 182. */
export const frogHead = head;

/** Head and shoulders, holding a mug: viewBox 0 20 242 260. */
export const frogSip = `
  <path d="M8 284C10 232 34 202 62 192C100 208 144 208 180 192C208 202 232 232 234 284Z" fill="#2b2929" ${K}/>
  <path d="M96 204q24 8 48 0M104 206v34M138 206v34" fill="none" stroke="#0d0c0c" stroke-width="4" stroke-linecap="round"/>
  ${head}
  <g class="steam" fill="none" stroke="#efece7" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M108 206q-8 -12 0 -22t0 -22"/><path d="M126 204q-8 -12 0 -22t0 -22"/></g>
  <path d="M88 222H148L143 276H93Z" fill="#b4b1ad" ${K}/><ellipse cx="118" cy="222" rx="30" ry="8" fill="#efece7" ${K}/><ellipse cx="118" cy="223" rx="23" ry="5" fill="#1e1d1d"/>
  <path d="M60 284C56 262 64 246 80 240C92 240 100 244 100 250C94 254 100 258 98 262C92 264 96 270 92 274L88 284Z" fill="${G}" ${K}/><path d="M182 284C186 262 176 246 160 240C148 240 138 244 138 250C144 254 138 258 140 262C146 264 142 270 146 274L150 284Z" fill="${G}" ${K}/>`;

/** As an image address, for drawing onto canvas. */
export const frogUrl = (body: string, box: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="968" height="1040">${body}</svg>`)}`;
