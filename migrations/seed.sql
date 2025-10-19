-- Seed data for testing

-- Insert admin user
INSERT INTO users (name, role, unique_token, balance) VALUES 
('Admin User', 'admin', NULL, 0);

-- Insert member users with initial balance
INSERT INTO users (name, role, unique_token, balance) VALUES 
('Andi', 'member', 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 100000),
('Budi', 'member', 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e', 150000),
('Citra', 'member', 'c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f', 50000),
('Dewi', 'member', 'd4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a', 200000);

-- Insert some sample incomes
INSERT INTO incomes (user_id, amount, description) VALUES 
(2, 100000, 'Iuran bulan Januari'),
(3, 150000, 'Iuran bulan Januari'),
(4, 50000, 'Iuran bulan Januari'),
(5, 200000, 'Iuran bulan Januari');
