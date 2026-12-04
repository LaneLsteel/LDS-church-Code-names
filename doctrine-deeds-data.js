// Doctrine & Deeds question bank and saved edits.
// Shared by jeopardy.html (the board) and setup.html (the question editor).

function getJeopardyDatabase() {
    const overrides = JSON.parse(localStorage.getItem('jQuestionsOverrides') || "{}");
    // Deep copy base to avoid mutation issues
    const db = JSON.parse(JSON.stringify(jeopardyDatabase)); 

    for (const packId in overrides) {
        if (!db[packId]) continue;
        
        // Handle Bonus (array at pack level)
        if (overrides[packId].bonus) {
            overrides[packId].bonus.forEach(o => {
                if (db[packId].bonus[o.index]) {
                    Object.assign(db[packId].bonus[o.index], o.data);
                }
            });
        }

        // Handle Subcats
        for (const subId in overrides[packId]) {
            if (subId === 'bonus') continue;
            if (!db[packId][subId]) continue;

            for (const typeId in overrides[packId][subId]) {
                if (!db[packId][subId][typeId]) continue;
                
                overrides[packId][subId][typeId].forEach(o => {
                    if (db[packId][subId][typeId][o.index]) {
                        Object.assign(db[packId][subId][typeId][o.index], o.data);
                    }
                });
            }
        }
    }
    return db;
}

function saveJeopardyOverride(packId, subId, typeId, index, newData) {
    const overrides = JSON.parse(localStorage.getItem('jQuestionsOverrides') || "{}");
    
    if (!overrides[packId]) overrides[packId] = {};
    
    if (subId === 'bonus') {
        if (!overrides[packId].bonus) overrides[packId].bonus = [];
        const existing = overrides[packId].bonus.find(x => x.index === index);
        if (existing) existing.data = newData;
        else overrides[packId].bonus.push({ index, data: newData });
    } else {
        if (!overrides[packId][subId]) overrides[packId][subId] = {};
        if (!overrides[packId][subId][typeId]) overrides[packId][subId][typeId] = [];
        
        const existing = overrides[packId][subId][typeId].find(x => x.index === index);
        if (existing) existing.data = newData;
        else overrides[packId][subId][typeId].push({ index, data: newData });
    }
    
    localStorage.setItem('jQuestionsOverrides', JSON.stringify(overrides));
}

        const jeopardyDatabase = {
    ot: {
        bonus: [
            {q: "In Genesis 5, it states Noah had 3 kids. How many years apart was Noah's first son from his last son?", a: "Japheth was 50 years older than Ham. (Japheth at 450, Ham at 500)", hint: "Search Moses 8:12"}
        ],
        people: {
            knowledge: [
                {q: "Who was the oldest man in the Bible?", a: "Methuselah (969 years)", pts: 100, hint: "Genesis 5"},
                {q: "Who was sold into Egypt by his brothers?", a: "Joseph", pts: 200, hint: "Genesis 37"},
                {q: "Who led the Israelites out of Egypt?", a: "Moses", pts: 300, hint: "Exodus"},
                {q: "Who killed Goliath with a sling?", a: "David", pts: 100, hint: "1 Samuel 17"},
                {q: "Who was thrown into a den of lions?", a: "Daniel", pts: 200, hint: "Daniel 6"},
                {q: "Who was swallowed by a great fish?", a: "Jonah", pts: 300, hint: "Jonah 1"}
            ],
            action: [
                {q: "Act out David fighting Goliath.", a: "Sling and stone", pts: 100, hint: "Action"},
                {q: "Mime Moses parting the Red Sea.", a: "Staff and water", pts: 200, hint: "Action"},
                {q: "Strike a pose: Lot's wife turning to salt.", a: "Look back and freeze", pts: 300, hint: "Action"},
                {q: "Act out Daniel praying in the lions' den.", a: "Kneeling/Lions roaring", pts: 100, hint: "Action"},
                {q: "Mime Samson pushing down the pillars.", a: "Pushing outward", pts: 200, hint: "Action"},
                {q: "Act out Noah herding animals onto the Ark.", a: "Guiding animals", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What can we learn from Joseph forgiving his brothers?", a: "Forgiveness brings peace", pts: 100, hint: "Mission"},
                {q: "How was Moses like the Savior?", a: "He delivered his people", pts: 200, hint: "Mission"},
                {q: "Why did the Lord change Abram's name to Abraham?", a: "New Covenant / Father of Many", pts: 300, hint: "Mission"},
                {q: "What does David's victory teach us about fear?", a: "God is bigger than our giants", pts: 100, hint: "Mission"},
                {q: "Why did Daniel keep praying despite the law?", a: "Obeying God over man", pts: 200, hint: "Mission"},
                {q: "What does Jonah teach us about second chances?", a: "God is merciful/Repentance", pts: 300, hint: "Mission"}
            ]
        },
        places: {
            knowledge: [
                {q: "Where did Adam and Eve live before the Fall?", a: "Garden of Eden", pts: 100, hint: "Genesis 2"},
                {q: "Where did the Ark rest after the flood?", a: "Mount Ararat", pts: 200, hint: "Genesis 8"},
                {q: "Where did Moses receive the 10 Commandments?", a: "Mount Sinai", pts: 300, hint: "Exodus 19"},
                {q: "What city's walls fell down after marching?", a: "Jericho", pts: 100, hint: "Joshua 6"},
                {q: "Where was the Temple built in the Old Testament?", a: "Jerusalem", pts: 200, hint: "History"},
                {q: "What wicked cities were destroyed by fire?", a: "Sodom and Gomorrah", pts: 300, hint: "Genesis 19"}
            ],
            action: [
                {q: "Build a 'Tower of Babel' using shoes/items in 30s.", a: "Must stand for 5s", pts: 100, hint: "Action"},
                {q: "Draw the Garden of Eden in 30s.", a: "Team must guess", pts: 200, hint: "Action"},
                {q: "Act out walking through the Red Sea.", a: "Walls of water", pts: 300, hint: "Action"},
                {q: "Mime marching around Jericho and shouting.", a: "Marching/Trumpets", pts: 100, hint: "Action"},
                {q: "Act out climbing Mount Sinai.", a: "Climbing/Holding tablets", pts: 200, hint: "Action"},
                {q: "Draw 'The Lions' Den'.", a: "Lions/Cave", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What does 'Zion' mean in the scriptures?", a: "Pure in Heart / One Heart", pts: 100, hint: "Mission"},
                {q: "Why are temples often built on mountains?", a: "Close to heaven", pts: 200, hint: "Mission"},
                {q: "How do we make our homes like the Garden of Eden?", a: "Keep commandments/Peace", pts: 300, hint: "Mission"},
                {q: "What does the destruction of Jericho teach about obedience?", a: "Exact obedience brings miracles", pts: 100, hint: "Mission"},
                {q: "Why is Jerusalem called the Holy City?", a: "Center of worship/Prophets", pts: 200, hint: "Mission"},
                {q: "What does 'Babylon' represent in scriptures?", a: "The World/Wickedness", pts: 300, hint: "Mission"}
            ]
        },
        things: {
            knowledge: [
                {q: "What sign did God give Noah?", a: "Rainbow", pts: 100, hint: "Genesis 9"},
                {q: "What food fell from heaven for Israel?", a: "Manna", pts: 200, hint: "Exodus 16"},
                {q: "What object turned into a serpent for Moses?", a: "His Staff", pts: 300, hint: "Exodus 4"},
                {q: "What did David use to kill Goliath?", a: "A Sling (and stone)", pts: 100, hint: "1 Samuel 17"},
                {q: "What did Joseph's father give him?", a: "Coat of many colors", pts: 200, hint: "Genesis 37"},
                {q: "What was kept inside the Ark of the Covenant?", a: "Tablets, Manna, Aaron's Rod", pts: 300, hint: "Hebrews 9"}
            ],
            action: [
                {q: "Mime eating Manna.", a: "Gather and eat", pts: 100, hint: "Action"},
                {q: "Form the shape of the Ark with your arms/bodies.", a: "Boat shape", pts: 200, hint: "Action"},
                {q: "Act out the Burning Bush.", a: "Fire but not consumed", pts: 300, hint: "Action"},
                {q: "Mime putting on a colorful coat.", a: "Strutting/Showing off", pts: 100, hint: "Action"},
                {q: "Act out using a sling.", a: "Spinning and throwing", pts: 200, hint: "Action"},
                {q: "Draw 'The Ten Commandments'.", a: "Two tablets", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What does the Rainbow represent?", a: "God's Covenant/Promises", pts: 100, hint: "Mission"},
                {q: "What is the 'Manna' for us today?", a: "Daily Scripture Study/Prayer", pts: 200, hint: "Mission"},
                {q: "Why did the Israelites need the Tabernacle?", a: "God's presence among them", pts: 300, hint: "Mission"},
                {q: "What does the 'Coat of Many Colors' represent?", a: "Favor/Birthright", pts: 100, hint: "Mission"},
                {q: "What does the Staff of Moses represent?", a: "Priesthood Authority", pts: 200, hint: "Mission"},
                {q: "Why are the Ten Commandments still important?", a: "Basis of morality/God's law", pts: 300, hint: "Mission"}
            ]
        },
        mastery: {
            knowledge: [
                {q: "Finish: 'This is my work and my glory...'", a: "...to bring to pass the immortality and eternal life of man.", pts: 100, hint: "Moses 1:39"},
                {q: "Which scripture teaches we are created in God's image?", a: "Genesis 1:26-27", pts: 200, hint: "Genesis"},
                {q: "Finish: 'Choose you this day...'", a: "...whom ye will serve.", pts: 300, hint: "Joshua 24:15"},
                {q: "Where is 'Trust in the Lord with all thine heart'?", a: "Proverbs 3:5-6", pts: 100, hint: "Proverbs"},
                {q: "Which prophet said 'Surely the Lord God will do nothing, but he revealeth his secret...'?", a: "Amos (3:7)", pts: 200, hint: "Amos"},
                {q: "What is the law of the Sabbath?", a: "Keep it holy", pts: 300, hint: "Exodus 20:8"}
            ],
            action: [
                {q: "Recite Moses 1:39 from memory.", a: "Work and Glory", pts: 100, hint: "Action"},
                {q: "Act out 'The Sabbath Day' (Exodus 20:8).", a: "Rest/Worship", pts: 200, hint: "Action"},
                {q: "Draw 'Trust in the Lord' (Prov 3:5-6).", a: "Heart/Path", pts: 300, hint: "Action"},
                {q: "Act out 'Choose you this day' (Joshua 24).", a: "Making a choice", pts: 100, hint: "Action"},
                {q: "Mime a prophet revealing secrets (Amos 3:7).", a: "Speaking/Listening to God", pts: 200, hint: "Action"},
                {q: "Recite the first 4 Commandments.", a: "No other gods, Idols, Name in vain, Sabbath", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does knowing you are God's child (Gen 1:27) help you?", a: "Self-worth/Potential", pts: 100, hint: "Mission"},
                {q: "What does it mean to 'trust in the Lord with all thine heart'?", a: "Obey even when hard", pts: 200, hint: "Mission"},
                {q: "Why is the Sabbath a sign between us and God?", a: "Shows our priorities", pts: 300, hint: "Mission"},
                {q: "Why do we need prophets (Amos 3:7)?", a: "To know God's will today", pts: 100, hint: "Mission"},
                {q: "What does it mean to serve the Lord 'in truth and with all your heart'?", a: "Sincerity/Diligence", pts: 200, hint: "Mission"},
                {q: "How does tithing (Malachi 3) open the windows of heaven?", a: "Blessings/Faith", pts: 300, hint: "Mission"}
            ]
        },
        references: {
            knowledge: [
                {q: "Where is 'This is my work and my glory'?", a: "Moses 1:39", pts: 100, hint: "Pearl of Great Price"},
                {q: "Where is 'Choose you this day whom ye will serve'?", a: "Joshua 24:15", pts: 200, hint: "Joshua"},
                {q: "Where is 'Trust in the Lord with all thine heart'?", a: "Proverbs 3:5-6", pts: 300, hint: "Proverbs"},
                {q: "Where is 'Though your sins be as scarlet'?", a: "Isaiah 1:18", pts: 100, hint: "Isaiah"},
                {q: "Where is 'Woe unto them that call evil good'?", a: "Isaiah 5:20", pts: 200, hint: "Isaiah"},
                {q: "Where is 'Surely the Lord God will do nothing but he revealeth his secret'?", a: "Amos 3:7", pts: 300, hint: "Amos"},
                {q: "Where is 'Will a man rob God?' (Tithing)?", a: "Malachi 3:8-10", pts: 100, hint: "Malachi"},
                {q: "Where is the Ten Commandments found?", a: "Exodus 20:3-17", pts: 200, hint: "Exodus"},
                {q: "Where is 'I created man in mine own image'?", a: "Genesis 1:26-27", pts: 300, hint: "Genesis"}
            ],
            action: [
                {q: "Find Moses 1:39 in your scriptures (or app) in 15 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite the first 4 words of Genesis 1:1.", a: "In the beginning God...", pts: 200, hint: "Action"},
                {q: "Act out 'Elijah turning the hearts' (Malachi 4).", a: "Turning around/Hearts", pts: 300, hint: "Action"},
                {q: "Find Isaiah 53:3-5 (Christ's suffering) in 20 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite Amos 3:7.", a: "Surely the Lord God...", pts: 200, hint: "Action"},
                {q: "Draw 'The Stick of Judah and Joseph' (Ezekiel 37).", a: "Two sticks/Books", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does Moses 1:39 change how you see yourself?", a: "Divine potential", pts: 100, hint: "Mission"},
                {q: "Why is the warning in Isaiah 5:20 relevant today?", a: "Confusing good and evil", pts: 200, hint: "Mission"},
                {q: "How does paying tithing (Malachi 3) show faith?", a: "Trusting God with money", pts: 300, hint: "Mission"}
            ]
        }
    },
    nt: {
        bonus: [
            {q: "In the parable of the ten virgins, what did the five foolish virgins lack that the five wise virgins had?", a: "Oil for their lamps", hint: "Matthew 25"}
        ],
        people: {
            knowledge: [
                {q: "Who baptized Jesus?", a: "John the Baptist", pts: 100, hint: "Matthew 3"},
                {q: "Who walked on water with Jesus but sank?", a: "Peter", pts: 200, hint: "Matthew 14"},
                {q: "Who betrayed Jesus for 30 pieces of silver?", a: "Judas Iscariot", pts: 300, hint: "Matthew 26"},
                {q: "Who was the mother of Jesus?", a: "Mary", pts: 100, hint: "Luke 1"},
                {q: "Who climbed a sycamore tree to see Jesus?", a: "Zacchaeus", pts: 200, hint: "Luke 19"},
                {q: "Who did Jesus raise from the dead after 4 days?", a: "Lazarus", pts: 300, hint: "John 11"}
            ],
            action: [
                {q: "Act out the Wise Men following the star.", a: "Looking up/Traveling", pts: 100, hint: "Action"},
                {q: "Mime Peter fishing.", a: "Casting nets", pts: 200, hint: "Action"},
                {q: "Act out Zacchaeus climbing the tree.", a: "Climbing/Looking", pts: 300, hint: "Action"},
                {q: "Mime John the Baptist baptizing.", a: "Dipping in water", pts: 100, hint: "Action"},
                {q: "Act out Lazarus coming out of the tomb.", a: "Walking stiffly/Wrapped", pts: 200, hint: "Action"},
                {q: "Mime Mary holding baby Jesus.", a: "Rocking baby", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "Why did Jesus need to be baptized?", a: "To fulfill all righteousness", pts: 100, hint: "Mission"},
                {q: "What can we learn from Peter sinking?", a: "Keep eyes on Jesus, not the storm", pts: 200, hint: "Mission"},
                {q: "How can we be like the Good Samaritan?", a: "Help those in need", pts: 300, hint: "Mission"},
                {q: "What does Mary's example teach about submission to God?", a: "'Be it unto me according to thy word'", pts: 100, hint: "Mission"},
                {q: "What does Zacchaeus teach about seeking Jesus?", a: "Make effort to see Him", pts: 200, hint: "Mission"},
                {q: "Why is the resurrection of Lazarus important?", a: "Shows Jesus' power over death", pts: 300, hint: "Mission"}
            ]
        },
        places: {
            knowledge: [
                {q: "Where was Jesus born?", a: "Bethlehem", pts: 100, hint: "Luke 2"},
                {q: "Where did Jesus suffer for our sins?", a: "Gethsemane", pts: 200, hint: "Matthew 26"},
                {q: "Where was Jesus baptized?", a: "River Jordan", pts: 300, hint: "Matthew 3"},
                {q: "Where did Jesus grow up?", a: "Nazareth", pts: 100, hint: "Luke 2"},
                {q: "Where was Jesus crucified?", a: "Golgotha / Calvary", pts: 200, hint: "Matthew 27"},
                {q: "What sea did Jesus calm the storm on?", a: "Sea of Galilee", pts: 300, hint: "Mark 4"}
            ],
            action: [
                {q: "Draw the stable in Bethlehem.", a: "Manger/Star", pts: 100, hint: "Action"},
                {q: "Act out the Sermon on the Mount.", a: "Preaching to crowd", pts: 200, hint: "Action"},
                {q: "Mime the storm on the Sea of Galilee.", a: "Rocking boat/Wind", pts: 300, hint: "Action"},
                {q: "Act out walking to Emmaus.", a: "Walking and talking", pts: 100, hint: "Action"},
                {q: "Draw the Garden Tomb.", a: "Cave with stone rolled away", pts: 200, hint: "Action"},
                {q: "Mime Jesus cleansing the Temple.", a: "Overturning tables", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "Why is Gethsemane important to you?", a: "Atonement/Forgiveness", pts: 100, hint: "Mission"},
                {q: "What does 'Golgotha' mean?", a: "Place of the Skull", pts: 200, hint: "Mission"},
                {q: "Why did Jesus teach in the Temple?", a: "It is His Father's house", pts: 300, hint: "Mission"},
                {q: "What happened at the River Jordan?", a: "Baptism/Dove/Voice of Father", pts: 100, hint: "Mission"},
                {q: "Why is the Empty Tomb good news?", a: "He is Risen!", pts: 200, hint: "Mission"},
                {q: "What can we learn from the Sea of Galilee miracles?", a: "Faith overcomes fear", pts: 300, hint: "Mission"}
            ]
        },
        things: {
            knowledge: [
                {q: "What gifts did the Wise Men bring?", a: "Gold, Frankincense, Myrrh", pts: 100, hint: "Matthew 2"},
                {q: "What did Jesus use to feed the 5,000?", a: "5 Loaves and 2 Fishes", pts: 200, hint: "Matthew 14"},
                {q: "What was placed on Jesus' head?", a: "Crown of Thorns", pts: 300, hint: "Matthew 27"},
                {q: "What did the widow cast into the treasury?", a: "Two Mites", pts: 100, hint: "Mark 12"},
                {q: "What did Jesus wash at the Last Supper?", a: "The Disciples' Feet", pts: 200, hint: "John 13"},
                {q: "What was rolled away from the tomb?", a: "A Stone", pts: 300, hint: "Matthew 28"}
            ],
            action: [
                {q: "Mime breaking bread.", a: "Sacrament/Last Supper", pts: 100, hint: "Action"},
                {q: "Act out the widow casting in her mites.", a: "Giving all", pts: 200, hint: "Action"},
                {q: "Draw a 'Lamp under a bushel'.", a: "Hiding light", pts: 300, hint: "Action"},
                {q: "Mime washing feet.", a: "Service/Humility", pts: 100, hint: "Action"},
                {q: "Act out carrying a cross.", a: "Heavy burden", pts: 200, hint: "Action"},
                {q: "Mime fishing with a net.", a: "Throwing net", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What does the 'Living Water' represent?", a: "Gospel of Jesus Christ", pts: 100, hint: "Mission"},
                {q: "What is the 'Armor of God'?", a: "Spiritual protection (Truth, Faith, etc)", pts: 200, hint: "Mission"},
                {q: "Why is the Sacrament bread broken?", a: "Remembrance of Christ's body", pts: 300, hint: "Mission"},
                {q: "What does the widow's mite teach about giving?", a: "It's about the heart, not amount", pts: 100, hint: "Mission"},
                {q: "Why did Jesus wash feet?", a: "To teach servant leadership", pts: 200, hint: "Mission"},
                {q: "What does the Cross represent?", a: "Sacrifice and Love", pts: 300, hint: "Mission"}
            ]
        },
        mastery: {
            knowledge: [
                {q: "Finish: 'For God so loved the world...'", a: "...that he gave his only begotten Son.", pts: 100, hint: "John 3:16"},
                {q: "Finish: 'Let your light so shine...'", a: "...that they may see your good works.", pts: 200, hint: "Matt 5:16"},
                {q: "Which scripture mentions 'Faith without works is dead'?", a: "James 2:17", pts: 300, hint: "James"},
                {q: "Where is 'Come unto me, all ye that labour'?", a: "Matthew 11:28-30", pts: 100, hint: "Matthew"},
                {q: "What is the 'Great Commandment'?", a: "Love God (Matt 22:37)", pts: 200, hint: "Matthew"},
                {q: "Finish: 'If ye love me...'", a: "...keep my commandments.", pts: 300, hint: "John 14:15"}
            ],
            action: [
                {q: "Recite John 3:16.", a: "For God so loved...", pts: 100, hint: "Action"},
                {q: "Act out 'Ye are the light of the world'.", a: "Holding up light", pts: 200, hint: "Action"},
                {q: "Draw 'The Body is a Temple' (1 Cor 6:19).", a: "Temple/Body", pts: 300, hint: "Action"},
                {q: "Act out 'Come unto me' (Matt 11).", a: "Welcoming arms", pts: 100, hint: "Action"},
                {q: "Mime 'Love thy neighbor'.", a: "Helping/Hugging", pts: 200, hint: "Action"},
                {q: "Recite John 14:15.", a: "If ye love me...", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How do we let our light shine?", a: "Example/Service", pts: 100, hint: "Mission"},
                {q: "What does it mean to be 'born of water and of the Spirit'?", a: "Baptism and Holy Ghost", pts: 200, hint: "Mission"},
                {q: "Why is faith dead without works?", a: "Action shows belief", pts: 300, hint: "Mission"},
                {q: "How does Christ give us rest (Matt 11)?", a: "Takes our burdens/sins", pts: 100, hint: "Mission"},
                {q: "Why is loving God the first commandment?", a: "It leads to obeying all others", pts: 200, hint: "Mission"},
                {q: "How do we show love for Jesus?", a: "Keeping commandments", pts: 300, hint: "Mission"}
            ]
        },
        references: {
            knowledge: [
                {q: "Where is 'Let your light so shine'?", a: "Matthew 5:14-16", pts: 100, hint: "Sermon on Mount"},
                {q: "Where is 'Come unto me, all ye that labour'?", a: "Matthew 11:28-30", pts: 200, hint: "Matthew"},
                {q: "Where is 'Thou art the Christ, the Son of the living God'?", a: "Matthew 16:15-19", pts: 300, hint: "Peter's testimony"},
                {q: "Where is 'For God so loved the world'?", a: "John 3:16", pts: 100, hint: "John"},
                {q: "Where is 'If ye love me, keep my commandments'?", a: "John 14:15", pts: 200, hint: "John"},
                {q: "Where is 'This is life eternal'?", a: "John 17:3", pts: 300, hint: "Intercessory Prayer"},
                {q: "Where is 'Faith without works is dead'?", a: "James 2:17-18", pts: 100, hint: "James"},
                {q: "Where is 'Your body is the temple of the Holy Ghost'?", a: "1 Corinthians 6:19-20", pts: 200, hint: "Paul"},
                {q: "Where is 'In the resurrection they neither marry, nor are given in marriage'?", a: "Matthew 22:30", pts: 300, hint: "Matthew"}
            ],
            action: [
                {q: "Find John 3:16 in 10 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite Matthew 5:16.", a: "Let your light...", pts: 200, hint: "Action"},
                {q: "Act out 'Putting on the Armor of God' (Eph 6).", a: "Helmet, Shield, Sword...", pts: 300, hint: "Action"},
                {q: "Find James 1:5 in 10 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite Luke 2:10-11 (Christmas story).", a: "Fear not...", pts: 200, hint: "Action"},
                {q: "Draw 'Faith without works' (James 2).", a: "Dead body/Skeleton", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does knowing your body is a temple (1 Cor 6) affect your choices?", a: "Modesty/Health", pts: 100, hint: "Mission"},
                {q: "Why is John 17:3 the definition of Eternal Life?", a: "Knowing God IS life", pts: 200, hint: "Mission"},
                {q: "How can you apply James 1:5 today?", a: "Pray for answers", pts: 300, hint: "Mission"}
            ]
        }
    },
    bom: {
        bonus: [
            {q: "King Benjamin taught that when we are in the service of our fellow beings, who are we also in the service of?", a: "God", hint: "Mosiah 2:17"}
        ],
        people: {
            knowledge: [
                {q: "Who was the first prophet in the Book of Mormon?", a: "Lehi", pts: 100, hint: "1 Nephi 1"},
                {q: "Who returned to Jerusalem for the plates?", a: "Nephi (and brothers)", pts: 100, hint: "1 Nephi 3"},
                {q: "Who prayed all day and night for forgiveness?", a: "Enos", pts: 200, hint: "Enos 1"},
                {q: "Who suffered death by fire for his testimony?", a: "Abinadi", pts: 200, hint: "Mosiah 17"},
                {q: "Who led the 2,000 Stripling Warriors?", a: "Helaman", pts: 300, hint: "Alma 53"},
                {q: "Who buried the plates?", a: "Moroni", pts: 300, hint: "Moroni 10"}
            ],
            action: [
                {q: "Mime Nephi breaking his bow.", a: "Snap/Sadness", pts: 100, hint: "Action"},
                {q: "Act out Ammon defending the sheep.", a: "Cutting off arms (pretend!)", pts: 100, hint: "Action"},
                {q: "Act out Abinadi in chains.", a: "Bound but preaching", pts: 200, hint: "Action"},
                {q: "Mime Captain Moroni raising the Title of Liberty.", a: "Waving flag", pts: 200, hint: "Action"},
                {q: "Mime Enos praying all day.", a: "Kneeling/Looking up", pts: 300, hint: "Action"},
                {q: "Act out Samuel the Lamanite on the wall.", a: "Dodging arrows", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "Why did Lehi leave Jerusalem?", a: "Warned of destruction/Obedience", pts: 100, hint: "Mission"},
                {q: "Why did Laman and Lemuel murmur?", a: "They knew not the dealings of God", pts: 100, hint: "Mission"},
                {q: "What does Abinadi teach about courage?", a: "Stand for truth alone", pts: 200, hint: "Mission"},
                {q: "How did the 2,000 warriors survive?", a: "Faith/Mothers' teachings", pts: 200, hint: "Mission"},
                {q: "What does it mean to 'stand as a witness' like Alma?", a: "Baptismal Covenant", pts: 300, hint: "Mission"},
                {q: "Why is Moroni's promise important?", a: "How we know truth", pts: 300, hint: "Mission"}
            ]
        },
        places: {
            knowledge: [
                {q: "Where did Lehi's family travel first?", a: "Wilderness", pts: 100, hint: "1 Nephi"},
                {q: "Where did Jesus appear to the Nephites?", a: "Temple in Bountiful", pts: 100, hint: "3 Nephi 11"},
                {q: "Where did Alma baptize the believers?", a: "Waters of Mormon", pts: 200, hint: "Mosiah 18"},
                {q: "What city was destroyed by fire in 3 Nephi?", a: "Zarahemla", pts: 200, hint: "3 Nephi 8"},
                {q: "Where were the plates buried?", a: "Hill Cumorah", pts: 300, hint: "Mormon 6"},
                {q: "Where did the Zoramites pray on stands?", a: "Rameumptom", pts: 300, hint: "Alma 31"}
            ],
            action: [
                {q: "Draw the Tree of Life.", a: "Tree/Fruit/River", pts: 100, hint: "Action"},
                {q: "Act out the Rameumptom prayer.", a: "Standing high/Pride", pts: 100, hint: "Action"},
                {q: "Act out the journey in the wilderness.", a: "Walking/Tents", pts: 200, hint: "Action"},
                {q: "Draw the Hill Cumorah.", a: "Hill/Box", pts: 200, hint: "Action"},
                {q: "Mime building the ship.", a: "Nephi's tools", pts: 300, hint: "Action"},
                {q: "Mime the destruction in 3 Nephi.", a: "Shaking/Darkness", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What does the 'Great and Spacious Building' represent?", a: "Pride of the world", pts: 100, hint: "Mission"},
                {q: "What does the wilderness teach us about trials?", a: "God guides us through them", pts: 100, hint: "Mission"},
                {q: "Why is the Waters of Mormon 'beautiful'?", a: "Place of covenants", pts: 200, hint: "Mission"},
                {q: "Why was the Rameumptom prayer wrong?", a: "Pride/Repetitive/No heart", pts: 200, hint: "Mission"},
                {q: "How do we 'come unto Christ' today?", a: "Covenants/Repentance", pts: 300, hint: "Mission"},
                {q: "Why did Jesus appear at the Temple?", a: "Holy place/Focus", pts: 300, hint: "Mission"}
            ]
        },
        things: {
            knowledge: [
                {q: "What guided Lehi's family in the wilderness?", a: "Liahona", pts: 100, hint: "1 Nephi 16"},
                {q: "What weapon did Nephi make?", a: "A wooden bow", pts: 100, hint: "1 Nephi 16"},
                {q: "What did Joseph Smith use to translate?", a: "Urim and Thummim", pts: 200, hint: "JS-History"},
                {q: "What did the Brother of Jared bring to the Lord?", a: "16 Stones", pts: 200, hint: "Ether 3"},
                {q: "What represents the Word of God in Lehi's dream?", a: "Iron Rod", pts: 300, hint: "1 Nephi 8"},
                {q: "What was written on the Title of Liberty?", a: "God, Religion, Freedom, Peace, Wives, Children", pts: 300, hint: "Alma 46"}
            ],
            action: [
                {q: "Mime holding the Iron Rod.", a: "Clinging tight", pts: 100, hint: "Action"},
                {q: "Mime using a bow and arrow.", a: "Pulling back string", pts: 100, hint: "Action"},
                {q: "Draw the Gold Plates.", a: "Book/Rings", pts: 200, hint: "Action"},
                {q: "Act out touching stones (Brother of Jared).", a: "Touching finger", pts: 200, hint: "Action"},
                {q: "Act out the Liahona working.", a: "Pointing way", pts: 300, hint: "Action"},
                {q: "Draw the Title of Liberty.", a: "Flag/Coat", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does the Liahona work like our conscience?", a: "Works by faith/diligence", pts: 100, hint: "Mission"},
                {q: "What does Nephi's broken bow teach us?", a: "Do what you can/Proactive faith", pts: 100, hint: "Mission"},
                {q: "Why were the plates made of gold?", a: "To preserve them/not rust", pts: 200, hint: "Mission"},
                {q: "Why did the Brother of Jared need light?", a: "Darkness in vessels/Guidance", pts: 200, hint: "Mission"},
                {q: "What happens if we let go of the Iron Rod?", a: "Lost in mists of darkness", pts: 300, hint: "Mission"},
                {q: "What are we fighting for today (Title of Liberty)?", a: "Family/Freedom/Faith", pts: 300, hint: "Mission"}
            ]
        },
        mastery: {
            knowledge: [
                {q: "Finish: 'I will go and do...'", a: "...the things which the Lord hath commanded.", pts: 100, hint: "1 Nephi 3:7"},
                {q: "Where is 'When ye are in the service of your fellow beings'?", a: "Mosiah 2:17", pts: 100, hint: "Mosiah"},
                {q: "Finish: 'Adam fell that men might be...'", a: "...and men are, that they might have joy.", pts: 200, hint: "2 Nephi 2:25"},
                {q: "Finish: 'It is upon the rock of our Redeemer...'", a: "...that ye must build your foundation.", pts: 200, hint: "Helaman 5:12"},
                {q: "Which scripture is 'Faith is not to have a perfect knowledge'?", a: "Alma 32:21", pts: 300, hint: "Alma"},
                {q: "What is Moroni 10:4-5 about?", a: "Praying to know the truth", pts: 300, hint: "Moroni"}
            ],
            action: [
                {q: "Recite 1 Nephi 3:7.", a: "Go and Do", pts: 100, hint: "Action"},
                {q: "Act out serving someone (Mosiah 2:17).", a: "Helping hand", pts: 100, hint: "Action"},
                {q: "Act out 'Put off the Natural Man' (Mosiah 3:19).", a: "Change/Repent", pts: 200, hint: "Action"},
                {q: "Mime building on a rock vs sand.", a: "Strong vs falling", pts: 200, hint: "Action"},
                {q: "Draw 'Faith as a seed' (Alma 32).", a: "Plant/Grow", pts: 300, hint: "Action"},
                {q: "Recite 'Men are that they might have joy'.", a: "2 Nephi 2:25", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How can we 'feast upon the words of Christ'?", a: "Study deeply", pts: 100, hint: "Mission"},
                {q: "Why is service serving God?", a: "We are His hands", pts: 100, hint: "Mission"},
                {q: "What does it mean to be 'free to choose'?", a: "Agency/Liberty vs Captivity", pts: 200, hint: "Mission"},
                {q: "What is the 'Natural Man'?", a: "Enemy to God/Unrepentant", pts: 200, hint: "Mission"},
                {q: "How do we build our foundation on the Rock (Helaman 5:12)?", a: "Obedience/Christ", pts: 300, hint: "Mission"},
                {q: "How does the Holy Ghost reveal truth?", a: "Feelings/Thoughts", pts: 300, hint: "Mission"}
            ]
        },
        references: {
            knowledge: [
                {q: "Where is 'I will go and do'?", a: "1 Nephi 3:7", pts: 100, hint: "Nephi"},
                {q: "Where is 'When ye are in the service of your fellow beings'?", a: "Mosiah 2:17", pts: 100, hint: "King Benjamin"},
                {q: "Where is 'Adam fell that men might be'?", a: "2 Nephi 2:25", pts: 200, hint: "Lehi"},
                {q: "Where is 'Believe in God... believe that he is'?", a: "Mosiah 4:9", pts: 200, hint: "King Benjamin"},
                {q: "Where is 'Free to choose liberty and eternal life'?", a: "2 Nephi 2:27", pts: 300, hint: "Lehi"},
                {q: "Where is 'Faith is not to have a perfect knowledge'?", a: "Alma 32:21", pts: 300, hint: "Alma"},
                {q: "Where is 'Build your foundation on the rock of our Redeemer'?", a: "Helaman 5:12", pts: 100, hint: "Helaman"},
                {q: "Where is 'I am a disciple of Jesus Christ'?", a: "3 Nephi 5:13", pts: 200, hint: "Mormon"},
                {q: "Where is 'Ask with a sincere heart, with real intent'?", a: "Moroni 10:4-5", pts: 300, hint: "Moroni"}
            ],
            action: [
                {q: "Find 1 Nephi 3:7 in 10 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite 2 Nephi 2:25.", a: "Adam fell...", pts: 200, hint: "Action"},
                {q: "Act out 'Building on a Rock' (Helaman 5).", a: "Laying stones", pts: 300, hint: "Action"},
                {q: "Find Alma 32:21 in 15 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite Moroni 10:4 (first part).", a: "And when ye shall receive...", pts: 200, hint: "Action"},
                {q: "Draw 'The Spirit of the Lord' (soft voice).", a: "Dove/Heart", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does 1 Nephi 3:7 help when you have a hard task?", a: "God prepares a way", pts: 100, hint: "Mission"},
                {q: "Why is the foundation in Helaman 5:12 the only safe one?", a: "Christ is sure", pts: 200, hint: "Mission"},
                {q: "How can you use Moroni 10:4-5 to help a friend?", a: "Invite them to pray", pts: 300, hint: "Mission"}
            ]
        }
    },
    dc: {
        bonus: [
            {q: "According to D&C 8, the Holy Ghost speaks to us in what two ways?", a: "In our mind and in our heart", hint: "D&C 8:2-3"}
        ],
        people: {
            knowledge: [
                {q: "Who was the first Prophet of the Restoration?", a: "Joseph Smith", pts: 100, hint: "JS-History"},
                {q: "Who lost the 116 pages?", a: "Martin Harris", pts: 100, hint: "D&C 3"},
                {q: "Who was the main scribe for the Book of Mormon?", a: "Oliver Cowdery", pts: 200, hint: "D&C"},
                {q: "Who was Joseph's brother that died with him?", a: "Hyrum Smith", pts: 200, hint: "D&C 135"},
                {q: "Who was the first Relief Society President?", a: "Emma Smith", pts: 300, hint: "History"},
                {q: "Who led the pioneers to Utah?", a: "Brigham Young", pts: 300, hint: "History"}
            ],
            action: [
                {q: "Act out Joseph Smith in the Sacred Grove.", a: "Praying/Vision", pts: 100, hint: "Action"},
                {q: "Mime Martin Harris losing the pages.", a: "Searching frantically", pts: 100, hint: "Action"},
                {q: "Mime missionaries knocking on doors.", a: "Tracting", pts: 200, hint: "Action"},
                {q: "Act out pioneers pulling handcarts.", a: "Pulling heavy load", pts: 200, hint: "Action"},
                {q: "Act out the Three Witnesses seeing the angel.", a: "Looking up/Awe", pts: 300, hint: "Action"},
                {q: "Mime Brigham Young saying 'This is the place'.", a: "Pointing/Looking", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "Why was Joseph Smith chosen?", a: "Foreordained/Faithful", pts: 100, hint: "Mission"},
                {q: "What does Martin Harris teach about peer pressure?", a: "Fear God more than man", pts: 100, hint: "Mission"},
                {q: "What is the role of a prophet?", a: "Reveal God's will", pts: 200, hint: "Mission"},
                {q: "Why was Hyrum important to Joseph?", a: "Support/Co-holder of keys", pts: 200, hint: "Mission"},
                {q: "How can we be witnesses like the Three Witnesses?", a: "Share testimony", pts: 300, hint: "Mission"},
                {q: "What can we learn from the pioneers?", a: "Faith in every footstep", pts: 300, hint: "Mission"}
            ]
        },
        places: {
            knowledge: [
                {q: "Where did the First Vision happen?", a: "Sacred Grove", pts: 100, hint: "Palmyra, NY"},
                {q: "Where was the Priesthood restored?", a: "Susquehanna River", pts: 100, hint: "JS-History"},
                {q: "Where was the first temple built in this dispensation?", a: "Kirtland, Ohio", pts: 200, hint: "D&C 109"},
                {q: "Where was the Church organized?", a: "Fayette, NY", pts: 200, hint: "D&C 20"},
                {q: "Where was Joseph Smith martyred?", a: "Carthage Jail", pts: 300, hint: "D&C 135"},
                {q: "Where is the 'Center Place' of Zion?", a: "Independence, Missouri", pts: 300, hint: "D&C 57"}
            ],
            action: [
                {q: "Draw a Temple.", a: "Spires/Angel Moroni", pts: 100, hint: "Action"},
                {q: "Act out John the Baptist appearing.", a: "Hands on head", pts: 100, hint: "Action"},
                {q: "Act out the trek to Salt Lake Valley.", a: "Handcarts/Walking", pts: 200, hint: "Action"},
                {q: "Draw 'Zion'.", a: "City/Heart", pts: 200, hint: "Action"},
                {q: "Mime building the Kirtland Temple.", a: "Working hard", pts: 300, hint: "Action"},
                {q: "Mime being in Carthage Jail.", a: "Looking out window", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "Why are temples important?", a: "Ordinances/Sealing", pts: 100, hint: "Mission"},
                {q: "Why was the Priesthood restored?", a: "Authority to act for God", pts: 100, hint: "Mission"},
                {q: "What did the Saints learn from their trials?", a: "Faith/Patience", pts: 200, hint: "Mission"},
                {q: "What does it mean to build Zion today?", a: "Pure in heart/Unity", pts: 200, hint: "Mission"},
                {q: "Why do we call our homes 'second only to the temple'?", a: "Sacred places", pts: 300, hint: "Mission"},
                {q: "Why did Joseph seal his testimony with blood?", a: "To show it was true", pts: 300, hint: "Mission"}
            ]
        },
        things: {
            knowledge: [
                {q: "What book contains the revelations to Joseph Smith?", a: "Doctrine & Covenants", pts: 100, hint: "D&C"},
                {q: "What is the law of 10%?", a: "Tithing", pts: 100, hint: "D&C 119"},
                {q: "What health code is found in D&C 89?", a: "Word of Wisdom", pts: 200, hint: "D&C 89"},
                {q: "What ordinance is done for the dead in temples?", a: "Baptism", pts: 200, hint: "D&C 128"},
                {q: "What priesthood was restored by John the Baptist?", a: "Aaronic Priesthood", pts: 300, hint: "D&C 13"},
                {q: "What is the 'Standard of Truth'?", a: "The Gospel going forth", pts: 300, hint: "Wentworth Letter"}
            ],
            action: [
                {q: "Mime refusing alcohol/tobacco.", a: "Word of Wisdom", pts: 100, hint: "Action"},
                {q: "Mime paying tithing.", a: "Giving envelope", pts: 100, hint: "Action"},
                {q: "Act out passing the Sacrament.", a: "Reverence", pts: 200, hint: "Action"},
                {q: "Act out a baptism.", a: "Arm to the square", pts: 200, hint: "Action"},
                {q: "Draw the 'Shield of Faith'.", a: "Protection", pts: 300, hint: "Action"},
                {q: "Draw the 'Standard of Truth' (Flag).", a: "Flag/World", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "What are the blessings of the Word of Wisdom?", a: "Health/Wisdom/Protection", pts: 100, hint: "Mission"},
                {q: "Why do we pay tithing?", a: "Build kingdom/Faith", pts: 100, hint: "Mission"},
                {q: "What is the purpose of the Priesthood?", a: "Serve/Bless others", pts: 200, hint: "Mission"},
                {q: "Why do we do work for the dead?", a: "Love/Everyone needs chance", pts: 100, hint: "Mission"},
                {q: "What is the difference between Aaronic and Melchizedek?", a: "Outward vs Spiritual ordinances", pts: 200, hint: "Mission"},
                {q: "How can you help the 'Standard of Truth' go forth?", a: "Missionary work", pts: 300, hint: "Mission"}
            ]
        },
        mastery: {
            knowledge: [
                {q: "Finish: 'If any of you lack wisdom...'", a: "...let him ask of God.", pts: 100, hint: "James 1:5 (JS-H)"},
                {q: "Where is 'I, the Lord, am bound when ye do what I say'?", a: "D&C 82:10", pts: 100, hint: "D&C"},
                {q: "Finish: 'The worth of souls is...'", a: "...great in the sight of God.", pts: 200, hint: "D&C 18:10"},
                {q: "Finish: 'Search diligently, pray always...'", a: "...and be believing.", pts: 200, hint: "D&C 90:24"},
                {q: "Which section is the Word of Wisdom?", a: "Section 89", pts: 300, hint: "D&C"},
                {q: "What is D&C 130:22 about?", a: "The Father has a body of flesh and bones", pts: 300, hint: "D&C"}
            ],
            action: [
                {q: "Recite D&C 18:10.", a: "Worth of souls", pts: 100, hint: "Action"},
                {q: "Act out 'I, the Lord, am bound'.", a: "Handshake/Promise", pts: 100, hint: "Action"},
                {q: "Act out 'Search diligently, pray always' (D&C 90:24).", a: "Reading/Praying", pts: 200, hint: "Action"},
                {q: "Recite the First Article of Faith.", a: "We believe in God...", pts: 200, hint: "Action"},
                {q: "Draw 'The Field is White' (D&C 4).", a: "Harvest/Sickle", pts: 300, hint: "Action"},
                {q: "Mime the Father and Son appearing.", a: "Looking up/Pointing", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How do you know your soul is worth great to God?", a: "He sent His Son", pts: 100, hint: "Mission"},
                {q: "Why does God make promises (covenants) with us?", a: "To bind us to Him", pts: 100, hint: "Mission"},
                {q: "What does it mean to 'stand in holy places'?", a: "Avoid evil/Temple/Home", pts: 200, hint: "Mission"},
                {q: "Why is it important God has a body?", a: "We are created in His image", pts: 200, hint: "Mission"},
                {q: "How does the Holy Ghost speak to us (D&C 8:2)?", a: "Mind and Heart", pts: 300, hint: "Mission"},
                {q: "How can we 'search diligently'?", a: "Study, not just read", pts: 300, hint: "Mission"}
            ]
        },
        references: {
            knowledge: [
                {q: "Where is the First Vision found?", a: "Joseph Smith—History 1:15-20", pts: 100, hint: "Pearl of Great Price"},
                {q: "Where is 'The worth of souls is great'?", a: "D&C 18:10-11", pts: 100, hint: "D&C 18"},
                {q: "Where is 'The only true and living church'?", a: "D&C 1:30", pts: 200, hint: "Preface"},
                {q: "Where is 'I, the Lord, am bound when ye do what I say'?", a: "D&C 82:10", pts: 200, hint: "D&C 82"},
                {q: "Where is 'Look unto me in every thought'?", a: "D&C 6:36", pts: 300, hint: "Oliver Cowdery"},
                {q: "Where is the Word of Wisdom?", a: "D&C 89", pts: 300, hint: "Section 89"},
                {q: "Where is 'The Father has a body of flesh and bones'?", a: "D&C 130:22-23", pts: 100, hint: "D&C 130"},
                {q: "Where is the New and Everlasting Covenant of Marriage?", a: "D&C 131:1-4", pts: 200, hint: "D&C 131"},
                {q: "Where is 'Joseph Smith, the Prophet and Seer of the Lord, has done more...'?", a: "D&C 135:3", pts: 300, hint: "Martyrdom"}
            ],
            action: [
                {q: "Find D&C 89 (Word of Wisdom) in 5 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Find D&C 130:22 in 15 seconds.", a: "Go!", pts: 100, hint: "Action"},
                {q: "Recite D&C 1:37 ('Search these commandments...').", a: "For they are true...", pts: 200, hint: "Action"},
                {q: "Recite the 13th Article of Faith.", a: "We believe in being honest...", pts: 200, hint: "Action"},
                {q: "Act out 'Look unto me in every thought' (D&C 6:36).", a: "Pointing to head/eyes", pts: 300, hint: "Action"},
                {q: "Draw 'The Worth of Souls' (D&C 18).", a: "Jesus/People/Heart", pts: 300, hint: "Action"}
            ],
            mission: [
                {q: "How does D&C 82:10 give you confidence?", a: "God keeps His promises", pts: 100, hint: "Mission"},
                {q: "Why is the truth in D&C 130:22 unique to our church?", a: "Nature of God", pts: 200, hint: "Mission"},
                {q: "How does D&C 6:36 help with anxiety?", a: "Focus on Christ, not fear", pts: 300, hint: "Mission"}
            ]
        }
    }
};
