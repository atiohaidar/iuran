// Frontend routes - Serve HTML pages
import { Hono } from 'hono';
import type { Env } from '../types';
import { html } from 'hono/html';

const frontend = new Hono<{ Bindings: Env }>();

// Home page - redirect to admin for now
frontend.get('/', (c) => {
  return c.redirect('/admin');
});

// Admin dashboard
frontend.get('/admin', (c) => {
  return c.html(html`
<!DOCTYPE html>
<html lang="id" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - Iuran Manager</title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        dark: { bg: '#222222', ui: '#494949', element: '#525252', border: '#656565', text: '#AAAAAA', accent: '#BFFF00' },
                        light: { bg: '#FFFFFF', ui: '#F5F5F5', element: '#E5E5E5', border: '#D4D4D4', text: '#333333', accent: '#8FCC00' }
                    },
                    fontFamily: {
                        heading: ['Poppins', 'sans-serif'],
                        body: ['Inter', 'sans-serif'],
                        code: ['Fira Code', 'monospace']
                    }
                }
            }
        }
    </script>
    <style>
        body { font-family: 'Inter', sans-serif; }
        h1, h2, h3, h4, h5, h6 { font-family: 'Poppins', sans-serif; }
    </style>
</head>
<body class="bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text min-h-screen" x-data="adminApp()">
    <nav class="bg-light-ui dark:bg-dark-ui border-b border-light-border dark:border-dark-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center space-x-8">
                    <h1 class="text-2xl font-bold text-light-accent dark:text-dark-accent font-heading">💰 Iuran Manager</h1>
                    <div class="hidden md:flex space-x-4">
                        <button @click="currentTab = 'dashboard'" :class="currentTab === 'dashboard' ? 'bg-light-element dark:bg-dark-element' : ''" class="px-4 py-2 rounded-lg transition">Dashboard</button>
                        <button @click="currentTab = 'users'" :class="currentTab === 'users' ? 'bg-light-element dark:bg-dark-element' : ''" class="px-4 py-2 rounded-lg transition">Users</button>
                        <button @click="currentTab = 'incomes'" :class="currentTab === 'incomes' ? 'bg-light-element dark:bg-dark-element' : ''" class="px-4 py-2 rounded-lg transition">Incomes</button>
                        <button @click="currentTab = 'expenses'" :class="currentTab === 'expenses' ? 'bg-light-element dark:bg-dark-element' : ''" class="px-4 py-2 rounded-lg transition">Expenses</button>
                    </div>
                </div>
                <div class="flex items-center space-x-4">
                    <a href="/docs" target="_blank" class="text-sm hover:text-light-accent dark:hover:text-dark-accent">API Docs</a>
                    <button onclick="toggleDarkMode()" class="p-2 rounded-lg bg-light-element dark:bg-dark-element transition">
                        <svg class="w-6 h-6 hidden dark:block" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"/></svg>
                        <svg class="w-6 h-6 block dark:hidden" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>
                    </button>
                </div>
            </div>
        </div>
    </nav>
    
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Dashboard Tab -->
        <div x-show="currentTab === 'dashboard'" x-transition>
            <h2 class="text-3xl font-bold mb-6 font-heading">Dashboard</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-6 border border-light-border dark:border-dark-border">
                    <div class="text-3xl font-bold text-light-accent dark:text-dark-accent mb-2" x-text="users.filter(u => u.role === 'member').length"></div>
                    <div class="text-sm text-light-text/70 dark:text-dark-text/70">Total Members</div>
                </div>
                <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-6 border border-light-border dark:border-dark-border">
                    <div class="text-3xl font-bold text-light-accent dark:text-dark-accent mb-2" x-text="formatCurrency(users.filter(u => u.role === 'member').reduce((sum, u) => sum + u.balance, 0))"></div>
                    <div class="text-sm text-light-text/70 dark:text-dark-text/70">Total Balance</div>
                </div>
                <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-6 border border-light-border dark:border-dark-border">
                    <div class="text-3xl font-bold text-light-accent dark:text-dark-accent mb-2" x-text="expenses.filter(e => e.status === 'confirmed').length"></div>
                    <div class="text-sm text-light-text/70 dark:text-dark-text/70">Confirmed Expenses</div>
                </div>
            </div>
        </div>
        
        <!-- Users Tab -->
        <div x-show="currentTab === 'users'" x-transition>
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-3xl font-bold font-heading">Users</h2>
                <button @click="showCreateUserModal = true" class="px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold hover:opacity-90 transition">+ Add User</button>
            </div>
            <div class="bg-light-ui dark:bg-dark-ui rounded-xl border border-light-border dark:border-dark-border overflow-hidden">
                <table class="w-full">
                    <thead class="bg-light-element dark:bg-dark-element">
                        <tr>
                            <th class="px-6 py-4 text-left text-sm font-semibold">Name</th>
                            <th class="px-6 py-4 text-left text-sm font-semibold">Role</th>
                            <th class="px-6 py-4 text-left text-sm font-semibold">Balance</th>
                            <th class="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-light-border dark:divide-dark-border">
                        <template x-for="user in users" :key="user.id">
                            <tr class="hover:bg-light-element dark:hover:bg-dark-element transition">
                                <td class="px-6 py-4 font-medium" x-text="user.name"></td>
                                <td class="px-6 py-4"><span class="px-3 py-1 rounded-full text-xs font-medium" :class="user.role === 'admin' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-500'" x-text="user.role"></span></td>
                                <td class="px-6 py-4 font-semibold text-light-accent dark:text-dark-accent" x-text="formatCurrency(user.balance)"></td>
                                <td class="px-6 py-4">
                                    <template x-if="user.role === 'member'">
                                        <a :href="'/view/' + user.unique_token" target="_blank" class="text-sm text-light-accent dark:text-dark-accent hover:underline">View Report →</a>
                                    </template>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>
        </div>
        
        <!-- Incomes Tab -->
        <div x-show="currentTab === 'incomes'" x-transition>
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-3xl font-bold font-heading">Incomes</h2>
                <button @click="showCreateIncomeModal = true" class="px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold hover:opacity-90 transition">+ Add Income</button>
            </div>
            <div class="space-y-3">
                <template x-for="income in incomes" :key="income.id">
                    <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-6 border border-light-border dark:border-dark-border flex justify-between items-center">
                        <div>
                            <div class="font-semibold" x-text="getUserName(income.user_id)"></div>
                            <div class="text-sm text-light-text/70 dark:text-dark-text/70" x-text="income.description"></div>
                            <div class="text-xs text-light-text/50 dark:text-dark-text/50 mt-1" x-text="formatDate(income.created_at)"></div>
                        </div>
                        <div class="text-2xl font-bold text-green-500" x-text="formatCurrency(income.amount)"></div>
                    </div>
                </template>
            </div>
        </div>
        
        <!-- Expenses Tab -->
        <div x-show="currentTab === 'expenses'" x-transition>
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-3xl font-bold font-heading">Expenses</h2>
                <button @click="showCreateExpenseModal = true" class="px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold hover:opacity-90 transition">+ Create Expense</button>
            </div>
            <div class="space-y-4">
                <template x-for="expense in expenses" :key="expense.id">
                    <div class="bg-light-ui dark:bg-dark-ui rounded-xl border border-light-border dark:border-dark-border p-6">
                        <div class="flex justify-between items-start">
                            <div>
                                <h3 class="text-lg font-semibold mb-1" x-text="expense.description"></h3>
                                <div class="flex items-center space-x-3 text-sm text-light-text/70 dark:text-dark-text/70">
                                    <span x-text="formatDate(expense.created_at)"></span>
                                    <span class="px-2 py-1 rounded text-xs font-medium" :class="expense.status === 'confirmed' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'" x-text="expense.status"></span>
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="text-2xl font-bold text-light-accent dark:text-dark-accent" x-text="formatCurrency(expense.amount)"></div>
                                <template x-if="expense.status === 'draft'">
                                    <div class="mt-2 space-x-2">
                                        <button @click="confirmExpense(expense.id)" class="px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition">Confirm</button>
                                        <button @click="deleteExpense(expense.id)" class="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition">Cancel</button>
                                    </div>
                                </template>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </main>
    
    <!-- Modals (simplified for inline HTML) -->
    <div x-show="showCreateUserModal" x-transition class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showCreateUserModal = false">
        <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-8 max-w-md w-full mx-4">
            <h3 class="text-2xl font-bold mb-6">Add User</h3>
            <form @submit.prevent="createUser">
                <input x-model="newUser.name" type="text" placeholder="Name" required class="w-full px-4 py-2 mb-4 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                <select x-model="newUser.role" class="w-full px-4 py-2 mb-6 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                </select>
                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold">Create</button>
                    <button type="button" @click="showCreateUserModal = false" class="flex-1 px-6 py-3 bg-light-element dark:bg-dark-element rounded-lg font-semibold">Cancel</button>
                </div>
            </form>
        </div>
    </div>
    
    <div x-show="showCreateIncomeModal" x-transition class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showCreateIncomeModal = false">
        <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-8 max-w-md w-full mx-4">
            <h3 class="text-2xl font-bold mb-6">Record Income</h3>
            <form @submit.prevent="createIncome">
                <select x-model="newIncome.user_id" required class="w-full px-4 py-2 mb-4 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                    <option value="">Select member...</option>
                    <template x-for="user in users.filter(u => u.role === 'member')" :key="user.id">
                        <option :value="user.id" x-text="user.name"></option>
                    </template>
                </select>
                <input x-model.number="newIncome.amount" type="number" placeholder="Amount" required min="1" class="w-full px-4 py-2 mb-4 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                <input x-model="newIncome.description" type="text" placeholder="Description" required class="w-full px-4 py-2 mb-6 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold">Record</button>
                    <button type="button" @click="showCreateIncomeModal = false" class="flex-1 px-6 py-3 bg-light-element dark:bg-dark-element rounded-lg font-semibold">Cancel</button>
                </div>
            </form>
        </div>
    </div>
    
    <div x-show="showCreateExpenseModal" x-transition class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto" @click.self="showCreateExpenseModal = false">
        <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-8 max-w-md w-full mx-4 my-8">
            <h3 class="text-2xl font-bold mb-6">Create Expense</h3>
            <form @submit.prevent="createExpense">
                <input x-model.number="newExpense.amount" type="number" placeholder="Amount" required min="1" class="w-full px-4 py-2 mb-4 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                <input x-model="newExpense.description" type="text" placeholder="Description" required class="w-full px-4 py-2 mb-4 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                <select x-model="newExpense.allocation_mode" class="w-full px-4 py-2 mb-6 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg">
                    <option value="auto">Auto Allocation</option>
                    <option value="manual">Manual Allocation</option>
                </select>
                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold">Create Draft</button>
                    <button type="button" @click="showCreateExpenseModal = false" class="flex-1 px-6 py-3 bg-light-element dark:bg-dark-element rounded-lg font-semibold">Cancel</button>
                </div>
            </form>
        </div>
    </div>
    
    <script>
        function toggleDarkMode() {
            document.documentElement.classList.toggle('dark');
            localStorage.setItem('darkMode', document.documentElement.classList.contains('dark'));
        }
        if (localStorage.getItem('darkMode') === 'false') document.documentElement.classList.remove('dark');
        
        function adminApp() {
            return {
                currentTab: 'dashboard',
                users: [],
                incomes: [],
                expenses: [],
                showCreateUserModal: false,
                showCreateIncomeModal: false,
                showCreateExpenseModal: false,
                newUser: { name: '', role: 'member' },
                newIncome: { user_id: '', amount: 0, description: '' },
                newExpense: { amount: 0, description: '', allocation_mode: 'auto', manual_allocations: [] },
                
                init() {
                    this.loadUsers();
                    this.loadIncomes();
                    this.loadExpenses();
                },
                
                async loadUsers() {
                    const res = await fetch('/api/admin/users');
                    this.users = await res.json();
                },
                
                async loadIncomes() {
                    const res = await fetch('/api/admin/incomes');
                    this.incomes = await res.json();
                },
                
                async loadExpenses() {
                    const res = await fetch('/api/admin/expenses');
                    this.expenses = await res.json();
                },
                
                async createUser() {
                    const res = await fetch('/api/admin/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(this.newUser)
                    });
                    if (res.ok) {
                        await this.loadUsers();
                        this.showCreateUserModal = false;
                        this.newUser = { name: '', role: 'member' };
                        alert('User created!');
                    }
                },
                
                async createIncome() {
                    const res = await fetch('/api/admin/incomes', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(this.newIncome)
                    });
                    if (res.ok) {
                        await this.loadIncomes();
                        await this.loadUsers();
                        this.showCreateIncomeModal = false;
                        this.newIncome = { user_id: '', amount: 0, description: '' };
                        alert('Income recorded!');
                    }
                },
                
                async createExpense() {
                    const res = await fetch('/api/admin/expenses/draft', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(this.newExpense)
                    });
                    if (res.ok) {
                        await this.loadExpenses();
                        await this.loadUsers();
                        this.showCreateExpenseModal = false;
                        this.newExpense = { amount: 0, description: '', allocation_mode: 'auto', manual_allocations: [] };
                        alert('Expense draft created!');
                    }
                },
                
                async confirmExpense(id) {
                    if (!confirm('Confirm this expense?')) return;
                    const res = await fetch(\`/api/admin/expenses/\${id}/confirm\`, { method: 'POST' });
                    if (res.ok) {
                        await this.loadExpenses();
                        await this.loadUsers();
                        alert('Expense confirmed!');
                    }
                },
                
                async deleteExpense(id) {
                    if (!confirm('Cancel this draft? Balance will be refunded.')) return;
                    const res = await fetch(\`/api/admin/expenses/\${id}\`, { method: 'DELETE' });
                    if (res.ok) {
                        await this.loadExpenses();
                        await this.loadUsers();
                        alert('Expense cancelled!');
                    }
                },
                
                getUserName(userId) {
                    const user = this.users.find(u => u.id === userId);
                    return user ? user.name : 'Unknown';
                },
                
                formatCurrency(amount) {
                    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
                },
                
                formatDate(dateString) {
                    return new Date(dateString).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                }
            }
        }
    </script>
</body>
</html>
  `);
});

export default frontend;
