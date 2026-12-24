create table profiles(id uuid primary key references auth.users on delete cascade, login_id text unique not null, full_name text not null, role text not null check(role in('admin','teacher','student')), active boolean not null default true, must_change boolean not null default false);
create table academic_years(id serial primary key, name text unique, is_current boolean default false);
create table classes(id serial primary key, year_id int not null references academic_years, grade int not null check(grade between 1 and 3), section text not null, unique(year_id,grade,section));
create table enrolments(student_id uuid references profiles, class_id int references classes, roll_no int, primary key(student_id,class_id));
create table subjects(id serial primary key, name text unique, main_color text, tint_color text, icon text);
create table teacher_assignments(id serial primary key, teacher_id uuid not null references profiles, class_id int not null references classes, subject_id int not null references subjects, unique(teacher_id,class_id,subject_id));
create table behaviour_records(id serial primary key, student_id uuid not null references profiles, class_id int not null references classes, subject_id int not null references subjects, note text not null, type text not null default 'positive', published boolean not null default false, created_by uuid default auth.uid(), created_at timestamptz default now());
create table activity_records(id serial primary key, student_id uuid not null references profiles, activity text not null, achievement text, date date default current_date, published boolean not null default false, created_by uuid default auth.uid());
create table attendance(student_id uuid references profiles, class_id int not null references classes, date date, present boolean not null, primary key(student_id,date));
create table homework(id serial primary key, class_id int not null references classes, subject_id int not null references subjects, title text not null, due date, created_by uuid default auth.uid());
create table marks(id serial primary key, student_id uuid not null references profiles, class_id int not null references classes, subject_id int not null references subjects, test text not null, score numeric not null check(score>=0), max numeric not null default 20 check(max>0), published boolean not null default false, unique(student_id,subject_id,test), check(score<=max));

create function my_role() returns text language sql stable security definer set search_path=public as $$select role from profiles where id=auth.uid() and active$$;
create function teaches(c int,s int) returns boolean language sql stable security definer set search_path=public as $$select my_role()='teacher' and exists(select 1 from teacher_assignments where teacher_id=auth.uid() and class_id=c and (s is null or subject_id=s))$$;
create function in_class(st uuid,c int) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from enrolments where student_id=st and class_id=c)$$;
create function my_student(st uuid) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from enrolments e where e.student_id=st and teaches(e.class_id,null))$$;

do $$ declare t text; begin
 foreach t in array array['profiles','academic_years','classes','enrolments','subjects','teacher_assignments','behaviour_records','activity_records','attendance','homework','marks'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy admin_all on %I for all to authenticated using(my_role()=''admin'') with check(my_role()=''admin'')',t);
 end loop; end $$;

create policy r on profiles for select to authenticated using(id=auth.uid() or my_student(id));
create policy r on academic_years for select to authenticated using(my_role() is not null);
create policy r on classes for select to authenticated using(my_role() is not null);
create policy r on subjects for select to authenticated using(my_role() is not null);
create policy r on enrolments for select to authenticated using((student_id=auth.uid() and my_role()='student') or teaches(class_id,null));
create policy r on teacher_assignments for select to authenticated using(teacher_id=auth.uid() and my_role()='teacher');

create policy tr on behaviour_records for select to authenticated using(teaches(class_id,subject_id));
create policy ti on behaviour_records for insert to authenticated with check(teaches(class_id,subject_id) and in_class(student_id,class_id) and not published and created_by=auth.uid());
create policy sr on behaviour_records for select to authenticated using(student_id=auth.uid() and published and my_role()='student');
create policy tr on activity_records for select to authenticated using(my_student(student_id));
create policy sr on activity_records for select to authenticated using(student_id=auth.uid() and published and my_role()='student');
create policy t on attendance for all to authenticated using(teaches(class_id,null)) with check(teaches(class_id,null) and in_class(student_id,class_id));
create policy sr on attendance for select to authenticated using(student_id=auth.uid() and my_role()='student');
create policy t on homework for all to authenticated using(teaches(class_id,subject_id)) with check(teaches(class_id,subject_id));
create policy sr on homework for select to authenticated using(my_role()='student' and in_class(auth.uid(),class_id));
create policy tr on marks for select to authenticated using(teaches(class_id,subject_id));
create policy ti on marks for insert to authenticated with check(teaches(class_id,subject_id) and in_class(student_id,class_id) and not published);
create policy tu on marks for update to authenticated using(teaches(class_id,subject_id) and not published) with check(teaches(class_id,subject_id) and in_class(student_id,class_id) and not published);
create policy sr on marks for select to authenticated using(student_id=auth.uid() and published and my_role()='student');

create sequence login_seq;
create function next_login(r text) returns text language sql security definer set search_path=public as $$select (case r when 'teacher' then 'TCH-' else 'STU-' end)||lpad(nextval('login_seq')::text,4,'0')$$;
revoke execute on function next_login(text) from public,anon,authenticated;
create function password_changed() returns void language sql security definer set search_path=public as $$update profiles set must_change=false where id=auth.uid()$$;
grant select,insert,update,delete on all tables in schema public to authenticated,service_role;
grant usage on all sequences in schema public to authenticated,service_role;
grant execute on function next_login(text) to service_role;

insert into academic_years(name,is_current) values('2026-27',true);
insert into classes(year_id,grade,section) values(1,1,'A'),(1,2,'A'),(1,3,'A');
insert into subjects(name,main_color,tint_color,icon) values('English','#1D4ED8','#DBEAFE','📖'),('Hindi','#C2410C','#FFEDD5','अ'),('Maths','#6D28D9','#EDE9FE','🧮'),('Computing','#0E7490','#CFFAFE','🖥️'),('Science','#15803D','#DCFCE7','🧪'),('Art','#BE185D','#FCE7F3','🎨'),('Wellness','#A16207','#FEF9C3','💚'),('French','#B91C1C','#FEE2E2','💬');
