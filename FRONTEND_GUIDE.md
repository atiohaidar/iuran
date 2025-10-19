# Frontend Guide - Iuran Management System

## 🎨 Design System

### Color Palette

#### Dark Mode (Default)
```
Primary Background: #222222
UI Background:      #494949
UI Element:         #525252
Accent / Border:    #656565
Text / Body:        #AAAAAA
Accent / Highlight: #BFFF00
```

#### Light Mode
```
Primary Background: #FFFFFF
UI Background:      #F5F5F5
UI Element:         #E5E5E5
Accent / Border:    #D4D4D4
Text / Body:        #333333
Accent / Highlight: #8FCC00
```

### Typography
- **Headings**: Poppins (400, 500, 600, 700)
- **Body**: Inter (300, 400, 500, 600)
- **Code**: Fira Code (400, 500)

### Tech Stack
- **CSS Framework**: Tailwind CSS (CDN)
- **JavaScript Framework**: Alpine.js
- **Icons**: SVG inline
- **Dark Mode**: CSS class-based (`dark` class on `<html>`)

---

## 📁 File Structure

```
public/
├── index.html          # Landing page (static, not used in Workers)
├── admin.html          # Admin dashboard (static, not used in Workers)
└── admin.js            # Admin logic (static, not used in Workers)

src/routes/
└── frontend.ts         # Inline HTML routes for Cloudflare Workers
```

**Note**: Cloudflare Workers tidak support file system, jadi HTML di-inline dalam `frontend.ts`.

---

## 🚀 Pages

### 1. Admin Dashboard (`/admin`)

**Features:**
- ✅ Dashboard with stats (total members, balance, expenses)
- ✅ Users management (create, list, view tokens)
- ✅ Incomes recording (add income per member)
- ✅ Expenses management (create draft, confirm, cancel)
- ✅ Dark/Light mode toggle
- ✅ Responsive design

**Tabs:**
1. **Dashboard** - Overview stats
2. **Users** - List all users with balances
3. **Incomes** - Record and view income history
4. **Expenses** - Create, confirm, or cancel expenses

**Modals:**
- Create User Modal
- Record Income Modal
- Create Expense Modal

---

### 2. Member View (`/view/{token}`)

**Features:**
- ✅ View current balance
- ✅ Transaction history (incomes + expenses)
- ✅ Status indicator (draft/confirmed for expenses)
- ✅ CSV export button
- ✅ Dark/Light mode toggle
- ✅ No login required (token-based access)

**Note**: Halaman ini sudah ada di `src/routes/public/view.ts` (JSON API). Untuk UI, bisa tambahkan route HTML terpisah.

---

## 🎯 How to Access

### Development
```bash
npm run dev
```

**URLs:**
- Admin Dashboard: http://localhost:8787/admin
- API Docs: http://localhost:8787/docs
- Member View: http://localhost:8787/view/{TOKEN}

### Production
```bash
npm run deploy
```

**URLs:**
- Admin Dashboard: https://your-worker.workers.dev/admin
- API Docs: https://your-worker.workers.dev/docs
- Member View: https://your-worker.workers.dev/view/{TOKEN}

---

## 🔧 Customization

### Change Colors

Edit `tailwind.config` in `src/routes/frontend.ts`:

```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                dark: {
                    bg: '#YOUR_COLOR',
                    // ... other colors
                },
                light: {
                    // ... light mode colors
                }
            }
        }
    }
}
```

### Change Fonts

Update Google Fonts link in `<head>`:

```html
<link href="https://fonts.googleapis.com/css2?family=YourFont:wght@400;700&display=swap" rel="stylesheet">
```

Then update `fontFamily` in Tailwind config.

---

## 💡 Features Breakdown

### Dark Mode Toggle

**Implementation:**
```javascript
function toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', document.documentElement.classList.contains('dark'));
}
```

**Persistence**: Saved to `localStorage`, auto-loads on page refresh.

### Alpine.js State Management

**Main App State:**
```javascript
function adminApp() {
    return {
        currentTab: 'dashboard',
        users: [],
        incomes: [],
        expenses: [],
        // ... modals state
        // ... methods
    }
}
```

**Reactive Updates**: Data auto-refreshes after create/update/delete operations.

### API Integration

**All API calls use native `fetch()`:**
```javascript
async loadUsers() {
    const res = await fetch('/admin/users');
    this.users = await res.json();
}
```

**No external HTTP library needed** - pure JavaScript.

---

## 📱 Responsive Design

**Breakpoints (Tailwind default):**
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

**Mobile-first approach**: Base styles for mobile, `md:` prefix for desktop.

**Example:**
```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <!-- 1 column on mobile, 3 on desktop -->
</div>
```

---

## 🎨 UI Components

### Card
```html
<div class="bg-light-ui dark:bg-dark-ui rounded-xl p-6 border border-light-border dark:border-dark-border">
    <!-- Content -->
</div>
```

### Button (Primary)
```html
<button class="px-6 py-3 bg-light-accent dark:bg-dark-accent text-light-bg dark:text-dark-bg rounded-lg font-semibold hover:opacity-90 transition">
    Button Text
</button>
```

### Button (Secondary)
```html
<button class="px-6 py-3 bg-light-element dark:bg-dark-element rounded-lg font-semibold hover:bg-light-border dark:hover:bg-dark-border transition">
    Button Text
</button>
```

### Input Field
```html
<input type="text" class="w-full px-4 py-2 bg-light-element dark:bg-dark-element border border-light-border dark:border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent">
```

### Badge
```html
<span class="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-500">
    Confirmed
</span>
```

### Modal
```html
<div x-show="showModal" x-transition class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showModal = false">
    <div class="bg-light-ui dark:bg-dark-ui rounded-xl p-8 max-w-md w-full mx-4">
        <!-- Modal content -->
    </div>
</div>
```

---

## 🚨 Known Limitations

### 1. **No File System in Workers**
HTML files tidak bisa di-serve dari folder `public/`. Solusi: inline HTML dalam `frontend.ts`.

### 2. **Large HTML Size**
Inline HTML membuat file `frontend.ts` besar. Untuk production, consider:
- Minify HTML
- Split ke multiple routes
- Use R2 bucket untuk static assets

### 3. **No Hot Reload for HTML**
Perubahan HTML dalam `frontend.ts` butuh restart server.

### 4. **CDN Dependencies**
Tailwind, Alpine.js, dan fonts loaded dari CDN. Jika offline, UI tidak akan berfungsi.

---

## 🔮 Future Enhancements

### Short Term
- [ ] Add member view HTML page (currently JSON only)
- [ ] Add loading states
- [ ] Add error toasts (replace `alert()`)
- [ ] Add confirmation dialogs (replace `confirm()`)
- [ ] Add pagination for large lists

### Long Term
- [ ] Build process (minify HTML/CSS/JS)
- [ ] Offline support (Service Worker)
- [ ] Progressive Web App (PWA)
- [ ] Real-time updates (WebSocket)
- [ ] Charts & analytics dashboard

---

## 📝 Development Tips

### 1. **Test Dark Mode**
Always test both light and dark modes. Toggle button is in top-right corner.

### 2. **Check Responsive**
Test on mobile viewport (DevTools → Toggle device toolbar).

### 3. **API Errors**
Check browser console for API errors. All fetch calls log errors.

### 4. **State Debugging**
Use Alpine DevTools browser extension to inspect state.

### 5. **Tailwind Classes**
Use Tailwind IntelliSense VSCode extension for autocomplete.

---

## 🎉 Summary

**Frontend sudah lengkap dengan:**
- ✅ Modern, clean design
- ✅ Dark/Light mode
- ✅ Responsive layout
- ✅ Full CRUD operations
- ✅ Real-time data updates
- ✅ Custom color scheme
- ✅ Typography system

**Ready to use!** Akses `/admin` untuk mulai mengelola iuran. 🚀
