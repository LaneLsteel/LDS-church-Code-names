// Who Am I? people and clues.
// Clues go from hardest to easiest. Guessing on clue 1 is worth the most points.
// answer: what counts as right (use " / " between other accepted answers)
// not: guesses that look close but are a different person (they won't count)
// kid: true = good for Primary-age children
// cat: bom (Book of Mormon), ot (Old Testament), nt (New Testament), history (Church history)

const WHO_CATEGORIES = [
    { id: 'bom', label: 'Book of Mormon', icon: '📘' },
    { id: 'ot', label: 'Old Testament', icon: '📜' },
    { id: 'nt', label: 'New Testament', icon: '✝️' },
    { id: 'history', label: 'Church History', icon: '🏛️' },
];

const WHO_PEOPLE = [
    /* ---------------- Book of Mormon ---------------- */
    { cat: 'bom', name: 'Nephi', answer: 'Nephi', kid: true, ref: '1 Nephi 2–18', clues: [
        'I was "large in stature" and had great desires to know the mysteries of God.',
        'My father saw a tree with white, delicious fruit in a dream, and I asked to see it too.',
        'I broke my steel bow in the wilderness and made a new one out of wood.',
        'The Lord showed me how to build a ship to cross the ocean.',
        'I said, "I will go and do the things which the Lord hath commanded." My older brothers were Laman and Lemuel.'] },
    { cat: 'bom', name: 'Lehi', answer: 'Lehi', kid: true, ref: '1 Nephi 1–16', clues: [
        'I lived in Jerusalem during the first year of King Zedekiah.',
        'People mocked me and wanted to kill me for warning that Jerusalem would be destroyed.',
        'One morning I found a round brass ball with two spindles outside my tent door.',
        'I dreamed of an iron rod leading to the tree of life.',
        'I left Jerusalem with my wife Sariah and my sons Laman, Lemuel, Sam and Nephi.'] },
    { cat: 'bom', name: 'Sariah', answer: 'Sariah', ref: '1 Nephi 5; 18:7', clues: [
        'I gave birth to two sons, Jacob and Joseph, in the wilderness.',
        'When my sons were gone a long time, I complained that my husband was a visionary man.',
        'When my sons came back safely, I said I knew of a surety that the Lord had commanded my husband.',
        'My sons went back to Jerusalem to get the brass plates from Laban.',
        'I was Lehi\'s wife and Nephi\'s mother.'] },
    { cat: 'bom', name: 'Enos', answer: 'Enos', ref: 'Enos 1', clues: [
        'My father Jacob taught me "in the nurture and admonition of the Lord."',
        'My whole book in the Book of Mormon is only one chapter long.',
        'I prayed for my own people, the Nephites, and then even for the Lamanites.',
        'A voice told me, "Thy sins are forgiven thee, and thou shalt be blessed."',
        'I went hunting beasts in the forest and ended up praying all day and into the night.'] },
    { cat: 'bom', name: 'King Benjamin', answer: 'King Benjamin / Benjamin', ref: 'Mosiah 2–5', clues: [
        'My son Mosiah became king after me.',
        'I worked with my own hands so my people would not have to pay heavy taxes.',
        'My people pitched their tents with the doors facing the temple to hear me speak.',
        'I had a tower built so more people could hear my last sermon.',
        'I taught, "When ye are in the service of your fellow beings ye are only in the service of your God."'] },
    { cat: 'bom', name: 'Abinadi', answer: 'Abinadi', kid: true, ref: 'Mosiah 11–17', clues: [
        'After being cast out once, I came back among the people in disguise to keep prophesying.',
        'I quoted Isaiah to wicked priests and taught that salvation does not come by the law of Moses alone.',
        'When guards tried to seize me, my face shone and they did not dare touch me.',
        'A young priest named Alma believed my words and wrote them down.',
        'Wicked King Noah had me burned to death because I would not take back my words.'] },
    { cat: 'bom', name: 'Alma the Younger', answer: 'Alma the Younger / Alma', ref: 'Mosiah 27; Alma 4–32', clues: [
        'I gave up the judgment seat so I could spend all my time preaching.',
        'I taught that faith is like a seed planted in your heart.',
        'My companion Amulek and I were put in prison in Ammonihah, and the walls fell down.',
        'My father had the same name as me, and he prayed for me while I was rebelling with the sons of Mosiah.',
        'An angel stopped me and my friends; I fell to the earth and could not speak or move for days.'] },
    { cat: 'bom', name: 'Ammon', answer: 'Ammon', kid: true, ref: 'Mosiah 28; Alma 17–19', clues: [
        'I gave up the chance to be king so I could serve a mission.',
        'A Lamanite king offered me his daughter, but I said I would rather be his servant.',
        'King Lamoni thought I was the Great Spirit.',
        'I defended the king\'s sheep at the waters of Sebus.',
        'I cut off the arms of the robbers who tried to scatter the king\'s flocks.'] },
    { cat: 'bom', name: 'Korihor', answer: 'Korihor', ref: 'Alma 30', clues: [
        'I taught that whatever a person does is no crime.',
        'I said there would be no Christ, and that you cannot know of things you cannot see.',
        'I was brought before Alma and the chief judge.',
        'I demanded a sign, and I was struck so that I could not speak.',
        'I am called an anti-Christ. Later I was trampled to death among the Zoramites.'] },
    { cat: 'bom', name: 'Captain Moroni', answer: 'Captain Moroni', kid: true, ref: 'Alma 43–62', clues: [
        'I was only 25 years old when I was appointed chief captain of the Nephite armies.',
        'I had my soldiers wear breastplates, shields and thick clothing, which surprised the Lamanites.',
        'Mormon wrote that if all men were like me, the powers of hell would be shaken forever.',
        'I wrote an angry letter to the government because they were not sending food and soldiers.',
        'I tore my coat and wrote the Title of Liberty on it.'] },
    { cat: 'bom', name: 'Helaman', answer: 'Helaman', kid: true, ref: 'Alma 37; 53–58', clues: [
        'My father Alma gave me the sacred records and the Liahona to keep.',
        'My father told me, "By small and simple things are great things brought to pass."',
        'I led an army of young men who had never fought before.',
        'Not one of my young soldiers died in battle, though all of them were wounded.',
        'I led the 2,000 stripling warriors.'] },
    { cat: 'bom', name: 'Teancum', answer: 'Teancum', ref: 'Alma 51; 62', clues: [
        'I was a Nephite chief captain who served at the same time as Captain Moroni.',
        'I chased Amalickiah\'s army all the way to the land Bountiful.',
        'I snuck into an enemy camp at night by myself.',
        'I killed the wicked leader Amalickiah with a javelin while he slept in his tent.',
        'Later I killed his brother Ammoron the same way, but I was caught and killed.'] },
    { cat: 'bom', name: 'Samuel the Lamanite', answer: 'Samuel the Lamanite / Samuel', not: 'Samuel the prophet', kid: true, ref: 'Helaman 13–16', clues: [
        'After the people of Zarahemla cast me out, the Lord told me to go back.',
        'I prophesied that in five more years the Savior would be born.',
        'I said a day, a night and a day with no darkness would be a sign of Christ\'s birth.',
        'People shot arrows and threw stones at me, but none of them could hit me.',
        'I was a Lamanite prophet who preached from the top of a city wall.'] },
    { cat: 'bom', name: 'Mormon', answer: 'Mormon', ref: 'Mormon 1–6; Moroni 7', clues: [
        'When I was ten, a man named Ammaron told me where the sacred records were hidden.',
        'I became the leader of all the Nephite armies while I was still a teenager.',
        'In a sermon my son wrote down, I taught that "charity is the pure love of Christ."',
        'I shortened hundreds of years of records onto gold plates.',
        'The Book of Mormon is named after me. My son was Moroni.'] },
    { cat: 'bom', name: 'Moroni', answer: 'Moroni', not: 'Captain Moroni', kid: true, ref: 'Moroni 1; 10; JS—H 1', clues: [
        'I wandered alone for many years after my people were destroyed.',
        'I added the record of the Jaredites, the book of Ether, to the plates.',
        'I wrote a promise that if you ask God with real intent, He will show you the Book of Mormon is true.',
        'I buried the gold plates in the hill Cumorah.',
        'I came to Joseph Smith as an angel, and a statue of me stands on top of many temples.'] },
    { cat: 'bom', name: 'The Brother of Jared', answer: 'Brother of Jared / Mahonri Moriancumer', kid: true, ref: 'Ether 1–3', clues: [
        'My family left the great tower when the Lord confused the languages.',
        'The Lord talked with me for three hours and chastened me for not calling upon Him.',
        'I built barges that were "tight like unto a dish."',
        'I asked the Lord to touch 16 small stones so they would give light.',
        'I saw the finger of the Lord. The Book of Mormon never gives my name, only my brother\'s.'] },

    /* ---------------- Old Testament ---------------- */
    { cat: 'ot', name: 'Adam', answer: 'Adam', kid: true, ref: 'Genesis 2–5; D&C 27:11', clues: [
        'I lived to be 930 years old.',
        'I gave names to all of the animals.',
        'I am also known as Michael, the archangel.',
        'I was cast out of the Garden of Eden.',
        'I was the first man, and Eve was my wife.'] },
    { cat: 'ot', name: 'Eve', answer: 'Eve', kid: true, ref: 'Genesis 3–4; Moses 5:11', clues: [
        'I said that without the Fall we would never have had children or known the joy of our redemption.',
        'My name means "the mother of all living."',
        'My sons included Cain, Abel and Seth.',
        'I ate the fruit of the tree of knowledge of good and evil.',
        'I was the first woman, and Adam was my husband.'] },
    { cat: 'ot', name: 'Noah', answer: 'Noah', kid: true, ref: 'Genesis 5–9', clues: [
        'My grandfather Methuselah lived longer than anyone else in the Bible.',
        'I was 600 years old when the flood came.',
        'I sent a raven and a dove out of a window.',
        'God set a rainbow in the cloud as a promise to me.',
        'I built an ark and brought the animals on board.'] },
    { cat: 'ot', name: 'Abraham', answer: 'Abraham / Abram', kid: true, ref: 'Genesis 12–22; Abraham 1', clues: [
        'I grew up in Ur of the Chaldees, where my father worshipped idols.',
        'I paid tithes to Melchizedek.',
        'God changed my name and promised my descendants would be as many as the stars.',
        'My wife Sarah had a son when she was 90 years old.',
        'God asked me to offer my son Isaac as a sacrifice.'] },
    { cat: 'ot', name: 'Joseph of Egypt', answer: 'Joseph of Egypt / Joseph', not: 'Joseph Smith', kid: true, ref: 'Genesis 37–45', clues: [
        'My mother was Rachel, and my younger brother was Benjamin.',
        'I was falsely accused by Potiphar\'s wife and thrown into prison.',
        'I interpreted Pharaoh\'s dream of seven fat cows and seven thin cows.',
        'My jealous brothers sold me to traders going to Egypt.',
        'My father Jacob gave me a coat of many colors.'] },
    { cat: 'ot', name: 'Moses', answer: 'Moses', kid: true, ref: 'Exodus 2–20', clues: [
        'I fled to Midian, where I married Zipporah and kept sheep.',
        'My brother Aaron spoke for me because I said I was slow of speech.',
        'As a baby I was hidden in a basket in the river, and my sister watched over me.',
        'I saw a bush that burned but was not burned up.',
        'I parted the Red Sea and received the Ten Commandments.'] },
    { cat: 'ot', name: 'Joshua', answer: 'Joshua', kid: true, ref: 'Numbers 14; Joshua 3–6; 24', clues: [
        'I was one of only two spies who said Israel could take the promised land.',
        'I led Israel across the Jordan River on dry ground.',
        'I became the leader of Israel after Moses.',
        'I said, "As for me and my house, we will serve the Lord."',
        'The walls of Jericho fell down when my people shouted.'] },
    { cat: 'ot', name: 'Ruth', answer: 'Ruth', ref: 'Ruth 1–4', clues: [
        'I was a woman from Moab whose husband died.',
        'I gathered leftover grain in the fields of a man named Boaz.',
        'I became the great-grandmother of King David.',
        'I told my mother-in-law, "Whither thou goest, I will go."',
        'My mother-in-law was Naomi, and a book of the Bible is named after me.'] },
    { cat: 'ot', name: 'Samuel', answer: 'Samuel', not: 'Samuel the Lamanite', ref: '1 Samuel 1–16', clues: [
        'My mother Hannah prayed for a child and promised to give him to the Lord.',
        'I grew up at the tabernacle with Eli the priest.',
        'The Lord called my name in the night, and I said, "Speak; for thy servant heareth."',
        'I anointed Saul to be the first king of Israel.',
        'I anointed the shepherd boy David to be the next king.'] },
    { cat: 'ot', name: 'David', answer: 'David / King David', kid: true, ref: '1 Samuel 16–18', clues: [
        'Many of the Psalms are mine, including "The Lord is my shepherd."',
        'I played the harp to calm King Saul.',
        'The prophet Samuel anointed me when I was the youngest son, out watching the sheep.',
        'My best friend Jonathan was the king\'s son.',
        'I defeated the giant Goliath with a sling and a stone.'] },
    { cat: 'ot', name: 'Elijah', answer: 'Elijah', ref: '1 Kings 17–19; 2 Kings 2; D&C 110', clues: [
        'Ravens brought me bread and meat while I hid by a brook.',
        'While I stayed with a widow, her flour and oil never ran out.',
        'I heard the Lord in a still, small voice.',
        'I challenged the priests of Baal, and fire came down from heaven on my altar.',
        'I went up to heaven in a chariot of fire, and I came to the Kirtland Temple to restore the sealing keys.'] },
    { cat: 'ot', name: 'Jonah', answer: 'Jonah', kid: true, ref: 'Jonah 1–4', clues: [
        'A plant grew up to give me shade, and then a worm destroyed it.',
        'I was angry when God spared a wicked city after its people repented.',
        'I tried to sail to Tarshish to run away from what God asked me to do.',
        'The sailors threw me overboard in a storm.',
        'I was swallowed by a great fish and was inside it for three days.'] },
    { cat: 'ot', name: 'Esther', answer: 'Esther / Queen Esther', kid: true, ref: 'Esther 2–8', clues: [
        'I was raised by my cousin Mordecai.',
        'The wicked Haman made a plan to destroy my people.',
        'I asked all the Jews to fast for three days before I went to see the king.',
        'Mordecai told me I may have come to the kingdom "for such a time as this."',
        'I became queen of Persia and saved the Jews.'] },
    { cat: 'ot', name: 'Daniel', answer: 'Daniel', kid: true, ref: 'Daniel 1–6', clues: [
        'I was taken captive to Babylon as a young man.',
        'I refused the king\'s meat and wine and ate simple food and water instead.',
        'I told King Nebuchadnezzar the meaning of his dream about a stone that became a great mountain.',
        'I read the handwriting on the wall.',
        'I was thrown into a den of lions for praying, but God shut the lions\' mouths.'] },

    /* ---------------- New Testament ---------------- */
    { cat: 'nt', name: 'Mary, mother of Jesus', answer: 'Mary', not: 'Mary Magdalene / Mary of Bethany', kid: true, ref: 'Luke 1–2', clues: [
        'When I visited my cousin Elisabeth, her baby leaped inside her.',
        'I was engaged to a carpenter named Joseph.',
        'The angel Gabriel came to visit me.',
        'I laid my baby in a manger in Bethlehem.',
        'I am the mother of Jesus.'] },
    { cat: 'nt', name: 'John the Baptist', answer: 'John the Baptist', kid: true, ref: 'Luke 1; Matthew 3; D&C 13', clues: [
        'My father Zacharias could not speak until I was named.',
        'I ate locusts and wild honey and wore clothing made of camel\'s hair.',
        'I restored the Aaronic Priesthood to Joseph Smith and Oliver Cowdery.',
        'I prepared the way for Jesus by preaching repentance in the wilderness.',
        'I baptized Jesus in the Jordan River.'] },
    { cat: 'nt', name: 'Peter', answer: 'Peter / Simon Peter', kid: true, ref: 'John 1; Matthew 14; 26', clues: [
        'My brother Andrew brought me to meet Jesus.',
        'I was a fisherman, and Jesus changed my name from Simon.',
        'I cut off the ear of the high priest\'s servant.',
        'I walked on the water toward Jesus but began to sink.',
        'I denied knowing Jesus three times before the rooster crowed.'] },
    { cat: 'nt', name: 'Thomas', answer: 'Thomas', ref: 'John 11; 14; 20', clues: [
        'I was also called Didymus, which means "twin."',
        'When Jesus went back toward Jerusalem to see Lazarus, I said, "Let us also go, that we may die with him."',
        'I asked Jesus how we could know the way, and He said, "I am the way, the truth, and the life."',
        'I was not with the other apostles the first time the resurrected Jesus appeared to them.',
        'I said I would not believe until I touched the prints of the nails. People call me "doubting."'] },
    { cat: 'nt', name: 'Zacchaeus', answer: 'Zacchaeus', kid: true, ref: 'Luke 19:1–10', clues: [
        'I lived in Jericho.',
        'I was the chief tax collector there, and I was rich.',
        'I promised to give half of my goods to the poor.',
        'Jesus told me He would stay at my house that day.',
        'I was a short man who climbed a sycamore tree to see Jesus.'] },
    { cat: 'nt', name: 'Martha', answer: 'Martha', ref: 'Luke 10; John 11', clues: [
        'I lived in the town of Bethany.',
        'I told Jesus, "I know that he shall rise again in the resurrection at the last day."',
        'Jesus raised my brother Lazarus from the dead.',
        'Jesus told me I was "careful and troubled about many things."',
        'I was busy serving while my sister Mary sat at Jesus\' feet.'] },
    { cat: 'nt', name: 'Mary Magdalene', answer: 'Mary Magdalene / Magdalene', ref: 'Luke 8:2; John 19–20', clues: [
        'Jesus cast seven devils out of me.',
        'I stood near the cross when Jesus was crucified.',
        'I went to the tomb early in the morning on the first day of the week.',
        'At first I thought the risen Lord was the gardener.',
        'I was the first person to see Jesus after He was resurrected.'] },
    { cat: 'nt', name: 'Paul', answer: 'Paul / Saul', kid: true, ref: 'Acts 9; 27; Romans', clues: [
        'I was a tentmaker and a Roman citizen from Tarsus.',
        'I was shipwrecked on the island of Melita.',
        'I wrote many letters to Church members, like Romans and Corinthians.',
        'I was blinded by a bright light on the road to Damascus.',
        'My name was changed from Saul after I stopped persecuting the followers of Jesus.'] },

    /* ---------------- Church history ---------------- */
    { cat: 'history', name: 'Joseph Smith', answer: 'Joseph Smith', not: 'Joseph F. Smith / Joseph Fielding Smith', kid: true, ref: 'Joseph Smith—History', clues: [
        'I was born in Sharon, Vermont, in 1805.',
        'As a boy I had a painful leg operation and would not drink liquor to dull the pain.',
        'I spent months in Liberty Jail.',
        'I translated the Book of Mormon from gold plates.',
        'In 1820 I saw Heavenly Father and Jesus Christ in a grove of trees.'] },
    { cat: 'history', name: 'Emma Smith', answer: 'Emma Smith / Emma', ref: 'D&C 25', clues: [
        'I grew up in Harmony, Pennsylvania.',
        'I was the first president of the Relief Society.',
        'The Lord asked me to make a selection of hymns for the Church.',
        'I was a scribe while the Book of Mormon was being translated.',
        'I was the wife of the Prophet Joseph Smith.'] },
    { cat: 'history', name: 'Lucy Mack Smith', answer: 'Lucy Mack Smith / Lucy Smith', ref: 'Saints, vol. 1', clues: [
        'I wrote a history of my family that people still read today.',
        'I led a group of Saints by boat across Lake Erie to Kirtland.',
        'I was the mother of eleven children.',
        'My husband was Joseph Smith Sr.',
        'I was the mother of the Prophet Joseph Smith.'] },
    { cat: 'history', name: 'Hyrum Smith', answer: 'Hyrum Smith / Hyrum', ref: 'D&C 124:15; D&C 135', clues: [
        'I served as Patriarch to the Church.',
        'The Lord said He loved me "because of the integrity of [my] heart."',
        'I was one of the Eight Witnesses of the Book of Mormon.',
        'I was the Prophet Joseph Smith\'s older brother.',
        'I was killed with Joseph at Carthage Jail.'] },
    { cat: 'history', name: 'Oliver Cowdery', answer: 'Oliver Cowdery / Oliver', ref: 'D&C 9; 13; JS—H 1', clues: [
        'I was a schoolteacher who boarded with Joseph Smith\'s parents.',
        'I tried to translate, but the Lord said I had not studied it out in my mind.',
        'I was one of the Three Witnesses of the Book of Mormon.',
        'John the Baptist gave the Aaronic Priesthood to Joseph Smith and me.',
        'I was Joseph Smith\'s main scribe while he translated the Book of Mormon.'] },
    { cat: 'history', name: 'Brigham Young', answer: 'Brigham Young / Brigham', kid: true, ref: 'Church History', clues: [
        'I was a carpenter and painter, and I studied the Book of Mormon for about two years before I was baptized.',
        'I was President of the Quorum of the Twelve Apostles when Joseph Smith was killed.',
        'A university in Provo, Utah is named after me.',
        'When I saw the Salt Lake Valley I said, "This is the right place."',
        'I led the pioneers west and was the second President of the Church.'] },
    { cat: 'history', name: 'Russell M. Nelson', answer: 'Russell M. Nelson / Russell Nelson / President Nelson', ref: 'Church History', clues: [
        'I was a heart surgeon before I was called as an apostle.',
        'I was the father of ten children.',
        'I invited the youth to enlist in the Lord\'s youth battalion to help gather Israel.',
        'I asked members to use the full name of The Church of Jesus Christ of Latter-day Saints.',
        'I became President of the Church in 2018.'] },
];
