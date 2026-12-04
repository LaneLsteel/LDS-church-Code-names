// Scripture Sketch: starter drawings (Restoration), phrases (Reformed Egyptian), and drawing helpers.
// Drawings live in a 1000 x 1000 box. A stroke is { c: color, w: width, p: [x1, y1, x2, y2, ...] }.

(function () {
    const INK = '#1f2937', W = 9;
    const S = pts => ({ c: INK, w: W, p: pts.flat().map(Math.round) });
    const line = (...xy) => S(xy);
    const poly = (pts, closed) => S(closed ? pts.concat([pts[0]]) : pts);
    const rect = (x1, y1, x2, y2) => poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], true);
    function arc(cx, cy, rx, ry, a0, a1, steps) {
        const n = steps || Math.max(12, Math.round(Math.abs(a1 - a0) / 8)), pts = [];
        for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
        return S(pts);
    }
    const circle = (cx, cy, r) => arc(cx, cy, r, r, 0, 360);
    function curve(p0, p1, p2) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return S(pts); }
    function wave(x1, x2, y, amp, period) { const pts = []; for (let x = x1; x <= x2; x += 10) pts.push([x, y + amp * Math.sin((x - x1) / period * 2 * Math.PI)]); return S(pts); }
    function star(cx, cy, R, r, n) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = (i * 180 / n - 90) * Math.PI / 180, rad = i % 2 ? r : R; pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); } return poly(pts, true); }
    const cloud = (cx, cy, s) => [arc(cx - 60 * s, cy, 50 * s, 40 * s, 90, 270), arc(cx, cy - 25 * s, 65 * s, 55 * s, 180, 360), arc(cx + 65 * s, cy, 50 * s, 40 * s, 270, 450), line(cx - 60 * s, cy + 40 * s, cx + 65 * s, cy + 40 * s)];
    const rays = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return line(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); });

    const DRAWINGS = [
        { id: 'ark', label: "Noah's Ark", answer: "Noah's Ark / Ark / Noahs Ark", ref: 'Genesis 6-8', make: () => [
            poly([[120, 600], [880, 600], [800, 760], [200, 760]], true), line(165, 655, 835, 655), line(190, 708, 810, 708),
            rect(320, 450, 680, 600), poly([[290, 450], [500, 330], [710, 450]]), rect(470, 490, 530, 550),
            wave(60, 940, 815, 18, 120), wave(60, 940, 875, 18, 120)] },
        { id: 'bush', label: 'The Burning Bush', answer: 'Burning Bush / Bush on fire / Fire bush', ref: 'Exodus 3:2', make: () => [
            circle(380, 720, 105), circle(520, 690, 125), circle(650, 735, 95), line(150, 850, 850, 850), line(500, 850, 500, 810),
            poly([[350, 640], [330, 520], [380, 560], [400, 420], [450, 520], [500, 330], [550, 500], [590, 410], [620, 540], [660, 480], [650, 640]]),
            poly([[440, 640], [450, 560], [490, 600], [510, 500], [540, 600], [570, 560], [570, 640]])] },
        { id: 'babel', label: 'The Tower of Babel', answer: 'Tower of Babel / Babel / Tower', ref: 'Genesis 11', make: () => [
            rect(200, 780, 800, 880), rect(250, 680, 750, 780), rect(300, 580, 700, 680), rect(350, 480, 650, 580), rect(400, 380, 600, 480), rect(440, 300, 560, 380),
            line(200, 880, 750, 780), line(250, 780, 700, 680), line(300, 680, 650, 580), line(350, 580, 600, 480),
            arc(500, 880, 40, 50, 180, 360), ...cloud(250, 230, 1), ...cloud(760, 180, 0.9)] },
        { id: 'tablets', label: 'The Ten Commandments', answer: 'Ten Commandments / Stone Tablets / Tablets / Commandments', ref: 'Exodus 20; 31:18', make: () => [
            poly([[200, 820], [200, 330]]), arc(300, 330, 100, 100, 180, 360), poly([[400, 330], [400, 820], [200, 820]]),
            poly([[600, 820], [600, 330]]), arc(700, 330, 100, 100, 180, 360), poly([[800, 330], [800, 820], [600, 820]]),
            line(250, 400, 270, 400), line(250, 480, 300, 480), line(250, 560, 330, 560), line(250, 640, 320, 640), line(250, 720, 290, 720),
            line(650, 400, 690, 400), line(650, 480, 720, 480), line(650, 560, 700, 560), line(650, 640, 740, 640), line(650, 720, 680, 720)] },
        { id: 'sword', label: 'The Sword of Laban', answer: 'Sword of Laban / Sword', ref: '1 Nephi 4:9', make: () => [
            poly([[500, 100], [545, 190], [545, 620], [455, 620], [455, 190]], true), line(500, 190, 500, 600),
            rect(330, 620, 670, 670), circle(500, 645, 14), rect(475, 670, 525, 850), line(475, 720, 525, 705), line(475, 770, 525, 755), line(475, 820, 525, 805),
            circle(500, 890, 38)] },
        { id: 'liahona', label: 'The Liahona', answer: 'Liahona / Compass / Brass ball', ref: '1 Nephi 16:10', make: () => [
            circle(500, 470, 250), arc(500, 470, 250, 70, 0, 360), circle(500, 470, 22),
            line(500, 470, 500, 290), poly([[465, 335], [500, 285], [535, 335]]),
            line(500, 470, 660, 560), poly([[612, 570], [668, 565], [640, 515]]),
            poly([[400, 715], [600, 715], [660, 810], [340, 810]], true)] },
        { id: 'plates', label: 'The Gold Plates', answer: 'Gold Plates / Golden Plates / Plates', ref: 'Joseph Smith—History 1:52', make: () => [
            rect(250, 300, 750, 780), poly([[750, 300], [790, 340], [790, 820], [290, 820], [250, 780]]),
            arc(250, 400, 45, 40, 90, 270), arc(250, 540, 45, 40, 90, 270), arc(250, 680, 45, 40, 90, 270),
            wave(320, 700, 390, 10, 40), wave(320, 700, 460, 10, 40), wave(320, 700, 530, 10, 40), wave(320, 700, 600, 10, 40), wave(320, 650, 670, 10, 40)] },
        { id: 'whale', label: 'Jonah and the Whale', answer: 'Jonah and the Whale / Whale / Big Fish / Great Fish / Jonah', ref: 'Jonah 1:17', make: () => [
            arc(470, 560, 330, 170, 0, 360), poly([[795, 560], [930, 440], [895, 560], [930, 680]], true), circle(260, 500, 18),
            curve([150, 600], [250, 650], [340, 610]), poly([[470, 650], [530, 740], [580, 650]]),
            line(420, 392, 420, 320), curve([420, 320], [380, 270], [340, 300]), curve([420, 320], [460, 270], [500, 300]),
            wave(60, 940, 790, 16, 110)] },
        { id: 'rainbow', label: 'The Rainbow', answer: 'Rainbow', ref: 'Genesis 9:13', make: () => [
            arc(500, 780, 380, 380, 180, 360), arc(500, 780, 320, 320, 180, 360), arc(500, 780, 260, 260, 180, 360), arc(500, 780, 200, 200, 180, 360),
            ...cloud(140, 760, 1.1), ...cloud(860, 760, 1.1), line(50, 860, 950, 860)] },
        { id: 'tree', label: 'The Tree of Life', answer: 'Tree of Life / Tree / Iron Rod', ref: '1 Nephi 8', make: () => [
            line(470, 880, 480, 580), line(530, 880, 520, 580), line(480, 610, 390, 520), line(520, 610, 610, 520),
            circle(500, 400, 165), circle(360, 470, 105), circle(640, 470, 105), circle(420, 315, 95), circle(580, 315, 95),
            circle(430, 420, 16), circle(560, 380, 16), circle(380, 500, 16), circle(620, 480, 16), circle(500, 300, 16), circle(520, 470, 16),
            line(60, 930, 440, 930), line(120, 930, 120, 900), line(260, 930, 260, 900), line(400, 930, 400, 900)] },
        { id: 'manger', label: 'The Manger', answer: 'Manger / Nativity / Baby Jesus / Stable / Star of Bethlehem', ref: 'Luke 2:7', make: () => [
            poly([[300, 600], [700, 600], [650, 720], [350, 720]], true), line(340, 640, 250, 860), line(340, 640, 420, 860), line(660, 640, 580, 860), line(660, 640, 750, 860),
            poly([[300, 600], [330, 565], [360, 600], [390, 560], [420, 600], [450, 565], [480, 600], [510, 560], [540, 600], [570, 565], [600, 600], [630, 560], [660, 600], [700, 600]]),
            circle(440, 560, 32), arc(530, 575, 85, 32, 180, 360),
            star(500, 190, 95, 40, 5), ...rays(500, 190, 120, 170, 8)] },
        { id: 'loaves', label: 'The Loaves and Fishes', answer: 'Loaves and Fishes / Fish and Bread / Five Loaves and Two Fishes / Bread and Fish', ref: 'John 6:9', make: () => [
            arc(500, 620, 300, 200, 0, 180), arc(500, 620, 300, 45, 0, 360), line(320, 700, 340, 780), line(420, 720, 430, 810), line(580, 720, 570, 810), line(680, 700, 660, 780),
            arc(390, 600, 90, 70, 180, 360), arc(560, 590, 100, 80, 180, 360),
            arc(330, 290, 120, 55, 0, 360), poly([[450, 290], [535, 240], [535, 340]], true), circle(265, 280, 9),
            arc(680, 400, 120, 55, 0, 360), poly([[560, 400], [475, 350], [475, 450]], true), circle(745, 390, 9)] },
        { id: 'temple', label: 'A Temple', answer: 'Temple / House of the Lord', ref: 'D&C 109', make: () => [
            rect(200, 520, 800, 880), rect(430, 300, 570, 520), poly([[430, 300], [500, 120], [570, 300]]),
            circle(500, 92, 14), line(500, 106, 500, 135), line(500, 112, 545, 96),
            rect(220, 420, 320, 520), poly([[220, 420], [270, 340], [320, 420]]), rect(680, 420, 780, 520), poly([[680, 420], [730, 340], [780, 420]]),
            arc(500, 800, 60, 60, 180, 360), line(440, 800, 440, 880), line(560, 800, 560, 880),
            arc(300, 650, 35, 35, 180, 360), line(265, 650, 265, 720), line(335, 650, 335, 720), arc(700, 650, 35, 35, 180, 360), line(665, 650, 665, 720), line(735, 650, 735, 720),
            line(150, 900, 850, 900)] },
        { id: 'lamp', label: 'An Oil Lamp', answer: 'Oil Lamp / Lamp / Ten Virgins / Lamp with oil', ref: 'Matthew 25:1-13', make: () => [
            arc(480, 600, 220, 110, 0, 180), arc(480, 600, 220, 60, 180, 360), circle(480, 575, 28),
            poly([[690, 580], [830, 540], [810, 600], [690, 640]]),
            poly([[815, 538], [790, 470], [830, 410], [855, 480], [835, 535]], true),
            arc(245, 600, 70, 60, 90, 270)] },
        { id: 'crown', label: 'A Crown', answer: 'Crown / Crown of Glory / Kings Crown', ref: 'James 1:12', make: () => [
            rect(250, 600, 750, 700), poly([[250, 600], [250, 380], [350, 500], [420, 330], [500, 480], [580, 330], [650, 500], [750, 380], [750, 600]]),
            circle(250, 362, 18), circle(420, 312, 18), circle(580, 312, 18), circle(750, 362, 18),
            circle(380, 650, 22), circle(500, 650, 26), circle(620, 650, 22)] },
        { id: 'sling', label: "David's Sling", answer: "Sling / Slingshot / David's Sling / Sling and Stones / Stones", ref: '1 Samuel 17:40', make: () => [
            arc(500, 560, 95, 50, 0, 360), circle(500, 555, 30), curve([408, 560], [300, 350], [350, 210]), curve([592, 560], [700, 350], [650, 210]), circle(350, 192, 20),
            circle(300, 800, 30), circle(385, 830, 28), circle(465, 805, 26), circle(545, 835, 30), circle(625, 810, 27)] },
        { id: 'ship', label: "Nephi's Ship", answer: "Ship / Nephi's Ship / Boat / Sailboat", not: 'Ark', ref: '1 Nephi 18', make: () => [
            poly([[100, 560], [180, 620], [820, 620], [900, 560], [800, 760], [200, 760]], true), line(500, 620, 500, 170),
            curve([510, 190], [800, 330], [740, 570]), line(510, 190, 510, 570), line(510, 570, 740, 570),
            poly([[490, 240], [300, 530], [490, 530]], true), poly([[500, 170], [565, 186], [500, 202]]),
            wave(60, 940, 810, 16, 110), wave(60, 940, 870, 16, 110)] },
        { id: 'lamb', label: 'A Lamb', answer: 'Lamb / Sheep / Lamb of God', ref: 'John 1:29', make: () => [
            circle(450, 520, 90), circle(560, 500, 95), circle(650, 545, 85), circle(520, 600, 90), circle(400, 600, 72), circle(625, 625, 80),
            arc(300, 470, 72, 55, 0, 360), poly([[330, 425], [380, 380], [365, 445]]), circle(275, 460, 9),
            line(420, 670, 420, 800), line(490, 685, 490, 810), line(590, 695, 590, 810), line(660, 680, 660, 800)] },
        { id: 'dove', label: 'A Dove', answer: 'Dove / Bird / Olive Branch / Dove with an olive branch', ref: 'Genesis 8:11', make: () => [
            arc(500, 500, 200, 90, 0, 360), circle(320, 440, 60), circle(300, 425, 8), poly([[262, 440], [212, 458], [262, 468]]),
            poly([[450, 470], [560, 300], [700, 360], [620, 480]]), poly([[690, 520], [860, 460], [840, 560], [690, 560]]),
            line(222, 458, 130, 540), arc(165, 495, 32, 14, 0, 360), arc(140, 535, 30, 13, 0, 360), arc(190, 520, 26, 12, 0, 360)] },
        { id: 'ladder', label: "Jacob's Ladder", answer: "Jacob's Ladder / Ladder / Stairway to Heaven", ref: 'Genesis 28:12', make: () => [
            line(370, 920, 450, 280), line(630, 920, 550, 280),
            ...Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10, y = 920 - 640 * t; return line(370 + 80 * t, y, 630 - 80 * t, y); }),
            ...cloud(500, 270, 1.6), ...rays(500, 210, 150, 195, 10).filter((_, i) => i > 5 && i < 10)] },
        { id: 'tomb', label: 'The Empty Tomb', answer: 'Empty Tomb / Tomb / Garden Tomb / Resurrection / Sepulchre', ref: 'John 20:1', make: () => [
            arc(480, 900, 430, 420, 180, 360), arc(470, 790, 110, 130, 180, 360), line(360, 790, 360, 900), line(580, 790, 580, 900),
            circle(720, 815, 85), line(40, 900, 960, 900), circle(160, 190, 60), ...rays(160, 190, 80, 130, 10)] },
        { id: 'liberty', label: 'The Title of Liberty', answer: 'Title of Liberty / Flag / Banner', ref: 'Alma 46:12-13', make: () => [
            line(250, 900, 250, 120), circle(250, 103, 16),
            poly([[255, 160], [750, 190], [715, 260], [760, 330], [705, 400], [750, 470], [255, 450]]),
            wave(300, 640, 240, 8, 50), wave(300, 670, 300, 8, 50), wave(300, 620, 365, 8, 50)] },
    ];
    const SKETCH_DRAWINGS = DRAWINGS.map(d => ({ id: d.id, label: d.label, answer: d.answer, not: d.not || '', ref: d.ref, strokes: d.make() }));

    const SKETCH_REGIONS = {
        left: [0, 0, 500, 1000], right: [500, 0, 1000, 1000], top: [0, 0, 1000, 500], bottom: [0, 500, 1000, 1000],
        tl: [0, 0, 500, 500], tr: [500, 0, 1000, 500], bl: [0, 500, 500, 1000], br: [500, 500, 1000, 1000],
    };
    const REGION_TEXT = { left: 'left half', right: 'right half', top: 'top half', bottom: 'bottom half', tl: 'top-left corner', tr: 'top-right corner', bl: 'bottom-left corner', br: 'bottom-right corner' };

    // How much of a drawing is inside a region (0-1), so nobody gets a nearly blank piece.
    function regionShare(drawing, region) {
        const [x1, y1, x2, y2] = SKETCH_REGIONS[region];
        let all = 0, inside = 0;   // measured by length of ink, not number of points
        drawing.strokes.forEach(s => {
            for (let i = 2; i < s.p.length; i += 2) {
                const ax = s.p[i - 2], ay = s.p[i - 1], bx = s.p[i], by = s.p[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / 20));
                for (let k = 0; k < n; k++) {
                    const t = (k + 0.5) / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
                    all += len / n; if (x >= x1 && x < x2 && y >= y1 && y < y2) inside += len / n;
                }
            }
        });
        return all ? inside / all : 0;
    }
    function pickRegion(drawing, size) {
        const names = size === 'quarter' ? ['tl', 'tr', 'bl', 'br'] : ['left', 'right', 'top', 'bottom'];
        const ok = names.filter(n => { const sh = regionShare(drawing, n); return size === 'quarter' ? sh >= 0.18 : sh >= 0.3 && sh <= 0.7; });
        const pool = ok.length ? ok : names;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function drawStrokes(ctx, strokes, scale) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        strokes.forEach(s => {
            ctx.strokeStyle = s.c; ctx.lineWidth = s.w * scale;
            ctx.beginPath();
            ctx.moveTo(s.p[0] * scale, s.p[1] * scale);
            if (s.p.length === 2) ctx.lineTo(s.p[0] * scale + 0.1, s.p[1] * scale);
            for (let i = 2; i < s.p.length; i += 2) ctx.lineTo(s.p[i] * scale, s.p[i + 1] * scale);
            ctx.stroke();
        });
    }

    // Draw a finished picture: the starter piece (only its region, unless full) plus the player's strokes.
    // opts: { starter: id, region, strokes, full: true to show the whole starter, border: true to outline the region }
    function renderSketch(canvas, opts) {
        const ctx = canvas.getContext('2d'), size = canvas.width, scale = size / 1000;
        ctx.save();
        ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, size, canvas.height);
        const d = opts.starter && SKETCH_DRAWINGS.find(x => x.id === opts.starter);
        if (d) {
            ctx.save();
            if (!opts.full && opts.region && SKETCH_REGIONS[opts.region]) {
                const [x1, y1, x2, y2] = SKETCH_REGIONS[opts.region];
                if (opts.tint) { ctx.fillStyle = 'rgba(251,191,36,.12)'; ctx.fillRect(x1 * scale, y1 * scale, (x2 - x1) * scale, (y2 - y1) * scale); }
                ctx.beginPath(); ctx.rect(x1 * scale, y1 * scale, (x2 - x1) * scale, (y2 - y1) * scale); ctx.clip();
            }
            drawStrokes(ctx, d.strokes, scale);
            ctx.restore();
            if (opts.border && !opts.full && opts.region) {
                const [x1, y1, x2, y2] = SKETCH_REGIONS[opts.region];
                ctx.setLineDash([12 * scale * 2, 10 * scale * 2]); ctx.strokeStyle = 'rgba(217,119,6,.8)'; ctx.lineWidth = 3;
                ctx.strokeRect(x1 * scale + 2, y1 * scale + 2, (x2 - x1) * scale - 4, (y2 - y1) * scale - 4);
                ctx.setLineDash([]);
            }
        }
        if (opts.strokes) drawStrokes(ctx, opts.strokes, scale);
        ctx.restore();
    }

    const SKETCH_PHRASES = [
        ['I will go and do', '1 Nephi 3:7'], ['Faith as a grain of mustard seed', 'Matthew 17:20'], ['Let your light so shine', 'Matthew 5:16'],
        ['Come, follow me', 'Luke 18:22'], ['Love one another', 'John 13:34'], ['Hold to the rod', '1 Nephi 8:24'],
        ['Feast upon the words of Christ', '2 Nephi 32:3'], ['By small and simple things', 'Alma 37:6'], ['Men are that they might have joy', '2 Nephi 2:25'],
        ['Ask, and it shall be given you', 'Matthew 7:7'], ['Be still, and know that I am God', 'Psalm 46:10'], ['The Lord is my shepherd', 'Psalm 23:1'],
        ['Trust in the Lord with all thine heart', 'Proverbs 3:5'], ['Choose you this day whom ye will serve', 'Joshua 24:15'], ['Wickedness never was happiness', 'Alma 41:10'],
        ['Charity never faileth', 'Moroni 7:46'], ['I am the light of the world', 'John 8:12'], ['Become as a little child', 'Mosiah 3:19'],
        ['Lay up treasures in heaven', 'Matthew 6:20'], ['Built upon the rock', 'Helaman 5:12'], ['Be of good cheer', 'John 16:33'],
        ['Hear Him', 'Joseph Smith—History 1:17'], ['Love thy neighbour as thyself', 'Matthew 22:39'], ['Go ye into all the world', 'Mark 16:15'],
        ['Thy word is a lamp unto my feet', 'Psalm 119:105'], ['Pray always', '3 Nephi 18:15'], ['A soft answer turneth away wrath', 'Proverbs 15:1'],
        ['The truth shall make you free', 'John 8:32'], ['Lift up the hands which hang down', 'D&C 81:5'], ['Every good gift cometh of Christ', 'Moroni 10:18'],
        ['Fishers of men', 'Matthew 4:19'], ['The worth of souls is great', 'D&C 18:10'],
    ].map(([phrase, ref]) => ({ phrase, ref }));

    const api = { SKETCH_DRAWINGS, SKETCH_REGIONS, REGION_TEXT, SKETCH_PHRASES, pickRegion, regionShare, renderSketch, drawStrokes };
    if (typeof module !== 'undefined') module.exports = api;
    if (typeof window !== 'undefined') Object.assign(window, api);
})();
