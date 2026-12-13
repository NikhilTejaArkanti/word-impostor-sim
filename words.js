// One word is picked at random each round and given to everyone except the
// impostor, who gets nothing and has to bluff. A single hosted room tracks
// which words it has already used (see game.js) so rounds don't repeat
// until the whole list has been exhausted, at which point it cycles again.
const WORDS = [
  "Pizza", "Coffee", "Beach", "Dog", "Doctor", "Guitar", "Summer", "River",
  "Batman", "Laptop", "Football", "Cake", "Train", "Mountain", "Painter", "Castle",
  "Shark", "Pirate", "Volcano", "Library", "Snow", "Robot", "Pancake", "Forest",
  "Wizard", "Airport", "Soccer", "Ice Cream", "Tiger", "Email", "Umbrella", "Birthday",
  "Desert", "Wolf", "Nurse", "Violin", "Spring", "Lake", "Superman", "Tablet",
  "Rugby", "Pie", "Subway", "Hill", "Sculptor", "Palace", "Dolphin", "Ninja",
  "Earthquake", "Bookstore", "Rain", "Alien", "Waffle", "Jungle", "Witch", "Basketball",
  "Lion", "Elephant", "Giraffe", "Penguin", "Octopus", "Butterfly", "Spider", "Kangaroo",
  "Camel", "Cheetah", "Peacock", "Owl", "Bat", "Squirrel", "Hedgehog", "Panda",
  "Koala", "Flamingo", "Crocodile", "Turtle", "Frog", "Apple", "Banana", "Mango",
  "Pineapple", "Watermelon", "Strawberry", "Lemon", "Avocado", "Coconut", "Grapes", "Cherry",
  "Peach", "Kiwi", "Potato", "Carrot", "Onion", "Broccoli", "Mushroom", "Pumpkin",
  "Corn", "Sandwich", "Sushi", "Taco", "Noodles", "Soup", "Salad", "Steak",
  "Donut", "Cookie", "Chocolate", "Popcorn", "Cereal", "Honey", "Butter", "Hospital",
  "School", "Restaurant", "Museum", "Church", "Stadium", "Hotel", "Theater", "Supermarket",
  "Bakery", "Farm", "Factory", "Office", "Prison", "Zoo", "Aquarium", "Park",
  "Playground", "Cinema", "Gym", "Bicycle", "Motorcycle", "Helicopter", "Rocket", "Submarine",
  "Scooter", "Sailboat", "Canoe", "Tractor", "Ambulance", "Taxi", "Skateboard", "Teacher",
  "Firefighter", "Police Officer", "Chef", "Farmer", "Pilot", "Astronaut", "Lawyer", "Dentist",
  "Plumber", "Electrician", "Engineer", "Soldier", "Journalist", "Photographer", "Actor", "Musician",
  "Scientist", "Backpack", "Wallet", "Sunglasses", "Watch", "Mirror", "Candle", "Blanket",
  "Pillow", "Lamp", "Broom", "Hammer", "Scissors", "Telescope", "Microscope", "Compass",
  "Calendar", "Envelope", "Stamp", "Piano", "Drum", "Trumpet", "Flute", "Saxophone",
  "Harp", "Tennis", "Volleyball", "Baseball", "Golf", "Boxing", "Swimming", "Skiing",
  "Surfing", "Chess", "Bowling", "Archery", "Thunderstorm", "Rainbow", "Tornado", "Hurricane",
];

// Picks a word not in usedWords. Once every word has been used, the pool
// resets so the game can keep going instead of running dry.
function pickRoundWord(usedWords) {
  const used = usedWords || [];
  const available = WORDS.filter((w) => !used.includes(w));
  const pool = available.length > 0 ? available : WORDS;
  return pool[Math.floor(Math.random() * pool.length)];
}
