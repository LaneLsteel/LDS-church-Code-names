// Shared by the host screen (Trivia.html) and the phone page (play.html).

/* ---------- Talking to the game server ---------- */
const Live = {
    version: 0,
    offset: 0,            // server clock minus this device's clock
    state: null,
    stopped: false,

    // Long-poll: the server answers as soon as something changes.
    async start(params, onState, onConnection) {
        let failures = 0;
        while (!this.stopped) {
            try {
                const q = new URLSearchParams({ ...params(), v: this.version });
                const r = await fetch('/api/state?' + q, { cache: 'no-store' });
                if (!r.ok) throw new Error('HTTP ' + r.status);
                const s = await r.json();
                this.offset = s.now - Date.now();
                this.version = s.version;
                this.state = s;
                if (failures && onConnection) onConnection(true);
                failures = 0;
                onState(s);
            } catch (e) {
                failures++;
                if (onConnection) onConnection(false);
                await new Promise(r => setTimeout(r, Math.min(4000, 800 * failures)));
            }
        }
    },

    async post(url, body) {
        try {
            const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            return await r.json();
        } catch (e) {
            return { error: 'Could not reach the game. Check your connection.' };
        }
    },

    serverNow() { return Date.now() + this.offset; },
};

/* ---------- Clue pictures (images/ folder with placeholder fallback) ---------- */
function loadClueImageShared(imgEl, src, fallbackSrc) {
    let candidates = [src];
    const m = /^(images\/.+)\.(jpe?g|png|webp|avif|gif)$/i.exec(src || '');
    if (m) candidates = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'JPG', 'JPEG', 'PNG', 'WEBP', 'AVIF'].map(ext => m[1] + '.' + ext);
    if (fallbackSrc) candidates.push(fallbackSrc);
    let i = 0;
    imgEl.onerror = () => { i++; if (i < candidates.length) imgEl.src = candidates[i]; else imgEl.onerror = null; };
    imgEl.src = candidates[0];
}

/* ---------- The name wheel ---------- */
// Draws the wheel on a canvas and spins it so it stops on the picked name.
// Every screen computes the same position from the server's start time, so they spin together.
const Wheel = {
    COLORS: {
        red: ['#dc2626', '#f87171', '#b91c1c', '#fca5a5'],
        blue: ['#2563eb', '#60a5fa', '#1d4ed8', '#93c5fd'],
    },

    finalAngle(names, pickedIndex, seedKey) {
        // A few full turns plus a small, repeatable offset inside the slice.
        const n = names.length;
        const slice = (Math.PI * 2) / n;
        let h = 0;
        for (const ch of seedKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        const jitter = ((h % 1000) / 1000 - 0.5) * slice * 0.6;
        // Pointer is at the top (-90deg). Slice i is centered at i*slice + slice/2.
        const target = -Math.PI / 2 - (pickedIndex * slice + slice / 2) - jitter;
        const turns = 6;
        return turns * Math.PI * 2 + ((target % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    },

    draw(canvas, names, team, angle, highlightIndex) {
        const dpr = window.devicePixelRatio || 1;
        const size = canvas.clientWidth || 300;
        if (canvas.width !== size * dpr) { canvas.width = size * dpr; canvas.height = size * dpr; }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        const cx = size / 2, cy = size / 2, r = size / 2 - 12;
        const n = Math.max(1, names.length);
        const slice = (Math.PI * 2) / n;
        const colors = this.COLORS[team] || this.COLORS.red;

        for (let i = 0; i < n; i++) {
            const a0 = angle + i * slice, a1 = a0 + slice;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, a0, a1);
            ctx.closePath();
            // Alternate two shades; with an odd count the last slice gets a third so neighbors differ.
            const shade = (n % 2 === 1 && n > 1 && i === n - 1) ? colors[2] : colors[i % 2];
            ctx.fillStyle = i === highlightIndex ? '#f59e0b' : shade;
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(a0 + slice / 2);
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = i === highlightIndex ? '#0f172a' : '#ffffff';
            const fontSize = Math.max(11, Math.min(26, size / 14, (slice * r) / 1.6));
            ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
            let label = names[i] || '';
            const maxW = r - 28;
            while (ctx.measureText(label).width > maxW && label.length > 3) label = label.slice(0, -2) + '…';
            ctx.fillText(label, r - 14, 0);
            ctx.restore();
        }

        // Hub
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Pointer at the top
        ctx.beginPath();
        ctx.moveTo(cx - 16, 2);
        ctx.lineTo(cx + 16, 2);
        ctx.lineTo(cx, 34);
        ctx.closePath();
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();
    },

    // Animate until done. Returns a stop function.
    spin(canvas, current, onDone) {
        const names = current.wheel.map(w => w.name);
        const picked = Math.max(0, current.wheel.findIndex(w => w.id === current.pickedId));
        const end = this.finalAngle(names, picked, current.key + current.spinStart);
        let raf = 0, finished = false;
        const frame = () => {
            const t = Math.min(1, (Live.serverNow() - current.spinStart) / current.spinMs);
            const eased = 1 - Math.pow(1 - t, 4);
            this.draw(canvas, names, current.team, end * eased, t >= 1 ? picked : -1);
            if (t < 1) raf = requestAnimationFrame(frame);
            else if (!finished) { finished = true; if (onDone) onDone(); }
        };
        frame();
        return () => cancelAnimationFrame(raf);
    },
};

function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
