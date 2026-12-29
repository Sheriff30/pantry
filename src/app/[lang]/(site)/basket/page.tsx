import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';

import { PlaceForm } from '@/components/order-forms';
import { Plate } from '@/components/plate';
import { PutButtons } from '@/components/put-buttons';
import { to } from '@/lib/lang';
import { sumOf } from '@/lib/street';
import { metadataOf } from '@/server/metadata';
import { getBasket, getKitchens, getOrders } from '@/server/street';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/basket', title: t('nav.basket'), isPrivate: true });
};

export default async function BasketPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [basket, kitchens, orders, user] = await Promise.all([
    getBasket(lang),
    getKitchens(lang),
    getOrders(lang),
    getUser(),
  ]);
  const kitchen = kitchens.find(({ slug }) => slug === basket[0]?.dish.kitchen);
  if (!kitchen)
    return (
      <Empty icon={<ShoppingBasket />} title={t('basket.empty')} text={t('basket.emptyText')} className="py-28">
        <Link href={to(lang, '/#street')} className={buttonLook({ size: 'lg' })}>
          {t('home.go')}
        </Link>
      </Empty>
    );
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 pt-8 pb-24 sm:px-6 lg:grid-cols-[3fr_2fr]">
      <section>
        <h1 className="font-display text-5xl">{t('nav.basket')}</h1>
        <p className="mt-1 mb-6 text-xl">
          {t('basket.from')}{' '}
          <Link
            href={to(lang, `/kitchens/${kitchen.slug}`)}
            className="font-bold underline underline-offset-4 focus-ring"
          >
            {kitchen.name}
          </Link>
        </p>
        <ul className="overflow-hidden rounded-lg bg-surface">
          {basket.map(({ dish, quantity, price }) => (
            <li
              key={dish.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border p-4 last:border-0"
            >
              <Plate dish={dish} className="w-16 shrink-0" />
              <p className="min-w-32 grow text-lg font-bold">{dish.name}</p>
              <PutButtons dish={dish.id} name={dish.name} quantity={quantity} />
              <p className="w-20 text-end text-lg font-bold tabular-nums">{formats.money(price * quantity)}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-lg bg-surface p-5 sm:p-7">
        <h2 className="mb-5 font-display text-3xl">{t('place.title')}</h2>
        <PlaceForm
          food={sumOf(basket)}
          fee={kitchen.fee}
          name={orders[0]?.name ?? user?.name ?? ''}
          address={orders[0]?.address ?? ''}
        />
      </section>
    </div>
  );
}
