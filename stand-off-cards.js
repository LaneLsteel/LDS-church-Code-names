// Scripture Stand-Off: people cards, challenge cards, and the scoring rules.
// Used by the big screen, the phones, and the game server (so everyone does the math the same way).
//
// Virtues (1-10): f = Faith, c = Courage, w = Wisdom, ch = Charity
// ability: a bonus that turns on when...
//   tags: the challenge has one of these tags        virtue: the challenge counts this virtue
//   companion: you played that card's id last round   last: it's the final round
//   behind: you are not in the lead before this round
// weak: a penalty that turns on when the challenge has one of these tags (or counts that virtue)

const SO_VIRTUES = [
    { id: 'f', label: 'Faith', icon: '🙏' },
    { id: 'c', label: 'Courage', icon: '🛡️' },
    { id: 'w', label: 'Wisdom', icon: '📖' },
    { id: 'ch', label: 'Charity', icon: '❤️' },
];

const SO_TAGS = {
    wilderness: 'Wilderness', ruler: 'Ruler', battle: 'Battle', teach: 'Teaching', family: 'Family', prayer: 'Prayer',
    service: 'Service', journey: 'Journey', prison: 'Prison', miracle: 'Miracle', persecution: 'Persecution',
    temptation: 'Temptation', repentance: 'Repentance', record: 'Records',
};

const SO_CARDS = [
    /* ---- Book of Mormon ---- */
    { id: 'nephi', name: 'Nephi', cat: 'bom', f: 10, c: 8, w: 7, ch: 6,
      ability: { name: 'I Will Go and Do', bonus: 3, tags: ['wilderness', 'journey'] },
      weak: { name: "Brothers' Grudge", penalty: 2, tags: ['family'] },
      fact: 'Built a ship by following the Lord\'s directions.', ref: '1 Nephi 3:7; 17' },
    { id: 'sam', name: 'Sam', cat: 'bom', f: 7, c: 6, w: 6, ch: 9,
      ability: { name: 'Loyal Brother', bonus: 5, companion: 'nephi' },
      weak: { name: 'Quiet Voice', penalty: 1, tags: ['teach'] },
      fact: 'Believed Nephi and stood by him when Laman and Lemuel rebelled.', ref: '1 Nephi 2:17' },
    { id: 'lehi', name: 'Lehi', cat: 'bom', f: 9, c: 6, w: 9, ch: 7,
      ability: { name: 'Visionary Man', bonus: 2, virtue: 'w' },
      weak: { name: 'Murmuring Sons', penalty: 2, tags: ['family'] },
      fact: 'Saw the tree of life in a dream and led his family out of Jerusalem.', ref: '1 Nephi 8' },
    { id: 'sariah', name: 'Sariah', cat: 'bom', f: 8, c: 6, w: 7, ch: 10,
      ability: { name: "A Mother's Witness", bonus: 3, tags: ['family'] },
      weak: { name: 'Worried Mother', penalty: 2, tags: ['wilderness'] },
      fact: 'Gained a sure testimony when her sons returned with the brass plates.', ref: '1 Nephi 5:8' },
    { id: 'enos', name: 'Enos', cat: 'bom', f: 10, c: 5, w: 7, ch: 9,
      ability: { name: 'Wrestle Before God', bonus: 4, tags: ['prayer', 'repentance'] },
      weak: { name: 'Hunter, Not Soldier', penalty: 2, tags: ['battle'] },
      fact: 'Prayed all day and into the night, and his sins were forgiven.', ref: 'Enos 1:4-5' },
    { id: 'benjamin', name: 'King Benjamin', cat: 'bom', f: 8, c: 6, w: 8, ch: 9,
      ability: { name: "In God's Service", bonus: 3, tags: ['service', 'teach'] },
      weak: { name: 'Old and Tired', penalty: 1, tags: ['battle', 'journey'] },
      fact: 'Taught that serving others is serving God.', ref: 'Mosiah 2:17' },
    { id: 'abinadi', name: 'Abinadi', cat: 'bom', f: 9, c: 10, w: 7, ch: 5,
      ability: { name: 'Shining Face', bonus: 3, tags: ['ruler', 'persecution'] },
      weak: { name: 'Cast Out', penalty: 2, tags: ['family'] },
      fact: 'Testified to King Noah and would not take back his words.', ref: 'Mosiah 13:5; 17' },
    { id: 'alma', name: 'Alma the Younger', cat: 'bom', f: 8, c: 7, w: 9, ch: 7,
      ability: { name: 'Changed Heart', bonus: 4, tags: ['repentance', 'teach'] },
      weak: { name: 'Rebel Past', penalty: 1, tags: ['temptation'] },
      fact: 'Once fought the Church, then became one of its greatest missionaries.', ref: 'Mosiah 27; Alma 36' },
    { id: 'amulek', name: 'Amulek', cat: 'bom', f: 7, c: 8, w: 6, ch: 7,
      ability: { name: 'Second Witness', bonus: 5, companion: 'alma' },
      weak: { name: 'Lost Everything', penalty: 1, tags: ['family'] },
      fact: 'Gave up his riches and friends to preach with Alma.', ref: 'Alma 10; 15:16' },
    { id: 'ammon', name: 'Ammon', cat: 'bom', f: 7, c: 8, w: 7, ch: 9,
      ability: { name: 'Servant First', bonus: 3, tags: ['service', 'teach'] },
      weak: { name: 'Far From Home', penalty: 1, tags: ['family'] },
      fact: 'Chose to be a servant to King Lamoni, then taught him the gospel.', ref: 'Alma 17-18' },
    { id: 'moroni-captain', name: 'Captain Moroni', cat: 'bom', f: 8, c: 9, w: 8, ch: 6,
      ability: { name: 'Title of Liberty', bonus: 3, tags: ['battle'] },
      weak: { name: 'Fiery Letters', penalty: 2, tags: ['ruler'] },
      fact: 'Raised the Title of Liberty to defend his people\'s freedom.', ref: 'Alma 46:12-13' },
    { id: 'teancum', name: 'Teancum', cat: 'bom', f: 7, c: 10, w: 7, ch: 7,
      ability: { name: 'Night Raid', bonus: 4, tags: ['battle'] },
      weak: { name: 'Too Bold', penalty: 2, virtue: 'w' },
      fact: 'Slipped into enemy camps at night to stop wicked leaders.', ref: 'Alma 51:33-34; 62:36' },
    { id: 'helaman', name: 'Helaman', cat: 'bom', f: 8, c: 7, w: 8, ch: 8,
      ability: { name: 'Stripling Warriors', bonus: 3, tags: ['battle', 'family'] },
      weak: { name: 'Few Supplies', penalty: 1, tags: ['wilderness'] },
      fact: 'Led 2,000 young warriors who were taught faith by their mothers.', ref: 'Alma 56:47' },
    { id: 'samuel', name: 'Samuel the Lamanite', cat: 'bom', f: 8, c: 9, w: 7, ch: 7,
      ability: { name: 'Arrows Miss Me', bonus: 4, tags: ['persecution', 'teach'] },
      weak: { name: 'Outsider', penalty: 1, tags: ['ruler'] },
      fact: 'Preached from the city wall while arrows and stones missed him.', ref: 'Helaman 16:2' },
    { id: 'mormon', name: 'Mormon', cat: 'bom', f: 8, c: 8, w: 8, ch: 7,
      ability: { name: 'The Abridger', bonus: 3, tags: ['record'] },
      weak: { name: 'Heavy Heart', penalty: 1, tags: ['teach'] },
      fact: 'Led the Nephite armies as a teenager and shortened the records.', ref: 'Mormon 1-2' },
    { id: 'moroni', name: 'Moroni', cat: 'bom', f: 8, c: 8, w: 7, ch: 7,
      ability: { name: 'Last Stand', bonus: 4, last: true },
      weak: { name: 'All Alone', penalty: 2, tags: ['family'] },
      fact: 'Finished the record alone and buried the plates in Cumorah.', ref: 'Moroni 1; 10' },
    { id: 'jared-brother', name: 'Brother of Jared', cat: 'bom', f: 9, c: 7, w: 8, ch: 7,
      ability: { name: 'Finger of the Lord', bonus: 4, tags: ['miracle', 'journey'] },
      weak: { name: 'Forgot to Pray', penalty: 2, tags: ['prayer'] },
      fact: 'His faith was so great he saw the finger of the Lord.', ref: 'Ether 2:14; 3:6' },

    /* ---- Old Testament ---- */
    { id: 'noah', name: 'Noah', cat: 'ot', f: 10, c: 8, w: 7, ch: 6,
      ability: { name: 'The Rains Came', bonus: 3, tags: ['miracle', 'journey'] },
      weak: { name: 'Ignored Preacher', penalty: 2, tags: ['teach'] },
      fact: 'Built the ark and saved his family from the flood.', ref: 'Genesis 6-9' },
    { id: 'abraham', name: 'Abraham', cat: 'ot', f: 9, c: 7, w: 8, ch: 7,
      ability: { name: 'Father of the Faithful', bonus: 2, virtue: 'f' },
      weak: { name: 'Long Wait', penalty: 1, tags: ['family'] },
      fact: 'Was promised descendants as many as the stars.', ref: 'Genesis 15:5; 22' },
    { id: 'joseph-egypt', name: 'Joseph of Egypt', cat: 'ot', f: 8, c: 6, w: 9, ch: 8,
      ability: { name: 'Fled Temptation', bonus: 4, tags: ['temptation', 'prison'] },
      weak: { name: 'Sold by Brothers', penalty: 1, tags: ['journey'] },
      fact: 'Forgave the brothers who sold him and saved Egypt from famine.', ref: 'Genesis 39; 45' },
    { id: 'moses', name: 'Moses', cat: 'ot', f: 8, c: 8, w: 8, ch: 7,
      ability: { name: 'Part the Sea', bonus: 3, tags: ['journey', 'miracle'] },
      weak: { name: 'Slow of Speech', penalty: 2, tags: ['teach'] },
      fact: 'Led Israel out of Egypt and received the Ten Commandments.', ref: 'Exodus 4:10; 14' },
    { id: 'joshua', name: 'Joshua', cat: 'ot', f: 8, c: 10, w: 7, ch: 6,
      ability: { name: 'Walls Fall Down', bonus: 3, tags: ['battle', 'miracle'] },
      weak: { name: 'Soldier, Not Scholar', penalty: 1, tags: ['record'] },
      fact: 'Said, "As for me and my house, we will serve the Lord."', ref: 'Joshua 6; 24:15' },
    { id: 'ruth', name: 'Ruth', cat: 'ot', f: 8, c: 7, w: 6, ch: 10,
      ability: { name: 'Whither Thou Goest', bonus: 3, tags: ['family', 'journey'] },
      weak: { name: 'Stranger in Israel', penalty: 1, tags: ['ruler'] },
      fact: 'Stayed with her mother-in-law Naomi and became David\'s great-grandmother.', ref: 'Ruth 1:16' },
    { id: 'deborah', name: 'Deborah', cat: 'ot', f: 8, c: 8, w: 9, ch: 6,
      ability: { name: 'Judge of Israel', bonus: 2, virtue: 'w' },
      weak: { name: 'Busy Judge', penalty: 1, tags: ['family'] },
      fact: 'A prophetess and judge who led Israel to victory.', ref: 'Judges 4-5' },
    { id: 'david', name: 'David', cat: 'ot', f: 9, c: 9, w: 6, ch: 7,
      ability: { name: 'Sling and Stone', bonus: 4, tags: ['battle'] },
      weak: { name: 'Fell to Temptation', penalty: 3, tags: ['temptation'] },
      fact: 'Defeated Goliath trusting in the Lord, not in armor.', ref: '1 Samuel 17:45' },
    { id: 'daniel', name: 'Daniel', cat: 'ot', f: 9, c: 8, w: 8, ch: 6,
      ability: { name: "Lions' Den", bonus: 3, tags: ['prison', 'prayer'] },
      weak: { name: 'Captive', penalty: 1, tags: ['journey'] },
      fact: 'Kept praying even when it was against the law.', ref: 'Daniel 6' },
    { id: 'esther', name: 'Esther', cat: 'ot', f: 7, c: 8, w: 8, ch: 8,
      ability: { name: 'For Such a Time', bonus: 4, tags: ['ruler'] },
      weak: { name: 'Palace Life', penalty: 1, tags: ['wilderness'] },
      fact: 'Risked her life before the king to save her people.', ref: 'Esther 4:14-16' },
    { id: 'elijah', name: 'Elijah', cat: 'ot', f: 10, c: 8, w: 7, ch: 6,
      ability: { name: 'Fire From Heaven', bonus: 3, tags: ['miracle', 'teach'] },
      weak: { name: 'Discouraged', penalty: 2, tags: ['wilderness'] },
      fact: 'Called down fire from heaven and heard the still, small voice.', ref: '1 Kings 18-19' },
    { id: 'jonah', name: 'Jonah', cat: 'ot', f: 6, c: 5, w: 8, ch: 7,
      ability: { name: 'Second Chance', bonus: 6, behind: true },
      weak: { name: 'Ran Away', penalty: 3, tags: ['journey'] },
      fact: 'Ran from his mission, then got a second chance and Nineveh repented.', ref: 'Jonah 1-3' },

    /* ---- New Testament ---- */
    { id: 'mary', name: 'Mary', cat: 'nt', f: 8, c: 7, w: 7, ch: 9,
      ability: { name: 'Handmaid of the Lord', bonus: 2, virtue: 'f' },
      weak: { name: 'No Room at the Inn', penalty: 1, tags: ['journey'] },
      fact: 'Was chosen to be the mother of the Son of God.', ref: 'Luke 1:38' },
    { id: 'john-baptist', name: 'John the Baptist', cat: 'nt', f: 9, c: 9, w: 7, ch: 6,
      ability: { name: 'Voice in the Wilderness', bonus: 3, tags: ['wilderness', 'teach'] },
      weak: { name: 'Bold Words', penalty: 2, tags: ['ruler'] },
      fact: 'Prepared the way for Jesus and baptized Him.', ref: 'Matthew 3' },
    { id: 'peter', name: 'Peter', cat: 'nt', f: 8, c: 8, w: 7, ch: 8,
      ability: { name: 'Walk on Water', bonus: 3, tags: ['miracle'] },
      weak: { name: 'Denied Three Times', penalty: 2, tags: ['persecution'] },
      fact: 'Left his nets to follow Jesus and later led the Church.', ref: 'Matthew 14:29; 16:18' },
    { id: 'paul', name: 'Paul', cat: 'nt', f: 8, c: 8, w: 8, ch: 7,
      ability: { name: 'Shipwrecked but Faithful', bonus: 3, tags: ['prison', 'journey'] },
      weak: { name: 'Former Persecutor', penalty: 1, tags: ['family'] },
      fact: 'Went from persecuting Christians to preaching across the world.', ref: 'Acts 9; 27' },
    { id: 'zacchaeus', name: 'Zacchaeus', cat: 'nt', f: 8, c: 7, w: 6, ch: 10,
      ability: { name: 'Give Half', bonus: 4, tags: ['service', 'repentance'] },
      weak: { name: 'Too Short', penalty: 2, tags: ['battle'] },
      fact: 'Climbed a tree to see Jesus and gave half his goods to the poor.', ref: 'Luke 19:1-10' },
    { id: 'magdalene', name: 'Mary Magdalene', cat: 'nt', f: 9, c: 7, w: 7, ch: 8,
      ability: { name: 'First Witness', bonus: 3, tags: ['miracle', 'prayer'] },
      weak: { name: 'Weeping at the Tomb', penalty: 1, tags: ['battle'] },
      fact: 'Was the first to see the resurrected Lord.', ref: 'John 20:11-18' },
    { id: 'thomas', name: 'Thomas', cat: 'nt', f: 5, c: 7, w: 7, ch: 7,
      ability: { name: 'My Lord and My God', bonus: 5, behind: true },
      weak: { name: 'Doubting', penalty: 2, virtue: 'f' },
      fact: 'Doubted, then declared, "My Lord and my God."', ref: 'John 20:28' },
    { id: 'samaritan', name: 'The Good Samaritan', cat: 'nt', f: 7, c: 8, w: 6, ch: 10,
      ability: { name: 'Who Is My Neighbor?', bonus: 4, tags: ['service', 'journey'] },
      weak: { name: 'Outsider', penalty: 1, tags: ['teach'] },
      fact: 'Stopped to help a hurt stranger when others passed by.', ref: 'Luke 10:30-37' },

    /* ---- Church history ---- */
    { id: 'joseph-smith', name: 'Joseph Smith', cat: 'history', f: 9, c: 8, w: 7, ch: 7,
      ability: { name: 'Ask of God', bonus: 3, tags: ['prayer', 'record'] },
      weak: { name: 'Hunted by Mobs', penalty: 1, tags: ['persecution'] },
      fact: 'Prayed in the grove and saw the Father and the Son.', ref: 'Joseph Smith—History 1:17' },
    { id: 'emma', name: 'Emma Smith', cat: 'history', f: 7, c: 8, w: 8, ch: 8,
      ability: { name: 'Elect Lady', bonus: 3, tags: ['family', 'record'] },
      weak: { name: 'Driven From Home', penalty: 1, tags: ['journey'] },
      fact: 'First Relief Society president, and a scribe for the Book of Mormon.', ref: 'D&C 25' },
    { id: 'hyrum', name: 'Hyrum Smith', cat: 'history', f: 7, c: 7, w: 6, ch: 8,
      ability: { name: 'Loyal to the End', bonus: 5, companion: 'joseph-smith' },
      weak: { name: 'Gentle Heart', penalty: 1, tags: ['battle'] },
      fact: 'Stood by his brother Joseph all the way to Carthage Jail.', ref: 'D&C 124:15; 135' },
    { id: 'oliver', name: 'Oliver Cowdery', cat: 'history', f: 8, c: 8, w: 9, ch: 6,
      ability: { name: 'The Scribe', bonus: 3, tags: ['record'] },
      weak: { name: "Didn't Study It Out", penalty: 1, virtue: 'w' },
      fact: 'Wrote down most of the Book of Mormon as Joseph translated.', ref: 'D&C 9:7-8' },
    { id: 'brigham', name: 'Brigham Young', cat: 'history', f: 8, c: 8, w: 8, ch: 7,
      ability: { name: 'This Is the Place', bonus: 3, tags: ['wilderness', 'journey'] },
      weak: { name: 'Stern Leader', penalty: 1, tags: ['family'] },
      fact: 'Led the pioneers across the plains to the Salt Lake Valley.', ref: 'Church History' },
    { id: 'mary-fielding', name: 'Mary Fielding Smith', cat: 'history', f: 8, c: 8, w: 7, ch: 8,
      ability: { name: 'Pioneer Mother', bonus: 3, tags: ['wilderness', 'family'] },
      weak: { name: 'Widowed', penalty: 1, tags: ['ruler'] },
      fact: 'Crossed the plains with her children after her husband Hyrum was killed.', ref: 'Church History' },
];

const SO_CHALLENGES = [
    { id: 'lost', title: 'Lost in the Wilderness', virtues: ['w', 'f'], tags: ['wilderness', 'journey'], text: 'Your family is wandering and food is running out. Find the way.', ref: '1 Nephi 16' },
    { id: 'king', title: 'Stand Before a Wicked King', virtues: ['c', 'f'], tags: ['ruler', 'persecution'], text: 'The king demands you take back your words. Will you stand firm?', ref: 'Mosiah 17' },
    { id: 'city', title: 'Defend the City', virtues: ['c', 'w'], tags: ['battle'], text: 'The enemy is marching on your city. Plan your defense.', ref: 'Alma 49' },
    { id: 'hardheart', title: 'Teach a Hard Heart', virtues: ['w', 'ch'], tags: ['teach'], text: 'Someone who doesn\'t believe is willing to listen. What will you say?', ref: 'Alma 18' },
    { id: 'deep', title: 'Cross the Great Deep', virtues: ['f', 'w'], tags: ['journey', 'miracle'], text: 'Storms toss your ship for days. Trust the Lord to bring you through.', ref: 'Ether 6' },
    { id: 'prison', title: 'Thrown in Prison', virtues: ['f', 'c'], tags: ['prison', 'persecution'], text: 'Bound and mocked for your testimony. Will you endure?', ref: 'Alma 14' },
    { id: 'hungry', title: 'Feed the Hungry', virtues: ['ch', 'w'], tags: ['service'], text: 'A famine has come and people are starving. Find a way to help.', ref: 'Genesis 41' },
    { id: 'forgive', title: 'Forgive Your Brothers', virtues: ['ch', 'f'], tags: ['family', 'repentance'], text: 'The family who hurt you stands before you. Can you forgive?', ref: 'Genesis 45' },
    { id: 'night', title: 'Pray Through the Night', virtues: ['f', 'ch'], tags: ['prayer'], text: 'Your soul hungers. Kneel and pray until the answer comes.', ref: 'Enos 1' },
    { id: 'tempt', title: 'Flee Temptation', virtues: ['f', 'w'], tags: ['temptation'], text: 'Something wrong looks easy right now. Will you walk away?', ref: 'Genesis 39:12' },
    { id: 'mountain', title: 'Climb the Mountain', virtues: ['f', 'c'], tags: ['prayer', 'journey'], text: 'Go up the mountain alone to speak with the Lord.', ref: 'Ether 3; Moses 1' },
    { id: 'family', title: 'Strengthen Your Family', virtues: ['ch', 'w'], tags: ['family'], text: 'Your family is struggling and arguing. Bring them together.', ref: '1 Nephi 2' },
    { id: 'giant', title: 'Face the Giant', virtues: ['c', 'f'], tags: ['battle'], text: 'A giant mocks the Lord\'s people. Who will go out to meet him?', ref: '1 Samuel 17' },
    { id: 'record', title: 'Keep the Sacred Record', virtues: ['w', 'f'], tags: ['record'], text: 'The plates must be kept safe and written for future generations.', ref: 'Mormon 1' },
    { id: 'secret', title: 'Serve in Secret', virtues: ['ch', 'ch'], tags: ['service'], text: 'Help someone without anyone knowing. (Charity counts double!)', ref: 'Matthew 6:3-4' },
    { id: 'wall', title: 'Preach From the Wall', virtues: ['c', 'ch'], tags: ['teach', 'persecution'], text: 'The city has cast you out. Climb the wall and call them to repent.', ref: 'Helaman 13' },
    { id: 'exodus', title: 'Lead the People Out', virtues: ['w', 'c'], tags: ['journey', 'ruler'], text: 'An army is behind you and the sea is ahead. Lead the way.', ref: 'Exodus 14' },
    { id: 'riddle', title: 'A Hard Question', virtues: ['w', 'w'], tags: ['teach', 'ruler'], text: 'Clever men try to trap you with a tricky question. (Wisdom counts double!)', ref: 'Matthew 22:15-22' },
    { id: 'lions', title: "The Lions' Den", virtues: ['f', 'f'], tags: ['prison', 'miracle', 'prayer'], text: 'You prayed when it was against the law. Now face the lions. (Faith counts double!)', ref: 'Daniel 6' },
    { id: 'rally', title: 'Rally the Armies', virtues: ['c', 'c'], tags: ['battle'], text: 'Your people are afraid. Lift the banner and lead them! (Courage counts double!)', ref: 'Alma 46' },
    { id: 'repent', title: 'Repent and Change', virtues: ['f', 'ch'], tags: ['repentance'], text: 'You have made mistakes. Turn back to the Lord with all your heart.', ref: 'Alma 36' },
    { id: 'storm', title: 'Calm in the Storm', virtues: ['f', 'c'], tags: ['miracle', 'journey'], text: 'Waves fill the boat. Keep your eyes on the Savior.', ref: 'Mark 4:37-41' },
];

// Score one card for one challenge.
// ctx: { prev: id of the card this player played last round, last: true in the final round, behind: true if not in the lead }
function soScore(card, ch, ctx) {
    ctx = ctx || {};
    const vLabel = id => (SO_VIRTUES.find(v => v.id === id) || {}).label;
    const lines = [];
    let total = 0;
    ch.virtues.forEach(v => { total += card[v]; lines.push({ text: `${vLabel(v)} ${card[v]}`, n: card[v] }); });
    const hits = (tags) => (tags || []).some(t => ch.tags.includes(t));
    const a = card.ability;
    let abilityOn = false;
    if (a) {
        abilityOn = hits(a.tags) || (a.virtue && ch.virtues.includes(a.virtue)) ||
            (a.companion && ctx.prev === a.companion) || (a.last && ctx.last) || (a.behind && ctx.behind);
        if (abilityOn) { total += a.bonus; lines.push({ text: `✨ ${a.name}`, n: a.bonus }); }
    }
    const w = card.weak;
    let weakOn = false;
    if (w) {
        weakOn = hits(w.tags) || (w.virtue && ch.virtues.includes(w.virtue));
        if (weakOn) { total -= w.penalty; lines.push({ text: `⚠️ ${w.name}`, n: -w.penalty }); }
    }
    return { total, lines, abilityOn: !!abilityOn, weakOn: !!weakOn };
}

// A short sentence describing when an ability or weakness turns on.
function soWhen(x) {
    if (!x) return '';
    const tagText = tags => tags.map(t => SO_TAGS[t] || t).join(' or ');
    const vText = id => (SO_VIRTUES.find(v => v.id === id) || {}).label;
    if (x.companion) { const c = SO_CARDS.find(k => k.id === x.companion); return `if you played ${c ? c.name : x.companion} last round`; }
    if (x.last) return 'in the final round';
    if (x.behind) return "when you're not in the lead";
    if (x.virtue) return `when ${vText(x.virtue)} counts`;
    if (x.tags) return `in ${tagText(x.tags)} challenges`;
    return '';
}

const SO_CATS = { bom: { label: 'Book of Mormon', icon: '📘' }, ot: { label: 'Old Testament', icon: '📜' }, nt: { label: 'New Testament', icon: '✝️' }, history: { label: 'Church History', icon: '🏛️' } };

// Card markup for the browser pages (styles are in stand-off.css).
// ch + ctx (optional): highlight the virtues that count and show the card's power for that challenge.
function soCardHtml(card, ch, ctx, extraClass) {
    const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sc = ch ? soScore(card, ch, ctx) : null;
    const cat = SO_CATS[card.cat] || {};
    const stats = SO_VIRTUES.map(v => {
        const n = ch ? ch.virtues.filter(x => x === v.id).length : 0;
        return `<div class="so-stat ${n ? 'on' : ''}"><span>${v.icon}</span><b>${card[v.id]}</b><small>${v.label}${n > 1 ? ' ×2' : ''}</small></div>`;
    }).join('');
    const a = card.ability, w = card.weak;
    return `<div class="so-card cat-${card.cat} ${extraClass || ''}" data-id="${esc(card.id)}">
        <div class="so-top"><span class="so-cat">${cat.icon || ''} ${esc(cat.label || '')}</span>${sc ? `<span class="so-power" title="Power for this challenge">${sc.total}</span>` : ''}</div>
        <div class="so-name">${esc(card.name)}</div>
        <div class="so-stats">${stats}</div>
        ${a ? `<div class="so-ab ${sc && sc.abilityOn ? 'on' : ''}">✨ <b>${esc(a.name)}</b> +${a.bonus} ${esc(soWhen(a))}</div>` : ''}
        ${w ? `<div class="so-wk ${sc && sc.weakOn ? 'on' : ''}">⚠️ <b>${esc(w.name)}</b> −${w.penalty} ${esc(soWhen(w))}</div>` : ''}
        <div class="so-fact">${esc(card.fact)} <i>${esc(card.ref)}</i></div>
    </div>`;
}

function soChallengeHtml(ch) {
    const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const vs = ch.virtues.reduce((m, v) => (m[v] = (m[v] || 0) + 1, m), {});
    const pills = Object.entries(vs).map(([id, n]) => { const v = SO_VIRTUES.find(x => x.id === id); return `<span class="so-need">${v.icon} ${v.label}${n > 1 ? ' ×2' : ''}</span>`; }).join(' + ');
    return `<div class="so-challenge"><div class="so-ch-kicker">CHALLENGE</div><div class="so-ch-title">${esc(ch.title)}</div>
        <div class="so-ch-text">${esc(ch.text)}</div><div class="so-ch-needs">${pills}</div>
        <div class="so-ch-tags">${ch.tags.map(t => `<span>${esc(SO_TAGS[t] || t)}</span>`).join('')} <i>${esc(ch.ref)}</i></div></div>`;
}

if (typeof module !== 'undefined') module.exports = { SO_VIRTUES, SO_TAGS, SO_CARDS, SO_CHALLENGES, SO_CATS, soScore, soWhen };
