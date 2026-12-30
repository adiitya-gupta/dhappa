// The 12 simple moves used in help pages, small steps and games.
export type MoveId = "squat" | "press" | "knee" | "side" | "punch" | "calf" | "lunge" | "jack" | "twist" | "hinge" | "wall" | "hold";
export const MOVES: Record<MoveId, { name: string; how: string; slip: string; easy: string; feel: string; secs: number }> = {
  squat: { name: "Squats", how: "Sit back like there is a chair, then stand.", slip: "Keep your heels on the floor.", easy: "Touch a real chair each time.", feel: "Thighs and hips", secs: 2.8 },
  press: { name: "Sky reaches", how: "Hands at your shoulders, then reach up.", slip: "Don't lean back at the top.", easy: "Go only as high as is comfortable.", feel: "Shoulders", secs: 2.4 },
  knee: { name: "Knee lifts", how: "Lift one knee, then the other.", slip: "Stand tall, don't bend to meet the knee.", easy: "Tap your toe up instead of lifting the knee.", feel: "Tummy and hips", secs: 1.8 },
  side: { name: "Side stretches", how: "Arms up. Lean to one side, then the other.", slip: "Lean sideways, not forward.", easy: "Keep hands on your waist.", feel: "Sides of your body", secs: 3.2 },
  punch: { name: "Air punches", how: "Punch left, then right.", slip: "Keep a soft bend in your elbow.", easy: "Punch slower, elbows low.", feel: "Arms and lungs", secs: 1.3 },
  lunge: { name: "Step-back lunges", how: "Step one foot back, bend both knees, come up.", slip: "Keep your front heel down.", easy: "Take a tiny step and hold a wall.", feel: "Thighs and balance", secs: 3 },
  jack: { name: "Side-step jacks", how: "Step out, arms up. Step in, arms down.", slip: "Soft feet, no stomping.", easy: "Arms only to shoulder height.", feel: "Whole body and lungs", secs: 1.6 },
  twist: { name: "Standing twists", how: "Arms up in front. Turn left, then right.", slip: "Turn your chest, not just your arms.", easy: "Turn halfway.", feel: "Waist and back", secs: 2 },
  hinge: { name: "Bow and rise", how: "Hands on hips, push hips back, stand tall.", slip: "Keep your back long, not curled.", easy: "Bow only a little.", feel: "Back of your legs", secs: 3 },
  wall: { name: "Wall push-ups", how: "Hands on a wall. Bend your elbows, push away.", slip: "Keep your body in one straight line.", easy: "Stand closer to the wall.", feel: "Chest and arms", secs: 2.6 },
  hold: { name: "Chair hold", how: "Sit on air and stay there. Breathe.", slip: "Don't hold your breath.", easy: "Sit higher, or lean on a wall.", feel: "Thighs, and patience", secs: 5 },
  calf: { name: "Heel raises", how: "Rise onto your toes, then lower slowly.", slip: "Hold a wall if you wobble.", easy: "Hold a table.", feel: "Calves", secs: 2.2 },
};
