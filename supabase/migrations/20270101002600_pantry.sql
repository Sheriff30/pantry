-- Pantry, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists pantry;
grant usage on schema pantry to anon, authenticated, service_role;

-- Money is in cents everywhere.
create table pantry.kitchens (
  slug text primary key,
  position integer not null,
  name text not null,
  name_ar text not null,
  kind text not null check (kind in ('levant', 'pizza', 'noodles', 'egyptian', 'curry', 'bakery')),
  line text not null,
  line_ar text not null,
  color text not null,
  ink text not null,
  -- Minutes at the stove and on the bicycle.
  cook integer not null,
  ride integer not null,
  fee integer not null
);
create table pantry.dishes (
  id uuid primary key default gen_random_uuid(),
  kitchen text not null references pantry.kitchens (slug) on delete cascade,
  position integer not null,
  name text not null,
  name_ar text not null,
  text text not null,
  text_ar text not null,
  price integer not null check (price > 0),
  -- How its plate is drawn.
  look text not null,
  colors text[] not null,
  is_green boolean not null
);
create table pantry.basket (
  user_id uuid not null references auth.users (id) on delete cascade,
  dish_id uuid not null references pantry.dishes (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 20),
  added_at timestamptz not null default clock_timestamp(),
  primary key (user_id, dish_id)
);
create table pantry.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(left(replace(gen_random_uuid()::text, '-', ''), 6)),
  user_id uuid not null references auth.users (id) on delete cascade,
  kitchen text not null references pantry.kitchens (slug),
  name text not null check (char_length(name) between 1 and 80),
  address text not null check (char_length(address) between 1 and 200),
  note text not null default '' check (char_length(note) <= 300),
  food integer not null,
  fee integer not null,
  tip integer not null check (tip between 0 and 5000),
  cook integer not null,
  ride integer not null,
  placed_at timestamptz not null default clock_timestamp(),
  stars integer check (stars between 1 and 5)
);
-- What was ordered, at the price it had then.
create table pantry.lines (
  order_id uuid not null references pantry.orders (id) on delete cascade,
  dish_id uuid not null references pantry.dishes (id),
  price integer not null,
  quantity integer not null,
  primary key (order_id, dish_id)
);
create index dishes_kitchen_idx on pantry.dishes (kitchen);
create index basket_dish_idx on pantry.basket (dish_id);
create index orders_user_idx on pantry.orders (user_id);
create index orders_kitchen_idx on pantry.orders (kitchen);
create index lines_dish_idx on pantry.lines (dish_id);

alter table pantry.kitchens enable row level security;
alter table pantry.dishes enable row level security;
alter table pantry.basket enable row level security;
alter table pantry.orders enable row level security;
alter table pantry.lines enable row level security;
grant select on pantry.kitchens, pantry.dishes to anon, authenticated;
-- Baskets and orders change only through the functions below, which know the prices.
grant select on pantry.basket, pantry.orders, pantry.lines to authenticated;
grant all on all tables in schema pantry to service_role;
create policy "Anyone can walk down the street" on pantry.kitchens for select using (true);
create policy "Anyone can read the menus" on pantry.dishes for select using (true);
create policy "People see their basket" on pantry.basket for select to authenticated using (user_id = (select auth.uid()));
create policy "People see their orders" on pantry.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "People see what was in them" on pantry.lines for select to authenticated
  using (exists (select 1 from pantry.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- How many of a dish are in the basket. One bicycle goes to one kitchen: a dish from another starts the basket again, if that is wanted.
create function pantry.put(dish uuid, quantity integer, start_again boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  place text := (select d.kitchen from pantry.dishes d where d.id = dish);
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if put.quantity < 1 then
    delete from pantry.basket b where b.user_id = me and b.dish_id = dish;
    return;
  end if;
  if exists (select 1 from pantry.basket b join pantry.dishes d on d.id = b.dish_id where b.user_id = me and d.kitchen <> place) then
    if not start_again then raise exception 'other_kitchen' using errcode = 'P0001'; end if;
    delete from pantry.basket b where b.user_id = me;
  end if;
  insert into pantry.basket as b (user_id, dish_id, quantity) values (me, dish, least(put.quantity, 20))
  on conflict (user_id, dish_id) do update set quantity = excluded.quantity;
end $$;

-- Turns the basket into an order. The prices are the menu's, whatever the browser thought.
create function pantry.place(name text, address text, note text, tip integer) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  shop pantry.kitchens;
  food integer;
  made pantry.orders;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('pantry' || me::text));
  select sum(d.price * b.quantity) into food from pantry.basket b join pantry.dishes d on d.id = b.dish_id where b.user_id = me;
  if food is null then raise exception 'empty' using errcode = 'P0001'; end if;
  if food < 800 then raise exception 'too_little' using errcode = 'P0001'; end if;
  if (select count(*) from pantry.orders o where o.user_id = me and o.placed_at > now() - interval '1 hour') >= 10 then raise exception 'too_many' using errcode = 'P0001'; end if;
  select k.* into shop from pantry.basket b join pantry.dishes d on d.id = b.dish_id join pantry.kitchens k on k.slug = d.kitchen where b.user_id = me limit 1;
  insert into pantry.orders (user_id, kitchen, name, address, note, food, fee, tip, cook, ride)
  values (me, shop.slug, btrim(place.name), btrim(place.address), btrim(place.note), food, shop.fee, greatest(0, place.tip), shop.cook, shop.ride)
  returning * into made;
  insert into pantry.lines (order_id, dish_id, price, quantity)
  select made.id, d.id, d.price, b.quantity from pantry.basket b join pantry.dishes d on d.id = b.dish_id where b.user_id = me;
  delete from pantry.basket b where b.user_id = me;
  return made.code;
end $$;

-- The same again: what is still on the menu goes back in the basket.
create function pantry.again(order_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
begin
  if not exists (select 1 from pantry.orders o where o.code = order_code and o.user_id = me) then raise exception 'no_order' using errcode = 'P0001'; end if;
  delete from pantry.basket b where b.user_id = me;
  insert into pantry.basket (user_id, dish_id, quantity)
  select me, l.dish_id, l.quantity from pantry.lines l join pantry.orders o on o.id = l.order_id where o.code = order_code and o.user_id = me;
end $$;

create function pantry.rate(order_code text, stars integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  -- A minute on this street is six seconds: nobody rates what hasn't arrived.
  update pantry.orders o set stars = rate.stars
  where o.code = order_code and o.user_id = (select auth.uid()) and o.placed_at + (o.cook + o.ride) * interval '6 seconds' <= now() + interval '2 seconds';
  return found;
end $$;
revoke execute on all functions in schema pantry from public, anon, authenticated;
grant execute on function pantry.put(uuid, integer, boolean), pantry.place(text, text, text, integer), pantry.again(text), pantry.rate(text, integer) to authenticated;

insert into pantry.kitchens (slug, position, name, name_ar, kind, line, line_ar, color, ink, cook, ride, fee) values
  ('sami-and-sons', 1, 'Sami & Sons', 'سامي وأولاده', 'levant', 'Everything by hand, and always one falafel too many.', 'كله بالإيد، ودايمًا فيه فلافل زيادة.', '#1f7a4d', '#ffffff', 12, 6, 199),
  ('forno-ettore', 2, 'Forno Ettore', 'فورنو إيتوري', 'pizza', 'Ninety seconds in the oven. The dough took three days.', 'تسعين ثانية في الفرن. والعجينة خدت تلات أيام.', '#d9472b', '#ffffff', 15, 9, 249),
  ('noodle-number-9', 3, 'Noodle Number 9', 'نودلز رقم 9', 'noodles', 'There is no number 8. Don’t ask.', 'مفيش رقم 8. ما تسألش.', '#24308f', '#ffc22e', 10, 11, 299),
  ('koshari-corner', 4, 'Koshari Corner', 'كشري الناصية', 'egyptian', 'Rice, lentils, pasta, onions, and an argument about the sauce.', 'رز وعدس ومكرونة وبصل، وخناقة على الصلصة.', '#ffc22e', '#2b1a0c', 7, 4, 99),
  ('two-spoons', 5, 'Two Spoons', 'معلقتين', 'curry', 'Slow pots. Come hungry, or at least curious.', 'حلل على نار هادية. تعالى جعان، أو على الأقل فضولي.', '#e07a1f', '#ffffff', 14, 8, 229),
  ('early-loaf', 6, 'Early Loaf', 'رغيف بدري', 'bakery', 'Up at three so you don’t have to be.', 'صاحيين من تلاتة عشان إنت ما تصحاش.', '#e79ab0', '#2b1a0c', 6, 5, 149);
insert into pantry.dishes (kitchen, position, name, name_ar, text, text_ar, price, look, colors, is_green) values
  ('sami-and-sons', 1, 'Falafel plate', 'طبق فلافل', 'Six, crisp outside and green inside, with tahini and pickles.', 'ستة، مقرمشين من بره وخضر من جوه، ومعاهم طحينة ومخلل.', 950, 'balls', string_to_array('#7a5a22,#d9c48a,#6fa32b', ','), true),
  ('sami-and-sons', 2, 'Chicken shawarma', 'شاورما فراخ', 'Shaved thin, garlic sauce, flatbread still warm.', 'مقطّعة رفيع، وتومية، والعيش لسه سخن.', 1200, 'wrap', string_to_array('#c98a3c,#f6e7bf,#d9472b', ','), false),
  ('sami-and-sons', 3, 'Fattoush', 'فتوش', 'Torn bread, sumac, tomatoes that taste of tomato.', 'عيش مكسّر وسماق وطماطم طعمها طماطم.', 800, 'salad', string_to_array('#5b9a2b,#d9472b,#e9c46a', ','), true),
  ('sami-and-sons', 4, 'Lentil soup', 'شوربة عدس', 'Lemon at the end. That’s the whole secret.', 'ليمون في الآخر. هو ده السر كله.', 650, 'soup', string_to_array('#e0a030,#f7d98b,#5b8c1a', ','), true),
  ('sami-and-sons', 5, 'Mixed grill', 'مشكّل مشاوي', 'Kofta, chicken, lamb, and a grilled onion.', 'كفتة وفراخ وضاني وبصلة مشوية.', 1900, 'skewers', string_to_array('#7a3b1d,#c98a3c,#d9472b', ','), false),
  ('forno-ettore', 1, 'Margherita', 'مارجريتا', 'Tomato, mozzarella, basil, nothing to hide behind.', 'طماطم وموتزاريلا وريحان، ومفيش حاجة تستخبى وراها.', 1100, 'pizza', string_to_array('#d9472b,#fff3d6,#3f8f3a', ','), true),
  ('forno-ettore', 2, 'Mushroom and thyme', 'مشروم وزعتر', 'No tomato. You won’t miss it.', 'من غير طماطم. ومش هتوحشك.', 1350, 'pizza', string_to_array('#f1deb4,#8a6238,#5b8c1a', ','), true),
  ('forno-ettore', 3, 'Spicy beef', 'لحمة حارة', 'Beef sausage, chilli, honey on the crust.', 'سجق بقري وشطة، وعسل على الأطراف.', 1450, 'pizza', string_to_array('#c9381f,#8f2413,#ffc22e', ','), false),
  ('forno-ettore', 4, 'Rocket and lemon', 'جرجير وليمون', 'A salad to feel better about the pizza.', 'سلطة عشان ضميرك يرتاح من البيتزا.', 700, 'salad', string_to_array('#3f8f3a,#fff3d6,#ffc22e', ','), true),
  ('forno-ettore', 5, 'Tiramisu, no liquor', 'تيراميسو من غير كحول', 'Coffee, cream, and patience.', 'قهوة وكريمة وصبر.', 650, 'cake', string_to_array('#6b3f1d,#fff3d6,#3b2110', ','), true),
  ('noodle-number-9', 1, 'Sesame noodles', 'نودلز بالسمسم', 'Cold noodles, warm sauce, cucumber matchsticks.', 'نودلز باردة وصوص دافي وخيار عيدان.', 1050, 'noodles', string_to_array('#e6b85c,#5b8c1a,#d9472b', ','), true),
  ('noodle-number-9', 2, 'Beef noodle soup', 'شوربة نودلز باللحمة', 'Twelve hours of broth in twelve minutes.', 'مرقة اتناشر ساعة في اتناشر دقيقة.', 1400, 'noodles', string_to_array('#8a4a1d,#f3dda0,#5b8c1a', ','), false),
  ('noodle-number-9', 3, 'Steamed dumplings', 'دامبلنج على البخار', 'Eight, prawn and chive, folded by one person all day.', 'تمانية، جمبري وكرات، واحد بيطبّقهم طول اليوم.', 900, 'dumplings', string_to_array('#f3dcae,#b5713a,#5b8c1a', ','), false),
  ('noodle-number-9', 4, 'Smashed cucumber', 'خيار مدقوق', 'Garlic, vinegar, and a rolling pin.', 'توم وخل ونشّابة.', 550, 'salad', string_to_array('#7fb347,#d9472b,#f1f9da', ','), true),
  ('noodle-number-9', 5, 'Sweet sesame balls', 'كور سمسم حلوة', 'They puff up, then they’re gone.', 'بتنفخ، وبعدين تختفي.', 500, 'balls', string_to_array('#d99a3c,#f7e3b0,#7a3b1d', ','), true),
  ('koshari-corner', 1, 'Koshari, medium', 'كشري وسط', 'The one everybody means.', 'اللي الكل يقصده.', 600, 'rice', string_to_array('#8a5a22,#d9472b,#3b2110', ','), true),
  ('koshari-corner', 2, 'Koshari, for sharing', 'كشري للشلة', 'Feeds three, or one who has had a day.', 'يكفّي تلاتة، أو واحد يومه كان طويل.', 1300, 'rice', string_to_array('#8a5a22,#d9472b,#ffc22e', ','), true),
  ('koshari-corner', 3, 'Stuffed vine leaves', 'ورق عنب', 'A plate of thirty, rolled as thin as a pencil.', 'طبق تلاتين، ملفوف قد القلم.', 950, 'rolls', string_to_array('#4f7a24,#7fa347,#fff3d6', ','), true),
  ('koshari-corner', 4, 'Lemon and garlic dressing', 'دقة', 'Bottled, because people asked.', 'في إزازة، عشان الناس طلبت.', 200, 'soup', string_to_array('#e8dc7a,#f7f2c0,#5b8c1a', ','), true),
  ('koshari-corner', 5, 'Rice pudding', 'رز بلبن', 'Cold, with nuts. Ends the argument.', 'ساقع ومكسرات. وبينهي الخناقة.', 400, 'soup', string_to_array('#fffaf0,#c98a3c,#7fa347', ','), true),
  ('two-spoons', 1, 'Butter chicken', 'بتر تشيكن', 'Mild, silky, and the reason for the bread.', 'خفيف وناعم، وهو سبب وجود العيش.', 1350, 'curry', string_to_array('#e07a1f,#fff3d6,#5b8c1a', ','), false),
  ('two-spoons', 2, 'Chickpea masala', 'ماسالا حمص', 'Tomato, ginger, a green chilli if you’re brave.', 'طماطم وزنجبيل، وقرن شطة لو قلبك جامد.', 1000, 'curry', string_to_array('#b5441a,#e6c06a,#5b8c1a', ','), true),
  ('two-spoons', 3, 'Spinach and paneer', 'سبانخ وبانير', 'Greener than it has any right to be.', 'أخضر أكتر من اللازم.', 1150, 'curry', string_to_array('#3f7a2b,#fffaf0,#e07a1f', ','), true),
  ('two-spoons', 4, 'Lamb biryani', 'برياني ضاني', 'Sealed with dough and opened at your table.', 'مقفول بعجينة، وبيتفتح على ترابيزتك.', 1600, 'rice', string_to_array('#e6a32b,#7a3b1d,#5b8c1a', ','), false),
  ('two-spoons', 5, 'Garlic naan', 'نان بالتوم', 'Order one more than you think.', 'اطلب واحد زيادة عن اللي في بالك.', 350, 'bread', string_to_array('#e9c98a,#b9792f,#5b8c1a', ','), true),
  ('early-loaf', 1, 'Cinnamon knot', 'قرفة معقودة', 'Tied, not rolled. It matters.', 'معقودة مش ملفوفة. وده بيفرق.', 400, 'rolls', string_to_array('#b9792f,#e9c98a,#6b3f1d', ','), true),
  ('early-loaf', 2, 'Egg and herb roll', 'ساندوتش بيض وأعشاب', 'Soft egg, soft roll, sharp pickle.', 'بيض طري وعيش طري ومخلل حامي.', 700, 'wrap', string_to_array('#ffc22e,#e9c98a,#5b8c1a', ','), true),
  ('early-loaf', 3, 'Plum cake, a slice', 'حتة كيكة برقوق', 'Still a little warm in the middle.', 'لسه دافية شوية من النص.', 500, 'cake', string_to_array('#7a2850,#e9c98a,#fff3d6', ','), true),
  ('early-loaf', 4, 'Seeded loaf', 'رغيف بالبذور', 'Whole. Bring your own knife.', 'كامل. وهات السكينة من عندك.', 650, 'bread', string_to_array('#8a5a22,#d9b06a,#3b2110', ','), true),
  ('early-loaf', 5, 'Tomato focaccia', 'فوكاتشا طماطم', 'Dimpled by thumb.', 'متنغّشة بالصباع.', 550, 'bread', string_to_array('#e6b85c,#d9472b,#5b8c1a', ','), true);
