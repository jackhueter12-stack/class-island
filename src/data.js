/* Tropiquiz prototype: sample data. Everything here is made up for the demo. */
(function () {
  const q = (text, answers, time = 20) => ({ q: text, a: answers.slice(0, 4), c: 0, t: time, img: null });

  const SUBJECTS = {
    Math: { icon: 'Calculator', color: '#18808A' },
    Science: { icon: 'FlaskConical', color: '#2A74B0' },
    'Social Studies': { icon: 'Globe', color: '#2F8A4B' },
    ELA: { icon: 'BookOpen', color: '#D2553A' },
    Languages: { icon: 'Languages', color: '#E9AE36' }
  };

  const MY_SETS = [
    { id: 's1', title: '5th Grade Fractions', subject: 'Math', color: '#18808A', icon: 'pizza', edited: 2, plays: 14, fav: true, questions: [
      q('What is 1/2 + 1/4?', ['3/4', '2/6', '1/6', '2/4']),
      q('Which fraction is equal to 2/4?', ['1/2', '2/8', '4/2', '3/4']),
      q('What is 3/5 of 20?', ['12', '15', '8', '4']),
      q('Which is larger?', ['3/4', '2/3', 'They are equal', 'You can\u2019t tell']),
      q('What is 5/6 \u2212 1/3?', ['1/2', '4/3', '2/3', '1/6']),
      q('Simplify 8/12.', ['2/3', '3/5', '3/4', '1/2']),
      q('What is 2 \u00d7 3/4?', ['1 1/2', '6/8', '5/4', '2 3/4']),
      q('7/10 written as a decimal is\u2026', ['0.7', '0.07', '7.1', '1.7']),
      q('What is 1/3 of 9?', ['3', '6', '27', '1/3']),
      q('Which fraction is closest to 0?', ['1/10', '1/2', '9/10', '3/4']),
      q('2 1/2 as an improper fraction is\u2026', ['5/2', '3/2', '7/2', '2/5']),
      q('What is 3/8 + 3/8?', ['3/4', '9/8', '3/16', '1/8'])
    ] },
    { id: 's2', title: 'Solar System Trivia', subject: 'Science', color: '#2A74B0', icon: 'saturn', edited: 5, plays: 9, fav: false, questions: [
      q('Which planet is closest to the Sun?', ['Mercury', 'Venus', 'Earth', 'Mars']),
      q('Which planet is called the Red Planet?', ['Mars', 'Jupiter', 'Venus', 'Saturn']),
      q('What is the largest planet?', ['Jupiter', 'Saturn', 'Neptune', 'Earth']),
      q('Which planet has the most famous rings?', ['Saturn', 'Mars', 'Mercury', 'Venus']),
      q('What is at the center of our solar system?', ['The Sun', 'Earth', 'The Moon', 'Jupiter']),
      q('How many planets are in our solar system?', ['8', '9', '7', '10']),
      q('Which planet do we live on?', ['Earth', 'Mars', 'Venus', 'Uranus']),
      q('What is Earth\u2019s natural satellite called?', ['The Moon', 'Phobos', 'Titan', 'Europa']),
      q('Which planet is farthest from the Sun?', ['Neptune', 'Uranus', 'Saturn', 'Mars']),
      q('About how long does Earth take to go around the Sun?', ['365 days', '24 hours', '30 days', '10 years'])
    ] },
    { id: 's3', title: 'World Capitals', subject: 'Social Studies', color: '#2F8A4B', icon: 'globe', edited: 1, plays: 21, fav: true, questions: [
      q('What is the capital of France?', ['Paris', 'Lyon', 'Nice', 'Marseille']),
      q('What is the capital of Japan?', ['Tokyo', 'Osaka', 'Kyoto', 'Seoul']),
      q('What is the capital of Italy?', ['Rome', 'Milan', 'Venice', 'Naples']),
      q('What is the capital of Spain?', ['Madrid', 'Barcelona', 'Seville', 'Lisbon']),
      q('What is the capital of Canada?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal']),
      q('What is the capital of Australia?', ['Canberra', 'Sydney', 'Melbourne', 'Perth']),
      q('What is the capital of Brazil?', ['Bras\u00edlia', 'Rio de Janeiro', 'S\u00e3o Paulo', 'Salvador']),
      q('What is the capital of Egypt?', ['Cairo', 'Alexandria', 'Giza', 'Luxor']),
      q('What is the capital of Kenya?', ['Nairobi', 'Mombasa', 'Kisumu', 'Addis Ababa']),
      q('What is the capital of Germany?', ['Berlin', 'Munich', 'Hamburg', 'Frankfurt']),
      q('What is the capital of Mexico?', ['Mexico City', 'Cancún', 'Guadalajara', 'Monterrey']),
      q('What is the capital of India?', ['New Delhi', 'Mumbai', 'Kolkata', 'Bengaluru']),
      q('What is the capital of Argentina?', ['Buenos Aires', 'C\u00f3rdoba', 'Rosario', 'Santiago']),
      q('What is the capital of South Korea?', ['Seoul', 'Busan', 'Incheon', 'Tokyo']),
      q('What is the capital of Nigeria?', ['Abuja', 'Lagos', 'Kano', 'Accra'])
    ] },
    { id: 's4', title: 'Multiplication Facts', subject: 'Math', color: '#18808A', icon: 'times', edited: 8, plays: 30, fav: false, questions: [
      q('6 \u00d7 7 = ?', ['42', '36', '48', '49'], 10), q('8 \u00d7 4 = ?', ['32', '28', '36', '24'], 10), q('9 \u00d7 9 = ?', ['81', '72', '99', '90'], 10),
      q('7 \u00d7 8 = ?', ['56', '54', '64', '48'], 10), q('12 \u00d7 3 = ?', ['36', '33', '39', '24'], 10), q('11 \u00d7 5 = ?', ['55', '50', '60', '65'], 10),
      q('3 \u00d7 9 = ?', ['27', '24', '29', '36'], 10), q('5 \u00d7 8 = ?', ['40', '45', '35', '48'], 10), q('9 \u00d7 6 = ?', ['54', '56', '45', '63'], 10),
      q('7 \u00d7 7 = ?', ['49', '42', '56', '47'], 10), q('12 \u00d7 12 = ?', ['144', '124', '132', '122'], 10), q('8 \u00d7 8 = ?', ['64', '56', '72', '68'], 10)
    ] },
    { id: 's5', title: 'States of Matter', subject: 'Science', color: '#2A74B0', icon: 'icecube', edited: 12, plays: 6, fav: false, questions: [
      q('Ice is an example of a\u2026', ['solid', 'liquid', 'gas', 'plasma']),
      q('Steam from a kettle is a\u2026', ['gas', 'solid', 'liquid', 'crystal']),
      q('A liquid turning into a gas is called\u2026', ['evaporation', 'condensation', 'freezing', 'melting']),
      q('Droplets forming on a cold glass is called\u2026', ['condensation', 'evaporation', 'melting', 'boiling']),
      q('Which state of matter keeps its own shape?', ['solid', 'liquid', 'gas', 'none of them']),
      q('A liquid turning into a solid is called\u2026', ['freezing', 'melting', 'boiling', 'evaporation']),
      q('At sea level, water boils at\u2026', ['100 \u00b0C', '0 \u00b0C', '37 \u00b0C', '150 \u00b0C']),
      q('A solid turning straight into a gas is called\u2026', ['sublimation', 'deposition', 'melting', 'condensation'])
    ] },
    { id: 's6', title: 'Spelling Bee: Grade 4', subject: 'ELA', color: '#D2553A', icon: 'bee', edited: 3, plays: 11, fav: false, questions: [
      q('Which spelling is right?', ['because', 'becuase', 'becos', 'beacause']),
      q('Which spelling is right?', ['friend', 'freind', 'frend', 'friennd']),
      q('Which spelling is right?', ['necessary', 'neccessary', 'necesary', 'nessesary']),
      q('Which spelling is right?', ['beautiful', 'beutiful', 'beautifull', 'butiful']),
      q('Which spelling is right?', ['separate', 'seperate', 'separete', 'seprate']),
      q('Which spelling is right?', ['different', 'diffrent', 'diferent', 'differant']),
      q('Which spelling is right?', ['believe', 'beleive', 'belive', 'beleave']),
      q('Which spelling is right?', ['February', 'Febuary', 'Februery', 'Feburary']),
      q('Which spelling is right?', ['library', 'libary', 'liberry', 'librery']),
      q('Which spelling is right?', ['tomorrow', 'tommorow', 'tomorow', 'tommorrow'])
    ] },
    { id: 's7', title: 'Parts of Speech', subject: 'ELA', color: '#D2553A', icon: 'words', edited: 20, plays: 4, fav: false, questions: [
      q('In \u201cThe dog ran fast,\u201d which word is the verb?', ['ran', 'dog', 'fast', 'the']),
      q('Which word is a noun?', ['apple', 'quickly', 'blue', 'jump']),
      q('Which word is an adjective?', ['happy', 'run', 'slowly', 'under']),
      q('Which word is an adverb?', ['quietly', 'quiet', 'quieter', 'quiet room']),
      q('In \u201cShe sat under the tree,\u201d which word is a preposition?', ['under', 'sat', 'tree', 'she']),
      q('Which word is a pronoun?', ['they', 'table', 'tall', 'talk']),
      q('In \u201cTom and Ana laughed,\u201d which word is a conjunction?', ['and', 'Tom', 'laughed', 'Ana']),
      q('Which sentence has a verb in the past tense?', ['We played outside.', 'We play outside.', 'We will play outside.', 'We are playing outside.'])
    ] }
  ];

  const DISCOVER = [
    { id: 'd1', title: 'Ocean Animals', subject: 'Science', color: '#2A74B0', icon: 'clownfish', author: 'Ms. Okafor, Grade 2', plays: 1840, fav: false, questions: [
      q('What is the largest animal on Earth?', ['Blue whale', 'Great white shark', 'Giant squid', 'Orca']),
      q('How many arms does an octopus have?', ['8', '6', '10', '4']),
      q('Which of these is a mammal?', ['Dolphin', 'Shark', 'Tuna', 'Jellyfish']),
      q('Whales breathe through a\u2026', ['blowhole', 'gill', 'fin', 'shell']),
      q('Clownfish often live inside\u2026', ['sea anemones', 'sunken ships', 'whale mouths', 'coral sand']),
      q('Which animal has a shell and flippers?', ['Sea turtle', 'Seal', 'Starfish', 'Crab']),
      q('A group of fish swimming together is called a\u2026', ['school', 'herd', 'pack', 'flock']),
      q('Most starfish have how many arms?', ['5', '3', '8', '12'])
    ] },
    { id: 'd2', title: 'Telling Time', subject: 'Math', color: '#18808A', icon: 'clock', author: 'Mr. Delgado, Grade 1', plays: 2310, fav: false, questions: [
      q('How many minutes are in an hour?', ['60', '30', '100', '24']),
      q('How many hours are in a day?', ['24', '12', '60', '7']),
      q('The short hand is on 3 and the long hand is on 12. What time is it?', ['3:00', '12:03', '12:15', '3:12']),
      q('What time is half past 4?', ['4:30', '4:15', '5:30', '4:50']),
      q('What time is quarter past 2?', ['2:15', '2:45', '2:25', '3:15']),
      q('How many seconds are in a minute?', ['60', '100', '30', '10']),
      q('What time is it 30 minutes after 6:45?', ['7:15', '7:45', '6:75', '7:00']),
      q('Noon is the same as\u2026', ['12:00 PM', '12:00 AM', '1:00 PM', '6:00 PM'])
    ] },
    { id: 'd3', title: 'Spanish Colors', subject: 'Languages', color: '#E9AE36', icon: 'palette', author: 'Sra. Lin, Spanish 1', plays: 960, fav: false, questions: [
      q('What color is \u201crojo\u201d?', ['red', 'pink', 'orange', 'brown']), q('What color is \u201cazul\u201d?', ['blue', 'green', 'gray', 'purple']),
      q('What color is \u201cverde\u201d?', ['green', 'yellow', 'blue', 'black']), q('What color is \u201camarillo\u201d?', ['yellow', 'orange', 'white', 'red']),
      q('What color is \u201cnegro\u201d?', ['black', 'brown', 'gray', 'navy']), q('What color is \u201cblanco\u201d?', ['white', 'silver', 'cream', 'clear']),
      q('What color is \u201cnaranja\u201d?', ['orange', 'red', 'yellow', 'pink']), q('What color is \u201cmorado\u201d?', ['purple', 'brown', 'blue', 'pink'])
    ] },
    { id: 'd4', title: 'Dinosaurs', subject: 'Science', color: '#2A74B0', icon: 'dino', author: 'Mr. Haines, Grade 3', plays: 3120, fav: false, questions: [
      q('Which dinosaur had three horns on its face?', ['Triceratops', 'Stegosaurus', 'Velociraptor', 'Brachiosaurus']),
      q('Which of these dinosaurs ate plants?', ['Brachiosaurus', 'Tyrannosaurus rex', 'Velociraptor', 'Allosaurus']),
      q('Scientists who study fossils are called\u2026', ['paleontologists', 'astronomers', 'geologists', 'zoologists']),
      q('Stegosaurus had big plates along its\u2026', ['back', 'tail tip only', 'nose', 'feet']),
      q('Baby dinosaurs hatched from\u2026', ['eggs', 'seeds', 'cocoons', 'nests of leaves only']),
      q('Which flying reptile lived at the same time as dinosaurs?', ['Pteranodon', 'Eagle', 'Bat', 'Dragonfly']),
      q('What does \u201cdinosaur\u201d mean?', ['terrible lizard', 'big bird', 'old dragon', 'giant frog']),
      q('What is a fossil?', ['the remains of an ancient living thing in rock', 'a type of crystal', 'a dinosaur egg that hatched', 'a volcano rock'])
    ] },
    { id: 'd5', title: 'Continents and Oceans', subject: 'Social Studies', color: '#2F8A4B', icon: 'worldmap', author: 'Ms. Patel, Grade 4', plays: 1505, fav: false, questions: [
      q('How many continents are there?', ['7', '5', '6', '8']), q('What is the largest ocean?', ['Pacific', 'Atlantic', 'Indian', 'Arctic']),
      q('What is the largest continent?', ['Asia', 'Africa', 'Europe', 'Antarctica']), q('Egypt is on which continent?', ['Africa', 'Asia', 'Europe', 'South America']),
      q('Which is the coldest continent?', ['Antarctica', 'Europe', 'Asia', 'North America']), q('Brazil is on which continent?', ['South America', 'Africa', 'North America', 'Australia']),
      q('Which ocean lies between North America and Europe?', ['Atlantic', 'Pacific', 'Indian', 'Southern']), q('Which is both a country and a continent?', ['Australia', 'Greenland', 'India', 'Canada'])
    ] },
    { id: 'd6', title: 'Synonyms and Antonyms', subject: 'ELA', color: '#D2553A', icon: 'sunmoon', author: 'Mr. Brooks, Grade 5', plays: 1288, fav: false, questions: [
      q('A synonym for \u201chappy\u201d is\u2026', ['joyful', 'angry', 'tired', 'gloomy']), q('An antonym for \u201cancient\u201d is\u2026', ['modern', 'old', 'broken', 'huge']),
      q('A synonym for \u201cbig\u201d is\u2026', ['huge', 'tiny', 'thin', 'short']), q('An antonym for \u201cbrave\u201d is\u2026', ['cowardly', 'bold', 'strong', 'heroic']),
      q('A synonym for \u201cquick\u201d is\u2026', ['fast', 'slow', 'late', 'lazy']), q('An antonym for \u201cempty\u201d is\u2026', ['full', 'bare', 'hollow', 'clear']),
      q('A synonym for \u201cbegin\u201d is\u2026', ['start', 'finish', 'pause', 'end']), q('An antonym for \u201cloud\u201d is\u2026', ['quiet', 'noisy', 'bright', 'sharp'])
    ] }
  ];

  /* Short reasons shown after an answer. Teachers can write their own in the editor. */
  const WHY = {
   "Which planet do we live on?": "Earth is the third planet from the Sun, and the only one we know has life.",
   "What is the capital of France?": "Paris is on the river Seine and is home to the Eiffel Tower.",
   "What is the capital of Japan?": "Tokyo is the capital today. Kyoto was the capital long ago.",
   "What is the capital of Italy?": "Rome has been a great city for more than 2,000 years.",
   "What is the capital of Spain?": "Madrid is near the middle of Spain. Lisbon is the capital of Portugal.",
   "What is the capital of Egypt?": "Cairo is on the Nile. The pyramids at Giza are close by.",
   "What is the capital of Kenya?": "Nairobi is the capital. Addis Ababa is the capital of Ethiopia, next door.",
   "What is the capital of Germany?": "Berlin is Germany’s capital and its biggest city.",
   "What is the capital of Mexico?": "The capital has the country’s name in it: Mexico City.",
   "What is the capital of Argentina?": "Buenos Aires is the capital. Santiago is the capital of Chile.",
   "What is the capital of South Korea?": "Seoul is the capital. Busan is a big port city in the south.",
   "11 × 5 = ?": "10 × 5 = 50, and one more 5 makes 55.",
   "3 × 9 = ?": "3 × 10 = 30, take away one 3 to get 27.",
   "5 × 8 = ?": "Half of 10 × 8. Half of 80 is 40.",
   "What is the largest animal on Earth?": "A blue whale can be longer than two school buses parked end to end.",
   "How many arms does an octopus have?": "“Octo” means eight, like an octagon with 8 sides.",
   "Which of these is a mammal?": "Dolphins breathe air and feed milk to their babies, like other mammals.",
   "Whales breathe through a…": "Whales come up for air and breathe through a blowhole on top of their heads.",
   "Clownfish often live inside…": "Sea anemones sting other fish, but clownfish are protected, so it’s a safe home.",
   "Which animal has a shell and flippers?": "A sea turtle has a shell for protection and flippers for swimming.",
   "A group of fish swimming together is called a…": "Fish swim in schools. Cows move in herds, wolves in packs and birds in flocks.",
   "Most starfish have how many arms?": "Most kinds have 5 arms, but some have many more.",
   "How many minutes are in an hour?": "The long hand goes all the way around the clock in 60 minutes.",
   "How many hours are in a day?": "The clock goes around twice: 12 hours and 12 more make 24.",
   "The short hand is on 3 and the long hand is on 12. What time is it?": "The short hand shows the hour. The long hand on 12 means exactly on the hour.",
   "What time is half past 4?": "Half an hour is 30 minutes, so half past 4 is 4:30.",
   "What time is quarter past 2?": "A quarter of 60 minutes is 15, so quarter past 2 is 2:15.",
   "How many seconds are in a minute?": "There are 60 seconds in a minute, just like 60 minutes in an hour.",
   "What time is it 30 minutes after 6:45?": "15 minutes takes you to 7:00. The other 15 takes you to 7:15.",
   "Noon is the same as…": "Noon is the middle of the day, 12:00 PM. Midnight is 12:00 AM.",
   "What color is “rojo”?": "Rojo is red, like una manzana roja, a red apple.",
   "What color is “azul”?": "Azul is blue, like el cielo, the sky.",
   "What color is “verde”?": "Verde is green, like la hierba, the grass.",
   "What color is “amarillo”?": "Amarillo is yellow, like el sol, the sun.",
   "What color is “negro”?": "Negro is black, like la noche, the night.",
   "What color is “blanco”?": "Blanco is white, like la nieve, the snow.",
   "What color is “naranja”?": "Naranja means orange. It’s the fruit and the color, just like in English.",
   "What color is “morado”?": "Morado is purple, like las uvas, grapes.",
   "Which dinosaur had three horns on its face?": "“Tri” means three, like a triangle or a tricycle.",
   "Which of these dinosaurs ate plants?": "Brachiosaurus used its long neck to reach tall trees. The others ate meat.",
   "Scientists who study fossils are called…": "Paleontologists study ancient life. Astronomers study space and geologists study rocks.",
   "Stegosaurus had big plates along its…": "The plates stood up along its back. The spikes were on its tail.",
   "Baby dinosaurs hatched from…": "Dinosaurs laid eggs, like birds and most reptiles today.",
   "Which flying reptile lived at the same time as dinosaurs?": "Pteranodon could fly, but it was a flying reptile and not a dinosaur.",
   "What does “dinosaur” mean?": "It comes from two Greek words: “deinos” for terrible and “sauros” for lizard.",
   "What is a fossil?": "Bones, shells and even footprints can be kept in rock for millions of years.",
   "How many continents are there?": "Africa, Antarctica, Asia, Australia, Europe, North America and South America.",
   "What is the largest ocean?": "The Pacific is bigger than all the land on Earth put together.",
   "What is the largest continent?": "Asia is the biggest, and it has the most people too.",
   "Egypt is on which continent?": "Most of Egypt is in the northeast corner of Africa.",
   "Which is the coldest continent?": "Antarctica is at the South Pole and is almost all covered in ice.",
   "Brazil is on which continent?": "Brazil is the biggest country in South America.",
   "Which ocean lies between North America and Europe?": "The Atlantic is between them. The Pacific is on the other side of North America.",
   "Which is both a country and a continent?": "Australia is the only one that is both. Greenland is an island.",
   "A synonym for “happy” is…": "Synonyms mean the same thing. Joyful means very happy.",
   "An antonym for “ancient” is…": "Antonyms are opposites. Ancient means very old, and modern means new.",
   "A synonym for “big” is…": "Huge means very big.",
   "An antonym for “brave” is…": "Cowardly is the opposite. Bold and heroic mean almost the same as brave.",
   "A synonym for “quick” is…": "Quick and fast mean the same thing.",
   "An antonym for “empty” is…": "Empty has nothing inside. Full has no room left.",
   "A synonym for “begin” is…": "Begin and start mean the same thing. Finish is the opposite.",
   "An antonym for “loud” is…": "Quiet is the opposite of loud. Noisy means the same as loud.",
   "What is 1/2 + 1/4?": "Make the bottoms match: 1/2 is 2/4, and 2/4 + 1/4 = 3/4.",
   "Which fraction is equal to 2/4?": "Divide the top and bottom of 2/4 by 2 and you get 1/2.",
   "What is 3/5 of 20?": "One fifth of 20 is 4, so three fifths is 3 × 4 = 12.",
   "Which is larger?": "With matching bottoms, 3/4 is 9/12 and 2/3 is 8/12. Nine twelfths is more.",
   "What is 5/6 − 1/3?": "1/3 is the same as 2/6. 5/6 − 2/6 = 3/6, which is 1/2.",
   "Simplify 8/12.": "4 goes into both numbers. 8 ÷ 4 = 2 and 12 ÷ 4 = 3.",
   "What is 2 × 3/4?": "2 × 3/4 = 6/4. That is one whole (4/4) and 2/4 more, or 1 1/2.",
   "7/10 written as a decimal is…": "The first place after the point is tenths, so seven tenths is 0.7.",
   "What is 1/3 of 9?": "Split 9 into 3 equal groups. Each group has 3.",
   "Which fraction is closest to 0?": "1/10 is just one small piece out of ten. The others are 1/2 or more.",
   "2 1/2 as an improper fraction is…": "2 wholes are 4 halves. Add the extra half to get 5/2.",
   "What is 3/8 + 3/8?": "Add the tops: 6/8. Divide both by 2 to get 3/4.",
   "Which planet is closest to the Sun?": "The order starts Mercury, Venus, Earth, Mars.",
   "Which planet is called the Red Planet?": "Rusty iron in its soil makes Mars look red.",
   "What is the largest planet?": "Jupiter is so big that more than 1,000 Earths could fit inside.",
   "Which planet has the most famous rings?": "Saturn’s rings are made of ice and rock. Other giant planets have fainter ones.",
   "What is at the center of our solar system?": "The Sun’s gravity keeps all the planets going around it.",
   "How many planets are in our solar system?": "There are 8. Pluto has been called a dwarf planet since 2006.",
   "What is Earth’s natural satellite called?": "A natural satellite is a moon. Phobos, Titan and Europa belong to other planets.",
   "Which planet is farthest from the Sun?": "Neptune is the eighth and last planet.",
   "About how long does Earth take to go around the Sun?": "One trip around the Sun is one year, about 365 days. One spin is a day.",
   "What is the capital of Canada?": "Ottawa is the capital. Toronto is the biggest city.",
   "What is the capital of Australia?": "Canberra was built to be the capital. Sydney is the biggest city.",
   "What is the capital of Brazil?": "Brasília became the capital in 1960. Before that it was Rio de Janeiro.",
   "What is the capital of India?": "New Delhi is the capital. Mumbai is a bigger city, but not the capital.",
   "What is the capital of Nigeria?": "Abuja became the capital in 1991. It used to be Lagos.",
   "6 × 7 = ?": "6 × 6 = 36, and one more 6 makes 42.",
   "8 × 4 = ?": "Double 8 is 16, and double 16 is 32.",
   "9 × 9 = ?": "10 × 9 = 90, take away one 9 to get 81.",
   "7 × 8 = ?": "5, 6, 7, 8: 56 = 7 × 8.",
   "12 × 3 = ?": "10 × 3 = 30 and 2 × 3 = 6. Together that’s 36.",
   "9 × 6 = ?": "10 × 6 = 60, take away one 6 to get 54.",
   "7 × 7 = ?": "7 × 5 = 35 and 7 × 2 = 14. 35 + 14 = 49.",
   "12 × 12 = ?": "12 × 10 = 120 and 12 × 2 = 24. Together that’s 144.",
   "8 × 8 = ?": "8 × 4 = 32, and double 32 is 64.",
   "Ice is an example of a…": "Ice is frozen water. It holds its own shape, so it is a solid.",
   "Steam from a kettle is a…": "Boiling turns liquid water into water vapor, which is a gas.",
   "A liquid turning into a gas is called…": "Think of a puddle drying up. The water evaporates into the air.",
   "Droplets forming on a cold glass is called…": "Water vapor in the air cools on the glass and turns back into liquid.",
   "Which state of matter keeps its own shape?": "Liquids take the shape of their container and gases spread out. Solids stay put.",
   "A liquid turning into a solid is called…": "Freezing is the opposite of melting.",
   "At sea level, water boils at…": "Water freezes at 0 °C and boils at 100 °C at sea level.",
   "A solid turning straight into a gas is called…": "Dry ice does this. It skips the liquid stage completely.",
   "In “The dog ran fast,” which word is the verb?": "A verb is the action. The dog did something: it ran.",
   "Which word is a noun?": "A noun names a person, place or thing. An apple is a thing.",
   "Which word is an adjective?": "An adjective describes a noun, like a happy dog.",
   "Which word is an adverb?": "Adverbs tell how something is done. Many end in -ly.",
   "In “She sat under the tree,” which word is a preposition?": "A preposition shows where something is. She was under the tree.",
   "Which word is a pronoun?": "A pronoun stands in for a noun. “They” can replace “Tom and Ana.”",
   "In “Tom and Ana laughed,” which word is a conjunction?": "A conjunction joins words. “And” joins Tom to Ana.",
   "Which sentence has a verb in the past tense?": "“Played” already happened. The -ed ending is the clue."
  };
  const WHY_SPELL = {"because": "Be-cause: the word “cause” is inside it.", "friend": "A friend is there to the end: fri-END.", "necessary": "One collar, two sleeves: one c and two s’s.", "beautiful": "Big Elephants Are Useful: b-e-a-u, then “tiful”.", "separate": "There’s “a rat” in the middle: sep-A-RAT-e.", "different": "Two f’s, and say all three parts: dif-fer-ent.", "believe": "There’s a “lie” in the middle of be-LIE-ve.", "February": "Don’t miss the first r: Feb-RU-ary.", "library": "Say both r’s: li-BRAR-y.", "tomorrow": "One m and two r’s: to-morrow."};
  MY_SETS.concat(DISCOVER).forEach(s => s.questions.forEach(x => { const w = x.q === 'Which spelling is right?' ? WHY_SPELL[x.a[x.c]] : WHY[x.q]; if (w) x.x = w; }));
  const order = (q, a, x, lv = 2) => ({ q, a, c: 0, t: 60, img: null, type: 'order', lv, x });
  MY_SETS.find(s => s.title === 'Solar System Trivia').questions.push(order('Put these planets in order, closest to the Sun first.', ['Mercury', 'Venus', 'Earth', 'Mars'], 'Mercury goes around the Sun fastest because it is the closest.'), order('Smallest to biggest?', ['The Moon', 'Earth', 'Jupiter', 'The Sun'], 'About 1,300 Earths would fit inside Jupiter, and the Sun is far bigger still.', 3));
  MY_SETS.find(s => s.title === 'Spelling Bee: Grade 4').questions.push(order('Put these words in ABC order.', ['beach', 'boat', 'breeze', 'bridge'], 'They all start with b, so look at the second letter, then the third.'));
  MY_SETS[1].questions.push({ q: 'True or false: Venus is hotter than Mercury.', a: ['True', 'False'], c: 0, t: 20, img: null, type: 'tf', lv: 3, x: 'Venus has thick clouds that trap heat, so it is the hottest planet even though Mercury is closer to the Sun.' }, { q: 'Type the name of the planet we live on.', a: ['Earth', 'Planet Earth'], c: 0, t: 30, img: null, type: 'short', x: 'Earth is the third planet from the Sun.' });
  MY_SETS[3].questions.push({ q: '15 \u00d7 6 = ?', a: ['90'], c: 0, t: 30, img: null, type: 'short', lv: 3, x: '10 \u00d7 6 = 60 and 5 \u00d7 6 = 30. Together that\u2019s 90.' });

  MY_SETS.concat(DISCOVER).forEach(s => { s.color = SUBJECTS[s.subject].color; });
  /* ---------- characters and packs ---------- */
  const RARITY = {
    common: { ink: '#525C69', n: 'Common', color: '#9AA5B1', sell: 5, w: 45 },
    uncommon: { ink: '#26763A', n: 'Uncommon', color: '#4DAE57', sell: 10, w: 30 },
    rare: { ink: '#2A6CA6', n: 'Rare', color: '#2A86C2', sell: 20, w: 15 },
    epic: { ink: '#6B45AD', n: 'Epic', color: '#8A63C7', sell: 50, w: 7 },
    legendary: { ink: '#8F5200', n: 'Legendary', color: '#FFD65C', sell: 150, w: 2.5 },
    gem: { ink: '#B8452C', n: 'Treasure', color: '#D9513F', sell: 300, w: 0.5 }
  };
  const PACKS = [
    { id: 'farm', n: 'Farm Pack', gear: 'Straw hats', price: 20, color: '#F2B63C', dark: '#C9472F', items: [['chick', 'common'], ['pig', 'common'], ['cow', 'common'], ['sheep', 'uncommon'], ['dog', 'uncommon'], ['bunny', 'rare'], ['duck', 'epic'], ['goldchick', 'legendary']] },
    { id: 'ocean', n: 'Ocean Pack', gear: 'Dive masks', price: 25, color: '#45BACD', dark: '#1D6F9C', items: [['crab', 'common'], ['turtle', 'common'], ['seal', 'uncommon'], ['penguin', 'uncommon'], ['shark', 'rare'], ['octopus', 'epic'], ['whale', 'legendary']] },
    { id: 'wild', n: 'Forest Pack', gear: 'Acorn caps', price: 25, color: '#E08E4B', dark: '#2F7A45', items: [['fox', 'common'], ['bear', 'common'], ['mouse', 'uncommon'], ['raccoon', 'uncommon'], ['owl', 'rare'], ['deer', 'epic'], ['wolf', 'legendary']] },
    { id: 'jungle', n: 'Jungle Pack', gear: 'Flower crowns', price: 30, color: '#62B957', dark: '#1F6B3C', items: [['frog', 'common'], ['monkey', 'common'], ['koala', 'uncommon'], ['parrot', 'uncommon'], ['snake', 'rare'], ['panda', 'epic'], ['tiger', 'legendary']] },
    { id: 'arcade', n: 'Arcade Pack', gear: 'Straight from the arcade', price: 30, color: '#4B3FA8', dark: '#E0418C', items: [['slime', 'common'], ['pad', 'uncommon'], ['ship', 'rare'], ['bug', 'epic'], ['cabinet', 'legendary'], ['claw', 'gem']] },
    { id: 'ninja', n: 'Ninja Pack', gear: 'Headbands', price: 40, color: '#5A6588', dark: '#2B2A3A', items: [['ninjafrog', 'common'], ['ninjacat', 'common'], ['ninjafox', 'uncommon'], ['ninjapanda', 'rare'], ['ninjamonkey', 'epic'], ['ninjawolf', 'legendary'], ['ninjagold', 'gem']] }
  ];
  const NAMES = {
    chick: 'Chick', pig: 'Pig', cow: 'Cow', sheep: 'Sheep', dog: 'Pup', bunny: 'Bunny', duck: 'Duck', goldchick: 'Golden Chick',
    crab: 'Crab', turtle: 'Turtle', seal: 'Seal', penguin: 'Penguin', shark: 'Shark', octopus: 'Octopus', whale: 'Whale',
    fox: 'Fox', bear: 'Bear', mouse: 'Mouse', raccoon: 'Raccoon', owl: 'Owl', deer: 'Deer', wolf: 'Wolf',
    frog: 'Frog', monkey: 'Monkey', koala: 'Koala', parrot: 'Parrot', snake: 'Snake', panda: 'Panda', tiger: 'Tiger',
    slime: 'Slime', pad: 'Controller', ship: 'Starship', bug: 'Space Bug', cabinet: 'Arcade Machine', claw: 'Claw Machine',
    ninjafrog: 'Ninja Frog', ninjacat: 'Ninja Cat', ninjafox: 'Ninja Fox', ninjapanda: 'Ninja Panda', ninjamonkey: 'Ninja Monkey', ninjawolf: 'Shadow Wolf', ninjagold: 'Golden Ninja Cat'
  };
  // Characters from older versions turn into one of the same rarity, so nobody loses one they had.
  const RENAMED = { knight: 'ship', wizard: 'bug', dragon: 'cabinet', glitch: 'claw', elephant: 'slime', hippo: 'pad', zebra: 'ship', giraffe: 'bug', lion: 'cabinet', whitelion: 'claw', alien: 'slime', robot: 'pad', moonbunny: 'ship', astrocat: 'bug', unicorn: 'cabinet', ninja: 'ninjamonkey', shadowninja: 'ninjawolf', goldninja: 'ninjagold', px_slime: 'frog', px_mushroom: 'monkey', px_cat: 'raccoon', px_ghost: 'seal', px_robot: 'snake', px_knight: 'deer', px_dragon: 'wolf' };
  const CRITTERS = {};
  PACKS.forEach(p => p.items.forEach(([id, r]) => { CRITTERS[id] = { id, n: NAMES[id], pack: p.id, rarity: r }; }));

  /* ---------- island items ---------- */
  /* Materials come from right answers. Each subject gives mostly one kind, so a mix of subjects builds faster. */
  const MATS = { wood: { n: 'Wood', from: 'Reading, writing and languages' }, stone: { n: 'Stone', from: 'Math and social studies' }, shell: { n: 'Shells', from: 'Science' } };
  const SUBMAT = { Math: 'stone', 'Social Studies': 'stone', Science: 'shell', ELA: 'wood', Languages: 'wood' };
  const ITEMS = [
    { id: 'flowers', n: 'Flower bed', mats: { wood: 1, shell: 2 } }, { id: 'rock', n: 'Big rock', mats: { stone: 3 } }, { id: 'palm', n: 'Palm tree', mats: { wood: 4 } },
    { id: 'umbrella', n: 'Beach umbrella', mats: { wood: 3, shell: 2 } }, { id: 'campfire', n: 'Campfire', mats: { wood: 5, stone: 3 } }, { id: 'tent', n: 'Tent', mats: { wood: 8, stone: 3 } },
    { id: 'chest', n: 'Treasure chest', mats: { wood: 8, stone: 6 } }, { id: 'pond', n: 'Pond', mats: { stone: 10, shell: 6 } }, { id: 'hut', n: 'Hut', mats: { wood: 18, stone: 10 } },
    { id: 'boat', n: 'Sailboat', mats: { wood: 22, shell: 8 } }, { id: 'statue', n: 'Star statue', mats: { stone: 28, shell: 12 } }, { id: 'treehouse', n: 'Treehouse', mats: { wood: 36, stone: 14, shell: 10 } }
  ];
  ITEMS.push({ id: 'lamp', n: 'Street lamp', mats: { wood: 2, stone: 4 }, lv: 2 }, { id: 'bench', n: 'Bench', mats: { wood: 6 }, lv: 2 }, { id: 'well', n: 'Wishing well', mats: { wood: 6, stone: 16 }, lv: 4 }, { id: 'farm', n: 'Vegetable farm', mats: { wood: 20, shell: 10 }, lv: 5 },
    { id: 'cottage', n: 'Cottage', mats: { wood: 34, stone: 26, shell: 6 }, lv: 7 }, { id: 'mountain', n: 'Mountain', mats: { stone: 60 }, lv: 9 }, { id: 'ship', n: 'Tall ship', mats: { wood: 60, shell: 24 }, lv: 11 }, { id: 'lighthouse', n: 'Lighthouse', mats: { wood: 24, stone: 50, shell: 16 }, lv: 13 }, { id: 'villa', n: 'Villa', mats: { wood: 80, stone: 70, shell: 20 }, lv: 17 });
  /* Decorations only come from decoration packs. Placing one is free. */
  const DPACKS = [
    { id: 'yard', deco: true, n: 'Backyard Pack', price: 20, color: '#A7D468', dark: '#3E8E48', items: [['gnome', 'common'], ['mailbox', 'common'], ['beehive', 'uncommon'], ['birdhouse', 'uncommon'], ['swing', 'rare'], ['fountain', 'epic'], ['balloonride', 'legendary']] },
    { id: 'party', deco: true, n: 'Party Pack', price: 25, color: '#F595AB', dark: '#D2553A', items: [['balloons', 'common'], ['pennant', 'common'], ['speaker', 'uncommon'], ['cake', 'uncommon'], ['discoball', 'rare'], ['bouncy', 'epic'], ['coaster', 'legendary']] },
    { id: 'winter', deco: true, n: 'Winter Pack', price: 25, color: '#CBEAF3', dark: '#2A86C2', months: [11, 0, 1], items: [['sled', 'common'], ['cocoa', 'common'], ['snowglobe', 'uncommon'], ['skates', 'rare'], ['igloo', 'epic'], ['icecastle', 'legendary']] }
  ];
  const DNAMES = { sled: 'Sled', cocoa: 'Hot cocoa stand', snowglobe: 'Snow globe', skates: 'Ice rink', igloo: 'Igloo', icecastle: 'Ice castle', gnome: 'Garden gnome', mailbox: 'Mailbox', beehive: 'Beehive', birdhouse: 'Birdhouse', swing: 'Swing set', fountain: 'Fountain', balloonride: 'Hot air balloon', balloons: 'Balloons', pennant: 'Party flags', speaker: 'Speaker', cake: 'Giant cake', discoball: 'Disco ball', bouncy: 'Bouncy castle', coaster: 'Roller coaster' };
  const DECOR = {}; DPACKS.forEach(k => k.items.forEach(([id, r]) => { DECOR[id] = { id, n: DNAMES[id], pack: k.id, rarity: r }; }));
  const thing = id => ITEMS.find(x => x.id === id) || DECOR[id] || { id, n: id };
  const ISLES = [{ id: 'tropical', n: 'Tropical', price: 0 }, { id: 'snow', n: 'Snowy', price: 150 }, { id: 'japan', n: 'Japan', price: 250 }, { id: 'candy', n: 'Candy', price: 250 }, { id: 'lava', n: 'Lava', price: 300 }, { id: 'arcade', n: 'Arcade', price: 400 }, { id: 'moon', n: 'Moon', price: 500 }];
  const BUILDS = { windmill: 'Windmill', lighthouse: 'Lighthouse', market: 'Market', library: 'Library', clocktower: 'Clock tower', ferris: 'Ferris wheel', stage: 'Stage', rocket: 'Rocket' };

  /* ---------- modes ---------- */
  const MODES = [
    { id: 'treasure', diff: 'Easy', mins: 3, skill: 'Knowing when to stop', ages: 'K and up', n: 'Treasure Dive', d: 'Every right answer takes you deeper, to bigger treasure. Swim up and keep it, or risk one more dive.', icon: 'Gem', color: '#E9AE36', tags: ['Push your luck', 'Easy to learn'], unit: 'gold', goal: 400 },
    { id: 'trek', diff: 'Medium', mins: 6, skill: 'Choices', ages: 'Grade 2 and up', n: 'Expedition', d: 'Cross an island one stop at a time. Pick safe trails or risky ones, and watch your supplies.', icon: 'Map', color: '#0F5F69', tags: ['You choose', 'Good for homework'], unit: 'treasure', goal: 150 },
    { id: 'race', diff: 'Easy', mins: 3, skill: 'Choices', ages: 'K and up', n: 'Island Race', d: 'Right answers sail your boat to the island. Go one step now, or wait for a wave that takes you three.', icon: 'Sailboat', color: '#18808A', tags: ['Fast', 'Great for review'], unit: 'steps', goal: 12 },
    { id: 'tower', diff: 'Medium', mins: 8, skill: 'Strategy', ages: 'Grade 2 and up', n: 'Ninja Defense', d: 'Festival toys have come to life! Earn chi, add ninjas and guard your three lanterns.', icon: 'Swords', color: '#2A74B0', tags: ['Strategy', 'Solo or class'], unit: 'toys stopped', goal: 30 },
    { id: 'lava', diff: 'Medium', mins: 4, skill: 'Thinking fast', ages: 'Grade 1 and up', n: 'Lava Climb', d: 'The lava keeps rising. Every right answer is a jump to a higher rock. How high can you climb?', icon: 'Flame', color: '#B8452C', tags: ['Exciting', 'Survival'], unit: 'rocks', goal: 20 },
    { id: 'boss', diff: 'Easy', mins: 5, skill: 'Teamwork', ages: 'K and up', n: 'Boss Battle', d: 'The whole class against one big boss. Strike it, charge up, or fix the shield.', icon: 'Zap', color: '#3F4659', tags: ['Teamwork', 'Whole class'], unit: 'damage', goal: 400 },
    { id: 'hack', diff: 'Medium', mins: 5, skill: 'Logic', ages: 'Grade 2 and up', n: 'Code Breaker', d: 'Each right answer is one try at the safe. Read the clues, work out the code and open it.', icon: 'KeyRound', color: '#0F6470', tags: ['Logic', 'Puzzle'], unit: 'points', goal: 400 },
    { id: 'case', diff: 'Medium', mins: 6, skill: 'Logic', ages: 'Grade 3 and up', n: 'Detective Cove', d: 'Someone took the harbor lantern. Right answers let you ask witnesses. Rule out suspects and name the thief.', icon: 'Search', color: '#3B4A7A', tags: ['Logic', 'Good for homework'], unit: 'points', goal: 300 },
    { id: 'stack', diff: 'Medium', mins: 5, skill: 'Timing', ages: 'K and up', n: 'Tower Up', d: 'Right answers bring a new floor on the crane. Drop it straight, or the edges fall off.', icon: 'Building2', color: '#C0472D', tags: ['Timing', 'Good for homework'], unit: 'floors', goal: 12 },
    { id: 'town', diff: 'Medium', mins: 6, skill: 'Planning', ages: 'K and up', n: 'Tiny Town', d: 'Right answers give you buildings. Put them next to the right neighbors and watch people move in.', icon: 'House', color: '#2B7A46', tags: ['Planning', 'Whole class'], unit: 'people', goal: 80 },
    { id: 'lab', diff: 'Medium', mins: 6, skill: 'Trying things out', ages: 'Grade 1 and up', n: 'Discovery Lab', d: 'Right answers let you mix two things. Make ice, lava, popcorn and lightning, and find out how they really work.', icon: 'FlaskConical', color: '#5A4A9E', tags: ['Real science', 'Good for homework'], unit: 'points', goal: 150 },
    { id: 'peek', diff: 'Easy', mins: 5, skill: 'Looking closely', ages: 'K and up', n: 'Cloud Cover', d: 'Something is hiding behind the clouds. Each right answer blows one away. Guess early for more points.', icon: 'Search', color: '#2A74B0', tags: ['Guessing', 'Good for young kids'], unit: 'points', goal: 160 },
    { id: 'cup', diff: 'Easy', mins: 3, skill: 'Thinking fast', ages: 'Grade 1 and up', n: 'Canoe Cup', d: 'Three quick races. After each one you paddle against people about as fast as you, so everyone has a chance.', icon: 'Trophy', color: '#1F67A6', tags: ['Fast', 'Great for facts'], unit: 'meters', goal: 200 },
    { id: 'classic', diff: 'Easy', mins: 4, skill: 'Knowing it', ages: 'K and up', n: 'Classic', d: 'One question at a time, with points for being right and quick.', icon: 'ListChecks', color: '#2A74B0', tags: ['Simple', 'Timed questions'], unit: 'points', goal: 10000 }
  ];

  /* ---------- the class ---------- */
  const ROSTER = [
    ['Maya', 'bunny', 2, 640, 0.84], ['Jordan', 'pig', 1, 410, 0.92], ['Priya', 'ninjacat', 3, 1180, 0.88], ['Leo', 'chick', 2, 150, 0.46],
    ['Sofia', 'frog', 1, 720, 0.8], ['Marcus', 'deer', 3, 390, 0.57], ['Emma', 'panda', 2, 860, 0.83], ['Aiden', 'crab', 1, 210, 0.75],
    ['Zoe', 'owl', 2, 530, 0.79], ['Mateo', 'pad', 2, 470, 0.71], ['Ava', 'cabinet', 3, 990, 0.9], ['Noah', 'fox', 1, 280, 0.62]
  ].map(([n, critter, lv, xp, acc], i) => ({ id: 'st' + i, n, critter, lv, xp, acc }));
  const ISLAND_SAMPLES = { Maya: ['palm', 'tent', 'flowers'], Jordan: ['campfire', 'rock'], Priya: ['hut', 'palm', 'pond', 'statue', 'boat', 'flowers'], Leo: [], Sofia: ['tent', 'flowers', 'umbrella', 'palm'], Marcus: ['chest'], Emma: ['treehouse', 'pond', 'flowers', 'palm'], Aiden: ['rock'], Zoe: ['hut', 'flowers'], Mateo: ['campfire', 'tent'], Ava: ['statue', 'treehouse', 'boat', 'pond', 'palm'], Noah: ['umbrella'] };
  ROSTER.forEach(s => { s.items = ISLAND_SAMPLES[s.n] || []; });
  /* Classes stay open all year. A student can be in as many as they like, and each one has its own island. */
  const team = (pre, rows) => rows.map(([n, critter, lv, xp, acc, items], i) => ({ id: pre + i, n, critter, lv, xp, acc, items: items || [], theme: ['tropical', 'lava', 'tropical', 'japan', 'snow', 'tropical', 'candy', 'arcade'][i % 8], bridge: (items || []).length >= 3 }));
  const LOOK = { Priya: 'japan', Sofia: 'candy', Marcus: 'lava', Emma: 'snow', Zoe: 'arcade', Ava: 'moon' };
  ROSTER.forEach(s => { if (LOOK[s.n]) s.theme = LOOK[s.n]; });
  const CLASSES = [
    { id: 'c1', owner: 'demo', teacher: 'Ms. Rivera', name: '3rd Period Math', icon: 'Calculator', color: '#18808A', code: 'ISLE42', built: ['windmill', 'lighthouse'], current: 'market', bricks: 342, need: 500, theme: 'tropical', reward: '10 minutes of extra recess', posts: [['post', '', 'Fractions quiz on Friday. Play 5th Grade Fractions a few times first!', 1], ['shout', 'Priya', 'Helped a classmate', 1], ['shout', 'Maya', 'Worked hard', 3]], asks: [['Emma', 'panda', 'Can we play World Capitals again this week?', 1, '']], roster: ROSTER.map((s, i) => ({ ...s, bridge: i % 4 !== 3 })) },
    { id: 'c2', owner: 'chen', teacher: 'Mr. Chen', name: 'Science Lab', icon: 'FlaskConical', color: '#0F5F69', code: 'REEF27', built: ['windmill'], current: 'lighthouse', bricks: 120, need: 500, theme: 'moon', reward: 'A slime experiment', posts: [['post', '', 'Bring a clear jar on Tuesday for our cloud experiment.', 2], ['shout', 'Omar', 'Great question', 2]], roster: team('sc', [['Maya', 'bunny', 2, 640, 0.84], ['Omar', 'shark', 2, 820, 0.86, ['boat', 'palm', 'rock']], ['Lily', 'seal', 1, 310, 0.7, ['pond']], ['Noah', 'fox', 1, 280, 0.62, ['umbrella']], ['Grace', 'owl', 3, 1040, 0.93, ['treehouse', 'statue', 'flowers', 'palm']], ['Diego', 'octopus', 2, 560, 0.78, ['tent', 'chest', 'palm']], ['Ella', 'turtle', 1, 190, 0.66, ['rock']], ['Sam', 'bear', 2, 450, 0.74, ['campfire', 'tent']]]) },
    { id: 'c3', owner: 'okafor', teacher: 'Ms. Okafor', name: 'Reading Club', icon: 'BookOpen', color: '#E9AE36', code: 'PALM88', built: [], current: 'windmill', bricks: 265, need: 500, theme: 'japan', reward: 'Read outside on Friday', posts: [['post', '', 'Vote for our next book on Thursday.', 1]], roster: team('rd', [['Ruby', 'penguin', 2, 700, 0.88, ['hut', 'flowers', 'palm']], ['Theo', 'raccoon', 1, 240, 0.69, ['tent']], ['Nina', 'deer', 3, 930, 0.9, ['treehouse', 'pond', 'flowers']], ['Kai', 'frog', 2, 380, 0.72, ['pond']], ['Zoe', 'owl', 2, 530, 0.79, ['hut', 'flowers']], ['Ben', 'koala', 1, 160, 0.6]]) },
    { id: 'c4', owner: 'demo', teacher: 'Ms. Rivera', name: '5th Period Math', icon: 'PieChart', color: '#2A74B0', code: 'WAVE51', built: [], current: 'windmill', bricks: 88, need: 500, reward: 'Pick your own seats', roster: team('fv', [['Liam', 'dog', 1, 330, 0.71, ['palm']], ['Chloe', 'sheep', 2, 610, 0.85, ['tent', 'flowers', 'umbrella']], ['Ethan', 'ninjafrog', 2, 480, 0.77, ['campfire']], ['Isla', 'monkey', 1, 210, 0.64], ['Mason', 'slime', 2, 540, 0.8, ['rock', 'palm', 'chest']], ['Harper', 'parrot', 3, 880, 0.91, ['statue', 'boat', 'palm']], ['Lucas', 'crab', 1, 140, 0.52]]) }
  ];
  CLASSES.forEach(c => {
    const at = n => Date.now() - n * 86400000;
    c.posts = (c.posts || []).map(([kind, to, text, ago], i) => ({ id: c.id + 'p' + i, kind, to, text, at: at(ago) }));
    c.asks = (c.asks || []).map(([who, critter, q, ago, a], i) => ({ id: c.id + 'q' + i, who, critter, q, at: at(ago), a }));
    c.decos = []; if (c.id === 'c1') c.cheers = [['Priya', 'ninjacat', 'five', 0.1], ['Mateo', 'pad', 'cool', 0.4]].map(([who, critter, kind, ago]) => ({ to: 'Maya', who, critter, kind, at: at(ago) }));
    c.marks = { c1: { Math: 412, ELA: 64, 'Social Studies': 38, Science: 22 }, c2: { Science: 236, Math: 41 }, c3: { ELA: 178, Languages: 52 }, c4: { Math: 96 } }[c.id];
    c.total = Object.values(c.marks).reduce((a, b) => a + b, 0);
    if (c.id === 'c1') c.goal = { need: 150, got: 97, subj: 'Math', reward: 'Music while we work', at: at(3), done: 0 };
  });
  const EXTRA_JOINERS = [['Liam', 'dog'], ['Chloe', 'sheep'], ['Ethan', 'ninjafrog'], ['Isla', 'monkey'], ['Ben', 'koala'], ['Ruby', 'penguin']];

  const ADJ = ['Speedy', 'Sneaky', 'Fuzzy', 'Brave', 'Sparkly', 'Jolly', 'Cosmic', 'Turbo', 'Mighty', 'Bouncy', 'Sunny', 'Clever', 'Zippy', 'Lucky', 'Fluffy', 'Wobbly'];
  const NOUN = ['Taco', 'Penguin', 'Pickle', 'Comet', 'Noodle', 'Muffin', 'Rocket', 'Waffle', 'Panda', 'Pebble', 'Dumpling', 'Llama', 'Biscuit', 'Otter', 'Nugget', 'Cactus'];

  /* badges: wood is a start, silver takes a while, gold is a big deal */
  const ACH = [
    ['first', 'First answer', 'Get a question right', 'star', 1, 'right', 'wood', '#2C9FA9'], ['fifty', 'Half century', '50 right answers', 'target', 50, 'right', 'wood', '#4A9BD6'], ['r250', 'Sharp mind', '250 right answers', 'target', 250, 'right', 'silver', '#EF6A4C'], ['r1000', 'Thousand club', '1,000 right answers', 'crown', 1000, 'right', 'gold', '#6B45AD'],
    ['streak', 'On fire', '5 right in a row', 'flame', 5, 'best', 'wood', '#0F5F69'], ['streak15', 'Unstoppable', '15 right in a row', 'bolt', 15, 'best', 'gold', '#2A74B0'],
    ['fixer', 'Fixer', 'Fix 10 mistakes', 'fix', 10, 'fixed', 'wood', '#FFD65C'], ['fixer50', 'Mistake master', 'Fix 50 mistakes', 'fix', 50, 'fixed', 'gold', '#55B551'],
    ['quests', 'Quest finder', 'Finish 10 quests', 'map', 10, 'quests', 'wood', '#2F8A4B'], ['weeks', 'Weekly winner', 'Open 3 weekly chests', 'cal', 3, 'weeks', 'silver', '#F595AB'],
    ['hws', 'Homework hero', 'Hand in 5 homeworks', 'pack', 5, 'hws', 'silver', '#4A9BD6'], ['visits', 'Good neighbor', 'Help 5 visitors', 'smile', 5, 'visits', 'wood', '#2C9FA9'], ['days', 'Three in a row', 'Learn 3 days in a row', 'cal', 3, 'days', 'wood', '#E9AE36'],
    ['gamer', 'Game on', 'Play 5 games', 'pad', 5, 'games', 'wood', '#FFD65C'], ['gamer25', 'Game expert', 'Play 25 games', 'pad', 25, 'games', 'silver', '#8A63C7'], ['winner', 'Champion', 'Win a game', 'cup', 1, 'wins', 'wood', '#EF6A4C'], ['winner10', 'Grand champion', 'Win 10 games', 'cup', 10, 'wins', 'gold', '#18808A'],
    ['cases', 'Detective', 'Solve 3 cases in Detective Cove', 'lens', 3, 'cases', 'silver', '#3B4A7A'], ['stack', 'Sky high', 'Stack 12 floors in Tower Up', 'tower', 12, 'stack', 'silver', '#4A9BD6'],
    ['builder', 'Island builder', 'Place 5 things on your island', 'hammer', 5, 'items', 'wood', '#55B551'], ['builder12', 'Town planner', 'Place 12 things on your island', 'hut', 12, 'items', 'silver', '#2C9FA9'], ['level5', 'Rising star', 'Reach level 5', 'xp', 5, 'level', 'wood', '#2A74B0'], ['level15', 'Island legend', 'Reach level 15', 'isle', 15, 'level', 'gold', '#EF6A4C'],
    ['collector', 'Collector', 'Own 10 different characters', 'paw', 10, 'unique', 'wood', '#4A9BD6'], ['collector25', 'Big family', 'Own 25 different characters', 'crew', 25, 'unique', 'gold', '#2F8A4B'], ['packrat', 'Pack opener', 'Open 5 packs', 'gift', 5, 'packs', 'wood', '#F595AB'], ['ninja', 'Way of the ninja', 'Own a ninja character', 'swords', 1, 'ninjas', 'silver', '#5A6588'], ['retro', 'Insert coin', 'Own an Arcade character', 'pad', 1, 'arcade', 'silver', '#2F8A4B'], ['rare', 'Lucky find', 'Own a legendary or gem character', 'gem', 1, 'legend', 'gold', '#6B45AD']
    ,['town', 'Mayor', 'Get 60 people in Tiny Town', 'hut', 60, 'town', 'silver', '#2F8A4B'], ['lab10', 'Lab helper', 'Make 10 discoveries', 'flask', 10, 'lab', 'wood', '#8A63C7'], ['lab30', 'Chief scientist', 'Make 30 discoveries', 'flask', 30, 'lab', 'silver', '#6B45AD'], ['lab60', 'Knows it all', 'Make all 60 discoveries', 'flask', 60, 'lab', 'gold', '#2C9FA9'], ['cups', 'Fast paddler', 'Win 3 Canoe Cups', 'cup', 3, 'cups', 'silver', '#4A9BD6'],
    ['pets3', 'Animal friend', '3 animals on your island', 'paw', 3, 'pets', 'wood', '#55B551'], ['pets12', 'Zookeeper', '12 animals on your island', 'paw', 12, 'pets', 'silver', '#EF6A4C'], ['pets24', 'Friend of every animal', 'Find all 24 animals', 'paw', 24, 'pets', 'gold', '#2C9FA9'], ['big3', 'Master builder', 'Build something to level 3', 'tower', 3, 'big', 'gold', '#E9AE36'],
    ['flower5', 'Green thumb', '5 flowers in your garden', 'leaf', 5, 'flowers', 'silver', '#55B551'], ['flower25', 'Full bloom', '25 flowers in your garden', 'leaf', 25, 'flowers', 'gold', '#EF6A4C']
  ].map(([id, n, d, icon, need, stat, tier, bg]) => ({ id, n, d, icon, need, stat, tier, bg }));

  window.QI_DATA = { RENAMED, MATS, SUBMAT, DPACKS, DECOR, thing, ISLES, BUILDS, SUBJECTS, MY_SETS, DISCOVER, RARITY, PACKS, CRITTERS, ITEMS, MODES, ROSTER, CLASSES, EXTRA_JOINERS, ADJ, NOUN, ACH };
})();
