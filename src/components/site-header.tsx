import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';

import { type Lang, to } from '@/lib/lang';
import { countOf, whereIs } from '@/lib/street';
import { getBasket, getOrders } from '@/server/street';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const [user, basket, orders] = await Promise.all([getUser(), getBasket(lang), getOrders(lang)]);
  const now = new Date().getTime();
  const coming = orders.filter((order) => whereIs(order, now).stage !== 'here').length;
  const count = countOf(basket);
  const link =
    'focus-ring flex items-center gap-1.5 rounded-md px-2.5 py-2 text-lg sm:px-3 font-semibold whitespace-nowrap hover:bg-hover';
  const badge =
    'flex h-6 min-w-6 animate-in items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-fg tabular-nums zoom-in-50';
  return (
    <header>
      <a href="#main" className="sr-only z-50 bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-4 py-3 sm:px-6">
        <Logo lang={lang} name={t('site.name')} />
        <nav
          aria-label={t('site.main')}
          className="flex items-center max-md:order-4 max-md:-mx-3 max-md:w-full md:ms-4"
        >
          <Link href={to(lang, '/#street')} className={link}>
            {t('nav.street')}
          </Link>
          <Link href={to(lang, '/orders')} className={link}>
            {t('nav.orders')}
            {coming > 0 && (
              <span key={coming} className={badge}>
                {coming}
              </span>
            )}
          </Link>
          <Link href={to(lang, '/basket')} className={link}>
            <ShoppingBasket aria-hidden="true" className="size-5" />
            {t('nav.basket')}
            {count > 0 && (
              <span key={count} className={badge}>
                {count}
              </span>
            )}
          </Link>
        </nav>
        <div className="ms-auto flex items-center">
          <LanguageLink />
          <ThemeToggle />
          <div className="ms-2">
            <AccountMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
