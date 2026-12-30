// Everything the app knows about excuses.
export type Kind = "tired" | "time" | "weather" | "mood" | "tomorrow" | "food" | "place" | "alone" | "none";

// Health always comes first, and it is checked with plain words, never guessed.
const HEALTH = ["sick", "unwell", "ill\\b", "fever", "bimar", "beemar", "bukhar", "pain", "dard", "injur", "chot\\b", "hurt", "dizzy", "chakkar", "period", "cramp", "vomit", "ulti\\b", "tabiyat", "headache", "sprain", "surgery", "doctor", "moch\\b", "fracture"];
export const needsRest = (t: string) => !/not (sick|ill)|no pain|bimar nahi/i.test(t) && HEALTH.some((w) => new RegExp("(^|[^a-z])" + w, "i").test(t));

// Examples the text model learns from. English and Hinglish, with messy spellings.
export const EXAMPLES: Record<Exclude<Kind, "none">, string[]> = {
  tired: ["bahut thak gaya hoon", "thak gayi yaar", "neend aa rahi hai", "bohot thakan hai", "i am so tired", "no energy left", "slept only 4 hours", "raat ko soya nahi", "feeling sleepy", "exhausted after college", "aalas aa raha hai", "too lazy today", "body is dead tired", "uthne ka mann nahi neend", "need sleep", "low energy"],
  time: ["time nahi hai", "bilkul time nahi mila", "kal exam hai", "assignment submit karna hai", "busy day", "too busy today", "office ka kaam hai", "meeting chal rahi hai", "class hai abhi", "deadline is today", "padhai karni hai", "late ho gaya", "no time for this", "project ka kaam baaki hai", "schedule is packed", "have to study"],
  weather: ["baarish ho rahi hai", "bahar thand hai", "bahut sardi hai", "itni garmi hai", "it is raining", "too cold outside", "too hot today", "weather kharab hai", "mausam kharab hai", "fog hai bahar", "dhoop bahut tez hai", "freezing cold morning", "barish mein kaise jau", "humid and sweaty weather", "thandi hawa chal rahi", "pollution bahut hai"],
  mood: ["mood nahi hai", "man nahi kar raha", "mann nahi hai", "not in the mood", "no motivation", "bore ho raha hoon", "workout is boring", "netflix dekhna hai", "series khatam karni hai", "reels dekh raha hoon", "match dekhna hai aaj", "gaming with the boys", "dil nahi kar raha", "feeling low motivation", "just do not feel like it", "ek episode aur"],
  tomorrow: ["kal se pakka", "kal karunga", "monday se start", "i will start tomorrow", "next week se", "new year se shuru", "baad mein karta hoon", "later please", "kal pakka promise", "agle hafte se", "1 january se", "tomorrow for sure", "weekend pe karunga", "next month se gym", "aaj nahi kal", "somvar se pakka"],
  food: ["abhi khana khaya hai", "pet full hai", "just ate lunch", "dinner kar liya", "had too much biryani", "stomach is full", "pizza kha liya", "bhookh lagi hai", "i am hungry", "khaane ke baad nahi", "party mein bahut khaya", "heavy breakfast", "chai peeni hai pehle", "momos khane jana hai", "ate too many sweets", "mithai kha li"],
  place: ["gym door hai", "gym band hai", "hostel mein jagah nahi hai", "no space in my room", "shoes nahi hai", "no equipment", "dumbbell nahi hai", "gym membership khatam", "room chhota hai", "kapde gande hai", "gym is closed", "gym is too far", "joote nahi mil rahe", "no gym clothes", "travelling in train", "gym mehnga hai"],
  alone: ["akele maza nahi aata", "akela hoon", "log dekhenge", "sharam aati hai", "no gym partner", "dost nahi aa raha", "friend cancelled", "nobody to go with", "people will judge me", "feel shy", "koi saath nahi hai", "alone is no fun", "partner bhaag gaya", "everyone will stare", "i feel awkward", "log hasenge"],
};
