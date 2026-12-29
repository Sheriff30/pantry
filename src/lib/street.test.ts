import { describe, expect, it } from 'vitest';

import { countOf, type Dish, sumOf, whereIs } from './street';

const dish: Dish = { id: '1', kitchen: 'a', name: '', text: '', price: 950, look: 'soup', colors: [], isGreen: true };

it('adds up a basket', () => {
  const lines = [
    { dish, price: 950, quantity: 2 },
    { dish, price: 400, quantity: 1 },
  ];
  expect([sumOf(lines), countOf(lines), sumOf([])]).toEqual([2300, 3, 0]);
});

describe('an order', () => {
  const order = { placedAt: '2027-01-01T18:00:00Z', cook: 10, ride: 5 };
  const after = (minutes: number) => whereIs(order, Date.parse(order.placedAt) + minutes * 6000);
  it('is taken, cooked, ridden and here', () => {
    expect([0, 2, 11, 15].map((minutes) => after(minutes).stage)).toEqual(['taken', 'cooking', 'riding', 'here']);
  });
  it('moves along the street only once it has left', () => {
    expect([5, 12.5, 40].map((minutes) => after(minutes).along)).toEqual([0, 0.5, 1]);
    expect([0, 12.5, 40].map((minutes) => after(minutes).left)).toEqual([15, 3, 0]);
  });
  it('is not confused by a clock that is behind', () => {
    expect(after(-3)).toEqual({ stage: 'taken', along: 0, left: 15 });
  });
});
