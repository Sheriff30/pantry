'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';

import { again, place, rate } from '@/actions/street';
import { cn } from '@/lib/cn';
import { LEAST, TIPS } from '@/lib/street';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Field, SubmitButton, TextField } from '@/ui';

export function PlaceForm({ food, fee, name, address }: { food: number; fee: number; name: string; address: string }) {
  const { t, lang, formats } = useLanguage();
  const [tip, setTip] = useState<number>(200);
  const rows = [
    { key: 'food', value: food },
    { key: 'fee', value: fee },
    { key: 'tip', value: tip },
  ];
  return (
    <ActionForm action={place} className="flex flex-col gap-5">
      <input type="hidden" name="lang" value={lang} />
      <Field name="name" label={t('place.name')} dir="auto" autoComplete="name" required defaultValue={name} />
      <TextField
        name="address"
        label={t('place.address')}
        dir="auto"
        rows={2}
        autoComplete="street-address"
        required
        maxLength={200}
        defaultValue={address}
      />
      <Field name="note" label={t('place.note')} hint={t('place.noteHint')} dir="auto" maxLength={300} />
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">{t('place.tip')}</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {TIPS.map((each) => (
            <label
              key={each}
              className="flex h-11 cursor-pointer items-center justify-center rounded-md border-2 border-border-strong font-semibold transition-colors has-checked:border-fg has-checked:bg-fg has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="tip"
                value={each}
                checked={tip === each}
                onChange={() => setTip(each)}
                className="sr-only"
              />
              {each ? formats.money(each) : t('place.noTip')}
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="flex flex-col gap-1.5 text-lg">
        {rows.map(({ key, value }) => (
          <div key={key} className="flex justify-between">
            <dt>{t(`place.${key}`)}</dt>
            <dd className="tabular-nums">{formats.money(value)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t-2 border-fg pt-2 text-xl font-bold">
          <dt>{t('place.total')}</dt>
          <dd className="tabular-nums">{formats.money(food + fee + tip)}</dd>
        </div>
      </dl>
      {food < LEAST ? (
        <p className="bg-sunken rounded-md p-4 text-md font-semibold">
          {t('place.least', { more: formats.money(LEAST - food) })}
        </p>
      ) : (
        <SubmitButton size="lg">{t('place.go')}</SubmitButton>
      )}
      <p className="text-base text-fg-muted">{t('place.sample')}</p>
    </ActionForm>
  );
}

export function AgainButton({ order }: { order: string }) {
  const { t, lang } = useLanguage();
  return (
    <ActionForm action={again}>
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="lang" value={lang} />
      <SubmitButton variant="outline">{t('order.again')}</SubmitButton>
    </ActionForm>
  );
}

export function Stars({ order, stars }: { order: string; stars: number | null }) {
  const { t } = useLanguage();
  return (
    <ActionForm action={rate} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="order" value={order} />
      <p className="text-lg font-semibold">{t(stars ? 'order.yours' : 'order.rate')}</p>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((each) => (
          <SubmitButton
            key={each}
            name="stars"
            value={each}
            variant="ghost"
            size="icon"
            aria-label={t('order.stars', { count: each })}
            aria-pressed={stars === each}
            className="[&_svg]:size-6"
          >
            <Star aria-hidden="true" className={cn(stars && each <= stars && 'fill-current')} />
          </SubmitButton>
        ))}
      </div>
    </ActionForm>
  );
}
