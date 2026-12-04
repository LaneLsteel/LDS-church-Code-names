// The ⚙️ Settings button and slide-out settings drawer that every game shares.
// Games open straight into play with the settings used last time; this drawer changes them at any point.
//
//   GameShell.init({
//       title: 'Who Am I? settings',
//       move: ['#screen-setup .grid2'],          // the game's own settings panels move into the drawer, or:
//       frame: 'setup.html?game=codenames',      // a settings page shown inside the drawer
//       applyLabel: 'New game with these settings',
//       onApply() { ... },                       // start over with the new settings
//       onOpen() { ... },                        // refresh the panels before showing them
//   });
//   GameShell.open() / GameShell.close()

(function () {
    const css = `
    .gs-gear { position: fixed; right: 16px; bottom: 16px; z-index: 2147482000; display: flex; align-items: center; gap: 8px;
        padding: 10px 16px 10px 12px; border-radius: 999px; border: 2px solid rgba(251, 191, 36, .75);
        background: rgba(15, 23, 42, .9); color: #fde68a; font: 800 15px/1 system-ui, -apple-system, "Segoe UI", sans-serif;
        cursor: pointer; box-shadow: 0 8px 24px rgba(0, 0, 0, .45); backdrop-filter: blur(6px); transition: transform .15s, background .15s; }
    .gs-gear:hover { transform: translateY(-2px); background: rgba(30, 41, 59, .95); }
    .gs-gear .gs-cog { font-size: 20px; display: inline-block; transition: transform .5s; }
    .gs-gear:hover .gs-cog { transform: rotate(90deg); }
    .gs-shade { position: fixed; inset: 0; z-index: 2147482001; background: rgba(2, 6, 23, .6); opacity: 0; pointer-events: none; transition: opacity .25s; }
    .gs-drawer { position: fixed; top: 0; right: 0; bottom: 0; z-index: 2147482002; width: min(720px, 100vw); display: flex; flex-direction: column;
        background: #0f172a; color: #e2e8f0; border-left: 3px solid #f59e0b; box-shadow: -20px 0 60px rgba(0, 0, 0, .5);
        transform: translateX(105%); transition: transform .28s cubic-bezier(.2, .8, .2, 1); font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    .gs-open .gs-shade { opacity: 1; pointer-events: auto; }
    .gs-open .gs-drawer { transform: none; }
    .gs-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px;
        background: linear-gradient(90deg, #1e293b, #0f172a); border-bottom: 1px solid #334155; }
    .gs-head h2 { margin: 0; font-size: 20px; font-weight: 900; color: #fbbf24; letter-spacing: .02em; }
    .gs-head small { display: block; font-size: 12px; font-weight: 600; color: #94a3b8; margin-top: 2px; }
    .gs-x { background: #1e293b; color: #e2e8f0; border: 1px solid #475569; border-radius: 10px; width: 40px; height: 40px; font-size: 20px; cursor: pointer; }
    .gs-body { flex: 1; overflow-y: auto; padding: 16px 20px; }
    .gs-body > * + * { margin-top: 16px; }
    .gs-body .grid2, .gs-body .setup-grid { display: block !important; margin-top: 0 !important; }
    .gs-body .grid2 > * + *, .gs-body .setup-grid > * + * { margin-top: 16px; }
    .gs-body iframe { width: 100%; height: 100%; border: 0; display: block; background: #212529; }
    .gs-frame { padding: 0; }
    .gs-foot { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding: 14px 20px; border-top: 1px solid #334155; background: #0b1222; }
    .gs-foot p { margin: 0; color: #94a3b8; font-size: 13px; flex: 1 1 220px; }
    .gs-btn { border: 0; border-radius: 12px; padding: 12px 18px; font: 800 15px system-ui, sans-serif; cursor: pointer; }
    .gs-apply { background: linear-gradient(180deg, #fbbf24, #f59e0b); color: #1f2937; box-shadow: 0 4px 14px rgba(245, 158, 11, .35); }
    .gs-done { background: #1e293b; color: #e2e8f0; border: 1px solid #475569; }
    @media (max-width: 600px) { .gs-gear .gs-label { display: none; } .gs-gear { padding: 10px 12px; } }
    @media print { .gs-gear, .gs-drawer, .gs-shade { display: none !important; } }`;

    let opts = null, root = null, body = null, frame = null;

    function build() {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);

        const gear = document.createElement('button');
        gear.type = 'button';
        gear.className = 'gs-gear';
        gear.title = 'Settings';
        gear.innerHTML = '<span class="gs-cog">⚙️</span><span class="gs-label">Settings</span>';
        gear.onclick = () => GameShell.open();

        root = document.createElement('div');
        root.className = 'gs-root';
        root.innerHTML = `
            <div class="gs-shade"></div>
            <aside class="gs-drawer" role="dialog" aria-modal="true" aria-label="Settings">
                <div class="gs-head"><div><h2>⚙️ <span class="gs-title"></span></h2><small>Changes are saved for next time.</small></div>
                    <button type="button" class="gs-x" title="Close">✕</button></div>
                <div class="gs-body"></div>
                <div class="gs-foot"><p class="gs-note"></p>
                    <div style="display:flex; gap:10px; flex-wrap:wrap">
                        <button type="button" class="gs-btn gs-done">Close</button>
                        <button type="button" class="gs-btn gs-apply"></button>
                    </div></div>
            </aside>`;
        body = root.querySelector('.gs-body');
        root.querySelector('.gs-shade').onclick = () => GameShell.close();
        root.querySelector('.gs-x').onclick = () => GameShell.close();
        root.querySelector('.gs-done').onclick = () => GameShell.close();
        root.querySelector('.gs-apply').onclick = () => {
            if (frame) { frame.contentWindow.postMessage({ gameShell: 'save' }, location.origin); return; }   // the page answers with 'saved'
            GameShell.close();
            if (opts.onApply) opts.onApply();
        };
        document.body.appendChild(gear);
        document.body.appendChild(root);
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('gs-open')) GameShell.close(); });

        // A settings page inside the drawer reports back after it saved.
        window.addEventListener('message', e => {
            if (e.origin !== location.origin || !e.data || !frame || e.source !== frame.contentWindow) return;
            if (e.data.gameShell === 'saved') { GameShell.close(); if (opts.onApply) opts.onApply(); }
        });
    }

    window.GameShell = {
        init(o) {
            opts = Object.assign({ title: 'Settings', applyLabel: '▶ New game with these settings', note: 'Changes are used for the next game. Press the yellow button to start over with them now.' }, o);
            const go = () => {
                if (!root) build();
                root.querySelector('.gs-title').textContent = opts.title;
                root.querySelector('.gs-apply').textContent = opts.applyLabel;
                root.querySelector('.gs-note').textContent = opts.note;
                (opts.move || []).forEach(sel => document.querySelectorAll(sel).forEach(el => body.appendChild(el)));
                if (opts.frame) body.classList.add('gs-frame');
            };
            if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
        },
        open() {
            if (!root) return;
            if (opts.frame && !frame) {
                frame = document.createElement('iframe');
                frame.title = opts.title;
                body.appendChild(frame);
            }
            if (frame) frame.src = opts.frame + (opts.frame.includes('?') ? '&' : '?') + 'embed=1';   // fresh copy of the saved settings
            if (opts.onOpen) opts.onOpen();
            root.classList.add('gs-open');
        },
        close() {
            if (!root) return;
            root.classList.remove('gs-open');
            if (opts.onClose) opts.onClose();
        },
        get isOpen() { return !!root && root.classList.contains('gs-open'); },
    };
})();
