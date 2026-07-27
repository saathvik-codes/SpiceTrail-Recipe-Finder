export type FoodBlog = {
  slug: string;
  title: string;
  region: string;
  readTime: string;
  summary: string;
  image: string;
  tags: string[];
};

export type FoodFact = {
  title: string;
  place: string;
  detail: string;
  signal: string;
};

export type CommunityJam = {
  slug: string;
  title: string;
  prompt: string;
  schedule: string;
  members: string;
  theme: string;
  roomBrief: string;
  starterQuestions: string[];
};

export type CommunityBoard = {
  title: string;
  description: string;
  posts: string;
  accent: string;
};

export type WorldPulse = {
  region: string;
  headline: string;
  detail: string;
  tag: string;
};

export const foodBlogs: FoodBlog[] = [
  {
    slug: "biryani-routes",
    title: "The many routes of biryani",
    region: "Hyderabad, Lucknow, Kolkata",
    readTime: "7 min read",
    summary:
      "A field-note style look at how dum cooking, spice layering, rice choice, and local history make biryani feel different from city to city.",
    image: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=1200&q=80",
    tags: ["Indian", "Rice", "History"],
  },
  {
    slug: "fermentation-countertop",
    title: "Fermentation on the home counter",
    region: "Korea, Germany, Ethiopia",
    readTime: "5 min read",
    summary:
      "Kimchi, sauerkraut, injera batter, and kanji all prove the same quiet point: time is an ingredient with its own flavor.",
    image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1200&q=80",
    tags: ["Technique", "Culture", "Home cooks"],
  },
  {
    slug: "dessert-memory-map",
    title: "Desserts that carry family memory",
    region: "Global kitchens",
    readTime: "6 min read",
    summary:
      "From payasam to tres leches, dessert recipes often travel through celebrations, handwritten notes, and small adjustments nobody writes down.",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80",
    tags: ["Dessert", "Stories", "Family"],
  },
];

export const foodFacts: FoodFact[] = [
  {
    title: "Chilli changed Indian cooking after the 1500s",
    place: "India",
    detail:
      "Chillies arrived through global trade and became so deeply adopted that many regional cuisines now feel unimaginable without them.",
    signal: "Ingredient history",
  },
  {
    title: "Sourdough is a living starter culture",
    place: "Ancient and modern bakeries",
    detail:
      "Its flavor comes from wild yeast and lactic acid bacteria working together, which is why each starter can taste slightly different.",
    signal: "Food science",
  },
  {
    title: "Jollof rice has friendly regional rivalries",
    place: "West Africa",
    detail:
      "Ghanaian, Nigerian, Senegalese, and other versions use different rice, seasoning, and cooking styles, making comparison part of the fun.",
    signal: "Regional cooking",
  },
  {
    title: "Umami was named in Japan",
    place: "Japan",
    detail:
      "The savory taste is tied to glutamates, which show up naturally in foods like tomatoes, mushrooms, seaweed, aged cheese, and soy sauce.",
    signal: "Taste literacy",
  },
  {
    title: "Tandoor cooking is older than many modern borders",
    place: "South and Central Asia",
    detail:
      "Clay oven cooking connects breads, skewers, and slow-roasted dishes across regions where heat, smoke, and timing shape the final flavor.",
    signal: "Cooking tools",
  },
  {
    title: "Chocolate was once mostly a drink",
    place: "Mesoamerica",
    detail:
      "Before modern chocolate bars, cacao was prepared as a bitter, spiced drink and carried ritual, trade, and social meaning.",
    signal: "Dessert origins",
  },
  {
    title: "Pasta shapes are built for sauce behavior",
    place: "Italy",
    detail:
      "Ridges, tubes, shells, and folds are practical design choices that help different sauces cling, pool, or coat evenly.",
    signal: "Kitchen design",
  },
  {
    title: "Pickling is a preservation language",
    place: "Global kitchens",
    detail:
      "Vinegar, salt, oil, spice, and fermentation all preserve food differently, which is why pickles can taste sharp, funky, sweet, or fiery.",
    signal: "Preservation",
  },
];

export const communityJams: CommunityJam[] = [
  {
    slug: "sunday-biryani-lab",
    title: "Sunday Biryani Lab",
    prompt: "Share your rice ratio, marination timing, and one family trick that changes the whole pot.",
    schedule: "Every Sunday",
    members: "1.8k cooks",
    theme: "Technique swap",
    roomBrief:
      "A room for layered rice experiments, dum timing, regional biryani differences, and fixing the tiny mistakes that change the whole pot.",
    starterQuestions: [
      "Which rice-to-meat ratio worked best for you?",
      "Do you par-cook rice to 60%, 70%, or by feel?",
      "What is one aroma layer you never skip?",
    ],
  },
  {
    slug: "dessert-passport",
    title: "Dessert Passport",
    prompt: "Cook one sweet dish from a different region and post the story behind it.",
    schedule: "Monthly",
    members: "960 bakers",
    theme: "Global challenge",
    roomBrief:
      "A sweet-first room for festival desserts, nostalgic puddings, regional cakes, and the stories that make a recipe worth keeping.",
    starterQuestions: [
      "Which dessert did you grow up seeing at celebrations?",
      "What ingredient swap made a dessert easier locally?",
      "Which sweet dish should everyone try at least once?",
    ],
  },
  {
    slug: "leftover-remix",
    title: "Leftover Remix",
    prompt: "Turn yesterday's rice, roti, pasta, curry, or vegetables into a fresh plate.",
    schedule: "Weekdays",
    members: "2.4k makers",
    theme: "Zero waste",
    roomBrief:
      "A fast-moving room for smart leftovers, fridge-clearing meals, budget cooking, and practical plates that still feel fresh.",
    starterQuestions: [
      "What leftover do you always struggle to reuse?",
      "Which spice or sauce wakes up yesterday's food?",
      "What is your best ten-minute remix meal?",
    ],
  },
];

export const communityBoards: CommunityBoard[] = [
  {
    title: "Recipe Help Desk",
    description: "Ask why dough is sticky, curry is flat, cake sank, or rice turned mushy.",
    posts: "342 active threads",
    accent: "#c84d2b",
  },
  {
    title: "Regional Kitchens",
    description: "Household dishes, festival menus, street food memories, and local ingredient swaps.",
    posts: "518 active threads",
    accent: "#2f7d62",
  },
  {
    title: "Food Facts Club",
    description: "Short discoveries about ingredients, origins, tools, techniques, and food science.",
    posts: "206 active threads",
    accent: "#946c26",
  },
  {
    title: "Cook Together Rooms",
    description: "Plan weekend cook-alongs, compare results, and build themed menus as a group.",
    posts: "74 live rooms",
    accent: "#4f6f9f",
  },
];

export const worldPulse: WorldPulse[] = [
  {
    region: "India",
    headline: "Regional rice dishes are trending in home kitchens",
    detail: "Cooks are comparing biryani, pulao, lemon rice, curd rice, and one-pot family rice meals by texture, aroma, and comfort value.",
    tag: "Household dishes",
  },
  {
    region: "West Africa",
    headline: "Jollof conversations keep crossing borders",
    detail: "The fun is in the details: rice choice, tomato base, smoke, heat level, and whether party-style cooking changes the final plate.",
    tag: "Community debate",
  },
  {
    region: "Korea",
    headline: "Fermentation questions are becoming everyday kitchen talk",
    detail: "Kimchi, gochujang, and quick pickles bring people into timing, salt balance, storage, and how flavor changes after a few days.",
    tag: "Technique watch",
  },
  {
    region: "Mexico",
    headline: "Salsa styles make simple meals feel alive",
    detail: "Roasted, raw, smoky, bright, mild, and fiery salsas show how one condiment can change tacos, eggs, rice, snacks, and grilled food.",
    tag: "Flavor pulse",
  },
  {
    region: "Middle East",
    headline: "Mezze boards are built for sharing and comparison",
    detail: "Hummus, labneh, pickles, breads, herbs, and grilled vegetables make community eating naturally conversational.",
    tag: "Shared table",
  },
  {
    region: "Japan",
    headline: "Umami-rich pantry cooking keeps growing",
    detail: "Miso, soy sauce, mushrooms, seaweed, and broths are useful entry points for deeper savory flavor without heavy cooking.",
    tag: "Pantry intelligence",
  },
];

function dayIndex(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((today - start) / 86400000);
}

export function getDailyFoodFacts(date = new Date(), count = 4) {
  const start = dayIndex(date) % foodFacts.length;
  return Array.from({ length: Math.min(count, foodFacts.length) }, (_, index) => foodFacts[(start + index) % foodFacts.length]);
}

export function getDailyWorldPulse(date = new Date(), count = 3) {
  const start = (dayIndex(date) * 2) % worldPulse.length;
  return Array.from({ length: Math.min(count, worldPulse.length) }, (_, index) => worldPulse[(start + index) % worldPulse.length]);
}

export function findCommunityJam(slug: string) {
  return communityJams.find((jam) => jam.slug === slug);
}
