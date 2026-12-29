'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const FAILED = { problem: 'errors.connection' };
const PROBLEMS: Record<string, string> = {
  empty: 'errors.empty',
  too_little: 'errors.tooLittle',
  too_many: 'errors.tooMany',
  other_kitchen: 'basket.other',
};
const langOf = (form: FormData) => {
  const lang = form.get('lang');
  return typeof lang === 'string' && isLang(lang) ? lang : DEFAULT_LANG;
};

export const put: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ dish: z.uuid(), quantity: z.coerce.number().int().min(0).max(20) }), form);
  if (!data) return FAILED;
  await ensureUser();
  const { error } = await (await supabase()).rpc('put', { ...data, start_again: form.get('again') === 'yes' });
  if (error) return { problem: PROBLEMS[error.message] ?? 'errors.connection' };
  refresh();
  return {};
};

export const place: FormAction = async (_state, form) => {
  const schema = z.object({
    name: z.string().trim().min(1, 'errors.required').max(80, 'errors.long'),
    address: z.string().trim().min(1, 'errors.required').max(200, 'errors.long'),
    note: z.string().trim().max(300, 'errors.long'),
    tip: z.coerce.number().int().min(0).max(5000),
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  await ensureUser();
  const { data: code, error } = await (await supabase()).rpc('place', data);
  if (error) return { problem: PROBLEMS[error.message] ?? 'errors.connection', values: typedIn(form) };
  revalidatePath('/', 'layout');
  redirect(to(langOf(form), `/orders/${code}`));
};

export const again: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ order: z.string() }), form);
  if (!data) return FAILED;
  const { error } = await (await supabase()).rpc('again', { order_code: data.order });
  if (error) return FAILED;
  revalidatePath('/', 'layout');
  redirect(to(langOf(form), '/basket'));
};

export const rate: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ order: z.string(), stars: z.coerce.number().int().min(1).max(5) }), form);
  if (!data) return FAILED;
  const { data: isDone, error } = await (await supabase()).rpc('rate', { order_code: data.order, stars: data.stars });
  if (error || !isDone) return FAILED;
  refresh();
  return { done: 'order.rated' };
};
