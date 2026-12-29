'use client';

import { useActionState, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

import { put } from '@/actions/street';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Dialog, SubmitButton } from '@/ui';

const ROUND = 'size-11 rounded-full p-0 [&_svg]:size-5';
/** How many of a dish. One bicycle goes to one kitchen, so the first dish from another asks before it empties the basket. */
export function PutButtons({ dish, name, quantity }: { dish: string; name: string; quantity: number }) {
  const { t } = useLanguage();
  const [state, run] = useActionState(put, {});
  const [answered, setAnswered] = useState<object | null>(null);
  const form = (next: number, label: string, icon: React.ReactNode, isFirst?: boolean) => (
    <form action={run}>
      <input type="hidden" name="dish" value={dish} />
      <input type="hidden" name="quantity" value={next} />
      <SubmitButton variant={isFirst ? 'accent' : 'primary'} className={ROUND} aria-label={label}>
        {icon}
      </SubmitButton>
    </form>
  );
  return (
    <div className="flex items-center gap-2">
      {quantity > 0 && (
        <>
          {form(quantity - 1, t('basket.less', { name }), <Minus aria-hidden="true" />)}
          <span
            className="min-w-6 text-center text-xl font-bold tabular-nums"
            aria-label={t('basket.count', { count: quantity })}
          >
            {quantity}
          </span>
        </>
      )}
      {form(quantity + 1, t('basket.more', { name }), <Plus aria-hidden="true" />, true)}
      <Dialog
        isOpen={state.problem === 'basket.other' && answered !== state}
        onOpenChange={(isOpen) => !isOpen && setAnswered(state)}
        title={t('basket.other')}
        text={t('basket.otherText')}
      >
        <ActionForm action={put} onDone={() => setAnswered(state)} className="flex justify-end">
          <input type="hidden" name="dish" value={dish} />
          <input type="hidden" name="quantity" value={1} />
          <input type="hidden" name="again" value="yes" />
          <SubmitButton onClick={() => setTimeout(() => setAnswered(state))}>{t('basket.otherYes')}</SubmitButton>
        </ActionForm>
      </Dialog>
      {state.problem && state.problem !== 'basket.other' && (
        <p role="alert" className="text-sm text-danger">
          {t(state.problem)}
        </p>
      )}
    </div>
  );
}
