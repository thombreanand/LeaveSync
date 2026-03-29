# 🗓️ LeaveSync — Employee Leave Management System

A complete web-based leave management system built with **HTML, CSS, JavaScript, and MySQL**.

---

## 📁 Project Structure

```
leave-management/
├── index.html          ← Main application (single-page app)
├── css/
│   └── style.css       ← All styles (responsive, dark navy theme)
├── js/
│   └── app.js          ← All JavaScript logic (auth, data, UI)
├── schema.sql          ← MySQL database schema + triggers + seed data
└── README.md
```

---

## 🚀 How to Run

### Option 1: Open Directly (Frontend Only)
1. Open `index.html` in any modern browser
2. Uses `localStorage` to simulate the MySQL database
3. No server or installation needed

### Option 2: With a Backend (Full Stack)
1. Run `schema.sql` in your MySQL database
2. Connect a Node.js/PHP backend to the `/api` endpoints
3. Replace `DB.*` calls in `app.js` with `fetch()` API calls

---

## 🔐 Demo Credentials

| Role     | Email                   | Password    |
|----------|-------------------------|-------------|
| Manager  | manager@company.com     | manager123  |
| Employee | bob@company.com         | bob123      |
| Employee | carol@company.com       | carol123    |
| Employee | david@company.com       | david123    |
| Employee | emma@company.com        | emma123     |

---

## ✅ Features Implemented

### 1. User Authentication
- Login with email & password validation (RegExp)
- Role-based access: `employee` vs `manager`
- Session persistence via `sessionStorage`

### 2. Leave Request Submission
- Form with full validation (HTML + JS)
- Leave types: Vacation, Sick, Personal, Maternity, Paternity
- Business day calculation (excludes weekends)
- Balance check before submission

### 3. Leave Approval Workflow
- Manager dashboard with pending requests highlighted
- Approve / Reject with optional comments
- Filters by status (pending / approved / rejected)

### 4. Leave Balances
- Per-employee balances for all leave types
- Auto-deduction on approval, restoration on rejection
- Visual progress bars on dashboard
- Balance shown before submitting

### 5. Leave Calendar
- Month-view calendar
- Approved leaves marked with dots
- Navigation between months
- Hover tooltip shows who is on leave

---

## 🛠 Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Structure  | HTML5 (semantic)              |
| Styling    | CSS3 (variables, grid, flex)  |
| Logic      | Vanilla JavaScript (ES6+)     |
| Database   | MySQL (schema.sql provided)   |
| Fonts      | Google Fonts (Playfair + DM Sans) |

---

## 📚 JavaScript Concepts Used

- **Data Types, Arrays, Objects** — DB layer uses arrays of objects
- **Array Methods** — `.filter()`, `.map()`, `.find()`, `.sort()`
- **DOM Manipulation** — `innerHTML`, `classList`, `querySelector`
- **Events** — `addEventListener`, form submit, change events
- **RegExp** — Email validation: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- **Callbacks / Async** — Event-driven pattern
- **ES6+** — Arrow functions, template literals, destructuring, `const`/`let`
- **Fetch API** — Pattern shown; backend integration ready

---

## 🗄️ MySQL Schema Highlights

- `users` table with role-based access
- `leave_balances` with per-type tracking
- `leave_requests` with full status lifecycle
- `notifications` table (ready for extension)
- **Triggers** — Auto-update balances on approval/rejection
- **Referential integrity** — Foreign keys with CASCADE rules

---

## 🔌 Extending to Full Stack

Replace the `DB.*` functions in `app.js` with actual API calls:

```javascript
// Example: Submit leave request
async function submitLeave(data) {
  const res = await fetch('/api/leaves', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}
```

Suggested backend: **Node.js + Express + mysql2** package.

---

## 📝 License
Created for educational purposes. Free to use and modify.
