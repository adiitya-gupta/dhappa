// The thali. No calories: only which groups are on the plate, and one easy next step.
export type Group = "grain" | "protein" | "veg" | "fresh" | "water" | "treat";
export const FOODS: { id: string; name: string; group: Group; color: string; words: string[] }[] = [
  { id: "roti", name: "Roti", group: "grain", color: "#E9B872", words: ["roti", "chapati", "phulka", "paratha", "naan", "bread", "toast"] }, { id: "rice", name: "Rice", group: "grain", color: "#FFF6E3", words: ["rice", "chawal", "pulao", "biryani", "khichdi"] },
  { id: "poha", name: "Poha, idli, dosa", group: "grain", color: "#F7D774", words: ["poha", "upma", "idli", "dosa", "oats", "maggi", "noodle", "pasta"] },
  { id: "dal", name: "Dal", group: "protein", color: "#F2A93B", words: ["dal", "daal", "sambar", "lentil"] }, { id: "rajma", name: "Rajma, chana", group: "protein", color: "#A6462F", words: ["rajma", "chana", "chole", "chhole", "sprout", "soya"] },
  { id: "paneer", name: "Paneer", group: "protein", color: "#FFE9C9", words: ["paneer", "tofu"] }, { id: "egg", name: "Egg", group: "protein", color: "#FFD24A", words: ["egg", "anda", "omelette", "omlet"] }, { id: "meat", name: "Chicken, fish", group: "protein", color: "#C9713F", words: ["chicken", "fish", "machhli", "mutton", "murga"] },
  { id: "green", name: "Green sabzi", group: "veg", color: "#4FA24A", words: ["palak", "bhindi", "gobi", "lauki", "beans", "matar", "sabzi", "sabji", "vegetable", "methi"] }, { id: "aloo", name: "Aloo, baingan", group: "veg", color: "#C99B4B", words: ["aloo", "baingan", "potato"] },
  { id: "salad", name: "Salad", group: "fresh", color: "#E5544B", words: ["salad", "kheera", "cucumber", "tomato", "tamatar", "gajar", "carrot"] }, { id: "fruit", name: "Fruit", group: "fresh", color: "#FF8A3D", words: ["fruit", "banana", "kela", "apple", "seb", "orange", "santra", "papaya", "guava", "amrood", "mango", "aam\\b"] },
  { id: "curd", name: "Dahi, milk", group: "protein", color: "#FFFFFF", words: ["dahi", "curd", "milk", "doodh", "lassi", "chaas", "raita"] }, { id: "water", name: "Water", group: "water", color: "#7CC6FF", words: ["water", "paani", "pani\\b", "nimbu"] },
  { id: "treat", name: "Fried or sweet", group: "treat", color: "#E2843B", words: ["samosa", "pakoda", "pakora", "chips", "burger", "pizza", "momo", "mithai", "sweet", "cake", "chocolate", "jalebi", "cola", "coke", "fries", "ice cream"] },
];
export const groupsOf = (ids: string[]) => new Set(ids.map((i) => FOODS.find((f) => f.id === i)!.group));
export const readFood = (t: string) => FOODS.filter((f) => f.words.some((w) => new RegExp("(^|[^a-z])" + w, "i").test(t))).map((f) => f.id);
const NEED: [Group, string][] = [["water", "Add a glass of water. Easiest win of the day."], ["protein", "Next meal, add dal, egg, chana, paneer or dahi. It keeps you full."], ["veg", "Next meal, one extra spoon of any sabzi."], ["fresh", "A fruit or some salad would finish this thali."], ["grain", "Roti or rice gives you energy to move. Don't skip it."]];
export function thaliTip(ids: string[]) {
  if (!ids.length) return "Tap what you ate today, or just say it.";
  const have = groupsOf(ids), miss = NEED.find(([g]) => !have.has(g));
  return miss ? miss[1] : have.has("treat") ? "Full thali, treat included. That is a normal, good day." : "Full thali! Every part of the plate is covered.";
}
export const FULL: Group[] = ["grain", "protein", "veg", "fresh", "water"];
export const thaliScore = (ids: string[]) => { const h = groupsOf(ids); return FULL.filter((g) => h.has(g)).length; };
