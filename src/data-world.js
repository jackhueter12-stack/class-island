/* Class Island: the world. Eight regions, what can be built in each, the animals that live there, what the lab can
   discover, and the special weeks a teacher can start. Loaded after data.js. */
(function () {
  const D = window.QI_DATA, m = (wood, stone, shell) => Object.fromEntries(Object.entries({ wood, stone, shell }).filter(([, v]) => v));

  /* A class sails from region to region. lv: the level where a student can go on their own, so nobody has to wait for a class. */
  D.REGIONS = [
    { id: 'tropical', n: 'Palm Shore', land: 'Tropical', lv: 1, d: 'Warm sand and palm trees. Every trip starts here.', build: 'shop1', decor: ['flowers', 'palm', 'umbrella'], pets: ['hermit', 'toucan', 'iguana'], at: [128, 330], mob: [100, 672] },
    { id: 'forest', n: 'Mossy Forest', land: 'Forest', lv: 5, d: 'Old trees with small doors. Someone lives in there.', build: 'tv1', decor: ['oak', 'mushrooms', 'log'], pets: ['hedgehog', 'squirrel', 'beaver'], at: [262, 178], mob: [286, 596] },
    { id: 'desert', n: 'Golden Dunes', land: 'Desert', lv: 8, d: 'Hot days, cold nights, and the best market for miles.', build: 'bz1', decor: ['cactus', 'oasis', 'sandarch'], pets: ['camel', 'fennec', 'meerkat'], at: [336, 382], mob: [108, 496] },
    { id: 'snow', n: 'Snowy Bay', land: 'Snow', lv: 11, d: 'Bring a coat. There’s a warm lodge at the top.', build: 'lg1', decor: ['pines', 'snowman', 'icelantern'], pets: ['puffin', 'hare', 'walrus'], at: [444, 112], mob: [292, 410] },
    { id: 'sport', n: 'Champion Cove', land: 'Sports', lv: 14, d: 'A whole island made for playing. The stadium lights are always on.', build: 'st1', decor: ['soccergoal', 'hoop', 'climbwall'], pets: ['goat', 'cheetah', 'roo'], at: [520, 300], mob: [108, 316] },
    { id: 'lava', n: 'Ember Island', land: 'Volcano', lv: 17, d: 'The ground is warm and the forge never goes out.', build: 'fg1', decor: ['volcano', 'vents'], pets: ['salamander', 'flamingo', 'maleo'], at: [664, 400], mob: [294, 228] },
    { id: 'arcade', n: 'Pixel Park', land: 'Video game', lv: 21, d: 'You’re inside a video game now. Even the trees are made of squares.', build: 'ga1', decor: ['pixtree', 'joystick', 'gamepad'], pets: ['piggy', 'rat', 'chimp'], at: [676, 178], mob: [112, 146] },
    { id: 'story', n: 'Storybook Isle', land: 'Storybook', lv: 25, d: 'Where stories come from. Mind the beanstalk.', build: 'kt1', decor: ['beanstalk', 'storybook', 'rainbowgate'], pets: ['dragon', 'unicorn', 'phoenix'], at: [812, 296], mob: [292, 74] }
  ];
  // each region's land can go on your own island once it's open. Snow, Volcano and Arcade can also be bought in the Market.
  D.ISLES.forEach(t => { if (D.REGIONS.some(r => r.id === t.id)) t.region = true; }); D.ISLES.splice(1, 0, ...[['forest', 'Forest'], ['desert', 'Desert'], ['sport', 'Sports'], ['story', 'Storybook']].map(([id, n]) => ({ id, n, price: 0, region: true })));
  D.region = id => D.REGIONS.find(r => r.id === id);
  // how much wind each trip takes for a class of twelve. Smaller and bigger classes are scaled. A class that plays two
  // games a week makes about 740 wind a week, so the first trip takes days and all eight regions take most of a school year.
  D.TRIP = [0, 400, 900, 1600, 2500, 3500, 4600, 5800];

  /* ---------- things to build ---------- */
  const add = (id, n, mats, lv, x) => D.ITEMS.push({ id, n, mats, lv, ...x });
  add('learn1', 'Book hut', m(10, 8, 4), 3); add('shop1', 'Fruit stand', m(10, 3, 3), 3); add('play1', 'Slide', m(8, 10, 2), 4);
  add('learn2', 'School', m(26, 26, 10), 8); add('shop2', 'Corner shop', m(26, 18, 8), 8); add('play2', 'Playground', m(24, 24, 8), 9); add('farm2', 'Farm with a barn', m(40, 12, 16), 10); add('lake', 'Lake with a bridge', m(16, 34, 18), 10);
  add('learn3', 'Learning center', m(60, 64, 24), 16); add('shop3', 'Shopping street', m(64, 46, 20), 16); add('play3', 'Fun fair', m(58, 56, 24), 17); add('farm3', 'Big farm', m(80, 34, 30), 18);
  const t1 = m(14, 10, 6), t2 = m(34, 26, 14), t3 = m(70, 60, 30), small = m(5, 5, 3), tall = m(8, 10, 6);
  const chain = (r, k, a, b, c) => { add(k + '1', a, t1, 0, { region: r }); add(k + '2', b, t2, 0, { region: r }); add(k + '3', c, t3, 0, { region: r }); };
  chain('forest', 'tv', 'Tree home', 'Tree houses', 'Tree village'); chain('desert', 'bz', 'Bazaar tent', 'Bazaar', 'Grand bazaar'); chain('snow', 'lg', 'Log cabin', 'Snow lodge', 'Ski lodge'); chain('sport', 'st', 'Clubhouse', 'Sports hall', 'Stadium'); chain('lava', 'fg', 'Furnace', 'Forge', 'Steam works'); chain('arcade', 'ga', 'Game hut', 'Arcade', 'Game tower'); chain('story', 'kt', 'Tower', 'Small castle', 'Grand castle');
  [['forest', 'oak', 'Oak tree', tall], ['forest', 'mushrooms', 'Mushrooms', small], ['forest', 'log', 'Hollow log', small], ['desert', 'cactus', 'Cactus', small], ['desert', 'oasis', 'Oasis', tall], ['desert', 'sandarch', 'Rock arch', tall], ['snow', 'pines', 'Pine trees', small], ['snow', 'snowman', 'Snowman', small], ['sport', 'soccergoal', 'Soccer goal', small], ['sport', 'hoop', 'Basketball hoop', small], ['sport', 'climbwall', 'Climbing wall', tall], ['lava', 'volcano', 'Little volcano', tall], ['lava', 'vents', 'Fire vents', small], ['arcade', 'pixtree', 'Block tree', small], ['arcade', 'joystick', 'Giant joystick', tall], ['arcade', 'gamepad', 'Giant controller', tall], ['story', 'beanstalk', 'Beanstalk', tall], ['story', 'storybook', 'Giant storybook', tall], ['story', 'rainbowgate', 'Rainbow gate', tall]].forEach(([r, id, n, c]) => add(id, n, c, 0, { region: r }));
  /* Champion Cove and Pixel Park took the places of Cloud Peaks and Crystal Caves on December 26, 2026. Nobody loses anything:
     what was built stays built and can still grow, and animals that moved in still live there. They just aren't handed out anymore. */
  D.OLDPLACE = { mountain: 'sport', crystal: 'arcade' };
  const old = (r, l) => l.forEach(([id, n, c]) => add(id, n, c, 0, { region: r, old: true }));
  old('sport', [['cs1', 'Bell house', t1], ['cs2', 'Cloud school', t2], ['cs3', 'Sky academy', t3], ['cairn', 'Stacked stones', small], ['crookpine', 'Crooked pine', tall], ['waterfall', 'Waterfall', tall]]);
  old('arcade', [['cg1', 'Crystal bed', t1], ['cg2', 'Glass garden', t2], ['cg3', 'Crystal palace', t3], ['crystals', 'Crystals', small], ['glowshroom', 'Glow mushrooms', small], ['geode', 'Giant geode', tall]]);

  // what turns into what. Homes, learning, farms, shops, play and water, and one special building in each region.
  D.UPS = { tent: 'hut', hut: 'cottage', cottage: 'villa', boat: 'ship', rock: 'mountain', lamp: 'lighthouse', pond: 'lake', farm: 'farm2', farm2: 'farm3', learn1: 'learn2', learn2: 'learn3', shop1: 'shop2', shop2: 'shop3', play1: 'play2', play2: 'play3' };
  ['tv', 'bz', 'lg', 'cs', 'st', 'fg', 'cg', 'ga', 'kt'].forEach(k => { D.UPS[k + '1'] = k + '2'; D.UPS[k + '2'] = k + '3'; });

  /* Every kind of building does one simple thing for your island. */
  D.KINDS = {
    home: { n: 'Homes', pic: 'hut', does: 'Room for friends to live here' }, learn: { n: 'Learning', pic: 'book', does: 'Extra materials after each game' }, shop: { n: 'Shops', pic: 'stall', does: 'Coins to collect after 5 right answers a day' },
    nature: { n: 'Nature', pic: 'tree', does: 'Animals move in' }, fun: { n: 'Fun', pic: 'pad', does: 'Lets you throw a party' }, decor: { n: 'Decorations', pic: 'gift', does: 'Makes it yours' }, mark: { n: 'Landmarks', pic: 'Flag', does: 'Classmates see it from the map' }
  };
  const K = { home: 'tent hut cottage villa treehouse tv1 tv2 tv3 lg1 lg2 lg3 igloo', learn: 'learn1 learn2 learn3 cs1 cs2 cs3 storybook', shop: 'shop1 shop2 shop3 bz1 bz2 bz3 ga1 ga2 ga3 cocoa', nature: 'flowers rock palm pond lake farm farm2 farm3 mountain oak mushrooms log cactus oasis sandarch pines cairn crookpine waterfall crystals glowshroom geode pixtree beanstalk cg1 cg2 beehive birdhouse volcano vents', fun: 'boat play1 play2 play3 st1 st2 st3 soccergoal hoop climbwall joystick gamepad swing balloonride discoball bouncy coaster skates speaker sled campfire', mark: 's_clam s_turtle s_bottle s_owl s_cup s_dragon s_whale statue ship lighthouse fg1 fg2 fg3 cg3 kt1 kt2 kt3 icecastle rainbowgate' };
  const KIND = {}; Object.keys(K).forEach(k => K[k].split(' ').forEach(id => { KIND[id] = k; })); D.kindOf = id => KIND[id] || (/^gold_/.test(id) ? 'mark' : 'decor');
  const LEVEL = { hut: 2, cottage: 3, villa: 5, treehouse: 2, igloo: 2, lake: 2, farm2: 2, farm3: 3, ship: 2, lighthouse: 2, mountain: 2, fountain: 2, coaster: 3, bouncy: 2, icecastle: 3 }; D.powerOf = id => LEVEL[id] || +(/^(?:tv|bz|lg|cs|st|fg|cg|ga|kt|learn|shop|play)([123])$/.exec(id) || [0, 1])[1];

  /* ---------- the animals ----------
     An animal moves in when two things are true: you've built something it likes, and you've got enough questions right
     while looking for it. No luck involved. The facts are real, and the three at Storybook Isle say which stories they come from. */
  const pet = (id, n, region, tier, likes, need, subj, fact) => ({ id, n, region, tier, likes, need, subj, fact, pic: 'p_' + id });
  D.PETS = [
    pet('hermit', 'Hermit crab', 'tropical', 1, ['flowers', 'umbrella'], 8, null, 'Hermit crabs live in empty shells. When they grow, they have to go and find a bigger one.'),
    pet('toucan', 'Toucan', 'tropical', 1, ['palm', 'birdhouse'], 12, 'ELA', 'A toucan’s big beak helps it cool down on hot days.'),
    pet('iguana', 'Iguana', 'tropical', 2, ['rock', 'pond', 'lake'], 16, 'Science', 'Marine iguanas swim in the sea, then sneeze out the extra salt.'),
    pet('hedgehog', 'Hedgehog', 'forest', 1, ['log', 'flowers'], 14, null, 'A hedgehog has thousands of spines. When it’s scared, it rolls up into a ball.'),
    pet('squirrel', 'Squirrel', 'forest', 1, ['oak'], 16, 'Math', 'Squirrels bury nuts for later and forget some of them. Those can grow into new trees.'),
    pet('beaver', 'Beaver', 'forest', 2, ['pond', 'lake', 'tv1', 'tv2', 'tv3'], 20, 'Science', 'A beaver’s front teeth never stop growing. Chewing wood keeps them short.'),
    pet('camel', 'Camel', 'desert', 1, ['oasis', 'pond', 'lake'], 16, null, 'A camel’s hump is full of fat, not water. It’s food for a long walk.'),
    pet('fennec', 'Fennec fox', 'desert', 1, ['cactus', 'sandarch'], 18, 'Social Studies', 'A fennec fox’s huge ears let heat out, which keeps it cool in the desert.'),
    pet('meerkat', 'Meerkat', 'desert', 2, ['bz1', 'bz2', 'bz3', 'sandarch'], 22, 'ELA', 'While meerkats look for food, one stands up tall and watches for danger.'),
    pet('puffin', 'Puffin', 'snow', 1, ['rock', 'icelantern', 'mountain'], 18, null, 'A puffin can carry a whole row of small fish in its beak at once.'),
    pet('hare', 'Arctic hare', 'snow', 1, ['pines', 'snowman'], 20, 'Math', 'Many Arctic hares turn white in winter, so they’re hard to see in the snow.'),
    pet('walrus', 'Walrus', 'snow', 2, ['lg1', 'lg2', 'lg3', 'pond', 'lake', 'skates'], 24, 'Science', 'A walrus can use its tusks to pull itself up out of the water onto the ice.'),
    pet('goat', 'Mountain goat', 'sport', 1, ['climbwall', 'mountain', 'cairn'], 20, null, 'Mountain goats have hooves with rough pads that grip the rock like climbing shoes.'),
    pet('roo', 'Kangaroo', 'sport', 1, ['hoop', 'soccergoal'], 22, 'Math', 'A red kangaroo can jump about 25 feet in one hop. That’s longer than most cars.'),
    pet('cheetah', 'Cheetah', 'sport', 2, ['st1', 'st2', 'st3'], 26, 'Science', 'A cheetah can go from standing still to 60 miles an hour in about three seconds.'),
    pet('salamander', 'Fire salamander', 'lava', 1, ['vents', 'volcano'], 22, null, 'People saw them crawl out of logs on the fire and thought they were born in flames. They were only hiding in the wood.'),
    pet('flamingo', 'Flamingo', 'lava', 1, ['pond', 'lake', 'oasis'], 24, 'Science', 'Flamingos are born gray. The food they eat turns them pink.'),
    pet('maleo', 'Maleo', 'lava', 2, ['volcano', 'fg1', 'fg2', 'fg3'], 28, 'Social Studies', 'This bird from Indonesia buries its eggs in warm ground, sometimes heated by a volcano, instead of sitting on them.'),
    pet('piggy', 'Gamer pig', 'arcade', 1, ['joystick', 'gamepad'], 24, null, 'Scientists taught four pigs to play a simple video game. They moved the joystick with their snouts.'),
    pet('rat', 'Rat', 'arcade', 1, ['pixtree', 'blocks'], 26, 'Languages', 'Scientists taught rats to drive tiny cars. The rats got better the more they practiced.'),
    pet('chimp', 'Chimpanzee', 'arcade', 2, ['ga1', 'ga2', 'ga3', 'cabinet'], 28, 'Science', 'A young chimp named Ayumu beat college students at a memory game on a touch screen.'),
    pet('dragon', 'Red dragon', 'story', 2, ['kt1', 'kt2', 'kt3', 'beanstalk'], 30, 'Social Studies', 'From the stories of Wales. There’s a red dragon on the Welsh flag.'),
    pet('unicorn', 'Unicorn', 'story', 2, ['rainbowgate', 'flowers'], 30, 'ELA', 'From old European stories. It’s the national animal of Scotland.'),
    pet('phoenix', 'Phoenix', 'story', 3, ['storybook', 'campfire'], 36, null, 'From ancient Greek stories. It burns up, then rises again from the ashes.')
  ];
  D.PETS_OLD = [
    pet('yak', 'Yak', 'sport', 1, ['waterfall'], 22, 'Social Studies', 'Yaks live high in the mountains of Asia. Their long coats keep out the cold.'), pet('redpanda', 'Red panda', 'sport', 2, ['crookpine'], 26, 'ELA', 'A red panda wraps its bushy tail around itself like a blanket.'),
    pet('bat', 'Bat', 'arcade', 1, ['geode'], 24, null, 'Bats squeak and listen for the echo. That’s how they find their way in the dark.'), pet('axolotl', 'Axolotl', 'arcade', 2, ['pond'], 28, 'Science', 'If an axolotl loses a leg, it can grow a new one.'), pet('glowworm', 'Glowworm', 'arcade', 1, ['crystals'], 26, 'Languages', 'In New Zealand’s caves, glowworms light up to catch small insects on sticky threads.')
  ];
  D.pet = id => D.PETS.concat(D.PETS_OLD).find(p => p.id === id);
  D.PETTIER = { 1: { n: 'Easy to find', ink: '#26763A' }, 2: { n: 'Hard to find', ink: '#2A6CA6' }, 3: { n: 'A legend', ink: '#8F5200' } };

  /* ---------- seasons: learn on three different days in the season and it's yours ---------- */
  D.SEASONS = [{ id: 'winter', n: 'Winter', months: [11, 0, 1], gift: 'icelantern', say: 'Snow days' }, { id: 'spring', n: 'Spring', months: [2, 3, 4], gift: 'kite', say: 'Kite season' }, { id: 'summer', n: 'Summer', months: [5, 6, 7], gift: 'sandcastle', say: 'Beach days' }, { id: 'fall', n: 'Fall', months: [8, 9, 10], gift: 'pumpkins', say: 'Harvest time' }];
  D.season = (d = new Date()) => D.SEASONS.find(s => s.months.includes(d.getMonth()));
  Object.assign(D.DECOR, { icelantern: { id: 'icelantern', n: 'Ice lantern', pack: 'season', rarity: 'rare' }, kite: { id: 'kite', n: 'Kite', pack: 'season', rarity: 'rare' }, sandcastle: { id: 'sandcastle', n: 'Sandcastle', pack: 'season', rarity: 'rare' }, pumpkins: { id: 'pumpkins', n: 'Pumpkins', pack: 'season', rarity: 'rare' } });

  /* ---------- the demo classes are already on their way ---------- */
  const trip = { c1: { open: ['tropical', 'forest'], to: 'desert', got: 640, by: { Priya: 172, Ava: 136, Maya: 84, Emma: 80, Jordan: 62, Sofia: 58, Zoe: 48 }, trips: 1 }, c2: { open: ['tropical'], to: 'snow', got: 190, by: { Grace: 78, Omar: 70, Maya: 42 }, trips: 0 }, c3: { open: ['tropical', 'forest', 'desert'], to: 'story', got: 420, by: { Nina: 224, Ruby: 196 }, trips: 2 }, c4: { open: ['tropical'], to: 'sport', got: 110, by: { Harper: 110 }, trips: 0 } };
  D.CLASSES.forEach(c => { c.voy = trip[c.id]; });
  // class buildings can grow twice more once all eight are up. Not listed with the others, so the first eight come first.
  Object.keys(D.BUILDS).forEach(k => { const n = D.BUILDS[k].toLowerCase(); Object.defineProperty(D.BUILDS, k + '_2', { value: 'Bigger ' + n }); Object.defineProperty(D.BUILDS, k + '_3', { value: 'Grand ' + n }); });

  /* ---------- special weeks a teacher can start ---------- */
  D.WEEKS = {
    fix: { n: 'Fix-it week', pic: 'fix', d: 'Fixing a mistake gives the class ship three times the wind.', tip: 'Good before a test' },
    build: { n: 'Building week', pic: 'hammer', d: 'Everyone gets double materials for their island.', tip: 'Good for the start of term' },
    animals: { n: 'Animal week', pic: 'paw', d: 'Animals are twice as quick to find.', tip: 'Good for a science unit' },
    focus: { n: 'Subject week', pic: 'target', d: 'Right answers in one subject give the ship double wind.', tip: 'Pick the subject you’re teaching' }
  };

  /* ---------- Discovery Lab: mix two things, find out what happens ---------- */
  D.LAB0 = ['water', 'heat', 'cold', 'air', 'sun', 'rock', 'seed', 'salt', 'iron'];
  D.LABN = { water: 'Water', heat: 'Heat', cold: 'Cold', air: 'Air', sun: 'Sunlight', rock: 'Rock', seed: 'Seed', salt: 'Salt', iron: 'Iron' };
  D.LAB = [
    ['ice', 'Ice', 'water', 'cold', 'Water freezes into ice at 0 °C, which is 32 °F.'],
    ['steam', 'Steam', 'water', 'heat', 'Boiling water turns into a gas and floats away.'],
    ['cloud', 'Cloud', 'steam', 'cold', 'When steam cools down it turns back into tiny drops. A cloud is made of millions of them.'],
    ['rain', 'Rain', 'cloud', 'water', 'Tiny drops in a cloud join together. When they get too heavy, they fall.'],
    ['snow', 'Snow', 'cloud', 'cold', 'In a cold cloud, water freezes into crystals with six sides.'],
    ['rainbow', 'Rainbow', 'rain', 'sun', 'Raindrops bend sunlight and spread it into all its colors.'],
    ['wind', 'Wind', 'air', 'heat', 'Warm air rises, and cooler air rushes in to take its place. That’s wind.'],
    ['storm', 'Lightning', 'cloud', 'wind', 'Bits of ice bump together inside a storm cloud until a giant spark jumps out.'],
    ['bubbles', 'Bubbles', 'water', 'air', 'A bubble is a pocket of air. Air is lighter than water, so it floats up.'],
    ['sea', 'Sea water', 'water', 'salt', 'The sea is salty because rivers have washed salt out of rocks for a very long time.'],
    ['crystal', 'Salt crystals', 'sea', 'sun', 'When sea water dries in the sun, the water goes and the salt stays behind.'],
    ['sand', 'Sand', 'rock', 'water', 'Waves knock rocks together until they are worn down into tiny grains.'],
    ['glass', 'Glass', 'sand', 'heat', 'Heat sand until it melts, cool it down, and you get glass.'],
    ['prism', 'Prism', 'glass', 'sun', 'A glass prism splits white light into every color it’s made of.'],
    ['lava', 'Lava', 'rock', 'heat', 'Deep underground it’s hot enough to melt rock. When it comes out, we call it lava.'],
    ['island', 'New island', 'lava', 'water', 'Lava turns to stone when it hits the sea. That’s how Hawaii was made.'],
    ['plant', 'Plant', 'seed', 'water', 'Water wakes a seed up. The root comes out first, then the shoot.'],
    ['tree', 'Tree', 'plant', 'sun', 'Plants use sunlight to make their own food, and that’s how they grow tall.'],
    ['soil', 'Soil', 'plant', 'rock', 'Old plants rot and mix with tiny bits of rock. That makes soil.'],
    ['fossil', 'Fossil', 'plant', 'sand', 'A leaf buried under sand for millions of years can leave its shape in the rock.'],
    ['popcorn', 'Popcorn', 'seed', 'heat', 'There’s a drop of water inside each kernel. Heat turns it to steam, and pop!'],
    ['campfire', 'Campfire', 'tree', 'heat', 'Wood, heat and air together make fire. Take one away and it goes out.'],
    ['paper', 'Paper', 'tree', 'water', 'Wood is mashed up with water, pressed flat and dried.'],
    ['greenhouse', 'Greenhouse', 'glass', 'plant', 'Glass lets sunlight in and keeps the warm air from getting out.'],
    ['rust', 'Rust', 'iron', 'water', 'Iron, water and air slowly make rust. Paint keeps the water off.'],
    ['turbine', 'Wind turbine', 'wind', 'iron', 'Wind turns the blades, and the turning makes electricity.'],
    ['bulb', 'Light bulb', 'turbine', 'glass', 'Electricity flows in and the bulb turns it into light.'],
    ['icecream', 'Ice cream', 'ice', 'salt', 'Salt makes ice colder as it melts. That’s cold enough to freeze cream.'],
    ['glacier', 'Glacier', 'snow', 'ice', 'Snow piles up for years and gets squashed into a slow river of ice.'],
    ['valley', 'Valley', 'glacier', 'rock', 'A sliding glacier scrapes the land and leaves a wide valley behind.'],
    ['frost', 'Frost', 'air', 'cold', 'On cold nights, water in the air freezes onto leaves and windows.'],
    ['horseshoe', 'Horseshoe', 'iron', 'heat', 'Hot iron gets soft, so a blacksmith can hammer it into a new shape.'],
    ['spark', 'Sparks', 'iron', 'rock', 'Hit iron on hard rock and tiny hot bits fly off. Those are sparks.'],
    ['sundial', 'Sundial', 'sun', 'rock', 'Shadows move as the day goes by. People used that to tell the time.'],
    ['sunflower', 'Sunflower', 'sun', 'seed', 'Young sunflowers turn to face the sun as it moves across the sky.'],
    ['dandelion', 'Dandelion', 'air', 'seed', 'Some seeds have tiny parachutes, so the wind can carry them somewhere new.'],
    ['sky', 'Blue sky', 'air', 'sun', 'Air bounces blue light around more than other colors. That’s why the sky looks blue.'],
    ['vault', 'Seed bank', 'cold', 'seed', 'Cold, dry seeds can sleep for years. Scientists keep them safe in case we need them.'],
    ['bell', 'Bell', 'iron', 'air', 'Hit a bell and it shakes. The shaking moves through the air, and you hear it as sound.'],
    ['castle', 'Sandcastle', 'sand', 'water', 'A little water makes sand grains stick together, so you can build with them.'],
    ['solar', 'Solar panel', 'sand', 'sun', 'Solar panels are made with silicon, which comes from sand. Sunlight on it makes electricity.'],
    ['dune', 'Sand dune', 'sand', 'wind', 'Wind piles sand into hills, and the hills slowly move across the desert.'],
    ['bolt', 'Lightning glass', 'sand', 'storm', 'Lightning is so hot that it can melt sand into a tube of glass.'],
    ['hourglass', 'Hourglass', 'sand', 'glass', 'Sand falls through the gap at a steady speed, so you can use it as a timer.'],
    ['obsidian', 'Obsidian', 'lava', 'cold', 'When lava cools down very fast, it turns into smooth, dark glass.'],
    ['pumice', 'Pumice', 'lava', 'air', 'Pumice is lava that cooled down full of gas bubbles. It’s a rock that floats!'],
    ['crack', 'Split rock', 'ice', 'rock', 'Water gets into a crack and freezes. Ice takes up more room, so the rock splits.'],
    ['iceberg', 'Iceberg', 'ice', 'sea', 'Most of an iceberg is hidden under the water. You only see the tip.'],
    ['waves', 'Waves', 'sea', 'wind', 'Wind pushes on the top of the sea, and that’s how most waves start.'],
    ['boat', 'Boat', 'tree', 'sea', 'Wood floats because it’s lighter than the same amount of water.'],
    ['autumn', 'Fall leaves', 'tree', 'cold', 'When the days get short and cold, leaves lose their green and other colors show.'],
    ['oxygen', 'Fresh air', 'plant', 'air', 'Plants give off oxygen. That’s the part of the air we need to breathe.'],
    ['carrot', 'Carrot', 'soil', 'seed', 'A carrot is a root. The plant stores its food down there.'],
    ['pot', 'Clay pot', 'soil', 'heat', 'Clay is very fine soil. Bake it and it gets hard like stone.'],
    ['cave', 'Cave', 'rain', 'rock', 'Rain can slowly dissolve some kinds of rock. After thousands of years, there’s a cave.'],
    ['fog', 'Fog', 'steam', 'air', 'Fog is a cloud that’s touching the ground.'],
    ['river', 'River', 'snow', 'sun', 'Snow melts in the mountains and the water runs down into rivers.'],
    ['train', 'Steam train', 'steam', 'iron', 'Steam needs far more room than water does. That push can move a whole train.'],
    ['telescope', 'Telescope', 'glass', 'iron', 'Curved glass bends light, and that makes far away things look close.'],
    ['kite', 'Kite', 'paper', 'wind', 'The wind pushes a kite up while the string holds it in place.']
  ].map(([id, n, a, b, why]) => ({ id, n, a, b, why }));
  D.LAB.forEach(x => { D.LABN[x.id] = x.n; });
  D.labMix = (a, b) => D.LAB.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
})();
