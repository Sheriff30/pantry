import type { CSSProperties } from 'react';
import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import type { Kitchen } from '@/lib/street';
import { languageOf } from '@/server/words';

import { Plate } from './plate';

/** A kitchen, as you would pass it: an awning, a sign, and what is in the window. */
export async function Shopfront({ kitchen, lang }: { kitchen: Kitchen; lang: Lang }) {
  const { t, formats } = await languageOf(Promise.resolve({ lang }));
  return (
    <Link
      href={to(lang, `/kitchens/${kitchen.slug}`)}
      className="group flex h-full flex-col rounded-b-md focus-ring"
      style={{ '--shop': kitchen.color } as CSSProperties}
    >
      <span
        className="z-10 flex min-h-16 items-center justify-center rounded-t-md px-4 py-3 text-center font-display text-2xl leading-tight"
        style={{ background: kitchen.color, color: kitchen.ink }}
      >
        {kitchen.name}
      </span>
      <span className="awning z-10 block" />
      <span className="-mt-5 flex grow flex-col rounded-b-md bg-surface px-5 pt-9 pb-5">
        <span className="mb-4 flex justify-center">
          {kitchen.dishes.slice(0, 3).map((dish) => (
            <Plate key={dish.id} dish={dish} className="-mx-1.5 w-[36%]" />
          ))}
        </span>
        <span className="text-lg text-pretty decoration-2 underline-offset-4 group-hover:underline">
          {kitchen.line}
        </span>
        <span className="mt-auto flex justify-between gap-3 pt-3 text-md font-semibold">
          <span>{t('kitchen.minutes', { count: kitchen.cook + kitchen.ride })}</span>
          <span>{t('kitchen.fee', { fee: formats.money(kitchen.fee) })}</span>
        </span>
      </span>
    </Link>
  );
}
