import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LOOKS } from '@/lib/street';
import { renderWith } from '@/testing/render';

import { Follow } from './follow';
import { PlaceForm } from './order-forms';
import { Plate } from './plate';
import { PutButtons } from './put-buttons';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
const actions = vi.hoisted(() => {
  const make = (answer: object) => vi.fn(async (_state: unknown, _form: FormData) => answer);
  return { put: make({ problem: 'basket.other' }), place: make({}), again: make({}), rate: make({}) };
});
vi.mock('@/actions/street', () => actions);

describe('the basket', () => {
  it('asks before it leaves one kitchen for another', async () => {
    const { person } = renderWith(<PutButtons dish="1" name="Soup" quantity={0} />);
    await person.click(screen.getByRole('button', { name: 'One more Soup' }));
    expect(await screen.findByRole('dialog', { name: 'Start again with this kitchen?' })).toBeTruthy();
    await person.click(screen.getByRole('button', { name: 'Start again' }));
    expect(actions.put.mock.calls.at(-1)?.[1].get('again')).toBe('yes');
  });
  it('adds the tip up as it is chosen, and says what is missing', async () => {
    const { person, unmount } = renderWith(<PlaceForm food={2000} fee={199} name="" address="" />);
    await person.click(screen.getByLabelText(/\$6/));
    expect(screen.getByText(/\$27\.99/)).toBeTruthy();
    unmount();
    renderWith(<PlaceForm food={300} fee={199} name="" address="" />);
    expect(screen.getByText(/\$5.* more/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Order it' })).toBeNull();
  });
});

it('says where dinner is', () => {
  const now = Date.now();
  renderWith(
    <Follow
      order={{ placedAt: new Date(now - 60_000).toISOString(), cook: 6, ride: 8 }}
      shop={{ name: 'Sami', color: '#fff', ink: '#000' }}
      serverNow={now}
    />,
  );
  expect(screen.getAllByText('It’s on the bicycle').length).toBeGreaterThan(0);
  expect(screen.getByText('About 4 minutes')).toBeTruthy();
});

it('can draw everything on the menus', () => {
  for (const look of LOOKS) {
    const { container, unmount } = renderWith(<Plate dish={{ look, colors: ['#111', '#222', '#333'] }} />);
    expect(container.querySelectorAll('[fill="#111"], [stroke="#111"]').length, look).toBeGreaterThan(0);
    unmount();
  }
});
