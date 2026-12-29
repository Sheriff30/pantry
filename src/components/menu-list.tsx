'use client';

import { type CSSProperties, useState } from 'react';

import type { Dish } from '@/lib/street';
import { useLanguage } from '@/lib/words-context';

import { Plate } from './plate';
import { PutButtons } from './put-buttons';

type Props = { dishes: Dish[]; quantities: Record<string, number>; hasFilter?: boolean };
export function MenuList({ dishes, quantities, hasFilter }: Props) {
  const { t, formats } = useLanguage();
  const [isGreen, setIsGreen] = useState(false);
  const shown = dishes.filter((dish) => !isGreen || dish.isGreen);
  return (
    <>
      {hasFilter && (
        <label className="mb-4 flex w-fit cursor-pointer items-center gap-2.5 text-lg font-semibold">
          <input
            type="checkbox"
            checked={isGreen}
            onChange={(event) => setIsGreen(event.target.checked)}
            className="size-5 accent-[#3f7a2b]"
          />
          {t('kitchen.green')}
        </label>
      )}
      <ul className="flex flex-col gap-4">
        {shown.map((dish, index) => (
          <li
            key={dish.id}
            className="group flex items-center gap-4 rounded-lg bg-surface p-4 sm:gap-6 sm:p-5"
            style={{ '--n': index } as CSSProperties}
          >
            <span className="landed w-24 shrink-0 sm:w-36">
              <Plate dish={dish} className="w-full" />
            </span>
            <div className="min-w-0 grow">
              <h3 className="text-xl font-bold text-balance sm:text-2xl">{dish.name}</h3>
              <p className="text-lg text-pretty text-fg-muted">{dish.text}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xl font-bold tabular-nums">
                  {formats.money(dish.price)}
                  {dish.isGreen && (
                    <span className="ms-3 text-base font-semibold text-success">{t('kitchen.isGreen')}</span>
                  )}
                </p>
                <PutButtons dish={dish.id} name={dish.name} quantity={quantities[dish.id] ?? 0} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
