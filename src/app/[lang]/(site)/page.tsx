import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { Plate } from '@/components/plate';
import { Shopfront } from '@/components/shopfront';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { KINDS } from '@/lib/street';
import { metadataOf } from '@/server/metadata';
import { getKitchens } from '@/server/street';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ kind?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/', title: t('home.title'), description: t('site.description') });
};

/** Where the plates are on the table: [left, top, width], in shares of it. */
const TABLE = [
  [2, 20, 40],
  [36, 0, 33],
  [66, 16, 34],
  [30, 46, 45],
  [72, 60, 27],
  [4, 68, 28],
];

export default async function HomePage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const kitchens = await getKitchens(lang);
  const asked = (await searchParams).kind;
  const kind = KINDS.find((each) => each === asked);
  const table = kitchens.flatMap(({ slug, dishes }, index) =>
    dishes[index % 2] ? [{ slug, dish: dishes[index % 2] }] : [],
  );
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[6fr_5fr] lg:pt-10">
        <div>
          <h1 className="font-display text-5xl leading-[1.02] sm:text-6xl rtl:leading-tight">
            {t('home.title')
              .split(/(?<=\.) /)
              .map((line) => (
                <span key={line} className="block text-balance">
                  {line}{' '}
                </span>
              ))}
          </h1>
          <p className="mt-5 max-w-lg text-2xl text-pretty">{t('home.text')}</p>
          <Link href="#street" className={cn(buttonLook({ size: 'lg' }), 'mt-7 h-14 px-8 text-lg')}>
            {t('home.go')}
          </Link>
        </div>
        <ul className="relative mx-auto aspect-square w-full max-w-lg">
          {table.map(({ slug, dish }, index) => {
            const [left, top, width] = TABLE[index] ?? [0, 0, 30];
            return (
              <li
                key={slug}
                className="landed absolute"
                style={{ '--n': index, left: `${left}%`, top: `${top}%`, width: `${width}%` } as CSSProperties}
              >
                <Link
                  href={to(lang, `/kitchens/${slug}`)}
                  aria-label={dish?.name}
                  title={dish?.name}
                  className="group block rounded-full focus-ring"
                >
                  {dish && <Plate dish={dish} className="w-full" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="street" className="bg-sunken scroll-mt-4">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-4xl text-balance sm:text-5xl">{t('home.street')}</h2>
          <nav
            aria-label={t('home.kinds')}
            className="-mx-4 my-7 scrollbar-none flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {[undefined, ...KINDS].map((each) => (
              <Link
                key={each ?? 'all'}
                href={to(lang, each ? `/?kind=${each}` : '/')}
                scroll={false}
                aria-current={each === kind ? 'true' : undefined}
                className={cn(
                  'shrink-0 rounded-full border-2 border-fg px-4 py-1.5 text-lg font-semibold focus-ring',
                  each === kind ? 'bg-fg text-canvas' : 'hover:bg-hover',
                )}
              >
                {t(each ? `kind.${each}` : 'home.all')}
              </Link>
            ))}
          </nav>
          <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {kitchens
              .filter((kitchen) => !kind || kitchen.kind === kind)
              .map((kitchen) => (
                <li key={kitchen.slug} className="animate-in zoom-in-95 fade-in">
                  <Shopfront kitchen={kitchen} lang={lang} />
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
