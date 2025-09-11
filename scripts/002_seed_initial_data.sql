-- Insert common skills
INSERT INTO public.skills (name, category, description) VALUES
-- Technical Skills
('JavaScript', 'Programming', 'Popular programming language for web development'),
('Python', 'Programming', 'Versatile programming language for data science and web development'),
('React', 'Frontend', 'JavaScript library for building user interfaces'),
('Node.js', 'Backend', 'JavaScript runtime for server-side development'),
('SQL', 'Database', 'Language for managing relational databases'),
('Git', 'Tools', 'Version control system for tracking code changes'),
('Docker', 'DevOps', 'Containerization platform for application deployment'),
('AWS', 'Cloud', 'Amazon Web Services cloud computing platform'),
('Machine Learning', 'AI/ML', 'Algorithms that learn from data to make predictions'),
('Data Analysis', 'Analytics', 'Process of examining data to draw conclusions'),

-- Soft Skills
('Communication', 'Soft Skills', 'Ability to convey information effectively'),
('Leadership', 'Soft Skills', 'Ability to guide and motivate teams'),
('Problem Solving', 'Soft Skills', 'Ability to find solutions to complex issues'),
('Project Management', 'Management', 'Planning and executing projects successfully'),
('Teamwork', 'Soft Skills', 'Ability to work effectively with others'),

-- Design Skills
('UI/UX Design', 'Design', 'User interface and experience design'),
('Figma', 'Design Tools', 'Collaborative design and prototyping tool'),
('Adobe Creative Suite', 'Design Tools', 'Professional design software suite')

ON CONFLICT (name) DO NOTHING;

-- Insert sample career paths
INSERT INTO public.career_paths (title, description, required_skills, recommended_courses, salary_range, growth_potential) VALUES
(
  'Full Stack Developer',
  'Develops both frontend and backend components of web applications',
  ARRAY['JavaScript', 'React', 'Node.js', 'SQL', 'Git'],
  '{"coursera": ["Full Stack Web Development", "React Specialization"], "udemy": ["Complete Web Developer Course", "Node.js Developer Course"]}'::jsonb,
  '{"min": 70000, "max": 120000, "currency": "USD"}'::jsonb,
  4
),
(
  'Data Scientist',
  'Analyzes complex data to help organizations make informed decisions',
  ARRAY['Python', 'Machine Learning', 'Data Analysis', 'SQL'],
  '{"coursera": ["Data Science Specialization", "Machine Learning Course"], "edx": ["Introduction to Data Science", "Python for Data Science"]}'::jsonb,
  '{"min": 80000, "max": 140000, "currency": "USD"}'::jsonb,
  5
),
(
  'Product Manager',
  'Guides the development and strategy of products from conception to launch',
  ARRAY['Project Management', 'Communication', 'Leadership', 'Problem Solving'],
  '{"coursera": ["Product Management Fundamentals", "Agile Development"], "udemy": ["Product Management Masterclass"]}'::jsonb,
  '{"min": 90000, "max": 150000, "currency": "USD"}'::jsonb,
  4
),
(
  'UX Designer',
  'Creates user-centered designs for digital products and services',
  ARRAY['UI/UX Design', 'Figma', 'Problem Solving', 'Communication'],
  '{"coursera": ["UX Design Specialization", "Interaction Design"], "udemy": ["Complete UX/UI Design Course"]}'::jsonb,
  '{"min": 65000, "max": 110000, "currency": "USD"}'::jsonb,
  4
),
(
  'DevOps Engineer',
  'Bridges development and operations to improve deployment and infrastructure',
  ARRAY['Docker', 'AWS', 'Git', 'Python', 'Problem Solving'],
  '{"coursera": ["DevOps Specialization", "Cloud Computing"], "udemy": ["Docker and Kubernetes Course", "AWS Certified Solutions Architect"]}'::jsonb,
  '{"min": 85000, "max": 130000, "currency": "USD"}'::jsonb,
  5
);
