'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

import { cn } from '@/lib/cn';
import { type Order, STAGES, whereIs } from '@/lib/street';
import { useLanguage } from '@/lib/words-context';

import { Bike } from './bike';

const HOUSES = ['#e79ab0', '#ffc22e', '#8ec5d6', '#f1f9da', '#e07a1f', '#b9a4e0', '#fffaf0'];
type Props = {
  order: Pick<Order, 'placedAt' | 'cook' | 'ride'>;
  shop: { name: string; color: string; ink: string };
  /** The server's clock, so that a wrong one here changes nothing. */ serverNow: number;
};

/** The street between a kitchen and a door, with dinner on it. */
export function Follow({ order, shop, serverNow }: Props) {
  const { t } = useLanguage();
  const router = useRouter();
  const [now, setNow] = useState(serverNow);
  const { stage, along, left } = whereIs(order, now);
  const isHere = stage === 'here';

  useEffect(() => {
    if (isHere) return;
    const ahead = Date.now() - serverNow;
    const timer = setInterval(() => setNow(Date.now() - ahead), 1000);
    return () => clearInterval(timer);
  }, [isHere, serverNow]);
  // What can be done with an order changes when it arrives.
  const wasHere = whereIs(order, serverNow).stage === 'here';
  useEffect(() => {
    if (isHere && !wasHere) router.refresh();
  }, [isHere, wasHere, router]);

  const step = STAGES.indexOf(stage);
  return (
    <div>
      <p aria-live="polite" className="font-display text-4xl leading-tight text-balance sm:text-6xl">
        {t(`follow.${stage}`, { shop: shop.name })}
      </p>
      <p className="mt-2 text-2xl">{isHere ? t('follow.enjoy') : t('follow.left', { count: left })}</p>

      <div dir="ltr" className="relative mt-8 h-64 overflow-hidden rounded-lg bg-[#a9dcec] sm:h-72" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-16 flex h-36 items-end gap-1 px-1 sm:h-44">
          <div
            className="relative flex h-full w-28 shrink-0 flex-col rounded-t-md sm:w-40"
            style={{ background: shop.color, color: shop.ink, '--shop': shop.color } as CSSProperties}
          >
            <span className="line-clamp-2 px-2 pt-2 text-center font-display text-sm leading-tight sm:text-lg">
              {shop.name}
            </span>
            <span className="awning mt-auto block h-8!" />
            <span className="mx-2 mb-0 flex h-[45%] items-end justify-center bg-[#2b1a0c]">
              {stage === 'cooking' &&
                [0, 1, 2].map((each) => (
                  <span
                    key={each}
                    className="steam mx-1 mb-6 block h-8 w-1.5 rounded-full bg-[#fffaf0]"
                    style={{ '--n': each } as CSSProperties}
                  />
                ))}
            </span>
          </div>
          {HOUSES.map((color, index) => (
            <div
              key={color}
              className={cn(
                'grid min-w-0 grow grid-cols-2 content-start gap-1.5 rounded-t-sm p-2',
                index > 3 && 'max-sm:hidden',
              )}
              style={{ background: color, height: `${52 + ((index * 29) % 40)}%` }}
            >
              {[0, 1, 2, 3].map((pane) => (
                <span
                  key={pane}
                  className={cn('h-4 rounded-[2px]', (pane + index) % 3 ? 'bg-[#2b1a0c]/70' : 'bg-[#ffe9a8]')}
                />
              ))}
            </div>
          ))}
          <div className="flex h-[88%] w-24 shrink-0 flex-col items-center justify-end rounded-t-md bg-[#fffaf0] sm:w-32">
            <span className="mb-2 px-1 text-center text-sm font-bold text-[#2b1a0c]">{t('follow.door')}</span>
            <span
              className={cn(
                'h-[52%] w-11 rounded-t-full transition-colors duration-700',
                isHere ? 'bg-[#ffe9a8]' : 'bg-[#ad220a]',
              )}
            />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-[#4a4436]">
          <div className="mt-8 h-1 bg-[repeating-linear-gradient(90deg,#f1f9da_0_24px,transparent_24px_48px)]" />
        </div>
        <div className="bike absolute bottom-5 w-24 sm:w-28" style={{ left: `calc(2% + ${along} * (96% - 7rem))` }}>
          <Bike isMoving={stage === 'riding'} className="w-full" />
        </div>
      </div>

      <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
        {STAGES.map((each, index) => (
          <li
            key={each}
            aria-current={index === step ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 border-t-4 pt-3 text-lg',
              index <= step ? 'border-accent font-semibold' : 'border-border text-fg-muted',
            )}
          >
            {index <= step && <Check aria-hidden="true" className="size-5 text-accent" />}
            {t(`stage.${each}`)}
          </li>
        ))}
      </ol>
    </div>
  );
}
