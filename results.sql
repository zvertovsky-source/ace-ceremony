-- выполнить ОДИН раз: порядок участников и закрытие голосования
alter table people add column position int;
update people set position = id;

create function is_closed() returns boolean
language sql security definer set search_path = public stable
as $$ select now() >= max(ends_at) from settings $$;

create function set_voting(is_open boolean) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not is_admin() then raise exception 'нет прав'; end if;
  update settings set ends_at = case when is_open then 'infinity'::timestamptz else now() end where true;
end $$;

-- статистику видит только админ
create or replace function get_results() returns table (nominee_id bigint, total bigint)
language sql security definer set search_path = public stable
as $$
  select v.nominee_id, count(*) from votes v
  where is_admin() and now() >= (select max(s.ends_at) from settings s)
  group by v.nominee_id
$$;

grant execute on function is_closed() to anon, authenticated;
grant execute on function set_voting(boolean), get_results() to authenticated;
