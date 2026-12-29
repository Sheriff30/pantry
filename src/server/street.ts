import 'server-only';

import { cache } from 'react';

import type { Lang } from '@/lib/lang';
import { type Dish, KINDS, type Kitchen, type Line, LOOKS, type Order } from '@/lib/street';

import { supabase } from './supabase';
import { getUser } from './user';

export const getKitchens = cache(async (lang: Lang): Promise<Kitchen[]> => {
  const { data, error } = await (
    await supabase()
  )
    .from('kitchens')
    .select('*, dishes(*)')
    .order('position')
    .order('position', { referencedTable: 'dishes' });
  if (error) throw error;
  const isAr = lang === 'ar';
  return data.map((row) => ({
    slug: row.slug,
    name: isAr ? row.name_ar : row.name,
    kind: KINDS.find((each) => each === row.kind) ?? 'levant',
    line: isAr ? row.line_ar : row.line,
    color: row.color,
    ink: row.ink,
    cook: row.cook,
    ride: row.ride,
    fee: row.fee,
    dishes: row.dishes.map((dish) => ({
      id: dish.id,
      kitchen: dish.kitchen,
      name: isAr ? dish.name_ar : dish.name,
      text: isAr ? dish.text_ar : dish.text,
      price: dish.price,
      look: LOOKS.find((each) => each === dish.look) ?? 'soup',
      colors: dish.colors,
      isGreen: dish.is_green,
    })),
  }));
});

const dishesOf = cache(
  async (lang: Lang) =>
    new Map<string, Dish>(
      (await getKitchens(lang)).flatMap(({ dishes }) => dishes.map((dish) => [dish.id, dish] as const)),
    ),
);
const linesOf = (rows: { dish_id: string; quantity: number; price?: number }[], dishes: Map<string, Dish>): Line[] =>
  rows.flatMap((row) => {
    const dish = dishes.get(row.dish_id);
    return dish ? [{ dish, quantity: row.quantity, price: row.price ?? dish.price }] : [];
  });

export const getBasket = cache(async (lang: Lang): Promise<Line[]> => {
  if (!(await getUser())) return [];
  const { data, error } = await (await supabase()).from('basket').select('dish_id, quantity').order('added_at');
  if (error) throw error;
  return linesOf(data, await dishesOf(lang));
});

export const getOrders = cache(async (lang: Lang): Promise<Order[]> => {
  if (!(await getUser())) return [];
  const { data, error } = await (
    await supabase()
  )
    .from('orders')
    .select('*, lines(*)')
    .order('placed_at', { ascending: false });
  if (error) throw error;
  const dishes = await dishesOf(lang);
  return data.map((row) => ({
    code: row.code,
    kitchen: row.kitchen,
    name: row.name,
    address: row.address,
    note: row.note,
    food: row.food,
    fee: row.fee,
    tip: row.tip,
    cook: row.cook,
    ride: row.ride,
    placedAt: row.placed_at,
    stars: row.stars,
    lines: linesOf(row.lines, dishes),
  }));
});
