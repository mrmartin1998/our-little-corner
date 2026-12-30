create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  avatar_path text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our Little Corner' check (char_length(name) between 1 and 80),
  created_by uuid not null unique references auth.users(id) on delete restrict,
  cover_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.space_members (
  space_id uuid not null references public.spaces(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (space_id, user_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  purpose text not null check (purpose in ('story', 'join')),
  version integer not null default 0 check (version >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'revoked')),
  title text not null default 'A little project has a question' check (char_length(title) between 1 and 100),
  intro text not null default '' check (char_length(intro) <= 1500),
  final_question text not null default 'Will you be my girlfriend?' check (char_length(final_question) between 1 and 200),
  yes_message text not null default '' check (char_length(yes_message) <= 800),
  talk_message text not null default '' check (char_length(talk_message) <= 800),
  not_now_message text not null default '' check (char_length(not_now_message) <= 800),
  token_hash text unique,
  intended_email_hash text check (intended_email_hash is null or intended_email_hash ~ '^[a-f0-9]{64}$'),
  pin_hash text,
  pin_protected boolean generated always as (pin_hash is not null) stored,
  pin_attempts integer not null default 0 check (pin_attempts between 0 and 5),
  pin_window_started_at timestamptz,
  pin_locked_until timestamptz,
  expires_at timestamptz,
  redeemed_at timestamptz,
  redeemed_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint invitation_token_shape check (token_hash is null or token_hash ~ '^[a-f0-9]{64}$')
);

create unique index invitations_one_story_draft_per_space
  on public.invitations (space_id) where purpose = 'story' and status = 'draft';
create unique index invitations_one_active_story_per_space
  on public.invitations (space_id) where purpose = 'story' and status = 'published';
create unique index invitations_one_active_join_per_space
  on public.invitations (space_id) where purpose = 'join' and status = 'published';
create index invitations_space_purpose_idx on public.invitations (space_id, purpose, status);
create index invitations_expiry_idx on public.invitations (expires_at) where status = 'published';

create table public.invitation_chapters (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  sort_order smallint not null check (sort_order between 0 and 11),
  chapter_type text not null default 'story' check (chapter_type in ('story', 'memory', 'reveal')),
  title text not null check (char_length(title) between 1 and 100),
  body text not null default '' check (char_length(body) <= 4000),
  note text check (note is null or char_length(note) <= 300),
  media_path text,
  updated_at timestamptz not null default now(),
  unique (invitation_id, sort_order)
);

create table public.story_sessions (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index story_sessions_expiry_idx on public.story_sessions (expires_at);

create table public.join_attempts (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  expected_email_hash text not null check (expected_email_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz
);
create index join_attempts_expiry_idx on public.join_attempts (expires_at);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  setting text not null check (setting in ('indoor', 'outdoor', 'either')),
  budget_band text not null check (budget_band in ('free', 'low', 'moderate', 'higher')),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 1 and 1440),
  mood text[] not null default '{}',
  supplies text not null default '' check (char_length(supplies) <= 1000),
  enabled boolean not null default true,
  source_template_id text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index activities_space_enabled_idx on public.activities (space_id, enabled);

create table public.activity_favorites (
  activity_id uuid not null references public.activities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (activity_id, user_id)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  activity_id uuid references public.activities(id) on delete set null,
  recipe_id uuid,
  title text not null check (char_length(title) between 1 and 160),
  scheduled_at timestamptz,
  all_day_date date,
  location text check (location is null or char_length(location) <= 500),
  notes text not null default '' check (char_length(notes) <= 4000),
  budget_estimate numeric(10, 2) check (budget_estimate is null or budget_estimate >= 0),
  status text not null default 'idea' check (status in ('idea', 'planned', 'done', 'cancelled')),
  created_by uuid not null references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint plans_single_schedule check (scheduled_at is null or all_day_date is null)
);
create index plans_space_schedule_idx on public.plans (space_id, scheduled_at) where status <> 'cancelled';
create index plans_space_all_day_idx on public.plans (space_id, all_day_date) where status <> 'cancelled';

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  plan_id uuid references public.plans(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  caption text not null default '' check (char_length(caption) <= 5000),
  memory_date date,
  created_by uuid not null references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index memories_space_date_idx on public.memories (space_id, memory_date desc nulls last);

create table public.memory_media (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  storage_path text not null unique,
  alt_text text check (alt_text is null or char_length(alt_text) <= 300),
  sort_order smallint not null default 0 check (sort_order >= 0),
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  source_url text check (source_url is null or char_length(source_url) <= 2000),
  steps text[] not null default '{}',
  servings integer check (servings is null or servings between 1 and 100),
  prep_minutes integer check (prep_minutes is null or prep_minutes between 0 and 2880),
  cook_minutes integer check (cook_minutes is null or cook_minutes between 0 and 2880),
  notes text not null default '' check (char_length(notes) <= 4000),
  status text not null default 'to_try' check (status in ('to_try', 'tried', 'favorite')),
  image_path text,
  created_by uuid not null references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index recipes_space_status_idx on public.recipes (space_id, status, title);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  quantity_text text not null default '' check (char_length(quantity_text) <= 120),
  sort_order smallint not null default 0 check (sort_order >= 0)
);
alter table public.plans
  add constraint plans_recipe_id_fkey foreign key (recipe_id) references public.recipes(id) on delete set null;
create index recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id, sort_order);

create table public.bucket_items (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('home', 'food', 'outdoors', 'travel', 'learning', 'other')),
  notes text not null default '' check (char_length(notes) <= 2000),
  priority smallint check (priority is null or priority between 1 and 5),
  status text not null default 'want_to_do' check (status in ('want_to_do', 'planned', 'done')),
  plan_id uuid references public.plans(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index bucket_items_space_status_idx on public.bucket_items (space_id, status, priority);

create table public.game_prompts (
  id uuid primary key default gen_random_uuid(),
  space_id uuid references public.spaces(id) on delete cascade,
  game_type text not null check (game_type in ('would_you_rather', 'get_to_know_you', 'how_well_do_you_know_me', 'who_is_more_likely_to', 'two_truths_and_a_lie', 'mini_challenge')),
  category text not null check (category in ('funny', 'light', 'thoughtful', 'relationship', 'childhood', 'preferences', 'future_dreams')),
  prompt_text text not null check (char_length(prompt_text) between 1 and 500),
  enabled boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index game_prompts_global_unique_idx on public.game_prompts (game_type, prompt_text) where space_id is null;
create unique index game_prompts_space_unique_idx on public.game_prompts (space_id, game_type, prompt_text) where space_id is not null;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger spaces_touch_updated_at before update on public.spaces for each row execute function public.touch_updated_at();
create trigger invitations_touch_updated_at before update on public.invitations for each row execute function public.touch_updated_at();
create trigger activities_touch_updated_at before update on public.activities for each row execute function public.touch_updated_at();
create trigger plans_touch_updated_at before update on public.plans for each row execute function public.touch_updated_at();
create trigger memories_touch_updated_at before update on public.memories for each row execute function public.touch_updated_at();
create trigger recipes_touch_updated_at before update on public.recipes for each row execute function public.touch_updated_at();
create trigger bucket_items_touch_updated_at before update on public.bucket_items for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_space_member(p_space_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.space_members member
    where member.space_id = p_space_id
      and member.user_id = auth.uid()
  );
$$;

create or replace function public.is_space_owner(p_space_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.space_members member
    where member.space_id = p_space_id
      and member.user_id = auth.uid()
      and member.role = 'owner'
  );
$$;

create or replace function public.enforce_space_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform 1 from public.spaces where id = new.space_id for update;
  select count(*) into v_count from public.space_members where space_id = new.space_id;
  if v_count >= 2 then
    raise exception 'This shared space already has two members';
  end if;
  if exists (select 1 from public.space_members where user_id = new.user_id and space_id <> new.space_id) then
    raise exception 'This account already belongs to a shared space';
  end if;
  return new;
end;
$$;

create trigger space_members_limit_before_insert
  before insert on public.space_members
  for each row execute function public.enforce_space_member_limit();

create or replace function public.bootstrap_owner_space(p_name text default 'Our Little Corner')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_name text := nullif(btrim(p_name), '');
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if v_name is null or char_length(v_name) > 80 then
    raise exception 'Choose a name up to 80 characters';
  end if;

  select id into v_space_id from public.spaces where created_by = v_user_id;
  if v_space_id is not null then
    return v_space_id;
  end if;
  if exists (select 1 from public.spaces) then
    raise exception 'This installation already has its private space';
  end if;
  if exists (select 1 from public.space_members where user_id = v_user_id) then
    raise exception 'This account already belongs to a shared space';
  end if;

  insert into public.spaces (name, created_by) values (v_name, v_user_id) returning id into v_space_id;
  insert into public.space_members (space_id, user_id, role) values (v_space_id, v_user_id, 'owner');

  insert into public.activities
    (space_id, title, description, setting, budget_band, duration_minutes, mood, supplies, created_by, source_template_id)
  values
    (v_space_id, 'Blind chocolate or snack tasting', 'Pick a few small treats, hide the labels, and guess what each one is.', 'indoor', 'low', 45, array['playful'], 'A few snacks and something to cover the labels.', v_user_id, 'blind-tasting'),
    (v_space_id, 'Indoor picnic and a movie', 'Make a blanket spot on the floor and choose a film neither of you has seen.', 'indoor', 'low', 120, array['relaxed'], 'A blanket and whatever you like to snack on.', v_user_id, 'indoor-picnic'),
    (v_space_id, 'Cook a recipe neither of you has tried', 'Choose a recipe together and make it your evening project.', 'indoor', 'moderate', 100, array['playful', 'romantic'], 'Ingredients from the recipe.', v_user_id, 'new-recipe'),
    (v_space_id, 'Blind drawing challenge', 'Draw the same silly prompt without looking at the page, then compare.', 'indoor', 'free', 30, array['playful'], 'Paper and pens.', v_user_id, 'blind-drawing'),
    (v_space_id, 'Build a blanket fort', 'Build a cozy corner, bring snacks, and spend a little time there.', 'indoor', 'free', 60, array['relaxed', 'playful'], 'Blankets and cushions.', v_user_id, 'blanket-fort'),
    (v_space_id, 'Make homemade pizzas and rate them', 'Try different toppings and give each creation a very serious review.', 'indoor', 'moderate', 90, array['playful'], 'Pizza bases or dough, toppings, and a rating sheet.', v_user_id, 'pizza-ratings'),
    (v_space_id, 'Board game or trivia tournament', 'Pick a short game and play a tiny best-of-three tournament.', 'indoor', 'free', 60, array['playful'], 'A board game or a few trivia questions.', v_user_id, 'game-tournament'),
    (v_space_id, 'Exchange playlists privately', 'Make a short playlist each and share the stories behind a few picks.', 'indoor', 'free', 45, array['thoughtful', 'relaxed'], 'A way to play your own music.', v_user_id, 'playlist-exchange'),
    (v_space_id, 'Recreate a favorite childhood meal', 'Make a meal that reminds one of you of being younger.', 'indoor', 'low', 90, array['thoughtful'], 'Ingredients for the meal you choose.', v_user_id, 'childhood-meal'),
    (v_space_id, 'Try a new restaurant', 'Choose somewhere new and make the evening about trying a new place.', 'outdoor', 'higher', 120, array['romantic', 'adventurous'], 'A reservation if needed.', v_user_id, 'new-restaurant'),
    (v_space_id, 'Coffee and a bookstore', 'Pick a drink, browse a bookshop, and each choose a book for the other.', 'outdoor', 'moderate', 90, array['relaxed'], 'A nearby café and bookstore.', v_user_id, 'coffee-bookstore'),
    (v_space_id, 'Museum or exhibition', 'Find an exhibition you both feel curious about and compare favorite pieces.', 'outdoor', 'moderate', 120, array['thoughtful', 'adventurous'], 'Tickets if the venue requires them.', v_user_id, 'museum'),
    (v_space_id, 'Evening walk with hot drinks', 'Take a short walk and bring something warm to sip.', 'outdoor', 'low', 45, array['relaxed', 'romantic'], 'Hot drinks and weather-appropriate layers.', v_user_id, 'walk-hot-drinks'),
    (v_space_id, 'Visit a local market', 'Wander a market and find one small thing to bring home or taste.', 'outdoor', 'moderate', 90, array['adventurous'], 'A little spending money if you want to buy something.', v_user_id, 'local-market'),
    (v_space_id, 'Discover a new town', 'Choose a nearby place you have not explored and make a slow afternoon of it.', 'outdoor', 'moderate', 180, array['adventurous'], 'A route and any travel tickets.', v_user_id, 'new-town'),
    (v_space_id, 'Indoor climbing or mini golf', 'Try a low-stakes activity and make up a friendly challenge.', 'either', 'moderate', 90, array['playful', 'adventurous'], 'Check what the venue provides.', v_user_id, 'climbing-mini-golf'),
    (v_space_id, 'Take a cooking class', 'Learn one new thing in a class you can attend together.', 'either', 'higher', 150, array['adventurous', 'thoughtful'], 'A class booking if you choose one.', v_user_id, 'cooking-class'),
    (v_space_id, 'Thrift-store outfit challenge', 'Set a small budget and find a playful outfit for each other to try on.', 'outdoor', 'low', 75, array['playful'], 'A budget you both agree on.', v_user_id, 'thrift-outfit'),
    (v_space_id, 'Make a shared photo album', 'Choose a handful of photos you both want to keep together and add captions.', 'indoor', 'free', 45, array['thoughtful'], 'Only photos you both want to share.', v_user_id, 'shared-photo-album'),
    (v_space_id, 'Make a rainy-day question jar', 'Write light questions on scraps of paper and take turns drawing one.', 'indoor', 'free', 40, array['thoughtful', 'playful'], 'Paper and pens.', v_user_id, 'question-jar');

  return v_space_id;
end;
$$;

create or replace function public.save_story_draft(p_story jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_invitation_id uuid;
  v_chapter_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if jsonb_typeof(p_story) <> 'object' then
    raise exception 'Invalid story';
  end if;
  v_chapter_count := jsonb_array_length(coalesce(p_story -> 'chapters', '[]'::jsonb));
  if v_chapter_count > 12 then
    raise exception 'A story can have at most 12 chapters';
  end if;

  select space.id into v_space_id
  from public.spaces space
  where space.created_by = v_user_id
  for update;
  if v_space_id is null or not public.is_space_owner(v_space_id) then
    raise exception 'Owner access required';
  end if;

  select invitation.id into v_invitation_id
  from public.invitations invitation
  where invitation.space_id = v_space_id
    and invitation.purpose = 'story'
    and invitation.status = 'draft'
  for update;

  if v_invitation_id is null then
    insert into public.invitations
      (space_id, purpose, status, title, intro, final_question, yes_message, talk_message, not_now_message, created_by)
    values
      (v_space_id, 'story', 'draft', p_story ->> 'title', p_story ->> 'intro', p_story ->> 'finalQuestion',
       p_story ->> 'yesMessage', p_story ->> 'talkMessage', p_story ->> 'notNowMessage', v_user_id)
    returning id into v_invitation_id;
  else
    update public.invitations
    set title = p_story ->> 'title',
        intro = p_story ->> 'intro',
        final_question = p_story ->> 'finalQuestion',
        yes_message = p_story ->> 'yesMessage',
        talk_message = p_story ->> 'talkMessage',
        not_now_message = p_story ->> 'notNowMessage'
    where id = v_invitation_id;
  end if;

  delete from public.invitation_chapters where invitation_id = v_invitation_id;
  insert into public.invitation_chapters (invitation_id, sort_order, chapter_type, title, body, note)
  select v_invitation_id,
         chapter.sort_order,
         coalesce(chapter.chapter_type, 'story'),
         chapter.title,
         coalesce(chapter.body, ''),
         chapter.note
  from jsonb_to_recordset(coalesce(p_story -> 'chapters', '[]'::jsonb)) as chapter(
    sort_order smallint,
    chapter_type text,
    title text,
    body text,
    note text
  );

  return v_invitation_id;
end;
$$;

create or replace function public.publish_story_invitation(
  p_token_hash text,
  p_expires_at timestamptz,
  p_pin text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_draft public.invitations%rowtype;
  v_published_id uuid;
  v_version integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid invitation token';
  end if;
  if p_expires_at <= now() or p_expires_at > now() + interval '90 days' then
    raise exception 'Choose an expiration within the next 90 days';
  end if;
  if p_pin is not null and char_length(p_pin) between 1 and 3 then
    raise exception 'PIN must contain at least four characters';
  end if;
  if p_pin is not null and char_length(p_pin) > 32 then
    raise exception 'PIN is too long';
  end if;

  select space.id into v_space_id
  from public.spaces space
  where space.created_by = v_user_id
  for update;
  if v_space_id is null or not public.is_space_owner(v_space_id) then
    raise exception 'Owner access required';
  end if;

  select * into v_draft
  from public.invitations invitation
  where invitation.space_id = v_space_id
    and invitation.purpose = 'story'
    and invitation.status = 'draft'
  for update;
  if v_draft.id is null then
    raise exception 'Save the draft before publishing';
  end if;

  update public.invitations
  set status = 'revoked', revoked_at = now()
  where space_id = v_space_id
    and purpose = 'story'
    and status = 'published';

  select coalesce(max(version), 0) + 1 into v_version
  from public.invitations
  where space_id = v_space_id and purpose = 'story';

  insert into public.invitations (
    space_id, purpose, version, status, title, intro, final_question,
    yes_message, talk_message, not_now_message, token_hash, pin_hash,
    expires_at, published_at, created_by
  ) values (
    v_space_id, 'story', v_version, 'published', v_draft.title, v_draft.intro, v_draft.final_question,
    v_draft.yes_message, v_draft.talk_message, v_draft.not_now_message, p_token_hash,
    case when nullif(p_pin, '') is null then null else extensions.crypt(p_pin, extensions.gen_salt('bf', 12)) end,
    p_expires_at, now(), v_user_id
  ) returning id into v_published_id;

  insert into public.invitation_chapters (invitation_id, sort_order, chapter_type, title, body, note, media_path)
  select v_published_id, chapter.sort_order, chapter.chapter_type, chapter.title, chapter.body, chapter.note, chapter.media_path
  from public.invitation_chapters chapter
  where chapter.invitation_id = v_draft.id
  order by chapter.sort_order;

  return v_published_id;
end;
$$;

create or replace function public.revoke_story_invitation()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_count integer;
begin
  if v_user_id is null then return false; end if;
  select id into v_space_id from public.spaces where created_by = v_user_id;
  if v_space_id is null or not public.is_space_owner(v_space_id) then return false; end if;

  update public.invitations
  set status = 'revoked', revoked_at = now()
  where space_id = v_space_id and purpose = 'story' and status = 'published';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

create or replace function public.inspect_story_invitation(p_token_hash text)
returns table (available boolean, pin_required boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select true, invitation.pin_hash is not null
  from public.invitations invitation
  where p_token_hash ~ '^[a-f0-9]{64}$'
    and invitation.token_hash = p_token_hash
    and invitation.purpose = 'story'
    and invitation.status = 'published'
    and invitation.revoked_at is null
    and invitation.expires_at > now()
  limit 1;
$$;

create or replace function public.create_story_session(p_token_hash text, p_pin text default null)
returns table (result text, session_token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation public.invitations%rowtype;
  v_session_token text;
  v_attempts integer;
  v_window timestamptz;
begin
  if p_token_hash !~ '^[a-f0-9]{64}$' then
    return query select 'invalid'::text, null::text;
    return;
  end if;

  select * into v_invitation
  from public.invitations invitation
  where invitation.token_hash = p_token_hash
    and invitation.purpose = 'story'
    and invitation.status = 'published'
    and invitation.revoked_at is null
    and invitation.expires_at > now()
  for update;

  if v_invitation.id is null then
    return query select 'invalid'::text, null::text;
    return;
  end if;

  if v_invitation.pin_hash is not null then
    if v_invitation.pin_locked_until is not null and v_invitation.pin_locked_until > now() then
      return query select 'locked'::text, null::text;
      return;
    end if;
    if p_pin is null or p_pin = '' then
      return query select 'pin_required'::text, null::text;
      return;
    end if;

    v_window := v_invitation.pin_window_started_at;
    v_attempts := case when v_window is null or v_window < now() - interval '15 minutes' then 0 else v_invitation.pin_attempts end;
    if extensions.crypt(p_pin, v_invitation.pin_hash) <> v_invitation.pin_hash then
      v_attempts := v_attempts + 1;
      update public.invitations
      set pin_attempts = least(v_attempts, 5),
          pin_window_started_at = case when v_window is null or v_window < now() - interval '15 minutes' then now() else v_window end,
          pin_locked_until = case when v_attempts >= 5 then now() + interval '15 minutes' else null end
      where id = v_invitation.id;
      return query select 'invalid_pin'::text, null::text;
      return;
    end if;
    update public.invitations
    set pin_attempts = 0, pin_window_started_at = null, pin_locked_until = null
    where id = v_invitation.id;
  end if;

  v_session_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.story_sessions (token_hash, invitation_id, expires_at)
  values (
    encode(extensions.digest(convert_to(v_session_token, 'UTF8'), 'sha256'), 'hex'),
    v_invitation.id,
    least(v_invitation.expires_at, now() + interval '15 minutes')
  );
  return query select 'authorized'::text, v_session_token;
end;
$$;

create or replace function public.read_story_invitation(p_session_hash text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'title', invitation.title,
    'intro', invitation.intro,
    'finalQuestion', invitation.final_question,
    'yesMessage', invitation.yes_message,
    'talkMessage', invitation.talk_message,
    'notNowMessage', invitation.not_now_message,
    'chapters', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', chapter.id,
        'title', chapter.title,
        'body', chapter.body,
        'note', chapter.note,
        'type', chapter.chapter_type
      ) order by chapter.sort_order)
      from public.invitation_chapters chapter
      where chapter.invitation_id = invitation.id
    ), '[]'::jsonb)
  )
  from public.story_sessions session
  join public.invitations invitation on invitation.id = session.invitation_id
  where p_session_hash ~ '^[a-f0-9]{64}$'
    and session.token_hash = p_session_hash
    and session.expires_at > now()
    and invitation.status = 'published'
    and invitation.revoked_at is null
    and invitation.expires_at > now()
  limit 1;
$$;

create or replace function public.create_join_invitation(
  p_token_hash text,
  p_expires_at timestamptz,
  p_intended_email text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_invitation_id uuid;
  v_version integer;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then raise exception 'Invalid invitation token'; end if;
  if p_expires_at is null or p_expires_at <= now() or p_expires_at > now() + interval '90 days' then raise exception 'Invalid expiration'; end if;
  if p_intended_email is not null and (char_length(p_intended_email) > 254 or position('@' in p_intended_email) < 2) then
    raise exception 'Invalid email address';
  end if;

  select id into v_space_id from public.spaces where created_by = v_user_id for update;
  if v_space_id is null or not public.is_space_owner(v_space_id) then raise exception 'Owner access required'; end if;

  update public.invitations
  set status = 'revoked', revoked_at = now()
  where space_id = v_space_id and purpose = 'join' and status = 'published';

  select coalesce(max(version), 0) + 1 into v_version
  from public.invitations where space_id = v_space_id and purpose = 'join';

  insert into public.invitations (space_id, purpose, version, status, token_hash, intended_email_hash, expires_at, published_at, created_by)
  values (
    v_space_id,
    'join',
    v_version,
    'published',
    p_token_hash,
    case
      when nullif(btrim(p_intended_email), '') is null then null
      else encode(extensions.digest(convert_to(lower(btrim(p_intended_email)), 'UTF8'), 'sha256'), 'hex')
    end,
    p_expires_at,
    now(),
    v_user_id
  )
  returning id into v_invitation_id;
  return v_invitation_id;
end;
$$;

create or replace function public.inspect_join_invitation(p_token_hash text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.invitations invitation
    where p_token_hash ~ '^[a-f0-9]{64}$'
      and invitation.token_hash = p_token_hash
      and invitation.purpose = 'join'
      and invitation.status = 'published'
      and invitation.revoked_at is null
      and invitation.redeemed_at is null
      and invitation.expires_at > now()
  );
$$;

create or replace function public.revoke_join_invitation()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_space_id uuid;
  v_count integer;
begin
  if v_user_id is null then return false; end if;
  select id into v_space_id from public.spaces where created_by = v_user_id;
  if v_space_id is null or not public.is_space_owner(v_space_id) then return false; end if;

  update public.invitations
  set status = 'revoked', revoked_at = now()
  where space_id = v_space_id and purpose = 'join' and status = 'published';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

create or replace function public.create_join_attempt(p_token_hash text, p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation public.invitations%rowtype;
  v_email text := lower(btrim(p_email));
begin
  if p_token_hash is null or p_email is null
    or p_token_hash !~ '^[a-f0-9]{64}$'
    or position('@' in v_email) < 2
  then
    return false;
  end if;
  select * into v_invitation
  from public.invitations invitation
  where invitation.token_hash = p_token_hash
    and invitation.purpose = 'join'
    and invitation.status = 'published'
    and invitation.revoked_at is null
    and invitation.redeemed_at is null
    and invitation.expires_at > now()
  for update;
  if v_invitation.id is null then return false; end if;
  if v_invitation.intended_email_hash is not null
    and v_invitation.intended_email_hash <> encode(extensions.digest(convert_to(v_email, 'UTF8'), 'sha256'), 'hex')
  then
    return false;
  end if;

  if (select count(*) from public.join_attempts attempt where attempt.invitation_id = v_invitation.id and attempt.created_at > now() - interval '1 hour') >= 5 then
    return false;
  end if;

  insert into public.join_attempts (invitation_id, expected_email_hash, expires_at)
  values (
    v_invitation.id,
    encode(extensions.digest(convert_to(v_email, 'UTF8'), 'sha256'), 'hex'),
    least(v_invitation.expires_at, now() + interval '20 minutes')
  );
  return found;
end;
$$;

create or replace function public.redeem_join_attempt()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_attempt public.join_attempts%rowtype;
  v_invitation public.invitations%rowtype;
  v_email text;
  v_email_confirmed_at timestamptz;
begin
  if v_user_id is null then return false; end if;

  select lower(auth_user.email), auth_user.email_confirmed_at
  into v_email, v_email_confirmed_at
  from auth.users auth_user
  where auth_user.id = v_user_id;
  if v_email is null or v_email_confirmed_at is null then return false; end if;

  select * into v_attempt
  from public.join_attempts attempt
  where attempt.expected_email_hash = encode(extensions.digest(convert_to(v_email, 'UTF8'), 'sha256'), 'hex')
    and attempt.redeemed_at is null
    and attempt.expires_at > now()
  order by attempt.created_at desc
  limit 1
  for update;
  if v_attempt.id is null then return false; end if;

  select * into v_invitation
  from public.invitations invitation
  where invitation.id = v_attempt.invitation_id
  for update;
  if v_invitation.id is null
    or v_invitation.purpose <> 'join'
    or v_invitation.status <> 'published'
    or v_invitation.revoked_at is not null
    or v_invitation.redeemed_at is not null
    or v_invitation.expires_at <= now()
    or (v_invitation.intended_email_hash is not null and v_invitation.intended_email_hash <> encode(extensions.digest(convert_to(v_email, 'UTF8'), 'sha256'), 'hex'))
  then
    return false;
  end if;

  insert into public.space_members (space_id, user_id, role)
  values (v_invitation.space_id, v_user_id, 'member');

  update public.invitations
  set status = 'revoked', revoked_at = now(), redeemed_at = now(), redeemed_by = v_user_id
  where id = v_invitation.id;
  update public.join_attempts set redeemed_at = now() where id = v_attempt.id;
  return true;
exception
  when unique_violation or check_violation then
    return false;
end;
$$;

create or replace function public.seed_game_prompts()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.game_prompts (space_id, game_type, category, prompt_text) values
    (null, 'would_you_rather', 'funny', 'Would you rather have to narrate everything you do for a day or sing every sentence for a day?'),
    (null, 'would_you_rather', 'funny', 'Would you rather be followed by a tiny parade or have a personal theme song play when you enter a room?'),
    (null, 'would_you_rather', 'funny', 'Would you rather only be able to whisper or only be able to speak like a dramatic stage actor for a day?'),
    (null, 'would_you_rather', 'preferences', 'Would you rather let me choose your dinner for a week or your outfits for a week?'),
    (null, 'would_you_rather', 'light', 'Would you rather spend a rainy day building a blanket fort or making an unnecessarily elaborate snack board?'),
    (null, 'would_you_rather', 'funny', 'Would you rather have a very polite goose as a roommate or a tiny horse as a coworker?'),
    (null, 'would_you_rather', 'future_dreams', 'Would you rather learn to bake one perfect dessert or make one excellent pasta dish?'),
    (null, 'would_you_rather', 'funny', 'Would you rather have to wear a cape to every grocery store or bring a tiny bell to every meeting?'),
    (null, 'would_you_rather', 'childhood', 'Would you rather revisit one favorite childhood game or taste one favorite childhood snack again?'),
    (null, 'would_you_rather', 'preferences', 'Would you rather plan a day down to the details or decide what to do as you go?'),
    (null, 'would_you_rather', 'light', 'Would you rather take a scenic train ride or rent a little cabin for a weekend?'),
    (null, 'would_you_rather', 'funny', 'Would you rather have an entrance theme or a victory dance for completing chores?'),
    (null, 'would_you_rather', 'thoughtful', 'Would you rather master a practical skill together or make something purely for fun?'),
    (null, 'would_you_rather', 'funny', 'Would you rather be in charge of naming every neighborhood cat or every local pigeon?'),
    (null, 'would_you_rather', 'future_dreams', 'Would you rather plan a tiny spontaneous trip or a relaxed stay-at-home weekend?'),

    (null, 'get_to_know_you', 'funny', 'If we opened a ridiculous little business together, what would we sell?'),
    (null, 'get_to_know_you', 'childhood', 'What childhood snack would you make me try first?'),
    (null, 'get_to_know_you', 'thoughtful', 'What small gesture can make an ordinary day better for you?'),
    (null, 'get_to_know_you', 'preferences', 'What would your ideal rainy Sunday look like?'),
    (null, 'get_to_know_you', 'future_dreams', 'What is something you would love for us to learn together?'),
    (null, 'get_to_know_you', 'funny', 'What completely unimportant topic could you give a five-minute presentation about?'),
    (null, 'get_to_know_you', 'light', 'What is your favorite kind of breakfast when nobody is in a hurry?'),
    (null, 'get_to_know_you', 'childhood', 'What game did you love playing when you were younger?'),
    (null, 'get_to_know_you', 'thoughtful', 'What place helps you feel most at ease?'),
    (null, 'get_to_know_you', 'preferences', 'Do you prefer a planned surprise or choosing something together?'),
    (null, 'get_to_know_you', 'funny', 'Which animal do you think would be the worst at keeping a secret?'),
    (null, 'get_to_know_you', 'future_dreams', 'What is one small thing you would like to make more time for?'),
    (null, 'get_to_know_you', 'light', 'What is a song that reliably improves your mood?'),
    (null, 'get_to_know_you', 'thoughtful', 'What is a compliment you still remember?'),
    (null, 'get_to_know_you', 'preferences', 'Would you rather spend a free afternoon outside or tucked in at home?'),

    (null, 'how_well_do_you_know_me', 'preferences', 'Which meal would I happily eat more than once in a week?'),
    (null, 'how_well_do_you_know_me', 'funny', 'What silly thing would I probably buy if I had a little extra spending money?'),
    (null, 'how_well_do_you_know_me', 'childhood', 'Which school subject do you think I liked most?'),
    (null, 'how_well_do_you_know_me', 'thoughtful', 'What kind of day helps me feel recharged?'),
    (null, 'how_well_do_you_know_me', 'preferences', 'Would I rather choose the restaurant or let someone else surprise me?'),
    (null, 'how_well_do_you_know_me', 'funny', 'What minor inconvenience would make me deliver a dramatic speech?'),
    (null, 'how_well_do_you_know_me', 'future_dreams', 'What hobby do you think I would try if I had a free weekend to learn it?'),
    (null, 'how_well_do_you_know_me', 'light', 'What is my most likely comfort drink on a cold day?'),
    (null, 'how_well_do_you_know_me', 'childhood', 'Which cartoon or book character might I have wanted to be as a kid?'),
    (null, 'how_well_do_you_know_me', 'thoughtful', 'What kind of support do I usually appreciate when I am stressed?'),
    (null, 'how_well_do_you_know_me', 'preferences', 'Would I rather have a quiet night in or a lively evening out?'),
    (null, 'how_well_do_you_know_me', 'funny', 'If I had to wear one costume for a whole day, what would I choose?'),
    (null, 'how_well_do_you_know_me', 'future_dreams', 'What place would I be curious to visit someday?'),
    (null, 'how_well_do_you_know_me', 'light', 'What snack do you think I would reach for during a film?'),
    (null, 'how_well_do_you_know_me', 'thoughtful', 'What is one thing that usually makes me feel appreciated?')
  on conflict (game_type, prompt_text) where space_id is null do nothing;
end;
$$;

select public.seed_game_prompts();
drop function public.seed_game_prompts();

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.space_members enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_chapters enable row level security;
alter table public.story_sessions enable row level security;
alter table public.join_attempts enable row level security;
alter table public.activities enable row level security;
alter table public.activity_favorites enable row level security;
alter table public.plans enable row level security;
alter table public.memories enable row level security;
alter table public.memory_media enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.bucket_items enable row level security;
alter table public.game_prompts enable row level security;

create policy profiles_read_shared on public.profiles for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.space_members own_member
      join public.space_members other_member on other_member.space_id = own_member.space_id
      where own_member.user_id = auth.uid() and other_member.user_id = profiles.user_id
    )
  );
create policy profiles_update_self on public.profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy spaces_read_members on public.spaces for select to authenticated using (public.is_space_member(id));
create policy spaces_update_members on public.spaces for update to authenticated using (public.is_space_member(id)) with check (public.is_space_member(id));

create policy space_members_read_members on public.space_members for select to authenticated using (public.is_space_member(space_id));

create policy invitations_read_owner on public.invitations for select to authenticated using (public.is_space_owner(space_id));
create policy invitation_chapters_read_owner on public.invitation_chapters for select to authenticated
  using (exists (select 1 from public.invitations invitation where invitation.id = invitation_id and public.is_space_owner(invitation.space_id)));

create policy activities_read_members on public.activities for select to authenticated using (public.is_space_member(space_id));
create policy activities_insert_members on public.activities for insert to authenticated
  with check (public.is_space_member(space_id) and created_by = auth.uid());
create policy activities_update_members on public.activities for update to authenticated
  using (public.is_space_member(space_id)) with check (public.is_space_member(space_id));
create policy activities_delete_members on public.activities for delete to authenticated using (public.is_space_member(space_id));

create policy activity_favorites_read_self on public.activity_favorites for select to authenticated
  using (user_id = auth.uid() and exists (select 1 from public.activities activity where activity.id = activity_id and public.is_space_member(activity.space_id)));
create policy activity_favorites_insert_self on public.activity_favorites for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.activities activity where activity.id = activity_id and public.is_space_member(activity.space_id)));
create policy activity_favorites_delete_self on public.activity_favorites for delete to authenticated using (user_id = auth.uid());

create policy plans_read_members on public.plans for select to authenticated using (public.is_space_member(space_id));
create policy plans_insert_members on public.plans for insert to authenticated with check (public.is_space_member(space_id) and created_by = auth.uid());
create policy plans_update_members on public.plans for update to authenticated using (public.is_space_member(space_id)) with check (public.is_space_member(space_id));
create policy plans_delete_members on public.plans for delete to authenticated using (public.is_space_member(space_id));

create policy memories_read_members on public.memories for select to authenticated using (public.is_space_member(space_id));
create policy memories_insert_members on public.memories for insert to authenticated with check (public.is_space_member(space_id) and created_by = auth.uid());
create policy memories_update_author on public.memories for update to authenticated using (created_by = auth.uid() and public.is_space_member(space_id)) with check (created_by = auth.uid() and public.is_space_member(space_id));
create policy memories_delete_author on public.memories for delete to authenticated using (created_by = auth.uid() and public.is_space_member(space_id));

create policy memory_media_read_members on public.memory_media for select to authenticated
  using (exists (select 1 from public.memories memory where memory.id = memory_id and public.is_space_member(memory.space_id)));
create policy memory_media_insert_members on public.memory_media for insert to authenticated
  with check (uploaded_by = auth.uid() and exists (select 1 from public.memories memory where memory.id = memory_id and public.is_space_member(memory.space_id)));
create policy memory_media_delete_author on public.memory_media for delete to authenticated using (uploaded_by = auth.uid());

create policy recipes_read_members on public.recipes for select to authenticated using (public.is_space_member(space_id));
create policy recipes_insert_members on public.recipes for insert to authenticated with check (public.is_space_member(space_id) and created_by = auth.uid());
create policy recipes_update_members on public.recipes for update to authenticated using (public.is_space_member(space_id)) with check (public.is_space_member(space_id));
create policy recipes_delete_members on public.recipes for delete to authenticated using (public.is_space_member(space_id));

create policy recipe_ingredients_read_members on public.recipe_ingredients for select to authenticated
  using (exists (select 1 from public.recipes recipe where recipe.id = recipe_id and public.is_space_member(recipe.space_id)));
create policy recipe_ingredients_insert_members on public.recipe_ingredients for insert to authenticated
  with check (exists (select 1 from public.recipes recipe where recipe.id = recipe_id and public.is_space_member(recipe.space_id)));
create policy recipe_ingredients_update_members on public.recipe_ingredients for update to authenticated
  using (exists (select 1 from public.recipes recipe where recipe.id = recipe_id and public.is_space_member(recipe.space_id)))
  with check (exists (select 1 from public.recipes recipe where recipe.id = recipe_id and public.is_space_member(recipe.space_id)));
create policy recipe_ingredients_delete_members on public.recipe_ingredients for delete to authenticated
  using (exists (select 1 from public.recipes recipe where recipe.id = recipe_id and public.is_space_member(recipe.space_id)));

create policy bucket_items_read_members on public.bucket_items for select to authenticated using (public.is_space_member(space_id));
create policy bucket_items_insert_members on public.bucket_items for insert to authenticated with check (public.is_space_member(space_id) and created_by = auth.uid());
create policy bucket_items_update_members on public.bucket_items for update to authenticated using (public.is_space_member(space_id)) with check (public.is_space_member(space_id));
create policy bucket_items_delete_members on public.bucket_items for delete to authenticated using (public.is_space_member(space_id));

create policy game_prompts_read_member_or_global on public.game_prompts for select to authenticated
  using (
    (space_id is null and exists (select 1 from public.space_members membership where membership.user_id = auth.uid()))
    or (space_id is not null and public.is_space_member(space_id))
  );
create policy game_prompts_insert_space_members on public.game_prompts for insert to authenticated
  with check (space_id is not null and public.is_space_member(space_id) and created_by = auth.uid());
create policy game_prompts_update_space_members on public.game_prompts for update to authenticated
  using (space_id is not null and public.is_space_member(space_id))
  with check (space_id is not null and public.is_space_member(space_id));
create policy game_prompts_delete_space_members on public.game_prompts for delete to authenticated
  using (space_id is not null and public.is_space_member(space_id));

create or replace function public.is_storage_member(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.space_members membership
    where membership.user_id = auth.uid()
      and membership.space_id::text = (storage.foldername(p_object_name))[1]
  );
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('couple-private', 'couple-private', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = false, file_size_limit = 8388608, allowed_mime_types = excluded.allowed_mime_types;

create policy couple_private_read_members on storage.objects for select to authenticated
  using (bucket_id = 'couple-private' and public.is_storage_member(name));
create policy couple_private_insert_members on storage.objects for insert to authenticated
  with check (bucket_id = 'couple-private' and public.is_storage_member(name));
create policy couple_private_update_uploader on storage.objects for update to authenticated
  using (bucket_id = 'couple-private' and public.is_storage_member(name) and owner_id = auth.uid()::text)
  with check (bucket_id = 'couple-private' and public.is_storage_member(name) and owner_id = auth.uid()::text);
create policy couple_private_delete_uploader on storage.objects for delete to authenticated
  using (bucket_id = 'couple-private' and public.is_storage_member(name) and owner_id = auth.uid()::text);

revoke all on public.profiles, public.spaces, public.space_members, public.invitations, public.invitation_chapters,
  public.story_sessions, public.join_attempts, public.activities, public.activity_favorites, public.plans,
  public.memories, public.memory_media, public.recipes, public.recipe_ingredients, public.bucket_items, public.game_prompts
from anon, authenticated;

grant select, update (display_name, avatar_path, preferences) on public.profiles to authenticated;
grant select on public.spaces, public.space_members, public.invitation_chapters to authenticated;
grant select (id, space_id, purpose, version, status, title, intro, final_question, yes_message, talk_message, not_now_message, pin_protected, expires_at, redeemed_at, published_at, revoked_at, created_by, created_at, updated_at) on public.invitations to authenticated;
grant update (name, cover_path) on public.spaces to authenticated;
grant select, insert, update, delete on public.activities to authenticated;
grant select, insert, delete on public.activity_favorites to authenticated;
grant select, insert, update, delete on public.plans to authenticated;
grant select, insert, update, delete on public.memories to authenticated;
grant select, insert, delete on public.memory_media to authenticated;
grant select, insert, update, delete on public.recipes to authenticated;
grant select, insert, update, delete on public.recipe_ingredients to authenticated;
grant select, insert, update, delete on public.bucket_items to authenticated;
grant select, insert, update, delete on public.game_prompts to authenticated;

revoke all on function public.is_space_member(uuid) from public, anon;
revoke all on function public.is_space_owner(uuid) from public, anon;
revoke all on function public.enforce_space_member_limit() from public, anon, authenticated;
revoke all on function public.bootstrap_owner_space(text) from public, anon;
revoke all on function public.save_story_draft(jsonb) from public, anon;
revoke all on function public.publish_story_invitation(text, timestamptz, text) from public, anon;
revoke all on function public.revoke_story_invitation() from public, anon;
revoke all on function public.inspect_story_invitation(text) from public;
revoke all on function public.create_story_session(text, text) from public;
revoke all on function public.read_story_invitation(text) from public;
revoke all on function public.create_join_invitation(text, timestamptz, text) from public, anon;
revoke all on function public.revoke_join_invitation() from public, anon;
revoke all on function public.inspect_join_invitation(text) from public;
revoke all on function public.create_join_attempt(text, text) from public;
revoke all on function public.redeem_join_attempt() from public, anon;
revoke all on function public.is_storage_member(text) from public, anon;

grant execute on function public.is_space_member(uuid) to authenticated;
grant execute on function public.is_space_owner(uuid) to authenticated;
grant execute on function public.bootstrap_owner_space(text) to authenticated;
grant execute on function public.save_story_draft(jsonb) to authenticated;
grant execute on function public.publish_story_invitation(text, timestamptz, text) to authenticated;
grant execute on function public.revoke_story_invitation() to authenticated;
grant execute on function public.inspect_story_invitation(text) to anon, authenticated;
grant execute on function public.create_story_session(text, text) to anon, authenticated;
grant execute on function public.read_story_invitation(text) to anon, authenticated;
grant execute on function public.create_join_invitation(text, timestamptz, text) to authenticated;
grant execute on function public.revoke_join_invitation() to authenticated;
grant execute on function public.inspect_join_invitation(text) to anon, authenticated;
grant execute on function public.create_join_attempt(text, text) to anon, authenticated;
grant execute on function public.redeem_join_attempt() to authenticated;
grant execute on function public.is_storage_member(text) to authenticated;
