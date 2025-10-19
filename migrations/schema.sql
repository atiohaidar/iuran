-- Database Schema for Iuran Management System

-- Users table (admin and members)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'member')),
    unique_token TEXT UNIQUE,
    balance REAL NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_token ON users(unique_token);
CREATE INDEX idx_users_role ON users(role);

-- Incomes table (pemasukan per user)
CREATE TABLE IF NOT EXISTS incomes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount REAL NOT NULL CHECK(amount > 0),
    description TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_incomes_user ON incomes(user_id);
CREATE INDEX idx_incomes_created ON incomes(created_at);

-- Expenses table (pengeluaran)
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL CHECK(amount > 0),
    description TEXT NOT NULL,
    proof_file_path TEXT,
    status TEXT NOT NULL CHECK(status IN ('draft', 'confirmed')) DEFAULT 'draft',
    created_by_user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    confirmed_at DATETIME,
    FOREIGN KEY (created_by_user_id) REFERENCES users(id)
);

CREATE INDEX idx_expenses_status ON expenses(status);
CREATE INDEX idx_expenses_created ON expenses(created_at);

-- Expense allocations (alokasi dana per user untuk setiap pengeluaran)
CREATE TABLE IF NOT EXISTS expense_allocations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expense_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    allocated_amount REAL NOT NULL CHECK(allocated_amount > 0),
    allocation_type TEXT NOT NULL CHECK(allocation_type IN ('manual', 'auto')),
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_allocations_expense ON expense_allocations(expense_id);
CREATE INDEX idx_allocations_user ON expense_allocations(user_id);

-- View for user transaction history (includes draft and confirmed)
CREATE VIEW IF NOT EXISTS user_transactions AS
SELECT 
    u.id as user_id,
    'income' as type,
    i.id as transaction_id,
    i.amount,
    i.description,
    i.created_at,
    NULL as expense_id,
    NULL as status
FROM users u
JOIN incomes i ON u.id = i.user_id

UNION ALL

SELECT 
    u.id as user_id,
    'expense' as type,
    ea.id as transaction_id,
    -ea.allocated_amount as amount,
    e.description,
    e.created_at,
    e.id as expense_id,
    e.status
FROM users u
JOIN expense_allocations ea ON u.id = ea.user_id
JOIN expenses e ON ea.expense_id = e.id;
