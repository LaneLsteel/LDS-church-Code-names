// The Ward Says: ready-made boards.
// The points are our best guess at how a room of youth would answer (out of 100).
// For real numbers from your own group, run a survey from the game's setup screen.
// Format: { q: question, a: [[answer, points], ...] }  (most popular first, up to 8 answers)

const WARD_SAYS_BOARDS = [
    { q: 'Name a prophet from the Book of Mormon', a: [['Nephi', 30], ['Alma', 20], ['Mormon', 14], ['Moroni', 12], ['Lehi', 8], ['Abinadi', 6], ['Samuel the Lamanite', 5], ['Helaman', 3]] },
    { q: 'Name something you would bring to youth camp', a: [['Sleeping bag', 28], ['Flashlight', 18], ['Scriptures', 14], ['Bug spray', 11], ['Pillow', 9], ['Snacks', 8], ['Sunscreen', 6], ['Water bottle', 4]] },
    { q: 'Name a food you would find at a ward potluck', a: [['Funeral potatoes', 32], ['Jell-O salad', 20], ['Rolls', 14], ['Lasagna', 10], ['Brownies', 8], ['Chili', 6], ['Fruit salad', 5], ['Cookies', 3]] },
    { q: 'Name a Primary song', a: [['I Am a Child of God', 34], ['Popcorn Popping', 18], ['Follow the Prophet', 13], ['Book of Mormon Stories', 10], ['Called to Serve', 8], ['Love One Another', 7], ["Nephi's Courage", 5], ['Families Can Be Together Forever', 3]] },
    { q: 'Name something you would see inside a meetinghouse', a: [['Benches / Pews', 22], ['Pulpit', 18], ['Organ / Piano', 15], ['Sacrament table', 12], ['Basketball hoop', 11], ['Hymnbooks', 9], ['Bulletin board', 6], ['Drinking fountain', 4]] },
    { q: 'Name an animal mentioned in the scriptures', a: [['Lamb / Sheep', 26], ['Serpent / Snake', 16], ['Lion', 14], ['Donkey', 11], ['Whale / Big fish', 10], ['Dove', 8], ['Camel', 6], ['Horse', 4]] },
    { q: 'Name something people do on Sunday', a: [['Go to church', 34], ['Take the sacrament', 18], ['Take a nap', 14], ['Family dinner', 10], ['Read scriptures', 9], ['Visit family', 7], ['Write in a journal', 5], ['Go for a walk', 3]] },
    { q: 'Name something a missionary always has with them', a: [['Name tag', 36], ['Scriptures', 20], ['Companion', 13], ['White shirt', 10], ['Bike', 8], ['Planner', 7], ['Tie', 4]] },
    { q: 'Name a reason someone is late to church', a: [['Overslept', 30], ['Getting kids ready', 20], ["Couldn't find shoes", 14], ['Traffic', 10], ['Car trouble', 8], ['Forgot the time change', 7], ['Breakfast took too long', 5], ['Lost their scriptures', 4]] },
    { q: 'Name an animal Noah took on the ark', a: [['Elephant', 24], ['Giraffe', 20], ['Lion', 15], ['Dove', 12], ['Zebra', 9], ['Monkey', 7], ['Raven', 5], ['Unicorn', 2]] },
    { q: 'Name one of the plagues of Egypt', a: [['Frogs', 28], ['Locusts', 18], ['Water to blood', 15], ['Death of the firstborn', 12], ['Darkness', 9], ['Lice', 7], ['Hail', 6], ['Boils', 4]] },
    { q: 'Name a place where Jesus taught or visited', a: [['Jerusalem', 26], ['Sea of Galilee', 18], ['Bountiful (the Americas)', 14], ['Nazareth', 11], ['The temple', 9], ['Bethlehem', 8], ['Mount of Olives', 6], ['Capernaum', 4]] },
    { q: "Name one of Jesus' Twelve Apostles", a: [['Peter', 34], ['John', 20], ['James', 14], ['Judas', 10], ['Thomas', 8], ['Matthew', 7], ['Andrew', 5], ['Bartholomew', 2]] },
    { q: 'Name something you see or hear during general conference', a: [['The choir', 26], ['The prophet speaking', 22], ['"Amen"', 14], ['New temples announced', 12], ['Raising hands to sustain', 10], ['The organ', 8], ['Snacks at home', 5], ['Someone falling asleep', 3]] },
    { q: 'Name a calling in the ward', a: [['Bishop', 30], ['Primary teacher', 18], ['Relief Society president', 14], ['Ward missionary', 10], ['Ward clerk', 8], ['Music leader / Chorister', 7], ['Nursery leader', 6], ['Young Women president', 4]] },
    { q: 'Name a Book of Mormon hero who was a soldier', a: [['Captain Moroni', 38], ['Helaman', 20], ['Teancum', 14], ['The stripling warriors', 12], ['Gidgiddoni', 5], ['Lehi (the captain)', 4], ['Moronihah', 3]] },
    { q: 'Name something Nephi built or made', a: [['A ship', 40], ['A new bow', 18], ['A temple', 14], ['Tools', 10], ['The plates', 8], ['Swords', 5]] },
    { q: 'Name a way to feel the Spirit', a: [['Pray', 34], ['Read the scriptures', 22], ['Listen to hymns', 14], ['Go to the temple', 10], ['Serve others', 8], ['Go to church', 6], ['Share your testimony', 4]] },
    { q: 'Name something you hear in almost every sacrament meeting talk', a: [['"Brothers and sisters"', 30], ['"I was asked to speak on..."', 18], ['"In the name of Jesus Christ"', 16], ['"Testimony"', 12], ['"Grateful"', 10], ['A story about their family', 8], ['"Love"', 4]] },
    { q: 'Name a game played at youth activities', a: [['Capture the flag', 26], ['Dodgeball', 20], ['Sardines', 16], ['Basketball', 12], ['Kickball', 9], ['Ninja', 7], ['Volleyball', 6], ['Four square', 4]] },
    { q: 'Name a famous temple', a: [['Salt Lake', 40], ['Nauvoo', 14], ['Kirtland', 12], ['Provo City Center', 8], ['Laie Hawaii', 7], ['Washington D.C.', 6], ['Rome Italy', 5], ['San Diego', 4]] },
    { q: 'Name a food on the menu at a campout', a: [['Hot dogs', 28], ["S'mores", 24], ['Tin foil dinners', 16], ['Pancakes', 12], ['Dutch oven cobbler', 10], ['Chili', 6], ['Trail mix', 4]] },
    { q: 'Name something Joseph Smith did', a: [['Saw the First Vision', 32], ['Translated the Book of Mormon', 26], ['Organized the Church', 12], ['Was held in Liberty Jail', 10], ['Built Nauvoo', 8], ['Received the priesthood', 6], ['Died at Carthage Jail', 6]] },
    { q: 'Name a fruit of the Spirit (Galatians 5:22-23)', a: [['Love', 30], ['Joy', 22], ['Peace', 18], ['Patience / Longsuffering', 10], ['Kindness / Gentleness', 8], ['Faith', 6], ['Goodness', 4], ['Self-control / Temperance', 2]] },
    { q: 'Name something that happens at family home evening', a: [['A lesson', 26], ['A treat', 24], ['A song', 14], ['A prayer', 12], ['A game', 10], ['Reading scriptures', 8], ['Siblings arguing', 4]] },
    { q: 'Name a story from the Old Testament', a: [["Noah's ark", 28], ['David and Goliath', 22], ["Daniel in the lions' den", 14], ['Jonah and the whale', 12], ['Parting the Red Sea', 10], ['Adam and Eve', 6], ["Joseph's coat of many colors", 4], ['Queen Esther', 2]] },
    { q: 'Name a woman from the Bible', a: [['Mary', 32], ['Eve', 18], ['Ruth', 12], ['Esther', 10], ['Sarah', 9], ['Martha', 7], ['Rebekah', 4], ['Deborah', 3]] },
    { q: 'Name a hymn', a: [['I Need Thee Every Hour', 18], ['Come, Come, Ye Saints', 16], ['The Spirit of God', 14], ['Count Your Blessings', 12], ['I Stand All Amazed', 10], ['Praise to the Man', 9], ['Love at Home', 7], ['How Great Thou Art', 6]] },
    { q: 'Name something that is hard about being a teenager', a: [['Homework / School', 30], ['Peer pressure', 22], ['Social media', 14], ["Parents' rules", 10], ['Being tired', 9], ['Friend drama', 8], ['Acne', 4]] },
    { q: 'Name a reason to serve a mission', a: [['Share the gospel', 34], ['Serve the Lord', 22], ['Help people', 12], ['Family tradition', 10], ['Learn a language', 8], ['Grow closer to Christ', 8], ['Strengthen your testimony', 4]] },
    { q: 'Name something you would see on Temple Square', a: [['The temple', 36], ['The Tabernacle', 16], ['The Christus statue', 14], ['Christmas lights', 12], ["Visitors' center", 8], ['Missionaries', 6], ['Flower gardens', 6], ['Seagull monument', 2]] },
    { q: 'Name something kids get in trouble for in Primary', a: [['Talking', 30], ['Wiggling', 20], ['Pulling hair', 12], ['Crawling under chairs', 10], ['Eating snacks', 8], ['Giggling', 8], ['Making faces', 6]] },
    { q: 'Name a villain from the Book of Mormon', a: [['Korihor', 22], ['Amalickiah', 18], ['Laman and Lemuel', 16], ['King Noah', 14], ['Gadianton robbers', 10], ['Sherem', 8], ['Nehor', 6], ['Zeezrom', 4]] },
    { q: 'Name something you need to get into the temple', a: [['A temple recommend', 44], ['Worthiness', 20], ['Sunday clothes', 12], ['An interview with the bishop', 10], ['A testimony', 8], ['A ride there', 6]] },
];

// Extra survey ideas that are about your own group (these work best as surveys, not ready-made boards).
const WARD_SAYS_SURVEY_IDEAS = [
    'Name the best snack at a youth activity',
    'Name your favorite hero from the scriptures',
    'Name a service project our group should do',
    'Name the best place around here for a youth activity',
    'Name something that makes Sunday feel special',
    'Name a talent someone in our group has',
    'Name your favorite thing about youth camp',
    'Name something you would put in a time capsule for our ward',
];
