import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { MenuList } from '@/components/menu-list';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { countOf, sumOf } from '@/lib/street';
import { metadataOf } from '@/server/metadata';
import { getBasket, getKitchens } from '@/server/street';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string; slug: string }> };

const findKitchen = async (params: Props['params']) => {
  const language = await languageOf(params);
  const { slug } = await params;
  const kitchen = (await getKitchens(language.lang)).find((each) => each.slug === slug);
  if (!kitchen) notFound();
  return { ...language, kitchen };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, kitchen } = await findKitchen(params);
  return metadataOf({ lang, path: `/kitchens/${kitchen.slug}`, title: kitchen.name, description: kitchen.line });
};

export default async function KitchenPage({ params }: Props) {
  const { lang, t, formats, kitchen } = await findKitchen(params);
  const basket = (await getBasket(lang)).filter(({ dish }) => dish.kitchen === kitchen.slug);
  const count = countOf(basket);
  const place = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: kitchen.name,
    description: kitchen.line,
    hasMenu: {
      '@type': 'Menu',
      hasMenuItem: kitchen.dishes.map((dish) => ({
        '@type': 'MenuItem',
        name: dish.name,
        description: dish.text,
        offers: { '@type': 'Offer', price: dish.price / 100, priceCurrency: 'USD' },
      })),
    },
  };
  return (
    <div className="pb-28" style={{ '--shop': kitchen.color } as CSSProperties}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(place).replaceAll('<', '\\u003c') }}
      />
      <div className="px-4 pt-10 pb-8" style={{ background: kitchen.color, color: kitchen.ink }}>
        <div className="mx-auto max-w-4xl sm:px-6">
          <h1 className="font-display text-5xl leading-tight text-balance sm:text-7xl">{kitchen.name}</h1>
          <p className="mt-2 text-2xl text-pretty">{kitchen.line}</p>
          <p className="mt-4 text-lg font-semibold">
            {t('kitchen.minutes', { count: kitchen.cook + kitchen.ride })},{' '}
            {t('kitchen.fee', { fee: formats.money(kitchen.fee) })}
          </p>
        </div>
      </div>
      <div className="awning [--stripes:9] sm:[--stripes:17] lg:[--stripes:25]" />
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        <h2 className="sr-only">{t('kitchen.menu')}</h2>
        <MenuList
          dishes={kitchen.dishes}
          quantities={Object.fromEntries(basket.map(({ dish, quantity }) => [dish.id, quantity]))}
          hasFilter={kitchen.dishes.some(({ isGreen }) => !isGreen)}
        />
      </div>
      {count > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <Link
            href={to(lang, '/basket')}
            className={cn(
              buttonLook({ size: 'lg' }),
              'pointer-events-auto h-14 w-full max-w-md animate-in justify-between px-6 text-lg shadow-lg fade-in slide-in-from-bottom-4',
            )}
          >
            <span>{t('basket.see', { count })}</span>
            <span className="tabular-nums">{formats.money(sumOf(basket))}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
