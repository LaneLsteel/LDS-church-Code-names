// 1. GLOBAL STATE
let currentTurn = 'red';
let timerInterval;
let seconds = 60;
let gameOver = false;
window.currentGameData = [];

// 2. DATA WITH ARTICLES OF FAITH ADDED
const wordPacks = {
    bom: {
        label: "Book of Mormon",
        people: [{w:"Nephi",d:1},{w:"Lehi",d:1},{w:"Sariah",d:1},{w:"Samuel",d:1},{w:"Enos",d:1},{w:"Abinadi",d:2},{w:"Alma",d:1},{w:"Amulek",d:2},{w:"Zeezrom",d:3},{w:"Lamoni",d:2},{w:"Ammon",d:1},{w:"Aaron",d:2},{w:"Mormon",d:1},{w:"Moroni",d:1},{w:"Ether",d:2},{w:"Brother of Jared",d:2},{w:"Coriantumr",d:3},{w:"Shiz",d:3},{w:"Helaman",d:2},{w:"Teancum",d:3}],
        places: [{w:"Zarahemla",d:1},{w:"Bountiful",d:1},{w:"Cumorah",d:1},{w:"Land of Nephi",d:1},{w:"Sidon River",d:2},{w:"Manti",d:2},{w:"Nahom",d:3},{w:"Valley of Lemuel",d:2},{w:"Irreantum",d:3}],
        things: [{w:"Liahona",d:1},{w:"Iron Rod",d:1},{w:"Gold Plates",d:1},{w:"Title of Liberty",d:2},{w:"Rameumptom",d:2},{w:"Urim and Thummim",d:2},{w:"Sword of Laban",d:2},{w:"Deseret",d:2}],
        mastery: [
            {w:"Go and Do",d:1},{w:"Free to Choose",d:1},{w:"Adam Fell",d:1},{w:"Heart and Mind",d:1},{w:"Natural Man",d:2},{w:"Atonement",d:1},{w:"Baptismal Covenant",d:1},{w:"No Other Name",d:1},{w:"Faith in Jesus",d:1},{w:"Infinite Atonement",d:2},{w:"Search the Scriptures",d:1},{w:"Witnesses",d:2},{w:"Plain and Precious",d:2},{w:"Spirit of Lord",d:2},{w:"Small and Simple",d:1},{w:"Faith as a Seed",d:2},{w:"Charity",d:1},{w:"Weakness to Strength",d:1},{w:"Anchor for Souls",d:2},{w:"Doctrine of Christ",d:2},{w:"Come unto Christ",d:1},{w:"Pray Always",d:1},{w:"Spiritual Knowledge",d:2},{w:"Heal the Sick",d:2},{w:"Moroni's Promise",d:1}
        ],
        references: [
            {w:"1 Nephi 3:7",d:1},{w:"2 Nephi 2:25",d:1},{w:"2 Nephi 2:27",d:2},{w:"2 Nephi 26:33",d:2},{w:"2 Nephi 28:30",d:3},{w:"2 Nephi 32:3",d:1},{w:"2 Nephi 32:8-9",d:2},{w:"Mosiah 2:17",d:1},{w:"Mosiah 3:19",d:2},{w:"Mosiah 4:30",d:3},{w:"Mosiah 18:8-10",d:2},{w:"Alma 7:11-13",d:2},{w:"Alma 32:21",d:1},{w:"Alma 37:6-7",d:2},{w:"Alma 37:35",d:1},{w:"Alma 39:9",d:3},{w:"Alma 41:10",d:2},{w:"Helaman 5:12",d:1},{w:"3 Nephi 11:10-11",d:1},{w:"3 Nephi 12:48",d:2},{w:"3 Nephi 18:15",d:2},{w:"3 Nephi 27:20",d:2},{w:"Ether 12:6",d:1},{w:"Ether 12:27",d:1},{w:"Moroni 7:45-48",d:2},{w:"Moroni 10:4-5",d:1}
        ]
    },
    ot: {
        label: "Old Testament",
        people: [{w:"Adam",d:1},{w:"Eve",d:1},{w:"Noah",d:1},{w:"Abraham",d:1},{w:"Sarah",d:1},{w:"Isaac",d:1},{w:"Joseph",d:1},{w:"Moses",d:1},{w:"Miriam",d:2},{w:"Joshua",d:2},{w:"Deborah",d:3},{w:"Gideon",d:2},{w:"Samson",d:1},{w:"Ruth",d:1},{w:"Samuel",d:1}],
        places: [{w:"Eden",d:1},{w:"Ararat",d:2},{w:"Egypt",d:1},{w:"Red Sea",d:1},{w:"Sinai",d:2},{w:"Jericho",d:2},{w:"Jerusalem",d:1},{w:"Babylon",d:2},{w:"Nineveh",d:2},{w:"Sodom",d:2}],
        things: [{w:"Ark",d:1},{w:"Manna",d:2},{w:"Tabernacle",d:2},{w:"Burning Bush",d:1},{w:"Stone Tablets",d:1},{w:"Staff",d:1},{w:"Sling",d:1}],
        mastery: [
            {w:"Image of God",d:1},{w:"Sabbath Day",d:1},{w:"Temptation",d:1},{w:"Commandments",d:1},{w:"Trust in Lord",d:1},{w:"Fear of Lord",d:2},{w:"Scarlet to Snow",d:2},{w:"Marvelous Work",d:2},{w:"Watchman",d:3},{w:"Tithes",d:1},{w:"Turning Hearts",d:2},{w:"Choice to Serve",d:1},{w:"Priesthood",d:1},{w:"Atoning Sacrifice",d:2},{w:"Spirit of Prophecy",d:2},{w:"Creation",d:1},{w:"Covenant",d:2},{w:"Greatest Miracle",d:2},{w:"Still Small Voice",d:2},{w:"Holy Hill",d:3},{w:"Strength",d:1},{w:"Peace",d:1},{w:"Gathering",d:2},{w:"New Heart",d:3},{w:"Standard",d:3}
        ],
        references: [
            {w:"Moses 1:39",d:2},{w:"Moses 7:18",d:3},{w:"Abraham 3:22",d:2},{w:"Gen 1:26-27",d:1},{w:"Gen 2:24",d:1},{w:"Gen 39:9",d:2},{w:"Ex 19:5-6",d:2},{w:"Ex 20:3-17",d:1},{w:"Joshua 24:15",d:1},{w:"Psalm 24:3-4",d:2},{w:"Prov 3:5-6",d:1},{w:"Isaiah 1:18",d:2},{w:"Isaiah 5:20",d:2},{w:"Isaiah 29:13",d:2},{w:"Isaiah 53:3-5",d:3},{w:"Isaiah 58:6-7",d:3},{w:"Isaiah 58:13-14",d:2},{w:"Jer 1:4-5",d:3},{w:"Ezekiel 3:17",d:3},{w:"Ezekiel 37:15",d:2},{w:"Daniel 2:44",d:3},{w:"Amos 3:7",d:1},{w:"Malachi 3:8-10",d:1},{w:"Malachi 4:5-6",d:1}
        ]
    },
    nt: {
        label: "New Testament",
        people: [{w:"Jesus",d:1},{w:"Mary",d:1},{w:"Joseph",d:1},{w:"John the Baptist",d:1},{w:"Peter",d:1},{w:"James",d:1},{w:"John",d:1},{w:"Matthew",d:1},{w:"Thomas",d:2},{w:"Judas",d:1},{w:"Nicodemus",d:2},{w:"Zacchaeus",d:1},{w:"Lazarus",d:1}],
        places: [{w:"Bethlehem",d:1},{w:"Nazareth",d:1},{w:"Galilee",d:1},{w:"Jordan River",d:1},{w:"Gethsemane",d:1},{w:"Calvary",d:1},{w:"Damascus",d:2},{w:"Ephesus",d:3}],
        things: [{w:"Manger",d:1},{w:"Cross",d:1},{w:"Crown of Thorns",d:1},{w:"Loaves",d:2},{w:"Fishes",d:2}],
        mastery: [
            {w:"Born Again",d:1},{w:"Light of World",d:1},{w:"One Sheep",d:1},{w:"True Witness",d:2},{w:"Holy Ghost",d:1},{w:"Body is Temple",d:1},{w:"Grace",d:2},{w:"Armor of God",d:1},{w:"Pure Religion",d:2},{w:"Judge Dead",d:3},{w:"Resurrection",d:1},{w:"Foundation",d:1},{w:"Rest",d:1},{w:"Love Lord",d:1},{w:"Priesthood keys",d:2},{w:"Baptism",d:1},{w:"Living Water",d:2},{w:"Bread of Life",d:2},{w:"Gospel",d:1},{w:"Works",d:2},{w:"Endure",d:1},{w:"Second Coming",d:2},{w:"Faith",d:1},{w:"Good Samaritan",d:1},{w:"Prodigal Son",d:1}
        ],
        references: [
            {w:"Matt 5:14-16",d:1},{w:"Matt 11:28-30",d:1},{w:"Matt 16:15-19",d:2},{w:"Matt 22:36-39",d:1},{w:"Luke 24:36-39",d:2},{w:"John 3:5",d:1},{w:"John 3:16",d:1},{w:"John 7:17",d:2},{w:"John 14:15",d:1},{w:"John 15:16",d:2},{w:"John 17:3",d:2},{w:"Acts 2:38",d:1},{w:"Acts 3:19-21",d:3},{w:"1 Cor 2:5",d:3},{w:"1 Cor 6:19-20",d:1},{w:"1 Cor 15:20",d:2},{w:"1 Cor 15:40",d:2},{w:"Eph 2:19-20",d:2},{w:"Eph 4:11-14",d:2},{w:"2 Thess 2:1-3",d:3},{w:"2 Tim 3:15",d:2},{w:"Heb 12:9",d:2},{w:"James 1:5-6",d:1},{w:"James 2:17",d:1},{w:"1 Peter 4:6",d:3}
        ]
    },
    dc: {
        label: "Doctrine & Covenants",
        people: [{w:"Joseph Smith",d:1},{w:"Emma Smith",d:1},{w:"Hyrum Smith",d:1},{w:"Oliver Cowdery",d:2},{w:"Martin Harris",d:2},{w:"David Whitmer",d:2},{w:"Sidney Rigdon",d:3}],
        places: [{w:"Palmyra",d:1},{w:"Sacred Grove",d:1},{w:"Kirtland",d:2},{w:"Independence",d:2},{w:"Liberty Jail",d:2},{w:"Nauvoo",d:2},{w:"Carthage Jail",d:2}],
        things: [{w:"Manuscript",d:2},{w:"Printing Press",d:2},{w:"Keys",d:1},{w:"Sections",d:1},{w:"Standard Works",d:1}],
        mastery: [
            {w:"Voice of Warning",d:2},{w:"Worth of Souls",d:1},{w:"Ask in Faith",d:1},{w:"Power to Bless",d:1},{w:"Forgiveness",d:1},{w:"Word of Wisdom",d:1},{w:"Marriage",d:1},{w:"Priesthood keys",d:2},{w:"Gathering",d:2},{w:"Zion",d:2},{w:"Celestial",d:1},{w:"Tithing",d:1},{w:"Spirit of Lord",d:2},{w:"Search D&C",d:2},{w:"Missionaries",d:1},{w:"Sacrament",d:1},{w:"Temple",d:1},{w:"Ordinances",d:2},{w:"Testimony",d:1},{w:"Standard",d:3},{w:"Revelation",d:2},{w:"Heal",d:2},{w:"Small things",d:1},{w:"Pure in Heart",d:2},{w:"Law of Sacrifice",d:2}
        ],
        references: [
            {w:"D&C 1:37-38",d:2},{w:"D&C 6:36",d:1},{w:"D&C 8:2-3",d:2},{w:"D&C 13:1",d:1},{w:"D&C 18:10-11",d:1},{w:"D&C 18:15-16",d:1},{w:"D&C 19:16-19",d:2},{w:"D&C 19:23",d:2},{w:"D&C 25:13",d:2},{w:"D&C 42:11",d:3},{w:"D&C 58:42-43",d:2},{w:"D&C 64:9-11",d:2},{w:"D&C 76:22-24",d:2},{w:"D&C 82:10",d:1},{w:"D&C 84:33-39",d:3},{w:"D&C 88:118",d:2},{w:"D&C 89:18-21",d:1},{w:"D&C 107:8",d:3},{w:"D&C 121:36",d:3},{w:"D&C 130:22",d:1},{w:"D&C 131:1-4",d:2},{w:"D&C 135:3",d:2}
        ]
    },
    pgp: {
        label: "Pearl of Great Price",
        people: [{w:"Enoch",d:2},{w:"Abraham",d:1},{w:"Moses",d:1},{w:"Kolob",d:2}],
        places: [{w:"Egypt",d:1},{w:"Chaldea",d:3},{w:"Stars",d:1}],
        things: [{w:"Papyrus",d:2},{w:"Facsimile",d:3}],
        mastery: [
            {w:"Godhead",d:1},{w:"Punished for Sins",d:1},{w:"Atonement",d:1},{w:"First Principles",d:1},{w:"Called of God",d:1},{w:"Organization",d:2},{w:"Gifts of Spirit",d:1},{w:"Bible and BoM",d:1},{w:"Gathering of Israel",d:1},{w:"Worship",d:1},{w:"Kings/Presidents",d:1},{w:"Law/Obedience",d:1},{w:"Honest/Virtuous",d:1}
        ],
        references: [
            {w:"AOF 1:1",d:1},{w:"AOF 1:2",d:1},{w:"AOF 1:3",d:1},{w:"AOF 1:4",d:1},{w:"AOF 1:5",d:1},{w:"AOF 1:6",d:1},{w:"AOF 1:7",d:1},{w:"AOF 1:8",d:1},{w:"AOF 1:9",d:1},{w:"AOF 1:10",d:1},{w:"AOF 1:11",d:1},{w:"AOF 1:12",d:1},{w:"AOF 1:13",d:1}
        ]
    },
    mp: {
        label: "Modern Prophets & Apostles",
        prophets: [
            {w:"Joseph Smith",d:1},{w:"Brigham Young",d:1},{w:"John Taylor",d:2},{w:"Wilford Woodruff",d:2},
            {w:"Lorenzo Snow",d:3},{w:"Joseph F. Smith",d:2},{w:"Heber J. Grant",d:3},{w:"George Albert Smith",d:3},
            {w:"David O. McKay",d:2},{w:"Joseph Fielding Smith",d:2},{w:"Harold B. Lee",d:3},{w:"Spencer W. Kimball",d:2},
            {w:"Ezra Taft Benson",d:2},{w:"Howard W. Hunter",d:3},{w:"Gordon B. Hinckley",d:1},{w:"Thomas S. Monson",d:1},
            {w:"Russell M. Nelson",d:1}
        ],
        apostles: [
            {w:"Dallin H. Oaks",d:1},{w:"Henry B. Eyring",d:1},{w:"Jeffrey R. Holland",d:1},{w:"Dieter F. Uchtdorf",d:1},{w:"David A. Bednar",d:1},
            {w:"Quentin L. Cook",d:2},{w:"D. Todd Christofferson",d:2},{w:"Neil L. Andersen",d:2},{w:"Ronald A. Rasband",d:2},
            {w:"Gary E. Stevenson",d:2},{w:"Dale G. Renlund",d:2},{w:"Gerrit W. Gong",d:2},{w:"Ulisses Soares",d:2},
            {w:"Patrick Kearon",d:2}
        ]
    }
};

// 3. SETUP PAGE LOGIC
function buildWordManager() {
    const container = document.getElementById('word-pack-container');
    if (!container) return;
    container.innerHTML = '';

    const packs = { ...wordPacks };
    const mine = loadCustomWords();
    if (mine.length) packs.mine = { label: "My Own Words", mine: mine.map(w => ({ w, d: 1, custom: true })) };

    for (let packKey in packs) {
        const pack = packs[packKey];
        
        let mainHeader = document.createElement('div');
        mainHeader.className = 'main-cat';
        mainHeader.innerHTML = `<strong>${pack.label}</strong>`;
        mainHeader.onclick = () => toggleVisibility(`sub-${packKey}`);
        container.appendChild(mainHeader);

        let subContainer = document.createElement('div');
        subContainer.id = `sub-${packKey}`;
        subContainer.className = 'sub-container';
        subContainer.style.display = 'none';
        
        ["mine", "people", "places", "things", "mastery", "references", "prophets", "apostles"].forEach(subType => {
            if(!pack[subType]) return;
            
            let listId = `list-${packKey}-${subType}`;
            let displayTitle = "";
            
            if (packKey === 'pgp' && subType === 'mastery') displayTitle = "AOF THEMES";
            else if (packKey === 'pgp' && subType === 'references') displayTitle = "AOF REFERENCES";
            else if (subType === 'mastery') displayTitle = "MASTERY THEMES";
            else if (subType === 'references') displayTitle = "MASTERY REFERENCES";
            else if (subType === 'mine') displayTitle = "MY WORDS";
            else displayTitle = subType.toUpperCase();
            
            let subHeader = document.createElement('div');
            subHeader.className = 'sub-header';
            subHeader.onclick = (e) => {
                if(e.target.type !== 'checkbox') toggleVisibility(listId);
            };
            
            subHeader.innerHTML = `
                <span>${displayTitle}</span> 
                <input type="checkbox" checked class="type-toggle" onclick="event.stopPropagation(); toggleCategory(this, '${listId}')">
            `;
            
            let wordGrid = document.createElement('div');
            wordGrid.id = listId;
            wordGrid.className = 'word-grid';
            wordGrid.style.display = 'none';

            pack[subType].forEach(wordObj => {
                let wordBox = document.createElement('div');
                wordBox.className = 'word-option';
                wordBox.setAttribute('data-level', wordObj.d);
                const safe = escapeWord(wordObj.w);
                wordBox.innerHTML = `
                    <input type="checkbox" checked class="word-check"
                    data-word="${safe}" data-level="${wordObj.d}"
                    onchange="updateStartButton()"> ${safe}
                    ${wordObj.custom ? `<button type="button" title="Delete this word" style="border:none;background:none;color:#e74c3c;font-weight:bold;padding:0 4px;" data-del="${safe}" onclick="removeCustomWord(this.dataset.del)">✕</button>` : ''}
                `;
                wordGrid.appendChild(wordBox);
            });
            
            subContainer.appendChild(subHeader);
            subContainer.appendChild(wordGrid);
        });
        container.appendChild(subContainer);
    }
}

function toggleVisibility(id) {
    const el = document.getElementById(id);
    if(el) {
        el.style.display = (el.style.display === 'none' || el.style.display === '') ? 'block' : 'none';
    }
}

function refreshWordVisibility() {
    const diffEl = document.getElementById('difficulty-select');
    if (!diffEl) return;
    const maxDiff = parseInt(diffEl.value);
    document.querySelectorAll('.word-option').forEach(opt => {
        const level = parseInt(opt.getAttribute('data-level'));
        const input = opt.querySelector('input');
        if (level > maxDiff) {
            opt.classList.add('difficulty-hidden');
            input.disabled = true;
            input.checked = false;
        } else {
            opt.classList.remove('difficulty-hidden');
            input.disabled = false;
        }
    });
    updateStartButton();
}

function updateStartButton() {
    const startBtn = document.getElementById('start-mission-btn');
    const gridInput = document.getElementById('gridSize');
    if(!startBtn || !gridInput) return;
    const gridSize = parseInt(gridInput.value);
    const required = gridSize * gridSize;
    const count = document.querySelectorAll('.word-check:checked:not(:disabled)').length;
    startBtn.innerText = `🚀 START MISSION (${count}/${required})`;
    startBtn.disabled = count < required;
    startBtn.style.opacity = count < required ? "0.5" : "1";
}

// 4. GAME PAGE LOGIC
// Every built-in word up to a difficulty level (1 easy - 3 hard).
function defaultWords(maxLevel) {
    const out = [];
    Object.values(wordPacks).forEach(pack => Object.values(pack).forEach(list => {
        if (Array.isArray(list)) list.forEach(o => { if (o && o.w && (Number(o.d) || 1) <= maxLevel) out.push({ w: o.w, d: o.d }); });
    }));
    return out;
}

function loadGame() {
    const board = document.getElementById('game-board');
    if (!board) return;

    document.getElementById('red-team-display').innerText = localStorage.getItem('teamRedName') || "RED TEAM";
    document.getElementById('blue-team-display').innerText = localStorage.getItem('teamBlueName') || "BLUE TEAM";

    const maxDiff = localStorage.getItem('gameDifficulty') || "2";
    const labels = {"1": "EASY (PRIMARY)", "2": "NORMAL (SEMINARY)", "3": "HARD (SCHOLAR)"};
    const diffDisplay = document.getElementById('difficulty-display');
    if(diffDisplay) diffDisplay.innerText = `INTEL LEVEL: ${labels[maxDiff]}`;

    const gridSize = parseInt(localStorage.getItem('gridSize')) || 5;
    let allSelectedWords = [];
    try { allSelectedWords = JSON.parse(localStorage.getItem('activeWords') || "[]"); } catch (e) {}
    let pool = uniqueWords(allSelectedWords);
    if (pool.length < gridSize * gridSize) {
        // No word packs picked yet (or too few): play with every built-in word at this difficulty.
        // The ⚙️ Settings drawer changes the packs.
        pool = uniqueWords(defaultWords(parseInt(maxDiff) || 2));
        if (pool.length < gridSize * gridSize) pool = uniqueWords(defaultWords(3));
    }
    let gameWords = pool.sort(() => 0.5 - Math.random()).slice(0, gridSize * gridSize);
    gameOver = false;
    
    let roles = ["assassin"];
    let redN = Math.floor((gridSize * gridSize) / 3) + 1;
    let blueN = Math.floor((gridSize * gridSize) / 3);
    for(let i=0; i<redN; i++) roles.push("red");
    for(let i=0; i<blueN; i++) roles.push("blue");
    while(roles.length < (gridSize * gridSize)) roles.push("neutral");
    roles = roles.sort(() => 0.5 - Math.random());

    board.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;
    board.innerHTML = '';
    window.currentGameData = [];

    gameWords.forEach((wordObj, i) => {
        let role = roles[i];
        window.currentGameData.push({ word: wordObj.w, role, revealed: false });
        let card = document.createElement('div');
        card.className = 'card';
        card.id = `card-${i}`;
        card.innerHTML = `<span>${escapeWord(wordObj.w)}</span>`;
        card.onclick = () => {
            if(gameOver || window.currentGameData[i].revealed) return;
            window.currentGameData[i].revealed = true;
            card.classList.add('revealed', role);
            
            if(role === 'assassin') {
                playSound('sound-fail');
                showGameOver();
            } else if (role === 'neutral') {
                toggleTurn();
            } else {
                if (role !== currentTurn) {
                    toggleTurn();
                } else {
                    playSound('sound-correct');
                }
            }
            updateGameScore();
        };
        board.appendChild(card);
    });
    
    currentTurn = 'red';
    updateGameScore();
    generateSpymasterQR();
    startTimer();
}

function updateGameScore() {
    if (!window.currentGameData || !window.currentGameData.length) return;
    const r = window.currentGameData.filter(d => d.role === 'red' && !d.revealed).length;
    const b = window.currentGameData.filter(d => d.role === 'blue' && !d.revealed).length;
    
    const redCount = document.getElementById('red-count');
    const blueCount = document.getElementById('blue-count');
    if(redCount) redCount.innerText = r;
    if(blueCount) blueCount.innerText = b;

    applyTurnGlow();

    if (r === 0) { playSound('sound-win'); showWinner(localStorage.getItem('teamRedName') || "Red Team"); }
    else if (b === 0) { playSound('sound-win'); showWinner(localStorage.getItem('teamBlueName') || "Blue Team"); }
}

function toggleTurn() {
    currentTurn = (currentTurn === 'red') ? 'blue' : 'red';
    applyTurnGlow();
    startTimer();
}

function applyTurnGlow() {
    const redBox = document.querySelector('.red-score');
    const blueBox = document.querySelector('.blue-score');
    if(!redBox || !blueBox) return;
    redBox.classList.toggle('active-team', currentTurn === 'red');
    blueBox.classList.toggle('active-team', currentTurn === 'blue');
}

// Turn length is set on the setup page; 0 means no timer.
function turnLength() {
    const v = parseInt(localStorage.getItem('turnSeconds'));
    return isNaN(v) ? 60 : v;
}

let timerPaused = false;

function startTimer() {
    if(timerInterval) clearInterval(timerInterval);
    const timerEl = document.getElementById('timer');
    if(!timerEl) return;
    timerPaused = false;
    timerEl.classList.remove('low-time');
    seconds = turnLength();
    if (!seconds) {
        timerEl.innerText = "OFF";
        const hint = document.getElementById('timer-hint');
        if (hint) hint.textContent = 'no time limit';
        return;
    }
    timerEl.innerText = seconds + "s";
    updatePauseHint();
    timerInterval = setInterval(() => {
        if (timerPaused || gameOver) return;
        seconds--;
        timerEl.innerText = seconds + "s";
        if(seconds <= 10) timerEl.classList.add('low-time');
        if(seconds <= 0) toggleTurn();
    }, 1000);
}

function togglePause() {
    if (gameOver || !turnLength()) return;
    timerPaused = !timerPaused;
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.innerText = timerPaused ? 'PAUSED' : seconds + 's';
    updatePauseHint();
}

function updatePauseHint() {
    const hint = document.getElementById('timer-hint');
    if (hint) hint.textContent = timerPaused ? 'click to resume' : 'click to pause';
}

function saveSettings(starting) {
    const gSize = document.getElementById('gridSize');
    const dSelect = document.getElementById('difficulty-select');
    const trName = document.getElementById('teamRedName');
    const tbName = document.getElementById('teamBlueName');

    if(gSize) localStorage.setItem('gridSize', gSize.value);
    if(dSelect) localStorage.setItem('gameDifficulty', dSelect.value);
    if(trName) localStorage.setItem('teamRedName', trName.value || "Red Team");
    if(tbName) localStorage.setItem('teamBlueName', tbName.value || "Blue Team");
    const turnSel = document.getElementById('turnSeconds');
    if (turnSel) localStorage.setItem('turnSeconds', turnSel.value);
    const codeIn = document.getElementById('spyCode');
    if (codeIn) localStorage.setItem('spyCode', codeIn.value.trim().toLowerCase() || DEFAULT_SPY_CODE);

    const activeWords = uniqueWords(Array.from(document.querySelectorAll('.word-check:checked:not(:disabled)')).map(cb =>
        ({w: cb.getAttribute('data-word'), d: parseInt(cb.getAttribute('data-level'))})));
    localStorage.setItem('activeWords', JSON.stringify(activeWords));
    const required = Math.pow(parseInt(gSize ? gSize.value : localStorage.getItem('gridSize')) || 5, 2);
    if (starting && activeWords.length < required) {
        alert(`You need at least ${required} different words for this board, but only ${activeWords.length} are picked. Tick more word packs or choose a smaller grid.`);
        return false;
    }
    if(typeof showToast === 'function') showToast(`SETTINGS SAVED! (${activeWords.length} WORDS SELECTED)`);
    return true;
}

// The same word can sit in more than one pack (e.g. "Joseph" in the Old and New Testament); keep it once.
function uniqueWords(list) {
    const seen = new Set();
    return list.filter(o => {
        const k = String(o.w).trim().toLowerCase();
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
    });
}

// Setup page: put back the names, grid, level and word ticks saved last time.
function loadCodenamesSettings() {
    const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
    set('teamRedName', localStorage.getItem('teamRedName'));
    set('teamBlueName', localStorage.getItem('teamBlueName'));
    set('gridSize', localStorage.getItem('gridSize'));
    set('difficulty-select', localStorage.getItem('gameDifficulty'));
    set('turnSeconds', localStorage.getItem('turnSeconds'));
    set('spyCode', spyCode());
    buildWordManager();
    refreshWordVisibility();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('activeWords') || 'null'); } catch (e) {}
    if (Array.isArray(saved) && saved.length) {
        const keep = new Set(saved.map(o => String(o.w).toLowerCase()));
        document.querySelectorAll('.word-check:not(:disabled)').forEach(cb => {
            cb.checked = keep.has(String(cb.getAttribute('data-word')).toLowerCase());
        });
    }
}

function toggleCategory(master, listId) {
    document.querySelectorAll(`#${listId} .word-check:not(:disabled)`).forEach(cb => cb.checked = master.checked);
    updateStartButton();
}

function selectAll() {
    document.querySelectorAll('.word-check:not(:disabled)').forEach(cb => cb.checked = true);
    updateStartButton();
}

function clearAll() {
    document.querySelectorAll('.word-check').forEach(cb => cb.checked = false);
    updateStartButton();
}

function randomAll() {
    clearAll();
    const allValid = Array.from(document.querySelectorAll('.word-check:not(:disabled)'));
    const shuffled = allValid.sort(() => 0.5 - Math.random());
    for(let i = 0; i < Math.min(60, shuffled.length); i++) { 
        shuffled[i].checked = true; 
    }
    updateStartButton();
}

function toggleSpy(show) {
    window.currentGameData.forEach((data, i) => {
        const card = document.getElementById(`card-${i}`);
        if (!data.revealed) {
            show ? card.classList.add('peek', `${data.role}-key`) : card.classList.remove('peek', 'red-key', 'blue-key', 'neutral-key', 'assassin-key');
        }
    });
}

function generateSpymasterQR() {
    const qrContainer = document.getElementById("qrcode");
    if (!qrContainer || typeof QRCode === "undefined") return;

    // The key in the link is scrambled with the spymaster code, so the link alone gives nothing away.
    const layout = window.currentGameData.map(d => (d.role === 'assassin' ? 'X' : d.role[0].toUpperCase())).join('');
    const { k, c } = SpyKey.encode(layout, spyCode());

    const path = window.location.pathname;
    const directory = path.substring(0, path.lastIndexOf('/'));
    const draw = origin => {
        qrContainer.innerHTML = "";
        new QRCode(qrContainer, {
            text: `${origin}${directory}/key.html?k=${k}&c=${c}`,
            width: 160,
            height: 160,
            correctLevel: QRCode.CorrectLevel.H
        });
    };
    draw(window.location.origin);

    // Phones can't open "localhost" (that means the phone itself), so ask the game server for this computer's Wi-Fi address.
    if (['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
        fetch('/api/info', { cache: 'no-store' })
            .then(r => r.json())
            .then(info => {
                const lan = info.publicUrl || (info.lanUrls && info.lanUrls[0]);
                if (lan) draw(new URL(lan).origin);
            })
            .catch(() => {});
    }
}

// Sounds are made in the browser, so they work without internet.
let audioCtx = null;
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + start;
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
}
function playSound(id) {
    if (id === 'sound-correct') { tone(880, 0, 0.3); tone(1320, 0.1, 0.4); }
    else if (id === 'sound-fail') { tone(110, 0, 0.9, 'sawtooth', 0.22); tone(82, 0.15, 1.1, 'square', 0.1); }
    else if (id === 'sound-win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.45, 'triangle', 0.2));
}

function showWinner(name) {
    gameOver = true;
    clearInterval(timerInterval);
    const winName = document.getElementById('winner-name');
    const winOverlay = document.getElementById('winner-overlay');
    if(winName) winName.innerText = name;
    if(winOverlay) winOverlay.style.display = 'flex';
}

function showGameOver() {
    gameOver = true;
    clearInterval(timerInterval);
    const loser = currentTurn === 'red' ? (localStorage.getItem('teamRedName') || "Red Team") : (localStorage.getItem('teamBlueName') || "Blue Team");
    const loseName = document.getElementById('loser-name');
    const loseOverlay = document.getElementById('game-over-overlay');
    if(loseName) loseName.innerText = loser;
    if(loseOverlay) loseOverlay.style.display = 'flex';
}

function toggleFullScreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

function escapeWord(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- My own words (setup page) ---------- */
function loadCustomWords() {
    try { const v = JSON.parse(localStorage.getItem('customWords') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}

// Rebuild the word list but keep the ticks the host has already set.
function rebuildWordsKeepingTicks(extraTicked) {
    const ticked = new Set(Array.from(document.querySelectorAll('.word-check:checked')).map(cb => cb.getAttribute('data-word').toLowerCase()));
    (extraTicked || []).forEach(w => ticked.add(w.toLowerCase()));
    buildWordManager();
    refreshWordVisibility();
    document.querySelectorAll('.word-check:not(:disabled)').forEach(cb => { cb.checked = ticked.has(cb.getAttribute('data-word').toLowerCase()); });
    const mine = document.getElementById('sub-mine');
    if (mine) { mine.style.display = 'block'; const list = document.getElementById('list-mine-mine'); if (list) list.style.display = 'block'; }
    updateStartButton();
}

// Words can be typed one at a time or several at once, separated by commas or new lines.
function addManualWord() {
    const input = document.getElementById('manualWordInput');
    if (!input) return;
    const words = input.value.split(/[,\n]/).map(w => w.replace(/\s+/g, ' ').trim().slice(0, 30)).filter(Boolean);
    if (!words.length) return;
    const list = loadCustomWords();
    const have = new Set(list.map(w => w.toLowerCase()));
    words.forEach(w => { if (!have.has(w.toLowerCase())) { list.push(w); have.add(w.toLowerCase()); } });
    localStorage.setItem('customWords', JSON.stringify(list));
    input.value = '';
    rebuildWordsKeepingTicks(words);
}

function removeCustomWord(word) {
    localStorage.setItem('customWords', JSON.stringify(loadCustomWords().filter(w => w.toLowerCase() !== String(word).toLowerCase())));
    rebuildWordsKeepingTicks();
}

/* ---------- Spymaster code ---------- */
const DEFAULT_SPY_CODE = 'zion';
function spyCode() { return (localStorage.getItem('spyCode') || DEFAULT_SPY_CODE).trim().toLowerCase(); }

// 5. INIT
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('word-pack-container')) buildWordManager();
    if (document.getElementById('game-board')) loadGame();
    
    const diffSelect = document.getElementById('difficulty-select');
    if(diffSelect) diffSelect.addEventListener('change', refreshWordVisibility);
});

// 6. QUESTION MANAGER LOGIC
function openQuestionManager() {
    const modal = document.getElementById('question-manager-modal');
    if(modal) {
        modal.style.display = 'flex';
        renderQuestionManager();
    }
}

function closeQuestionManager() {
    const modal = document.getElementById('question-manager-modal');
    if(modal) modal.style.display = 'none';
}

function renderQuestionManager() {
    const list = document.getElementById('qm-list');
    const pack = document.getElementById('qm-pack') ? document.getElementById('qm-pack').value : null;
    const sub = document.getElementById('qm-sub') ? document.getElementById('qm-sub').value : null;
    const type = document.getElementById('qm-type') ? document.getElementById('qm-type').value : null;
    
    if(!list || !pack) return;
    list.innerHTML = '';

    const db = typeof getJeopardyDatabase === 'function' ? getJeopardyDatabase() : {};

    if (!db[pack]) return;
    
    let questions = [];
    if (sub === 'bonus') {
        questions = db[pack].bonus || [];
        const typeSel = document.getElementById('qm-type');
        if(typeSel) typeSel.disabled = true;
    } else {
        const typeSel = document.getElementById('qm-type');
        if(typeSel) typeSel.disabled = false;
        if (db[pack][sub] && db[pack][sub][type]) {
            questions = db[pack][sub][type];
        }
    }

    if (questions.length === 0) {
        list.innerHTML = '<div class="text-center text-muted p-4">No questions found for this selection.</div>';
        return;
    }

    questions.forEach((qObj, idx) => {
        const item = document.createElement('div');
        item.className = 'list-group-item list-group-item-action bg-dark text-white border-secondary mb-2 rounded p-3';
        item.innerHTML = `
            <div class="d-flex justify-content-between">
                <h5 class="mb-1 text-info">PTS: ${qObj.pts || 'N/A'}</h5>
                <small class="text-muted">Index: ${idx}</small>
            </div>
            <div class="mb-2">
                <strong>Q:</strong> <input type="text" class="form-control bg-secondary text-white mb-1" value="${qObj.q.replace(/"/g, '&quot;')}" id="q-edit-q-${idx}">
            </div>
            <div class="mb-2">
                <strong>A:</strong> <input type="text" class="form-control bg-secondary text-white mb-1" value="${qObj.a.replace(/"/g, '&quot;')}" id="q-edit-a-${idx}">
            </div>
            <div class="mb-2">
                <strong>Hint:</strong> <input type="text" class="form-control bg-secondary text-white mb-1" value="${qObj.hint ? qObj.hint.replace(/"/g, '&quot;') : ''}" id="q-edit-h-${idx}">
            </div>
            <div class="mb-2">
                <strong>Points:</strong> <input type="number" class="form-control bg-secondary text-white mb-1" value="${qObj.pts || 0}" id="q-edit-p-${idx}" style="width: 100px;">
            </div>
            <button class="btn btn-success btn-sm w-100" onclick="saveQuestionEdit('${pack}', '${sub}', '${type}', ${idx})">💾 SAVE CHANGES</button>
        `;
        list.appendChild(item);
    });
}

function saveQuestionEdit(pack, sub, type, idx) {
    const newQ = document.getElementById(`q-edit-q-${idx}`).value;
    const newA = document.getElementById(`q-edit-a-${idx}`).value;
    const newH = document.getElementById(`q-edit-h-${idx}`).value;
    const newP = parseInt(document.getElementById(`q-edit-p-${idx}`).value);

    const newData = { q: newQ, a: newA, hint: newH, pts: newP };
    
    if (typeof saveJeopardyOverride === 'function') {
        saveJeopardyOverride(pack, sub, type, idx, newData);
    }
    
    if(typeof showToast === 'function') showToast("Question Updated!");
    else alert("Question Updated!");
}