// Question library for Youth Trivia.
// Each category has five questions (100-500 points) for every level: Primary, Youth and Adult.
// Every question lists where it comes from (scripture or Church history) so you can check it at
// churchofjesuschrist.org/study. Answers are kept short so phones can check typed answers.
// Use " / " between answers that should all count, e.g. "5 / five".
//
// Format of each question: [clue, answer, source]

const TRIVIA_LEVELS = [
    { id: 'primary', name: 'Primary', icon: 'fa-child-reaching', blurb: 'Well-known stories. Great for children and families.' },
    { id: 'youth', name: 'Youth', icon: 'fa-user-group', blurb: 'Seminary-level questions for teens.' },
    { id: 'adult', name: 'Adult', icon: 'fa-graduation-cap', blurb: 'Deeper details for scripture scholars.' },
];

const QUESTION_LIBRARY_TEXT = [
    {
        id: 'bom', category: 'Book of Mormon', icon: 'fa-book', group: 'Scriptures',
        levels: {
            primary: [
                ['Which son of Lehi said, "I will go and do the things which the Lord hath commanded"?', 'Nephi', '1 Nephi 3:7'],
                ['What did Nephi build so his family could cross the ocean to the promised land?', 'A ship / boat', '1 Nephi 17-18'],
                ['What was the name of the round brass ball that pointed the way for Lehi\'s family?', 'Liahona', '1 Nephi 16:10; Alma 37:38'],
                ['Who visited the Nephites after His resurrection and blessed their children one by one?', 'Jesus Christ / Jesus', '3 Nephi 11; 17'],
                ['Which Lamanite prophet stood on a city wall to preach while people shot arrows at him?', 'Samuel the Lamanite (Samuel)', 'Helaman 13-16'],
            ],
            youth: [
                ['Who led the 2,000 young warriors whose mothers taught them to have faith?', 'Helaman', 'Alma 53; 56'],
                ['Which king taught, "When ye are in the service of your fellow beings ye are only in the service of your God"?', 'King Benjamin (Benjamin)', 'Mosiah 2:17'],
                ['What did Captain Moroni call the banner he made from his torn coat?', 'Title of Liberty', 'Alma 46:12-13'],
                ['Which prophet was put to death by fire for testifying to King Noah?', 'Abinadi', 'Mosiah 17'],
                ['In Alma 32, Alma compares the word of God to what?', 'A seed', 'Alma 32:28'],
            ],
            adult: [
                ['Which son of King Mosiah became King Lamoni\'s servant and defended his flocks?', 'Ammon', 'Alma 17'],
                ['The people of Limhi found 24 gold plates. Which people\'s record were they?', 'Jaredites (Jaredite)', 'Mosiah 8:9; Ether 1:2'],
                ['What was the name of the high prayer stand the Zoramites used?', 'Rameumptom', 'Alma 31:21'],
                ['Which anti-Christ demanded a sign from Alma and was struck dumb?', 'Korihor', 'Alma 30'],
                ['Lehi named a river after Laman. What did he name the valley after another son?', 'Valley of Lemuel (Lemuel)', '1 Nephi 2:8-10'],
            ],
        },
    },
    {
        id: 'ot', category: 'Old Testament', icon: 'fa-scroll', group: 'Scriptures',
        levels: {
            primary: [
                ['Who built an ark to save his family and the animals from the flood?', 'Noah', 'Genesis 6-8'],
                ['Which young shepherd defeated Goliath with a sling and a stone?', 'David', '1 Samuel 17'],
                ['Who was thrown into a den of lions for praying to God?', 'Daniel', 'Daniel 6'],
                ['What did God put in the sky as a sign of His promise to Noah?', 'Rainbow / A rainbow', 'Genesis 9:13'],
                ['Who was swallowed by a great fish after running away from the Lord?', 'Jonah', 'Jonah 1-2'],
            ],
            youth: [
                ['Whose coat of many colors made his brothers jealous?', 'Joseph', 'Genesis 37'],
                ['What food did the Lord send from heaven to feed the Israelites in the wilderness?', 'Manna', 'Exodus 16'],
                ['The walls of which city fell down after the Israelites marched around it?', 'Jericho', 'Joshua 6'],
                ['Which prophet called down fire from heaven against the priests of Baal on Mount Carmel?', 'Elijah', '1 Kings 18'],
                ['Which prophet picked up Elijah\'s mantle when Elijah was taken up to heaven?', 'Elisha', '2 Kings 2:13'],
            ],
            adult: [
                ['Which prophet heard the Lord not in the wind or fire, but in a "still small voice"?', 'Elijah', '1 Kings 19:11-12'],
                ['Which Syrian army captain was healed of leprosy by washing seven times in the Jordan?', 'Naaman', '2 Kings 5'],
                ['Which prophet saw a valley of dry bones come to life?', 'Ezekiel', 'Ezekiel 37'],
                ['Which judge tested the Lord\'s will with a fleece of wool?', 'Gideon', 'Judges 6:36-40'],
                ['Which high priest raised young Samuel at the tabernacle?', 'Eli', '1 Samuel 1-3'],
            ],
        },
    },
    {
        id: 'nt', category: 'New Testament', icon: 'fa-cross', group: 'Scriptures',
        levels: {
            primary: [
                ['In what town was Jesus born?', 'Bethlehem', 'Luke 2:4-7'],
                ['Who baptized Jesus in the Jordan River?', 'John the Baptist (John)', 'Matthew 3:13-17'],
                ['Which short tax collector climbed a tree to see Jesus?', 'Zacchaeus', 'Luke 19:1-10'],
                ['How many loaves of bread did Jesus use to feed the 5,000?', '5 / five', 'Matthew 14:17-21'],
                ['Which apostle walked on the water toward Jesus but began to sink?', 'Peter', 'Matthew 14:28-31'],
            ],
            youth: [
                ['Saul saw a bright light and heard Jesus on the road to which city?', 'Damascus', 'Acts 9:1-6'],
                ['In which garden did Jesus pray and suffer for our sins?', 'Gethsemane', 'Matthew 26:36-39'],
                ['Which apostle would not believe Jesus had risen until he could see and touch Him?', 'Thomas', 'John 20:24-29'],
                ['What was Jesus\'s first miracle, at a wedding in Cana?', 'Turning water into wine (water into wine)', 'John 2:1-11'],
                ['Who was the first Christian martyr, stoned while he saw Jesus at the right hand of God?', 'Stephen', 'Acts 7:55-60'],
            ],
            adult: [
                ['Which Pharisee came to Jesus by night and was taught he must be born again?', 'Nicodemus', 'John 3:1-5'],
                ['Which disciple at Joppa, also called Dorcas, did Peter raise from the dead?', 'Tabitha', 'Acts 9:36-41'],
                ['On what island was John when he received the book of Revelation?', 'Patmos', 'Revelation 1:9'],
                ['Which young man fell from a third-story window while Paul preached, and was restored to life?', 'Eutychus', 'Acts 20:9-12'],
                ['Which husband and wife lied about the price of their land and fell down dead?', 'Ananias and Sapphira (Ananias)', 'Acts 5:1-10'],
            ],
        },
    },
    {
        id: 'dc', category: 'Doctrine & Covenants', icon: 'fa-book-open', group: 'Scriptures',
        levels: {
            primary: [
                ['Which prophet received most of the revelations in the Doctrine and Covenants?', 'Joseph Smith', 'D&C Introduction'],
                ['What is the name of the Lord\'s law of health?', 'Word of Wisdom', 'D&C 89'],
                ['What do we call giving one-tenth of our increase to the Lord?', 'Tithing', 'D&C 119'],
                ['"Remember the worth of souls is great in the sight of ___."', 'God', 'D&C 18:10'],
                ['Which heavenly messenger restored the Aaronic Priesthood?', 'John the Baptist', 'D&C 13'],
            ],
            youth: [
                ['Which section of the Doctrine and Covenants is the Word of Wisdom?', '89 / Section 89', 'D&C 89'],
                ['Which three apostles restored the Melchizedek Priesthood?', 'Peter, James, and John', 'D&C 27:12'],
                ['"I, the Lord, am bound when ye do what I say." Which section is this?', 'D&C 82 / 82 / Section 82 / D&C 82:10 / 82:10', 'D&C 82:10'],
                ['In which jail did Joseph Smith receive sections 121-123?', 'Liberty Jail (Liberty)', 'D&C 121-123'],
                ['Section 109 is the dedicatory prayer for which temple?', 'Kirtland Temple (Kirtland)', 'D&C 109'],
            ],
            adult: [
                ['According to D&C 130, the Father and the Son have bodies of what?', 'Flesh and bones', 'D&C 130:22'],
                ['Which section describes the three degrees of glory?', '76 / Section 76', 'D&C 76'],
                ['Section 84 teaches the oath and covenant of what?', 'The priesthood / priesthood', 'D&C 84:33-44'],
                ['Who lost the first 116 pages of the Book of Mormon manuscript?', 'Martin Harris', 'D&C 3; 10'],
                ['Which section records Jesus Christ, Moses, Elias and Elijah appearing in the Kirtland Temple?', '110 / Section 110', 'D&C 110'],
            ],
        },
    },
    {
        id: 'pgp', category: 'Pearl of Great Price', icon: 'fa-gem', group: 'Scriptures',
        levels: {
            primary: [
                ['Who saw Heavenly Father and Jesus Christ in a grove of trees in 1820?', 'Joseph Smith', 'Joseph Smith-History 1:17'],
                ['Who were the first man and woman on the earth?', 'Adam and Eve', 'Moses 3-4'],
                ['How old was Joseph Smith when he had the First Vision?', '14 / fourteen', 'Joseph Smith-History 1:7, 14'],
                ['Which angel told Joseph Smith about the gold plates?', 'Moroni', 'Joseph Smith-History 1:33-35'],
                ['What is the name of the great star nearest to the throne of God?', 'Kolob', 'Abraham 3:2-9'],
            ],
            youth: [
                ['Which Bible verse did Joseph Smith read that led him to pray in the grove?', 'James 1:5', 'Joseph Smith-History 1:11-12'],
                ['"This is my work and my ___ - to bring to pass the immortality and eternal life of man."', 'Glory', 'Moses 1:39'],
                ['Enoch\'s city was "of one heart and one mind." What was it called?', 'Zion', 'Moses 7:18-19'],
                ['Which book in the Pearl of Great Price was translated from Egyptian papyri?', 'Book of Abraham (Abraham)', 'Abraham (introduction)'],
                ['Which part of the Pearl of Great Price is Joseph Smith\'s inspired version of Matthew 24?', 'Joseph Smith-Matthew', 'Joseph Smith-Matthew'],
            ],
            adult: [
                ['After seeing God, Moses said, "Now, for this cause I know that man is ___."', 'Nothing', 'Moses 1:10'],
                ['Who told Moses, "Moses, son of man, worship me"?', 'Satan', 'Moses 1:12'],
                ['How many facsimiles (drawings) are in the Book of Abraham?', '3 / three', 'Abraham, Facsimiles 1-3'],
                ['In Abraham 3, the Lord showed Abraham spirits before the world was. What did He call many of them?', 'Noble and great ones (noble and great)', 'Abraham 3:22-23'],
                ['The 2026 youth theme comes from the Lord\'s words to which prophet: "Walk with me"?', 'Enoch', 'Moses 6:34'],
            ],
        },
    },
    {
        id: 'aof', category: 'Articles of Faith', icon: 'fa-list-ol', group: 'Scriptures',
        levels: {
            primary: [
                ['How many Articles of Faith are there?', '13 / thirteen', 'Articles of Faith'],
                ['"We believe in God, the Eternal Father, and in His Son, Jesus Christ, and in the ___."', 'Holy Ghost', 'Articles of Faith 1:1'],
                ['"We believe in being honest, true, chaste, benevolent, virtuous, and in doing ___ to all men."', 'Good', 'Articles of Faith 1:13'],
                ['Who wrote the Articles of Faith?', 'Joseph Smith', 'Articles of Faith'],
                ['According to the fourth Article of Faith, what is the first principle of the gospel?', 'Faith in the Lord Jesus Christ (faith)', 'Articles of Faith 1:4'],
            ],
            youth: [
                ['Which Article of Faith begins "We believe in being honest"?', '13 / thirteenth / 13th', 'Articles of Faith 1:13'],
                ['Faith, repentance, baptism, and what are the first principles and ordinances of the gospel?', 'Gift of the Holy Ghost (Holy Ghost)', 'Articles of Faith 1:4'],
                ['Which Article of Faith says the Bible and the Book of Mormon are the word of God?', '8 / eighth / 8th', 'Articles of Faith 1:8'],
                ['Men will be punished for their own sins, and not for whose transgression?', 'Adam\'s (Adam)', 'Articles of Faith 1:2'],
                ['The Articles of Faith first appeared in an 1842 letter to a newspaper editor. What is the letter called?', 'Wentworth Letter (Wentworth)', 'Articles of Faith; Church History'],
            ],
            adult: [
                ['All mankind may be saved by obedience to the laws and what of the Gospel?', 'Ordinances', 'Articles of Faith 1:3'],
                ['Which Article of Faith says Zion will be built upon the American continent?', '10 / tenth / 10th', 'Articles of Faith 1:10'],
                ['A man must be called of God by prophecy, and by the ___ of hands.', 'Laying on (laying on of hands)', 'Articles of Faith 1:5'],
                ['We believe in obeying, honoring, and sustaining the ___.', 'Law', 'Articles of Faith 1:12'],
                ['Article 6 lists apostles, prophets, pastors, teachers, and which other calling?', 'Evangelists', 'Articles of Faith 1:6'],
            ],
        },
    },
    {
        id: 'history', category: 'Church History', icon: 'fa-landmark', group: 'Gospel & History',
        levels: {
            primary: [
                ['In what year did Joseph Smith see the First Vision?', '1820', 'Joseph Smith-History 1:14-17'],
                ['What book did Joseph Smith translate from gold plates?', 'Book of Mormon', 'Joseph Smith-History 1:59-67'],
                ['What did many pioneers pull across the plains with their belongings?', 'Handcarts / handcart', 'Saints, Vol. 2'],
                ['Who led the pioneers to the Salt Lake Valley?', 'Brigham Young', 'Saints, Vol. 2'],
                ['In what year was the Church organized?', '1830', 'D&C 20:1'],
            ],
            youth: [
                ['What city did the Saints build on the Mississippi River in Illinois?', 'Nauvoo', 'Saints, Vol. 1'],
                ['In 1848, seagulls saved the pioneers\' crops by eating what insects?', 'Crickets', 'Church History'],
                ['Where were Joseph and Hyrum Smith martyred?', 'Carthage Jail (Carthage)', 'D&C 135'],
                ['What was the first temple built in this dispensation?', 'Kirtland Temple (Kirtland)', 'D&C 109'],
                ['On what date did Brigham Young enter the Salt Lake Valley?', 'July 24, 1847 (July 24)', 'Church History'],
            ],
            adult: [
                ['Who was Joseph Smith\'s wife and the first Relief Society president?', 'Emma Smith (Emma)', 'D&C 25; Church History'],
                ['In what year was the Relief Society organized?', '1842', 'Daughters in My Kingdom'],
                ['In what New York town was the Church organized on April 6, 1830?', 'Fayette', 'D&C 20 (heading)'],
                ['Which of the Three Witnesses was also the main scribe for the Book of Mormon?', 'Oliver Cowdery', 'Joseph Smith-History 1:66-67'],
                ['Which apostle led the first missionaries to Great Britain in 1837?', 'Heber C. Kimball (Kimball)', 'Saints, Vol. 1'],
            ],
        },
    },
    {
        id: 'prophets', category: 'Prophets & Apostles', icon: 'fa-users', group: 'Gospel & History',
        levels: {
            primary: [
                ['Who was the first prophet of this dispensation?', 'Joseph Smith', 'Joseph Smith-History'],
                ['Which prophet led the Saints west to Utah?', 'Brigham Young', 'Church History'],
                ['How many apostles are in the Quorum of the Twelve Apostles?', '12 / twelve', 'D&C 107:23-24'],
                ['What do we call the prophet and his two counselors?', 'First Presidency', 'D&C 107:22'],
                ['Which prophet presented "The Family: A Proclamation to the World" in 1995?', 'Gordon B. Hinckley (Hinckley)', 'The Family Proclamation'],
            ],
            youth: [
                ['Which prophet is known for the phrase "Every member a missionary"?', 'David O. McKay (McKay)', 'Teachings of Presidents: David O. McKay'],
                ['Which prophet, President from 2008 to 2018, was known for rescuing the one and visiting widows?', 'Thomas S. Monson (Monson)', 'Church History'],
                ['Which prophet received the 1978 revelation extending the priesthood to all worthy men?', 'Spencer W. Kimball (Kimball)', 'Official Declaration 2'],
                ['Which prophet introduced ministering and home-centered gospel learning in 2018?', 'Russell M. Nelson (Nelson)', 'General Conference 2018'],
                ['Which prophet called the Book of Mormon "the keystone of our religion" and urged us to flood the earth with it?', 'Ezra Taft Benson (Benson)', 'Teachings of Presidents: Ezra Taft Benson'],
            ],
            adult: [
                ['Who was the third President of the Church?', 'John Taylor (Taylor)', 'Church History'],
                ['Which prophet issued the 1890 Manifesto (Official Declaration 1)?', 'Wilford Woodruff (Woodruff)', 'Official Declaration 1'],
                ['Which prophet received the vision of the redemption of the dead in 1918?', 'Joseph F. Smith', 'D&C 138'],
                ['Which prophet received a revelation on tithing in St. George, Utah, in 1899?', 'Lorenzo Snow (Snow)', 'Teachings of Presidents: Lorenzo Snow'],
                ['Which prophet served the shortest time as President, about nine months in 1994-1995?', 'Howard W. Hunter (Hunter)', 'Teachings of Presidents: Howard W. Hunter'],
            ],
        },
    },
    {
        id: 'jesus', category: 'Life of Jesus', icon: 'fa-hands-praying', group: 'Gospel & History',
        levels: {
            primary: [
                ['In what was baby Jesus laid after He was born?', 'Manger', 'Luke 2:7'],
                ['What did Jesus calm on the Sea of Galilee?', 'Storm / The storm / wind and waves', 'Mark 4:37-39'],
                ['In the parable, a shepherd leaves 99 sheep to find how many lost sheep?', '1 / one', 'Luke 15:4'],
                ['Which friend of Jesus was raised from the dead after four days?', 'Lazarus', 'John 11'],
                ['In the parable, who helped the hurt man after a priest and a Levite passed by?', 'Good Samaritan (Samaritan)', 'Luke 10:30-37'],
            ],
            youth: [
                ['In the parable of the prodigal son, what did the father have killed for the feast?', 'Fatted calf (calf)', 'Luke 15:23'],
                ['How many lepers did Jesus heal, when only one came back to thank Him?', '10 / ten', 'Luke 17:12-17'],
                ['In the parable of the ten virgins, what did the five foolish virgins not have enough of?', 'Oil', 'Matthew 25:1-13'],
                ['In which pool did Jesus tell a man born blind to wash?', 'Siloam (pool of Siloam)', 'John 9:7'],
                ['In the parable of the talents, how many talents did the servant who buried his receive?', '1 / one', 'Matthew 25:14-30'],
            ],
            adult: [
                ['With seven loaves, Jesus fed how many men, besides women and children?', '4000 / 4,000 / four thousand', 'Matthew 15:32-38'],
                ['What was the name of the blind beggar Jesus healed near Jericho?', 'Bartimaeus', 'Mark 10:46-52'],
                ['At which pool did Jesus heal a man who had been sick for 38 years?', 'Bethesda (pool of Bethesda)', 'John 5:2-9'],
                ['In the parable of the unmerciful servant, how many talents did the king forgive?', '10000 / 10,000 / ten thousand', 'Matthew 18:23-35'],
                ['Whose daughter did Jesus raise, saying "Talitha cumi"?', 'Jairus', 'Mark 5:22-42'],
            ],
        },
    },
    {
        id: 'whosaid', category: 'Who Said It?', icon: 'fa-quote-left', group: 'Gospel & History',
        levels: {
            primary: [
                ['"I will go and do the things which the Lord hath commanded."', 'Nephi', '1 Nephi 3:7'],
                ['"Behold the handmaid of the Lord; be it unto me according to thy word."', 'Mary', 'Luke 1:38'],
                ['"As for me and my house, we will serve the Lord."', 'Joshua', 'Joshua 24:15'],
                ['"Not my will, but thine, be done." (said in Gethsemane)', 'Jesus Christ / Jesus', 'Luke 22:42'],
                ['"Speak; for thy servant heareth."', 'Samuel', '1 Samuel 3:10'],
            ],
            youth: [
                ['"I know not, save the Lord commanded me." (about offering sacrifices)', 'Adam', 'Moses 5:6'],
                ['"Thou art the Christ, the Son of the living God."', 'Peter', 'Matthew 16:16'],
                ['"Almost thou persuadest me to be a Christian."', 'King Agrippa (Agrippa)', 'Acts 26:28'],
                ['"I had seen a vision; I knew it, and I knew that God knew it."', 'Joseph Smith', 'Joseph Smith-History 1:25'],
                ['"O be wise; what can I say more?"', 'Jacob', 'Jacob 6:12'],
            ],
            adult: [
                ['"Behold, I am a disciple of Jesus Christ, the Son of God."', 'Mormon', '3 Nephi 5:13'],
                ['"Is there not a cause?"', 'David', '1 Samuel 17:29'],
                ['"If ye have faith ye hope for things which are not seen, which are true."', 'Alma', 'Alma 32:21'],
                ['"Adam fell that men might be; and men are, that they might have joy."', 'Lehi', '2 Nephi 2:25'],
                ['"I have fought a good fight, I have finished my course, I have kept the faith."', 'Paul', '2 Timothy 4:7'],
            ],
        },
    },
    {
        id: 'numbers', category: 'Scripture Numbers', icon: 'fa-hashtag', group: 'Gospel & History',
        levels: {
            primary: [
                ['On which day of the Creation did God rest?', '7 / seventh / 7th', 'Genesis 2:2'],
                ['How many commandments did Moses receive on tablets of stone?', '10 / ten', 'Exodus 20'],
                ['How many apostles did Jesus call?', '12 / twelve', 'Matthew 10:1-4'],
                ['For how many days and nights did it rain during Noah\'s flood?', '40 / forty', 'Genesis 7:12'],
                ['How many stripling warriors first marched with Helaman?', '2000 / 2,000 / two thousand', 'Alma 53:22; 56:3'],
            ],
            youth: [
                ['How many sons did Lehi have?', '6 / six', '1 Nephi 2:5; 18:7'],
                ['How many years did the Israelites wander in the wilderness?', '40 / forty', 'Numbers 14:33'],
                ['How many books are in the Book of Mormon?', '15 / fifteen', 'Book of Mormon'],
                ['How many days was Jonah in the belly of the fish?', '3 / three', 'Jonah 1:17'],
                ['How many stones did the brother of Jared bring for the Lord to touch?', '16 / sixteen', 'Ether 3:1'],
            ],
            adult: [
                ['How many psalms are in the book of Psalms?', '150', 'Psalms'],
                ['How many books are in the Old Testament?', '39 / thirty-nine', 'Old Testament'],
                ['How old was Methuselah when he died?', '969', 'Genesis 5:27'],
                ['How many sections are in the Doctrine and Covenants?', '138', 'Doctrine and Covenants'],
                ['How many of Helaman\'s stripling warriors were killed in battle?', '0 / none / zero', 'Alma 56:56; 57:25'],
            ],
        },
    },
    {
        id: 'women', category: 'Women of the Scriptures', icon: 'fa-person-dress', group: 'Gospel & History',
        levels: {
            primary: [
                ['Who was the mother of Jesus?', 'Mary', 'Luke 1:26-31'],
                ['Who was the first woman, called "the mother of all living"?', 'Eve', 'Moses 4:26'],
                ['Who was the wife of Lehi and mother of Nephi?', 'Sariah', '1 Nephi 2:5'],
                ['Which queen risked her life to save her people, the Jews?', 'Esther', 'Esther 4-8'],
                ['Who watched over baby Moses in his basket by the river?', 'Miriam', 'Exodus 2:4-8; 15:20'],
            ],
            youth: [
                ['Which elderly woman gave birth to Isaac?', 'Sarah', 'Genesis 21:1-3'],
                ['Which Moabite woman told Naomi, "Whither thou goest, I will go"?', 'Ruth', 'Ruth 1:16'],
                ['Which Lamanite servant ran from house to house telling people of God\'s power?', 'Abish', 'Alma 19:16-17'],
                ['Who was the first person to see the resurrected Christ?', 'Mary Magdalene', 'John 20:11-18'],
                ['Which prophetess and judge led Israel with Barak?', 'Deborah', 'Judges 4'],
            ],
            adult: [
                ['Which wife of Jacob was the mother of Joseph?', 'Rachel', 'Genesis 30:22-24'],
                ['Which prophetess, 84 years old, gave thanks when she saw baby Jesus at the temple?', 'Anna', 'Luke 2:36-38'],
                ['Which woman hid the Israelite spies in Jericho?', 'Rahab', 'Joshua 2'],
                ['Who was the mother of the prophet Samuel?', 'Hannah', '1 Samuel 1:20'],
                ['Which sister of Martha sat at Jesus\'s feet and "hath chosen that good part"?', 'Mary', 'Luke 10:38-42'],
            ],
        },
    },
];

// Turn the short [clue, answer, source] lists into full question objects.
const DEFAULT_QUESTION_LIBRARY = QUESTION_LIBRARY_TEXT.map(cat => ({
    id: cat.id,
    category: cat.category,
    icon: cat.icon,
    group: cat.group,
    levels: Object.fromEntries(Object.entries(cat.levels).map(([level, list]) => [
        level,
        list.map(([clue, answer, ref], i) => ({ points: (i + 1) * 100, type: 'text', clue, answer, ref })),
    ])),
}));
