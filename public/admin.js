function adminApp() {
    return {
        currentTab: 'users',
        users: [],
        incomes: [],
        expenses: [],
        showCreateUserModal: false,
        showCreateIncomeModal: false,
        showCreateExpenseModal: false,
        newUser: { name: '', role: 'member' },
        newIncome: { user_id: '', amount: 0, description: '' },
        newExpense: { 
            amount: 0, 
            description: '', 
            allocation_mode: 'auto',
            manual_allocations: []
        },
        
        init() {
            this.loadUsers();
            this.loadIncomes();
            this.loadExpenses();
        },
        
        async loadUsers() {
            try {
                const res = await fetch('/admin/users');
                this.users = await res.json();
            } catch (error) {
                console.error('Error loading users:', error);
                alert('Failed to load users');
            }
        },
        
        async loadIncomes() {
            try {
                const res = await fetch('/admin/incomes');
                this.incomes = await res.json();
            } catch (error) {
                console.error('Error loading incomes:', error);
            }
        },
        
        async loadExpenses() {
            try {
                const res = await fetch('/admin/expenses');
                this.expenses = await res.json();
            } catch (error) {
                console.error('Error loading expenses:', error);
            }
        },
        
        async createUser() {
            try {
                const res = await fetch('/admin/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.newUser)
                });
                
                if (res.ok) {
                    await this.loadUsers();
                    this.showCreateUserModal = false;
                    this.newUser = { name: '', role: 'member' };
                    alert('User created successfully!');
                } else {
                    const error = await res.json();
                    alert('Error: ' + (error.error || 'Failed to create user'));
                }
            } catch (error) {
                console.error('Error creating user:', error);
                alert('Failed to create user');
            }
        },
        
        async createIncome() {
            try {
                const res = await fetch('/admin/incomes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(this.newIncome)
                });
                
                if (res.ok) {
                    await this.loadIncomes();
                    await this.loadUsers();
                    this.showCreateIncomeModal = false;
                    this.newIncome = { user_id: '', amount: 0, description: '' };
                    alert('Income recorded successfully!');
                } else {
                    const error = await res.json();
                    alert('Error: ' + (error.error || 'Failed to record income'));
                }
            } catch (error) {
                console.error('Error creating income:', error);
                alert('Failed to record income');
            }
        },
        
        async createExpense() {
            try {
                const payload = {
                    amount: this.newExpense.amount,
                    description: this.newExpense.description,
                    allocation_mode: this.newExpense.allocation_mode
                };
                
                if (this.newExpense.allocation_mode === 'manual') {
                    payload.manual_allocations = this.newExpense.manual_allocations;
                }
                
                const res = await fetch('/admin/expenses/draft', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                
                if (res.ok) {
                    const result = await res.json();
                    await this.loadExpenses();
                    await this.loadUsers();
                    this.showCreateExpenseModal = false;
                    this.newExpense = { 
                        amount: 0, 
                        description: '', 
                        allocation_mode: 'auto',
                        manual_allocations: []
                    };
                    alert('Expense draft created! ID: ' + result.expense_id);
                } else {
                    const error = await res.json();
                    alert('Error: ' + (error.error || 'Failed to create expense'));
                }
            } catch (error) {
                console.error('Error creating expense:', error);
                alert('Failed to create expense');
            }
        },
        
        async confirmExpense(id) {
            if (!confirm('Confirm this expense? This action cannot be undone.')) return;
            
            try {
                const res = await fetch(`/admin/expenses/${id}/confirm`, {
                    method: 'POST'
                });
                
                if (res.ok) {
                    await this.loadExpenses();
                    await this.loadUsers();
                    alert('Expense confirmed!');
                } else {
                    const error = await res.json();
                    alert('Error: ' + (error.error || 'Failed to confirm expense'));
                }
            } catch (error) {
                console.error('Error confirming expense:', error);
                alert('Failed to confirm expense');
            }
        },
        
        async deleteExpense(id) {
            if (!confirm('Cancel this draft? Balance will be refunded.')) return;
            
            try {
                const res = await fetch(`/admin/expenses/${id}`, {
                    method: 'DELETE'
                });
                
                if (res.ok) {
                    await this.loadExpenses();
                    await this.loadUsers();
                    alert('Expense cancelled and balance refunded!');
                } else {
                    const error = await res.json();
                    alert('Error: ' + (error.error || 'Failed to delete expense'));
                }
            } catch (error) {
                console.error('Error deleting expense:', error);
                alert('Failed to delete expense');
            }
        },
        
        toggleUserAllocation(userId) {
            const index = this.newExpense.manual_allocations.findIndex(a => a.user_id === userId);
            if (index > -1) {
                this.newExpense.manual_allocations.splice(index, 1);
            } else {
                this.newExpense.manual_allocations.push({ user_id: userId, amount: 0 });
            }
        },
        
        isUserSelected(userId) {
            return this.newExpense.manual_allocations.some(a => a.user_id === userId);
        },
        
        updateAllocation(userId, amount) {
            const alloc = this.newExpense.manual_allocations.find(a => a.user_id === userId);
            if (alloc) {
                alloc.amount = parseFloat(amount) || 0;
            }
        },
        
        getUserName(userId) {
            const user = this.users.find(u => u.id === userId);
            return user ? user.name : 'Unknown';
        },
        
        formatCurrency(amount) {
            return new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
            }).format(amount);
        },
        
        formatDate(dateString) {
            return new Date(dateString).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        },
        
        copyToken(token) {
            navigator.clipboard.writeText(token);
            alert('Token copied to clipboard!');
        },
        
        async loadExpenseDetails(id) {
            try {
                const res = await fetch(`/admin/expenses/${id}`);
                const expense = await res.json();
                alert(JSON.stringify(expense, null, 2));
            } catch (error) {
                console.error('Error loading expense details:', error);
            }
        }
    }
}
