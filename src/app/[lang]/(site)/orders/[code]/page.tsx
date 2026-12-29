import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Follow } from '@/components/follow';
import { AgainButton, Stars } from '@/components/order-forms';
import { to } from '@/lib/lang';
import { whereIs } from '@/lib/street';
import { metadataOf } from '@/server/metadata';
import { getKitchens, getOrders } from '@/server/street';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; code: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/orders', title: t('nav.orders'), isPrivate: true });
};

export default async function OrderPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const { code } = await params;
  await requireUser(lang, `/orders/${code}`);
  const [orders, kitchens] = await Promise.all([getOrders(lang), getKitchens(lang)]);
  const order = orders.find((each) => each.code === code);
  const kitchen = kitchens.find(({ slug }) => slug === order?.kitchen);
  if (!order || !kitchen) notFound();
  const now = new Date().getTime();
  const rows = [
    { key: 'food', value: order.food },
    { key: 'fee', value: order.fee },
    { key: 'tip', value: order.tip },
  ];
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-8 pb-24 sm:px-6">
      <h1 className="mb-3 text-lg font-semibold">
        <a href={to(lang, '/orders')} className="underline underline-offset-4 focus-ring">
          {t('nav.orders')}
        </a>{' '}
        <span dir="ltr">{code}</span>
      </h1>
      <Follow order={order} shop={{ name: kitchen.name, color: kitchen.color, ink: kitchen.ink }} serverNow={now} />
      {whereIs(order, now).stage === 'here' && (
        <div className="mt-8 flex animate-in flex-wrap items-center justify-between gap-4 rounded-lg bg-surface p-5 fade-in">
          <Stars order={code} stars={order.stars} />
          <AgainButton order={code} />
        </div>
      )}
      <div className="mt-8 grid gap-6 rounded-lg bg-surface p-5 text-lg sm:grid-cols-2 sm:gap-10 sm:p-8">
        <div>
          <h2 className="mb-2 text-xl font-bold">{t('order.to')}</h2>
          <p dir="auto" className="whitespace-pre-line">
            <bdi>{order.name}</bdi>
            {'\n'}
            {order.address}
          </p>
          {order.note && (
            <p dir="auto" className="mt-3 text-fg-muted">
              {order.note}
            </p>
          )}
          <p className="mt-4 text-base text-fg-muted">{t('order.sample')}</p>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-bold">{t('order.what')}</h2>
          <ul>
            {order.lines.map(({ dish, quantity, price }) => (
              <li key={dish.id} className="flex justify-between gap-4">
                <span>
                  <bdi>{quantity} ×</bdi> {dish.name}
                </span>
                <span className="tabular-nums">{formats.money(price * quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 border-t border-border pt-3">
            {rows.slice(1).map(({ key, value }) => (
              <div key={key} className="flex justify-between text-fg-muted">
                <dt>{t(`place.${key}`)}</dt>
                <dd className="tabular-nums">{formats.money(value)}</dd>
              </div>
            ))}
            <div className="flex justify-between text-xl font-bold">
              <dt>{t('place.total')}</dt>
              <dd className="tabular-nums">{formats.money(rows.reduce((sum, { value }) => sum + value, 0))}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
