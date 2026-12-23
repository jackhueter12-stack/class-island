/* Class Island: more ready-made question sets. The first answer listed is the right one; the game shuffles them.
   Each question carries a short reason, shown after a miss. */
(function () {
  const D = window.QI_DATA, C = D.SUBJECTS;
  const q = (t, a, x, lv = 1, time = 20) => ({ q: t, a, c: 0, t: time, img: null, x, lv });
  const tf = (t, yes, x, lv = 1) => ({ q: 'True or false: ' + t, a: ['True', 'False'], c: yes ? 0 : 1, t: 20, img: null, type: 'tf', x, lv });
  const set = (id, title, subject, grade, icon, questions) => ({ id, title, subject, color: C[subject].color, icon, author: grade, plays: 0, fav: false, questions });
  const MORE = [
    set('m1', 'Adding and Subtracting to 100', 'Math', 'Grade 2', 'Calculator', [
      q('27 + 15 = ?', ['42', '32', '43', '312'], '7 + 5 = 12, so carry a ten: 20 + 10 + 12 = 42.'),
      q('60 \u2212 24 = ?', ['36', '46', '44', '34'], '60 \u2212 20 = 40, then 40 \u2212 4 = 36.'),
      q('48 + 30 = ?', ['78', '51', '68', '88'], 'Add the tens: 4 tens + 3 tens = 7 tens. Keep the 8.'),
      q('81 \u2212 9 = ?', ['72', '73', '71', '82'], 'Take away 10 to get 71, then give 1 back: 72.', 2),
      q('Which makes 100?', ['65 + 35', '55 + 35', '65 + 45', '75 + 35'], '65 + 35: 60 + 30 = 90, and 5 + 5 = 10. That\u2019s 100.', 2),
      q('Sam has 34 shells and finds 19 more. How many now?', ['53', '43', '54', '15'], '34 + 20 = 54, then take 1 away: 53.', 2, 30),
      q('What is 10 less than 53?', ['43', '52', '63', '33'], 'Only the tens digit changes: 5 tens become 4 tens.'),
      q('25 + 25 + 25 = ?', ['75', '50', '65', '100'], 'Two 25s make 50. One more makes 75.', 2),
      q('? + 18 = 40', ['22', '32', '58', '28'], '40 \u2212 18 = 22.', 3, 30),
      q('Which is even?', ['36', '27', '51', '43'], 'Even numbers end in 0, 2, 4, 6 or 8.')
    ]),
    set('m2', 'Division Facts', 'Math', 'Grades 3 to 4', 'Calculator', [
      q('24 \u00f7 6 = ?', ['4', '3', '6', '8'], '6 \u00d7 4 = 24.'), q('45 \u00f7 9 = ?', ['5', '6', '4', '9'], '9 \u00d7 5 = 45.'), q('56 \u00f7 7 = ?', ['8', '7', '9', '6'], '7 \u00d7 8 = 56. Think 5, 6, 7, 8.', 2),
      q('63 \u00f7 9 = ?', ['7', '8', '6', '9'], '9 \u00d7 7 = 63.', 2), q('30 \u00f7 5 = ?', ['6', '5', '7', '3'], 'Count by fives: 5, 10, 15, 20, 25, 30. That\u2019s 6.'), q('0 \u00f7 8 = ?', ['0', '8', '1', 'You can\u2019t do it'], 'If you share nothing with 8 people, each gets nothing.', 2),
      q('17 \u00f7 5 = ?', ['3 remainder 2', '3 remainder 1', '2 remainder 7', '4 remainder 3'], '5 \u00d7 3 = 15, and 2 are left over.', 3, 30), q('48 \u00f7 8 = ?', ['6', '7', '8', '5'], '8 \u00d7 6 = 48.'),
      q('32 crayons go into 4 equal boxes. How many in each?', ['8', '7', '9', '28'], '32 \u00f7 4 = 8.', 2, 30), q('Which helps you solve 42 \u00f7 6?', ['6 \u00d7 7 = 42', '42 \u2212 6 = 36', '42 + 6 = 48', '6 \u00d7 6 = 36'], 'Division undoes multiplication, so 42 \u00f7 6 = 7.', 2)
    ]),
    set('m3', 'Decimals and Percents', 'Math', 'Grades 5 to 6', 'PieChart', [
      q('0.5 is the same as\u2026', ['50%', '5%', '0.5%', '500%'], 'Percent means out of 100. 0.5 is 50 out of 100.'), q('25% of 80 = ?', ['20', '25', '40', '55'], '25% is one quarter, and 80 \u00f7 4 = 20.', 2, 30),
      q('Which is largest?', ['0.7', '0.65', '0.07', '0.507'], 'Compare tenths first: 7 tenths beats 6 tenths.'), q('0.3 + 0.45 = ?', ['0.75', '0.48', '0.345', '7.5'], 'Line up the points: 0.30 + 0.45 = 0.75.', 2),
      q('10% of 250 = ?', ['25', '2.5', '10', '240'], 'For 10%, divide by 10.'), q('3/4 as a percent is\u2026', ['75%', '34%', '43%', '80%'], '3 \u00f7 4 = 0.75, and 0.75 is 75%.', 2),
      q('1.2 \u00d7 10 = ?', ['12', '1.20', '10.2', '120'], 'Times 10 moves every digit one place to the left.'), q('A $40 game is 50% off. What does it cost?', ['$20', '$35', '$39.50', '$90'], 'Half of 40 is 20.', 2, 30),
      q('What place is the 6 in 4.36?', ['Hundredths', 'Tenths', 'Ones', 'Hundreds'], 'After the point come tenths, then hundredths.'), q('2 \u2212 0.35 = ?', ['1.65', '1.75', '2.35', '1.35'], '2.00 \u2212 0.35 = 1.65.', 3, 30)
    ]),
    set('m4', 'Shapes and Angles', 'Math', 'Grades 3 to 5', 'PieChart', [
      q('How many sides does a hexagon have?', ['6', '5', '8', '7'], 'Hexa means six.'), q('A right angle measures\u2026', ['90 degrees', '45 degrees', '180 degrees', '60 degrees'], 'It\u2019s the square corner of a piece of paper.'),
      q('An angle smaller than 90 degrees is\u2026', ['acute', 'obtuse', 'right', 'straight'], 'Acute angles are small. Think \u201ca cute little angle.\u201d'), q('A rectangle is 6 long and 4 wide. What is its area?', ['24', '20', '10', '48'], 'Area is length times width: 6 \u00d7 4.', 2, 30),
      q('A rectangle is 6 long and 4 wide. What is its perimeter?', ['20', '24', '10', '16'], 'Add all the sides: 6 + 4 + 6 + 4.', 2, 30), q('How many faces does a cube have?', ['6', '4', '8', '12'], 'Think of a number cube: 1 to 6.'),
      q('Lines that never meet are called\u2026', ['parallel', 'perpendicular', 'crossing', 'curved'], 'Like the two rails of a train track.'), q('The angles of a triangle always add up to\u2026', ['180 degrees', '90 degrees', '360 degrees', '100 degrees'], 'Tear off the three corners and they line up straight.', 3),
      q('Which shape has no corners?', ['Circle', 'Triangle', 'Square', 'Pentagon'], 'A circle is one smooth curve.'), tf('every square is also a rectangle.', true, 'A rectangle needs four right angles, and a square has them.', 3)
    ]),
    set('m5', 'Negative Numbers and Equations', 'Math', 'Grades 6 to 7', 'Calculator', [
      q('\u22123 + 7 = ?', ['4', '\u22124', '10', '\u221210'], 'Start at \u22123 and go up 7.'), q('5 \u2212 9 = ?', ['\u22124', '4', '14', '\u221214'], 'You go 4 past zero.'), q('\u22126 \u00d7 3 = ?', ['\u221218', '18', '\u22129', '\u22123'], 'One negative makes the answer negative.'),
      q('\u22124 \u00d7 \u22125 = ?', ['20', '\u221220', '\u22129', '9'], 'Two negatives multiply to a positive.', 2), q('Which is smallest?', ['\u22128', '\u22122', '0', '3'], 'On a number line, \u22128 is farthest left.'), q('x + 9 = 15. What is x?', ['6', '24', '7', '5'], 'Take 9 from both sides.'),
      q('3x = 21. What is x?', ['7', '18', '24', '63'], 'Divide both sides by 3.'), q('2x + 1 = 11. What is x?', ['5', '6', '10', '4'], 'Take away 1 to get 2x = 10, then halve it.', 2, 30), q('What is the absolute value of \u221212?', ['12', '\u221212', '0', '1'], 'It\u2019s how far a number is from zero.', 2),
      q('What is 2 + 3 \u00d7 4?', ['14', '20', '24', '9'], 'Multiply before you add: 3 \u00d7 4 = 12, then 2 + 12.', 2)
    ]),
    set('m6', 'The Human Body', 'Science', 'Grades 4 to 6', 'FlaskConical', [
      q('Which organ pumps blood?', ['Heart', 'Lungs', 'Liver', 'Stomach'], 'It squeezes about 100,000 times a day.'), q('Which organs take in oxygen?', ['Lungs', 'Kidneys', 'Muscles', 'Bones'], 'Oxygen passes from the lungs into your blood.'),
      q('What is the largest organ of the body?', ['Skin', 'Brain', 'Heart', 'Liver'], 'Skin counts as an organ, and it covers all of you.', 2), q('Which body system includes your brain and nerves?', ['Nervous system', 'Digestive system', 'Skeletal system', 'Respiratory system'], 'Nerves carry messages to and from the brain.', 2),
      q('What do red blood cells carry?', ['Oxygen', 'Food', 'Germs', 'Sound'], 'They pick it up in the lungs and drop it off everywhere else.', 2), q('Where does most of your food get absorbed?', ['Small intestine', 'Stomach', 'Mouth', 'Lungs'], 'Its walls soak up nutrients.', 3),
      q('What protects your brain?', ['Skull', 'Ribs', 'Spine', 'Kneecap'], 'The skull is made of hard, joined-up bones.'), q('What holds your bones together at a joint?', ['Ligaments', 'Veins', 'Hair', 'Nerves'], 'Ligaments join bone to bone. Tendons join muscle to bone.', 3),
      q('Which organs clean your blood and make urine?', ['Kidneys', 'Lungs', 'Eyes', 'Muscles'], 'Most people have two.', 2), tf('babies are born with more bones than adults have.', true, 'Some bones join together as you grow. Adults have 206.', 3)
    ]),
    set('m7', 'Weather and the Water Cycle', 'Science', 'Grades 3 to 5', 'FlaskConical', [
      q('When water turns into a gas, it\u2019s called\u2026', ['evaporation', 'condensation', 'freezing', 'melting'], 'The Sun warms water until it rises as vapor.'), q('Clouds form when water vapor\u2026', ['cools and condenses', 'gets hotter', 'turns into dust', 'freezes the Sun'], 'Vapor cools into tiny drops that gather together.', 2),
      q('Rain, snow, sleet and hail are all kinds of\u2026', ['precipitation', 'evaporation', 'erosion', 'pressure'], 'It means water falling from clouds.'), q('Which tool measures temperature?', ['Thermometer', 'Ruler', 'Rain gauge', 'Compass'], 'Thermo means heat.'),
      q('What gives the water cycle its energy?', ['The Sun', 'The Moon', 'The wind', 'Volcanoes'], 'Heat from the Sun makes water evaporate.', 2), q('What is moving air called?', ['Wind', 'Fog', 'Cloud', 'Dew'], 'Air moves when parts of it are warmer than others.'),
      q('A spinning column of air that touches the ground is a\u2026', ['tornado', 'blizzard', 'drought', 'rainbow'], 'They usually come from strong thunderstorms.'), q('What is a long time without rain called?', ['Drought', 'Flood', 'Monsoon', 'Frost'], 'Rivers and soil dry up.'),
      q('Weather over many years in one place is its\u2026', ['climate', 'season', 'forecast', 'storm'], 'Weather is today. Climate is the usual pattern.', 2), q('Why do you see lightning before you hear thunder?', ['Light travels faster than sound', 'Thunder starts later', 'Clouds block the sound', 'Your eyes are bigger'], 'They happen together, but the light gets to you first.', 3)
    ]),
    set('m8', 'Forces and Energy', 'Science', 'Grades 4 to 6', 'Rocket', [
      q('What force pulls things toward the ground?', ['Gravity', 'Friction', 'Magnetism', 'Electricity'], 'It\u2019s why things fall when you let go.'), q('What force slows a sliding book?', ['Friction', 'Gravity', 'Light', 'Sound'], 'Surfaces rub against each other.'),
      q('Which would a magnet pull?', ['An iron nail', 'A plastic cup', 'A wooden stick', 'A rubber ball'], 'Magnets pull iron and steel.'), q('Energy of motion is called\u2026', ['kinetic energy', 'potential energy', 'sound energy', 'chemical energy'], 'Kinetic comes from a word that means moving.', 2),
      q('A stretched rubber band has\u2026', ['potential energy', 'no energy', 'light energy', 'wind energy'], 'Its energy is stored until you let go.', 2), q('Which is a renewable source of energy?', ['Wind', 'Coal', 'Oil', 'Natural gas'], 'Wind won\u2019t run out.'),
      q('Which lets electricity pass through easily?', ['Copper', 'Rubber', 'Glass', 'Plastic'], 'Copper is a conductor. That\u2019s why wires use it.', 2), q('A ramp is a kind of\u2026', ['simple machine', 'magnet', 'battery', 'engine'], 'It\u2019s an inclined plane, so lifting takes less push.', 2),
      q('Which push makes a cart speed up the most?', ['The strongest push', 'The weakest push', 'No push', 'They\u2019re all the same'], 'More force means more change in speed.'), tf('sound can travel through empty space.', false, 'Sound needs something to move through, like air or water.', 3)
    ]),
    set('m9', 'Plants and Habitats', 'Science', 'Grades 2 to 4', 'FlaskConical', [
      q('Which part of a plant takes in water from the soil?', ['Roots', 'Leaves', 'Flower', 'Fruit'], 'Roots spread out underground.'), q('What do plants use to make food?', ['Sunlight', 'Sand', 'Meat', 'Moonlight'], 'With sunlight, water and air, leaves make sugar.'),
      q('What is that food-making process called?', ['Photosynthesis', 'Digestion', 'Hibernation', 'Pollution'], 'Photo means light.', 2), q('Which animal lives in the Arctic?', ['Polar bear', 'Camel', 'Toucan', 'Kangaroo'], 'Thick fur and fat keep it warm.'),
      q('Which plant is best at living in a desert?', ['Cactus', 'Water lily', 'Fern', 'Seaweed'], 'It stores water in its stem.'), q('An animal that eats only plants is a\u2026', ['herbivore', 'carnivore', 'omnivore', 'predator'], 'Herb is another word for plant.', 2),
      q('What do bees carry between flowers?', ['Pollen', 'Soil', 'Honeycomb', 'Seeds'], 'Pollen helps a plant make seeds.', 2), q('What starts almost every food chain?', ['A plant', 'A lion', 'A hawk', 'A mushroom'], 'Plants make their own food, and animals eat from there.', 2),
      q('Why do some animals sleep all winter?', ['Food is hard to find', 'They are sick', 'It is too bright', 'They forgot to wake up'], 'Hibernating saves energy.'), tf('a tadpole grows up to be a frog.', true, 'It loses its tail and grows legs.')
    ]),
    set('m10', 'US State Capitals', 'Social Studies', 'Grades 4 to 6', 'Map', [
      q('What is the capital of California?', ['Sacramento', 'Los Angeles', 'San Francisco', 'San Diego'], 'The biggest city isn\u2019t always the capital.'), q('What is the capital of Texas?', ['Austin', 'Houston', 'Dallas', 'San Antonio'], 'Houston is bigger, but Austin is the capital.'),
      q('What is the capital of New York?', ['Albany', 'New York City', 'Buffalo', 'Rochester'], 'Albany is up the Hudson River.', 2), q('What is the capital of Florida?', ['Tallahassee', 'Miami', 'Orlando', 'Tampa'], 'It\u2019s in the north, near Georgia.', 2),
      q('What is the capital of Massachusetts?', ['Boston', 'Salem', 'Plymouth', 'Worcester'], 'Here the biggest city is the capital.'), q('What is the capital of Colorado?', ['Denver', 'Boulder', 'Aspen', 'Colorado Springs'], 'It\u2019s called the Mile High City.'),
      q('What is the capital of Hawaii?', ['Honolulu', 'Hilo', 'Lihue', 'Kahului'], 'It\u2019s on the island of Oahu.'), q('What is the capital of Illinois?', ['Springfield', 'Chicago', 'Peoria', 'Aurora'], 'Abraham Lincoln lived there.', 2),
      q('What is the capital of Washington state?', ['Olympia', 'Seattle', 'Spokane', 'Tacoma'], 'Washington, D.C. is a different place, on the other coast.', 3), q('What is the capital of Georgia?', ['Atlanta', 'Savannah', 'Augusta', 'Macon'], 'It\u2019s also the state\u2019s largest city.')
    ]),
    set('m11', 'How US Government Works', 'Social Studies', 'Grades 4 to 6', 'BookOpen', [
      q('How many branches does the US government have?', ['3', '2', '4', '5'], 'Legislative, executive and judicial.'), q('Which branch makes the laws?', ['Legislative', 'Executive', 'Judicial', 'Military'], 'That\u2019s Congress.', 2),
      q('The president leads which branch?', ['Executive', 'Legislative', 'Judicial', 'State'], 'The executive branch carries out the laws.', 2), q('How many senators does each state have?', ['2', '1', '5', 'It depends on the state\u2019s size'], 'Every state gets two, big or small.', 2),
      q('What is the highest court in the country?', ['The Supreme Court', 'The Senate', 'A city court', 'The White House'], 'It has the last word on what the Constitution means.'), q('What are the first ten amendments called?', ['The Bill of Rights', 'The Preamble', 'The Federalist Papers', 'The Pledge'], 'They protect things like free speech.', 2),
      q('Who leads a state?', ['A governor', 'A mayor', 'A senator', 'A judge'], 'Mayors lead cities, and governors lead states.'), q('How many years is one term for a president?', ['4', '2', '6', '8'], 'A president can be elected twice.'),
      q('The two parts of Congress are the Senate and the\u2026', ['House of Representatives', 'Supreme Court', 'Cabinet', 'City Council'], 'Bigger states get more members in the House.', 2), q('How old must you be to vote in a national election?', ['18', '16', '21', '25'], 'The 26th Amendment set it at 18.')
    ]),
    set('m12', 'Ancient Egypt', 'Social Studies', 'Grades 5 to 7', 'Globe', [
      q('Which river did ancient Egypt grow up along?', ['The Nile', 'The Amazon', 'The Thames', 'The Ganges'], 'Its floods left rich soil for farming.'), q('What was a ruler of Egypt called?', ['Pharaoh', 'Emperor', 'Knight', 'President'], 'People believed pharaohs were linked to the gods.'),
      q('What were the pyramids built to be?', ['Tombs', 'Markets', 'Schools', 'Forts'], 'They held pharaohs and what they needed for the afterlife.'), q('What was Egypt\u2019s picture writing called?', ['Hieroglyphics', 'Cursive', 'Braille', 'Cuneiform'], 'Cuneiform was from Mesopotamia.', 2),
      q('What did Egyptians write on that was made from reeds?', ['Papyrus', 'Plastic', 'Silk', 'Cotton'], 'Our word paper comes from it.', 2), q('What helped people read hieroglyphics again?', ['The Rosetta Stone', 'The Great Wall', 'The Sphinx', 'A lost map'], 'It had the same message in three scripts.', 3),
      q('A body preserved for the afterlife is a\u2026', ['mummy', 'statue', 'fossil', 'scroll'], 'It was dried out and wrapped in linen.'), q('Which young pharaoh\u2019s tomb was found in 1922?', ['Tutankhamun', 'Cleopatra', 'Ramses II', 'Khufu'], 'Howard Carter\u2019s team found it nearly full.', 3),
      q('Which animal was special to the Egyptians?', ['Cat', 'Penguin', 'Kangaroo', 'Llama'], 'The goddess Bastet was shown as a cat.'), q('The Great Sphinx has a human head and the body of a\u2026', ['lion', 'horse', 'snake', 'crocodile'], 'It sits near the pyramids at Giza.', 2)
    ]),
    set('m13', 'Figurative Language', 'ELA', 'Grades 5 to 7', 'BookOpen', [
      q('\u201cHer smile was as bright as the sun\u201d is a\u2026', ['simile', 'metaphor', 'hyperbole', 'rhyme'], 'A simile compares with like or as.'), q('\u201cThe classroom was a zoo\u201d is a\u2026', ['metaphor', 'simile', 'fact', 'haiku'], 'It says one thing is another, without like or as.'),
      q('\u201cI\u2019ve told you a million times\u201d is\u2026', ['hyperbole', 'simile', 'personification', 'alliteration'], 'It\u2019s a big exaggeration.'), q('\u201cThe wind whispered\u201d is an example of\u2026', ['personification', 'simile', 'onomatopoeia', 'hyperbole'], 'Wind can\u2019t whisper. A person can.', 2),
      q('\u201cPeter picked purple plums\u201d uses\u2026', ['alliteration', 'metaphor', 'personification', 'irony'], 'The same first sound repeats.'), q('Which word is onomatopoeia?', ['Buzz', 'Quiet', 'Yellow', 'Run'], 'The word sounds like the noise.'),
      q('\u201cIt\u2019s raining cats and dogs\u201d is an\u2026', ['idiom', 'essay', 'adverb', 'alibi'], 'An idiom doesn\u2019t mean exactly what it says.', 2), q('What does \u201cbreak the ice\u201d mean?', ['Start a friendly talk', 'Fall in a lake', 'Drop a glass', 'Make a cold drink'], 'It\u2019s about getting past the first shy moment.', 2),
      q('Which is a metaphor?', ['Time is a thief', 'Fast like a cheetah', 'As cold as ice', 'The bell rang'], 'It says time is something else.', 2), q('Which is a simile?', ['He ran like the wind', 'He was the wind', 'The wind blew', 'Windy weather'], 'Look for like or as.')
    ]),
    set('m14', 'Tricky Words', 'ELA', 'Grades 3 to 5', 'SpellCheck', [
      q('Put on ___ coats. It\u2019s cold.', ['your', 'you\u2019re', 'yore', 'you'], 'Your means it belongs to you. You\u2019re means you are.'), q('The dog wagged ___ tail.', ['its', 'it\u2019s', 'its\u2019', 'it'], 'It\u2019s always means it is.', 2),
      q('___ going to be late!', ['They\u2019re', 'Their', 'There', 'Them'], 'They\u2019re means they are.'), q('We left the bikes over ___.', ['there', 'their', 'they\u2019re', 'the'], 'There is a place. It has \u201chere\u201d inside it.'),
      q('This soup is ___ hot to eat.', ['too', 'to', 'two', 'tow'], 'Too means more than enough.'), q('She is taller ___ me.', ['than', 'then', 'that', 'them'], 'Than compares. Then is about time.'),
      q('I can ___ the music from here.', ['hear', 'here', 'hair', 'heir'], 'You hear with your ear.'), q('___ backpack is this?', ['Whose', 'Who\u2019s', 'Whos', 'Who'], 'Who\u2019s means who is.', 3),
      q('Don\u2019t ___ your ticket.', ['lose', 'loose', 'loss', 'lost'], 'Loose means not tight.', 2), q('The storm will not ___ our plans.', ['affect', 'effect', 'infect', 'effort'], 'Affect is usually the action. Effect is the result.', 3)
    ]),
    set('m15', 'Spanish Numbers and Greetings', 'Languages', 'Spanish 1', 'Languages', [
      q('What does \u201chola\u201d mean?', ['hello', 'goodbye', 'please', 'thank you'], 'The h is silent: OH-la.'), q('What does \u201cgracias\u201d mean?', ['thank you', 'please', 'sorry', 'hello'], 'If someone says gracias, answer \u201cde nada.\u201d'), q('What does \u201cpor favor\u201d mean?', ['please', 'thank you', 'excuse me', 'goodbye'], 'Literally, \u201cas a favor.\u201d'),
      q('What number is \u201ccinco\u201d?', ['5', '4', '15', '50'], 'uno, dos, tres, cuatro, cinco'), q('What number is \u201cocho\u201d?', ['8', '7', '9', '11'], 'seis, siete, ocho, nueve, diez'), q('What number is \u201cdiez\u201d?', ['10', '2', '12', '6'], 'Diez is ten, and dos is two.'),
      q('How do you say \u201cgood morning\u201d?', ['Buenos d\u00edas', 'Buenas noches', 'Hasta luego', 'Mucho gusto'], 'D\u00edas means days.', 2), q('What does \u201c\u00bfC\u00f3mo te llamas?\u201d ask?', ['What\u2019s your name?', 'How old are you?', 'Where are you from?', 'What time is it?'], 'Answer with \u201cMe llamo\u2026\u201d', 2),
      q('What does \u201cadi\u00f3s\u201d mean?', ['goodbye', 'hello', 'yes', 'tomorrow'], '\u201cHasta luego\u201d means see you later.'), q('dos + tres = ?', ['cinco', 'seis', 'cuatro', 'siete'], '2 + 3 = 5.', 2)
    ])
  ];
  const GRADE = { d1: 'Grade 2', d2: 'Grade 1', d3: 'Spanish 1', d4: 'Grade 3' };
  D.DISCOVER.forEach(s => { s.author = GRADE[s.id] || (String(s.author).split(', ')[1] || 'Any grade'); s.plays = 0; });
  D.DISCOVER.push(...MORE);
})();
