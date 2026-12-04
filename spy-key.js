// Codenames spymaster key: the board's colors are scrambled with the spymaster code before they go in the
// QR link, so someone who scans or peeks at the link without the code only sees meaningless digits.
// Used by game.html (makes the link) and key.html (the spymaster's phone).
const SpyKey = (() => {
    const ROLES = 'RBNX';   // red, blue, neutral, assassin
    const hash = s => {
        let x = 2166136261;
        for (const ch of s) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; }
        return x;
    };
    const shift = (code, i) => hash(code + ':' + i) % 4;
    const check = code => String(hash('check:' + code) % 1000).padStart(3, '0');
    return {
        encode(layout, code) {
            const k = [...layout].map((r, i) => (ROLES.indexOf(r) + shift(code, i)) % 4).join('');
            return { k, c: check(code) };
        },
        decode(k, code) {
            return [...k].map((d, i) => ROLES[(((Number(d) - shift(code, i)) % 4) + 4) % 4]).join('');
        },
        isCode(code, c) { return check(code) === c; },
    };
})();
