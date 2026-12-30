export type DemoActivity = {
  id: string;
  title: string;
  description: string;
  setting: "indoor" | "outdoor" | "either";
  budget: "free" | "low" | "moderate" | "higher";
  minutes: number;
  moods: string[];
};

export const demoActivities: DemoActivity[] = [
  { id: "snack-tasting", title: "Blind snack tasting", description: "Pick a few treats, hide the labels, and guess what each one is.", setting: "indoor", budget: "low", minutes: 45, moods: ["playful", "easy"] },
  { id: "indoor-picnic", title: "A floor picnic and a film", description: "Make a blanket spot and choose a film neither of you has seen.", setting: "indoor", budget: "low", minutes: 120, moods: ["relaxed", "cozy"] },
  { id: "new-recipe", title: "Cook something new", description: "Choose a recipe together and make the evening your little project.", setting: "indoor", budget: "moderate", minutes: 100, moods: ["creative", "cozy"] },
  { id: "blind-drawing", title: "Blind drawing challenge", description: "Draw the same silly prompt without looking at the page, then compare.", setting: "indoor", budget: "free", minutes: 30, moods: ["playful", "creative"] },
  { id: "blanket-fort", title: "Build a blanket fort", description: "Build a cozy corner, bring snacks, and spend a little time there.", setting: "indoor", budget: "free", minutes: 60, moods: ["cozy", "playful"] },
  { id: "pizza-ratings", title: "Make tiny pizzas and rate them", description: "Try different toppings and give each creation a very serious review.", setting: "indoor", budget: "moderate", minutes: 90, moods: ["playful", "creative"] },
  { id: "question-jar", title: "Make a rainy-day question jar", description: "Write light questions on scraps and take turns drawing one.", setting: "indoor", budget: "free", minutes: 40, moods: ["thoughtful", "easy"] },
  { id: "playlist-exchange", title: "Trade three-song playlists", description: "Choose a few songs each and share the story behind one pick.", setting: "indoor", budget: "free", minutes: 45, moods: ["thoughtful", "cozy"] },
  { id: "bookstore", title: "Coffee and a bookshop", description: "Browse for a while and choose a book you think the other would like.", setting: "outdoor", budget: "moderate", minutes: 90, moods: ["relaxed", "thoughtful"] },
  { id: "museum", title: "Museum or small exhibition", description: "Find an exhibition that looks interesting and compare favorite pieces.", setting: "outdoor", budget: "moderate", minutes: 120, moods: ["curious", "thoughtful"] },
  { id: "hot-drinks-walk", title: "A walk with something warm", description: "Take a short walk and bring a hot drink along.", setting: "outdoor", budget: "low", minutes: 45, moods: ["relaxed", "cozy"] },
  { id: "local-market", title: "Wander a local market", description: "Look around and find one small thing to taste or take home.", setting: "outdoor", budget: "moderate", minutes: 90, moods: ["curious", "spontaneous"] },
  { id: "new-town", title: "Explore a nearby town", description: "Pick somewhere new to you both and make a slow afternoon of it.", setting: "outdoor", budget: "moderate", minutes: 180, moods: ["adventurous", "spontaneous"] },
  { id: "mini-golf", title: "Mini golf or bowling", description: "Try a low-stakes activity and invent a friendly challenge.", setting: "either", budget: "moderate", minutes: 90, moods: ["playful", "adventurous"] },
  { id: "thrift-style", title: "Thrift-store outfit challenge", description: "Set a small budget and find a playful outfit for each other to try.", setting: "outdoor", budget: "low", minutes: 75, moods: ["playful", "spontaneous"] },
  { id: "photo-album", title: "Make a shared photo album", description: "Choose a few photos you both want to keep and add captions.", setting: "indoor", budget: "free", minutes: 45, moods: ["thoughtful", "cozy"] },
  { id: "sandwich-challenge", title: "The very serious sandwich test", description: "You each have 30 minutes to make the best sandwich you can.", setting: "indoor", budget: "low", minutes: 30, moods: ["playful", "spontaneous"] },
  { id: "mystery-snack", title: "Mystery snack swap", description: "Find each other one surprise snack with a tiny agreed budget.", setting: "outdoor", budget: "low", minutes: 40, moods: ["playful", "spontaneous"] },
  { id: "portraits", title: "Draw portraits without looking", description: "Keep your eyes on each other, not the paper. Compare the masterpieces.", setting: "either", budget: "free", minutes: 25, moods: ["playful", "creative"] },
  { id: "tiny-adventure", title: "Take the long way home", description: "Choose a direction you do not usually take and see what you find.", setting: "outdoor", budget: "free", minutes: 50, moods: ["curious", "spontaneous"] }
];

export type PromptCategory = "funny" | "light" | "thoughtful" | "relationship" | "childhood" | "preferences" | "future dreams";
export type DemoGame = "would-you-rather" | "get-to-know-you" | "how-well-do-you-know-me";
export type DemoPrompt = {
  category: PromptCategory;
  question: string;
  optionA?: string;
  optionB?: string;
};

export const demoPromptDecks: Record<DemoGame, DemoPrompt[]> = {
  "would-you-rather": [
    { category: "funny", question: "Would you rather…", optionA: "narrate everything you do for a day", optionB: "sing every sentence for a day" },
    { category: "funny", question: "Would you rather…", optionA: "be followed by a tiny parade", optionB: "have a theme song play when you enter a room" },
    { category: "preferences", question: "Would you rather…", optionA: "let the other choose your dinner for a week", optionB: "let the other choose your outfits for a week" },
    { category: "light", question: "Would you rather…", optionA: "build a blanket fort on a rainy day", optionB: "make an elaborate snack board" },
    { category: "funny", question: "Would you rather…", optionA: "share a home with a very polite goose", optionB: "share an office with a tiny horse" },
    { category: "future dreams", question: "Would you rather…", optionA: "learn to bake one perfect dessert", optionB: "make one excellent pasta dish" },
    { category: "funny", question: "Would you rather…", optionA: "wear a cape to every grocery store", optionB: "bring a tiny bell to every meeting" },
    { category: "childhood", question: "Would you rather…", optionA: "revisit one favorite childhood game", optionB: "taste one favorite childhood snack again" },
    { category: "preferences", question: "Would you rather…", optionA: "plan a day down to the details", optionB: "decide what to do as you go" },
    { category: "light", question: "Would you rather…", optionA: "take a scenic train ride", optionB: "rent a little cabin for a weekend" },
    { category: "funny", question: "Would you rather…", optionA: "have an entrance theme", optionB: "have a victory dance for doing chores" },
    { category: "thoughtful", question: "Would you rather…", optionA: "master a practical skill together", optionB: "make something just for fun" },
    { category: "funny", question: "Would you rather…", optionA: "name every neighborhood cat", optionB: "name every local pigeon" },
    { category: "future dreams", question: "Would you rather…", optionA: "plan a tiny spontaneous trip", optionB: "plan a relaxed weekend at home" },
    { category: "preferences", question: "Would you rather…", optionA: "try a new café every month", optionB: "find one favorite and become a regular" }
  ],
  "get-to-know-you": [
    { category: "funny", question: "If we opened a ridiculous little business, what would we sell?" },
    { category: "childhood", question: "What childhood snack would you make me try first?" },
    { category: "thoughtful", question: "What small gesture can make an ordinary day better for you?" },
    { category: "preferences", question: "What would your ideal rainy Sunday look like?" },
    { category: "future dreams", question: "What is something you would love to learn together?" },
    { category: "funny", question: "What completely unimportant topic could you give a five-minute talk about?" },
    { category: "light", question: "What is your favorite kind of breakfast when nobody is in a hurry?" },
    { category: "childhood", question: "What game did you love playing when you were younger?" },
    { category: "thoughtful", question: "What place helps you feel most at ease?" },
    { category: "relationship", question: "What kind of shared routine sounds comforting to you?" },
    { category: "funny", question: "Which animal would be the worst at keeping a secret?" },
    { category: "future dreams", question: "What is one small thing you would like to make more time for?" },
    { category: "light", question: "What is your favorite way to spend a free afternoon?" },
    { category: "relationship", question: "How do you like to celebrate a small win?" },
    { category: "thoughtful", question: "What is a compliment you still remember?" },
    { category: "preferences", question: "Would you rather spend a free afternoon outside or tucked in at home?" }
  ],
  "how-well-do-you-know-me": [
    { category: "preferences", question: "Which meal would I happily eat more than once in a week?" },
    { category: "funny", question: "What silly thing would I probably buy with a little extra spending money?" },
    { category: "childhood", question: "Which school subject do you think I liked most?" },
    { category: "thoughtful", question: "What kind of day helps me feel recharged?" },
    { category: "preferences", question: "Would I rather choose the restaurant or let someone else surprise me?" },
    { category: "funny", question: "What minor inconvenience would make me deliver a dramatic speech?" },
    { category: "future dreams", question: "What hobby might I try if I had a free weekend to learn?" },
    { category: "light", question: "What is my most likely comfort drink on a cold day?" },
    { category: "childhood", question: "Which cartoon or book character might I have wanted to be as a kid?" },
    { category: "relationship", question: "What kind of support do I usually appreciate when I am stressed?" },
    { category: "preferences", question: "Would I rather have a quiet night in or a lively evening out?" },
    { category: "funny", question: "If I had to wear one costume for a whole day, what would I choose?" },
    { category: "future dreams", question: "What place would I be curious to visit someday?" },
    { category: "light", question: "What snack would I reach for during a film?" },
    { category: "thoughtful", question: "What is one thing that usually makes me feel appreciated?" },
    { category: "relationship", question: "What kind of date would I choose on a low-energy day?" }
  ]
};

export type DemoRecipe = {
  id: string;
  title: string;
  description: string;
  minutes: number;
  servings: number;
  ingredients: string[];
  steps: string[];
  tag: string;
};

export const demoRecipes: DemoRecipe[] = [
  {
    id: "lemon-pasta",
    title: "Lemony weeknight pasta",
    description: "Bright, simple, and easy to make together.",
    minutes: 25,
    servings: 2,
    tag: "Quick",
    ingredients: ["200 g pasta", "1 lemon", "2 tbsp olive oil", "A handful of parmesan", "Black pepper"],
    steps: ["Cook the pasta in salted water.", "Warm olive oil with lemon zest and a splash of pasta water.", "Toss everything together, then finish with parmesan and pepper."]
  },
  {
    id: "apple-crumble",
    title: "Little apple crumble",
    description: "A small dessert with a golden, buttery top.",
    minutes: 45,
    servings: 4,
    tag: "Something sweet",
    ingredients: ["3 apples", "80 g flour", "50 g butter", "45 g brown sugar", "A pinch of cinnamon"],
    steps: ["Heat the oven to 180°C and slice the apples.", "Rub the flour, butter, sugar, and cinnamon into crumbs.", "Scatter over the apples and bake until golden and bubbling."]
  },
  {
    id: "tomato-toast",
    title: "Tomato toast with herbs",
    description: "A little lunch that leaves room for a slow afternoon.",
    minutes: 15,
    servings: 2,
    tag: "Low effort",
    ingredients: ["2 ripe tomatoes", "2 thick slices of bread", "Olive oil", "Fresh herbs", "Flaky salt"],
    steps: ["Toast the bread until crisp at the edges.", "Chop or grate the tomatoes and season them.", "Spoon onto toast and finish with olive oil and herbs."]
  }
];

export const demoAdventureIdeas = [
  { id: "new-town", title: "Explore a nearby town", category: "Travel", note: "Pick a place neither of you knows well." },
  { id: "market", title: "Wander a local market", category: "Food", note: "Find one new thing to taste." },
  { id: "museum", title: "Choose a small exhibition", category: "Learning", note: "Take turns picking a favorite piece." },
  { id: "sunset-walk", title: "Take a longer way home", category: "Outdoors", note: "Let curiosity pick the route." },
  { id: "pizza-night", title: "Make a new kind of pizza", category: "At home", note: "Give each topping combination a name." },
  { id: "class", title: "Try a one-off class", category: "Learning", note: "Choose something neither of you has tried." }
];
