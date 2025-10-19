-- Migration: Update view to include draft expenses and add status column

-- Drop old view
DROP VIEW IF EXISTS user_transactions;

-- Create new view with status column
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
