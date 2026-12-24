-- First create the user admin@school.invalid in Authentication > Users (auto-confirm), then run:
insert into profiles(id,login_id,full_name,role) select id,'ADMIN','Coordinator','admin' from auth.users where email='admin@school.invalid';
