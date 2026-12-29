import type { Metadata } from 'next';
import Link from 'next/link';
import { Bike } from 'lucide-react';

import { AgainButton } from '@/components/order-forms';
import { Plate } from '@/components/plate';
import { to } from '@/lib/lang';
import { whereIs } from '@/lib/street';
import { metadataOf } from '@/server/metadata';
import { getKitchens, getOrders } from '@/server/street';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/orders', title: t('nav.orders'), isPrivate: true });
};

export default async function OrdersPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [orders, kitchens] = await Promise.all([getOrders(lang), getKitchens(lang)]);
  const now = new Date().getTime();
  if (!orders.length)
    return (
      <Empty icon={<Bike />} title={t('orders.empty')} text={t('orders.emptyText')} className="py-28">
        <Link href={to(lang, '/#street')} className={buttonLook({ size: 'lg' })}>
          {t('home.go')}
        </Link>
      </Empty>
    );
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-8 pb-24 sm:px-6">
      <h1 className="mb-6 font-display text-5xl">{t('nav.orders')}</h1>
      <ul className="flex flex-col gap-4">
        {orders.map((order) => {
          const { stage } = whereIs(order, now);
          return (
            <li key={order.code} className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-surface p-5">
              <span className="flex">
                {order.lines.slice(0, 3).map(({ dish }) => (
                  <Plate key={dish.id} dish={dish} className="-me-6 w-20 last:me-0" />
                ))}
              </span>
              <div className="min-w-40 grow">
                <Link
                  href={to(lang, `/orders/${order.code}`)}
                  className="text-2xl font-bold decoration-2 underline-offset-4 focus-ring hover:underline"
                >
                  {kitchens.find(({ slug }) => slug === order.kitchen)?.name}
                </Link>
                <p className="text-lg">
                  {formats.money(order.food + order.fee + order.tip)}, {formats.date(order.placedAt, 'moment')}
                </p>
              </div>
              {stage === 'here' ? (
                <AgainButton order={order.code} />
              ) : (
                <Link href={to(lang, `/orders/${order.code}`)} className={buttonLook()}>
                  {t('orders.follow')}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
