-- Clear old seed data first
truncate table tasks restart identity cascade;
truncate table projects restart identity cascade;
truncate table leads restart identity cascade;

-- Insert realistic projects
insert into projects 
(name, status, risk_level, completion, 
 priority, manager, deadline, budget, spent)
values
('Project Alpha',  'active', 'high',   65, 
 'critical', 'Rohan S',  '2026-06-15', 85000,  62000),
('Project Beta',   'active', 'low',    82, 
 'high',     'Priya K',  '2026-06-30', 120000, 98000),
('Project Gamma',  'active', 'medium', 48, 
 'medium',   'Arjun M',  '2026-07-10', 65000,  31000),
('Project Delta',  'active', 'low',    71, 
 'high',     'Sneha R',  '2026-07-20', 95000,  67000),
('Project Epsilon','active', 'low',    55, 
 'medium',   'Kiran V',  '2026-08-01', 45000,  24000);

-- Insert realistic tasks
insert into tasks
(title, status, priority, assigned_to, due_date)
values
('Fix QA bottleneck in Alpha pipeline',
 'in_progress','critical','Rohan S',
 now() + interval '2 days'),
('Patch Gateway API security vulnerability',
 'todo','critical','Arjun M',
 now() + interval '1 day'),
('Complete Beta module unit testing',
 'review','high','Priya K',
 now() + interval '4 days'),
('Update Global DB connection pooling',
 'in_progress','high','Kiran V',
 now() + interval '3 days'),
('Prepare Q3 client demo presentation',
 'todo','medium','Sneha R',
 now() + interval '6 days'),
('Code review for Delta payment module',
 'review','high','Rohan S',
 now() + interval '5 days'),
('Write API documentation for Epsilon',
 'todo','low','Priya K',
 now() + interval '10 days'),
('Deploy Beta hotfix to staging',
 'done','high','Arjun M',
 now() - interval '1 day'),
('Resolve Alpha team merge conflicts',
 'done','medium','Kiran V',
 now() - interval '2 days'),
('Setup monitoring alerts for Neural Net 7',
 'in_progress','high','Sneha R',
 now() + interval '3 days');

-- Insert realistic leads
insert into leads
(company_name, contact_email, status, 
 score, estimated_value, notes)
values
('Acme Corp',    
 'john.smith@acmecorp.com',   
 'hot',  92, 85000,
 'Very interested, demo scheduled next week'),
('Global Tech',  
 'sarah.j@globaltech.io',     
 'warm', 78, 52000,
 'Sent proposal, awaiting feedback'),
('Stark Industries', 
 'pepper@starkindustries.com', 
 'cold', 45, 23000,
 'Initial contact made, needs follow-up'),
('Wayne Enterprises',
 'bruce@wayneenterprises.com',
 'hot',  88, 120000,
 'High value, in final negotiation'),
('Umbrella Corp', 
 'sales@umbrellacorp.net',    
 'warm', 61, 38000,
 'Interested in enterprise plan');
