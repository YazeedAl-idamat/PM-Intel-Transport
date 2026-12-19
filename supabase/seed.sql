-- Illustrative academic demo records. Coordinates and departures are sample values.
-- Safe to rerun on the dedicated Intel Transport Asia project.
do $$
declare
 b1 uuid; b2 uuid; r1 uuid; r2 uuid;
 s1 uuid; s2 uuid; s3 uuid; s4 uuid; s5 uuid; s6 uuid;
begin
 insert into public.buses(bus_number,capacity) values ('DEMO-07',24),('DEMO-12',20)
 on conflict(bus_number) do nothing;
 select id into b1 from public.buses where bus_number='DEMO-07';
 select id into b2 from public.buses where bus_number='DEMO-12';
 insert into public.stops(id,name,latitude,longitude) values
 ('10000000-0000-0000-0000-000000000001','Demo - Main Gate',31.9824,35.8706),
 ('10000000-0000-0000-0000-000000000002','Demo - Library',31.9829,35.8695),
 ('10000000-0000-0000-0000-000000000003','Demo - Engineering',31.9840,35.8691),
 ('10000000-0000-0000-0000-000000000004','Demo - North Gate',31.9851,35.8695),
 ('10000000-0000-0000-0000-000000000005','Demo - Science',31.9818,35.8696),
 ('10000000-0000-0000-0000-000000000006','Demo - South Gate',31.9805,35.8707)
 on conflict(id) do nothing;
 s1 := '10000000-0000-0000-0000-000000000001';
 s2 := '10000000-0000-0000-0000-000000000002';
 s3 := '10000000-0000-0000-0000-000000000003';
 s4 := '10000000-0000-0000-0000-000000000004';
 s5 := '10000000-0000-0000-0000-000000000005';
 s6 := '10000000-0000-0000-0000-000000000006';
 insert into public.routes(name) values ('Demo - North Route'),('Demo - South Route')
 on conflict(name) do nothing;
 select id into r1 from public.routes where name='Demo - North Route';
 select id into r2 from public.routes where name='Demo - South Route';
 insert into public.route_stops(route_id,stop_id,stop_order) values
 (r1,s1,0),(r1,s2,1),(r1,s3,2),(r1,s4,3),(r2,s1,0),(r2,s5,1),(r2,s6,2)
 on conflict do nothing;
 insert into public.trips(id,route_id,bus_id,departure_at,status) values
 ('20000000-0000-0000-0000-000000000001',r1,b1,now()+interval '1 day','planned'),
 ('20000000-0000-0000-0000-000000000002',r2,b2,now()+interval '1 day 30 minutes','planned')
 on conflict(id) do nothing;
end $$;
