-- выполнить ОДИН раз: настройка виньетки
insert into pages (id, body) values ('vignette', '45') on conflict (id) do nothing;
