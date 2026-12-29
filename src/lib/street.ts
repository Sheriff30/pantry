export const KINDS = ['levant', 'pizza', 'noodles', 'egyptian', 'curry', 'bakery'] as const;
export type Kind = (typeof KINDS)[number];
export const LOOKS = [
  'balls',
  'wrap',
  'salad',
  'soup',
  'skewers',
  'pizza',
  'cake',
  'noodles',
  'dumplings',
  'rice',
  'rolls',
  'curry',
  'bread',
] as const;
export type Look = (typeof LOOKS)[number];

export type Dish = {
  id: string;
  kitchen: string;
  name: string;
  text: string;
  price: number;
  look: Look;
  colors: string[];
  isGreen: boolean;
};
export type Kitchen = {
  slug: string;
  name: string;
  kind: Kind;
  line: string;
  color: string;
  ink: string;
  cook: number;
  ride: number;
  fee: number;
  dishes: Dish[];
};
export type Line = { dish: Dish; quantity: number; price: number };
export type Order = {
  code: string;
  kitchen: string;
  name: string;
  address: string;
  note: string;
  food: number;
  fee: number;
  tip: number;
  cook: number;
  ride: number;
  placedAt: string;
  stars: number | null;
  lines: Line[];
};

export const LEAST = 800;
export const TIPS = [0, 200, 400, 600] as const;
export const sumOf = (lines: Line[]) => lines.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
export const countOf = (lines: Line[]) => lines.reduce((sum, { quantity }) => sum + quantity, 0);

/** A minute on this street takes six seconds, so that nobody has to wait for a sample dinner. */
const MINUTE = 6000;
export const STAGES = ['taken', 'cooking', 'riding', 'here'] as const;
export type Stage = (typeof STAGES)[number];
/** Where an order is: its stage, how far along the street, and how many minutes are left. */
export const whereIs = (
  { placedAt, cook, ride }: Pick<Order, 'placedAt' | 'cook' | 'ride'>,
  now: number,
): { stage: Stage; along: number; left: number } => {
  const minutes = Math.max(0, now - Date.parse(placedAt)) / MINUTE;
  const along = Math.min(1, Math.max(0, (minutes - cook) / ride));
  const stage = minutes < 1 ? 'taken' : minutes < cook ? 'cooking' : along < 1 ? 'riding' : 'here';
  return { stage, along, left: Math.max(0, Math.ceil(cook + ride - minutes)) };
};
