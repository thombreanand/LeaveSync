// ================================================
// Employee Leave Management System
// Main Application JavaScript
// ================================================

// ===== DATA LAYER (Simulates MySQL via localStorage) =====
const DB = {
  init() {
    if (!localStorage.getItem('lms_initialized')) {
      // Seed users
      const users = [
        { id: 1, name: 'Alice Johnson', email: 'manager@company.com', password: 'manager123', role: 'manager', department: 'Engineering', joinDate: '2020-01-15' },
        { id: 2, name: 'Bob Williams', email: 'bob@company.com', password: 'bob123', role: 'employee', department: 'Engineering', joinDate: '2021-03-10' },
        { id: 3, name: 'Carol Smith', email: 'carol@company.com', password: 'carol123', role: 'employee', department: 'Design', joinDate: '2021-07-22' },
        { id: 4, name: 'David Lee', email: 'david@company.com', password: 'david123', role: 'employee', department: 'Marketing', joinDate: '2022-01-05' },
        { id: 5, name: 'Emma Brown', email: 'emma@company.com', password: 'emma123', role: 'employee', department: 'Sales', joinDate: '2022-05-19' },
      ];

      const balances = [
        { userId: 1, vacation: 15, sick: 10, personal: 5, maternity: 90, paternity: 15 },
        { userId: 2, vacation: 12, sick: 8,  personal: 5, maternity: 90, paternity: 15 },
        { userId: 3, vacation: 14, sick: 10, personal: 5, maternity: 90, paternity: 15 },
        { userId: 4, vacation: 15, sick: 10, personal: 3, maternity: 90, paternity: 15 },
        { userId: 5, vacation: 10, sick: 7,  personal: 5, maternity: 90, paternity: 15 },
      ];

      const today = new Date();
      const fmt = (d) => d.toISOString().split('T')[0];
      const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
      const subDays = (d, n) => addDays(d, -n);

      const requests = [
        {
          id: 1, userId: 2, leaveType: 'vacation',
          startDate: fmt(addDays(today, 5)), endDate: fmt(addDays(today, 9)),
          totalDays: 5, reason: 'Annual family vacation to Goa', status: 'pending',
          managerId: null, managerComment: '', createdAt: fmt(subDays(today, 1))
        },
        {
          id: 2, userId: 3, leaveType: 'sick',
          startDate: fmt(subDays(today, 3)), endDate: fmt(subDays(today, 2)),
          totalDays: 2, reason: 'Viral fever and doctor prescribed rest', status: 'approved',
          managerId: 1, managerComment: 'Get well soon!', createdAt: fmt(subDays(today, 4))
        },
        {
          id: 3, userId: 4, leaveType: 'personal',
          startDate: fmt(addDays(today, 14)), endDate: fmt(addDays(today, 14)),
          totalDays: 1, reason: 'Family commitment', status: 'rejected',
          managerId: 1, managerComment: 'Critical project deadline that week.', createdAt: fmt(subDays(today, 2))
        },
        {
          id: 4, userId: 5, leaveType: 'vacation',
          startDate: fmt(addDays(today, 20)), endDate: fmt(addDays(today, 25)),
          totalDays: 6, reason: 'Long weekend planned', status: 'pending',
          managerId: null, managerComment: '', createdAt: fmt(today)
        },
      ];

      localStorage.setItem('lms_users', JSON.stringify(users));
      localStorage.setItem('lms_balances', JSON.stringify(balances));
      localStorage.setItem('lms_requests', JSON.stringify(requests));
      localStorage.setItem('lms_nextRequestId', '5');
      localStorage.setItem('lms_initialized', 'true');
    }
  },

  getUsers: () => JSON.parse(localStorage.getItem('lms_users') || '[]'),
  getRequests: () => JSON.parse(localStorage.getItem('lms_requests') || '[]'),
  getBalances: () => JSON.parse(localStorage.getItem('lms_balances') || '[]'),

  getUserById: (id) => DB.getUsers().find(u => u.id === id),

  getBalanceForUser: (userId) => DB.getBalances().find(b => b.userId === userId),

  getRequestsForUser: (userId) => DB.getRequests().filter(r => r.userId === userId),

  getAllRequestsForManager: () => DB.getRequests(),

  saveRequest(req) {
    const requests = DB.getRequests();
    const id = parseInt(localStorage.getItem('lms_nextRequestId') || '1');
    req.id = id;
    req.createdAt = new Date().toISOString().split('T')[0];
    requests.push(req);
    localStorage.setItem('lms_requests', JSON.stringify(requests));
    localStorage.setItem('lms_nextRequestId', String(id + 1));
    return req;
  },

  updateRequest(id, updates) {
    const requests = DB.getRequests();
    const idx = requests.findIndex(r => r.id === id);
    if (idx === -1) return null;
    const oldStatus = requests[idx].status;
    Object.assign(requests[idx], updates);

    // Update balance if approved
    if (updates.status === 'approved' && oldStatus === 'pending') {
      DB._deductBalance(requests[idx].userId, requests[idx].leaveType, requests[idx].totalDays);
    }
    // Restore balance if rejected after approval
    if (updates.status === 'rejected' && oldStatus === 'approved') {
      DB._restoreBalance(requests[idx].userId, requests[idx].leaveType, requests[idx].totalDays);
    }

    localStorage.setItem('lms_requests', JSON.stringify(requests));
    return requests[idx];
  },

  _deductBalance(userId, leaveType, days) {
    const balances = DB.getBalances();
    const idx = balances.findIndex(b => b.userId === userId);
    if (idx === -1) return;
    const key = leaveType === 'vacation' ? 'vacation' : leaveType === 'sick' ? 'sick' : leaveType === 'personal' ? 'personal' : leaveType === 'maternity' ? 'maternity' : 'paternity';
    balances[idx][key] = Math.max(0, balances[idx][key] - days);
    localStorage.setItem('lms_balances', JSON.stringify(balances));
  },

  _restoreBalance(userId, leaveType, days) {
    const balances = DB.getBalances();
    const idx = balances.findIndex(b => b.userId === userId);
    if (idx === -1) return;
    const key = leaveType === 'vacation' ? 'vacation' : leaveType === 'sick' ? 'sick' : leaveType === 'personal' ? 'personal' : leaveType === 'maternity' ? 'maternity' : 'paternity';
    balances[idx][key] += days;
    localStorage.setItem('lms_balances', JSON.stringify(balances));
  },
};

// ===== AUTH =====
const Auth = {
  currentUser: null,

  login(email, password) {
    const users = DB.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      this.currentUser = user;
      sessionStorage.setItem('lms_user', JSON.stringify(user));
      return user;
    }
    return null;
  },

  logout() {
    this.currentUser = null;
    sessionStorage.removeItem('lms_user');
  },

  restore() {
    const stored = sessionStorage.getItem('lms_user');
    if (stored) this.currentUser = JSON.parse(stored);
    return this.currentUser;
  },

  isManager() { return this.currentUser?.role === 'manager'; },
};

// ===== UTILITIES =====
const Utils = {
  formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  calcBusinessDays(start, end) {
    const s = new Date(start + 'T00:00:00');
    const e = new Date(end + 'T00:00:00');
    let count = 0;
    const cur = new Date(s);
    while (cur <= e) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  },

  getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  },

  leaveTypeLabel(type) {
    const labels = { vacation: 'Vacation', sick: 'Sick Leave', personal: 'Personal', maternity: 'Maternity', paternity: 'Paternity' };
    return labels[type] || type;
  },

  statusBadge(status) {
    const icons = { pending: '⏳', approved: '✅', rejected: '❌' };
    return `<span class="badge badge-${status}">${icons[status]} ${status.charAt(0).toUpperCase() + status.slice(1)}</span>`;
  },

  leaveTypeBadge(type) {
    const icons = { vacation: '🌴', sick: '🤒', personal: '👤', maternity: '🤱', paternity: '👶' };
    return `<span class="badge badge-${type}">${icons[type] || ''} ${Utils.leaveTypeLabel(type)}</span>`;
  },
};

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.animation = 'none'; toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ===== NAVIGATION =====
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');
  const navEl = document.querySelector(`[data-nav="${page}"]`);
  if (navEl) navEl.classList.add('active');
  document.getElementById('topbarTitle').textContent = pageTitles[page] || '';

  // Refresh page data
  if (page === 'dashboard') renderDashboard();
  if (page === 'my-leaves') renderMyLeaves();
  if (page === 'apply') renderApplyPage();
  if (page === 'approvals') renderApprovals();
  if (page === 'calendar') renderCalendar();
  if (page === 'employees') renderEmployees();
}

const pageTitles = {
  dashboard: 'Dashboard',
  'my-leaves': 'My Leave Requests',
  apply: 'Apply for Leave',
  approvals: 'Leave Approvals',
  calendar: 'Leave Calendar',
  employees: 'Employees',
};

// ===== RENDER LOGIN =====
function renderLogin() {
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('appLayout').classList.add('hidden');
}

function renderApp() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('appLayout').classList.remove('hidden');

  const user = Auth.currentUser;
  document.getElementById('sidebarUserName').textContent = user.name;
  document.getElementById('sidebarUserRole').textContent = user.role;
  document.getElementById('sidebarAvatar').textContent = Utils.getInitials(user.name);

  // Show/hide manager nav items
  const managerItems = document.querySelectorAll('.manager-only');
  managerItems.forEach(el => {
    el.classList.toggle('hidden', !Auth.isManager());
  });

  navigate('dashboard');
}

// ===== DASHBOARD =====
function renderDashboard() {
  const user = Auth.currentUser;
  const balance = DB.getBalanceForUser(user.id);
  const requests = Auth.isManager() ? DB.getAllRequestsForManager() : DB.getRequestsForUser(user.id);

  const pending = requests.filter(r => r.status === 'pending').length;
  const approved = requests.filter(r => r.status === 'approved').length;
  const rejected = requests.filter(r => r.status === 'rejected').length;
  const total = requests.length;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statPending').textContent = pending;
  document.getElementById('statApproved').textContent = approved;
  document.getElementById('statRejected').textContent = rejected;

  // Update nav badge
  const badge = document.getElementById('approvalsBadge');
  if (badge) {
    const pendingCount = DB.getRequests().filter(r => r.status === 'pending').length;
    badge.textContent = pendingCount;
    badge.classList.toggle('hidden', pendingCount === 0);
  }

  // Leave balances
  if (balance) {
    const totalVac = 15, totalSick = 10, totalPersonal = 5;
    document.getElementById('balVacation').textContent = balance.vacation;
    document.getElementById('balSick').textContent = balance.sick;
    document.getElementById('balPersonal').textContent = balance.personal;
    document.getElementById('barVacation').style.width = `${(balance.vacation / totalVac) * 100}%`;
    document.getElementById('barSick').style.width = `${(balance.sick / totalSick) * 100}%`;
    document.getElementById('barPersonal').style.width = `${(balance.personal / totalPersonal) * 100}%`;
  }

  // Recent requests table
  const recent = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const tbody = document.getElementById('recentRequestsBody');
  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📭</div><h4>No requests yet</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map(r => {
    const emp = DB.getUserById(r.userId);
    return `<tr>
      <td><strong>${emp ? emp.name : '—'}</strong></td>
      <td>${Utils.leaveTypeBadge(r.leaveType)}</td>
      <td>${Utils.formatDate(r.startDate)}</td>
      <td>${Utils.formatDate(r.endDate)}</td>
      <td>${r.totalDays} day${r.totalDays > 1 ? 's' : ''}</td>
      <td>${Utils.statusBadge(r.status)}</td>
    </tr>`;
  }).join('');
}

// ===== MY LEAVES =====
function renderMyLeaves() {
  const user = Auth.currentUser;
  let requests = DB.getRequestsForUser(user.id);

  const filterStatus = document.getElementById('filterStatus')?.value || '';
  const filterType = document.getElementById('filterType')?.value || '';

  if (filterStatus) requests = requests.filter(r => r.status === filterStatus);
  if (filterType) requests = requests.filter(r => r.leaveType === filterType);

  requests = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const tbody = document.getElementById('myLeavesBody');
  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">🗒️</div><h4>No leave requests found</h4><p>Apply for leave to get started</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = requests.map(r => {
    const canCancel = r.status === 'pending';
    return `<tr>
      <td>${Utils.leaveTypeBadge(r.leaveType)}</td>
      <td>${Utils.formatDate(r.startDate)}</td>
      <td>${Utils.formatDate(r.endDate)}</td>
      <td>${r.totalDays} day${r.totalDays > 1 ? 's' : ''}</td>
      <td>${Utils.statusBadge(r.status)}</td>
      <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.managerComment || '—'}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="viewRequest(${r.id})">View</button>
        ${canCancel ? `<button class="btn btn-danger btn-sm" style="margin-left:6px" onclick="cancelRequest(${r.id})">Cancel</button>` : ''}
      </td>
    </tr>`;
  }).join('');
}

// ===== APPLY LEAVE =====
function renderApplyPage() {
  const user = Auth.currentUser;
  const balance = DB.getBalanceForUser(user.id);
  if (!balance) return;
  document.getElementById('availVacation').textContent = balance.vacation;
  document.getElementById('availSick').textContent = balance.sick;
  document.getElementById('availPersonal').textContent = balance.personal;
}

function handleApplyLeave(e) {
  e.preventDefault();
  let valid = true;

  const leaveType = document.getElementById('applyType').value;
  const startDate = document.getElementById('applyStart').value;
  const endDate = document.getElementById('applyEnd').value;
  const reason = document.getElementById('applyReason').value.trim();

  // Validate
  clearErrors(['applyType', 'applyStart', 'applyEnd', 'applyReason']);

  if (!leaveType) { setError('applyType', 'Please select a leave type'); valid = false; }
  if (!startDate) { setError('applyStart', 'Start date is required'); valid = false; }
  if (!endDate)   { setError('applyEnd', 'End date is required'); valid = false; }
  if (startDate && endDate && endDate < startDate) { setError('applyEnd', 'End date cannot be before start date'); valid = false; }
  if (!reason)    { setError('applyReason', 'Please provide a reason'); valid = false; }

  if (!valid) return;

  const totalDays = Utils.calcBusinessDays(startDate, endDate);
  if (totalDays === 0) { setError('applyEnd', 'No working days in selected range'); return; }

  // Check balance
  const balance = DB.getBalanceForUser(Auth.currentUser.id);
  const balKey = leaveType === 'vacation' ? 'vacation' : leaveType === 'sick' ? 'sick' : leaveType === 'personal' ? 'personal' : leaveType === 'maternity' ? 'maternity' : 'paternity';
  if (balance && balance[balKey] < totalDays) {
    showToast(`Insufficient ${Utils.leaveTypeLabel(leaveType)} balance. Available: ${balance[balKey]} days`, 'error');
    return;
  }

  DB.saveRequest({
    userId: Auth.currentUser.id,
    leaveType, startDate, endDate, totalDays, reason,
    status: 'pending', managerId: null, managerComment: ''
  });

  showToast(`Leave request submitted successfully! (${totalDays} working days)`);
  e.target.reset();
  document.getElementById('applyDaysPreview').textContent = '';
  navigate('my-leaves');
}

function updateDaysPreview() {
  const start = document.getElementById('applyStart').value;
  const end = document.getElementById('applyEnd').value;
  const preview = document.getElementById('applyDaysPreview');
  if (start && end && end >= start) {
    const days = Utils.calcBusinessDays(start, end);
    preview.textContent = `= ${days} working day${days !== 1 ? 's' : ''}`;
    preview.style.color = 'var(--gold)';
  } else {
    preview.textContent = '';
  }
}

// ===== APPROVALS (Manager) =====
function renderApprovals() {
  let requests = DB.getAllRequestsForManager();
  const filterStatus = document.getElementById('approvalFilterStatus')?.value || 'pending';
  if (filterStatus) requests = requests.filter(r => r.status === filterStatus);
  requests = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const tbody = document.getElementById('approvalsBody');
  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">✅</div><h4>No requests found</h4></div></td></tr>`;
    return;
  }
  tbody.innerHTML = requests.map(r => {
    const emp = DB.getUserById(r.userId);
    return `<tr>
      <td><strong>${emp ? emp.name : '—'}</strong><br><small style="color:var(--text-light)">${emp?.department || ''}</small></td>
      <td>${Utils.leaveTypeBadge(r.leaveType)}</td>
      <td>${Utils.formatDate(r.startDate)}</td>
      <td>${Utils.formatDate(r.endDate)}</td>
      <td>${r.totalDays}d</td>
      <td>${Utils.statusBadge(r.status)}</td>
      <td style="max-width:140px;overflow:hidden;text-overflow:ellipsis">${r.reason || '—'}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="openApprovalModal(${r.id})">Review</button>
      </td>
    </tr>`;
  }).join('');

  // Update badge
  const pendingCount = DB.getRequests().filter(r => r.status === 'pending').length;
  const badge = document.getElementById('approvalsBadge');
  if (badge) { badge.textContent = pendingCount; badge.classList.toggle('hidden', pendingCount === 0); }
}

function openApprovalModal(requestId) {
  const req = DB.getRequests().find(r => r.id === requestId);
  if (!req) return;
  const emp = DB.getUserById(req.userId);

  document.getElementById('approvalModalTitle').textContent = `Review: ${emp?.name || 'Employee'}'s Request`;
  document.getElementById('approvalDetailBody').innerHTML = `
    <div class="detail-row"><span class="label">Employee</span><span class="value">${emp?.name || '—'}</span></div>
    <div class="detail-row"><span class="label">Department</span><span class="value">${emp?.department || '—'}</span></div>
    <div class="detail-row"><span class="label">Leave Type</span><span class="value">${Utils.leaveTypeBadge(req.leaveType)}</span></div>
    <div class="detail-row"><span class="label">From</span><span class="value">${Utils.formatDate(req.startDate)}</span></div>
    <div class="detail-row"><span class="label">To</span><span class="value">${Utils.formatDate(req.endDate)}</span></div>
    <div class="detail-row"><span class="label">Total Days</span><span class="value">${req.totalDays} working days</span></div>
    <div class="detail-row"><span class="label">Status</span><span class="value">${Utils.statusBadge(req.status)}</span></div>
    <div class="detail-row"><span class="label">Reason</span><span class="value" style="max-width:260px">${req.reason || '—'}</span></div>
    ${req.managerComment ? `<div class="detail-row"><span class="label">Previous Comment</span><span class="value">${req.managerComment}</span></div>` : ''}
  `;

  document.getElementById('approvalComment').value = '';
  document.getElementById('currentApprovalId').value = requestId;

  const isPending = req.status === 'pending';
  document.getElementById('btnApprove').style.display = isPending ? '' : 'none';
  document.getElementById('btnReject').style.display = isPending ? '' : 'none';

  openModal('approvalModal');
}

function processApproval(action) {
  const reqId = parseInt(document.getElementById('currentApprovalId').value);
  const comment = document.getElementById('approvalComment').value.trim();

  DB.updateRequest(reqId, {
    status: action,
    managerId: Auth.currentUser.id,
    managerComment: comment,
  });

  closeModal('approvalModal');
  showToast(`Leave request ${action} successfully.`, action === 'approved' ? 'success' : 'error');
  renderApprovals();
}

// ===== CALENDAR =====
let calendarDate = new Date();

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const today = new Date();

  document.getElementById('calMonthLabel').textContent =
    calendarDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay(); // 0 = Sun

  const requests = DB.getAllRequestsForManager().filter(r => r.status === 'approved');

  // Collect dates that have approved leaves
  const leaveDates = {};
  requests.forEach(r => {
    const s = new Date(r.startDate + 'T00:00:00');
    const e = new Date(r.endDate + 'T00:00:00');
    const cur = new Date(s);
    while (cur <= e) {
      const key = cur.toISOString().split('T')[0];
      if (!leaveDates[key]) leaveDates[key] = [];
      leaveDates[key].push(DB.getUserById(r.userId)?.name || 'Employee');
      cur.setDate(cur.getDate() + 1);
    }
  });

  const grid = document.getElementById('calBody');
  const cells = [];

  // Padding days from prev month
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startPad - 1; i >= 0; i--) {
    cells.push(`<div class="cal-day other-month">${prevMonthLastDay - i}</div>`);
  }

  // Current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    const hasLeave = leaveDates[dateStr];
    const names = hasLeave ? hasLeave.join(', ') : '';
    cells.push(`
      <div class="cal-day ${isToday ? 'today' : ''} ${hasLeave ? 'has-leave' : ''}"
           title="${hasLeave ? `On leave: ${names}` : ''}"
           onclick="showCalDayPopup('${dateStr}', '${names}')">
        ${d}
        ${hasLeave ? '<div class="cal-day-dot"></div>' : ''}
      </div>`);
  }

  // Padding days from next month
  const totalCells = Math.ceil(cells.length / 7) * 7;
  let nextDay = 1;
  while (cells.length < totalCells) {
    cells.push(`<div class="cal-day other-month">${nextDay++}</div>`);
  }

  grid.innerHTML = cells.join('');
}

function showCalDayPopup(dateStr, names) {
  if (!names) return;
  showToast(`${Utils.formatDate(dateStr)}: ${names} on leave`, 'info');
}

// ===== EMPLOYEES (Manager) =====
function renderEmployees() {
  const users = DB.getUsers().filter(u => u.role === 'employee');
  const tbody = document.getElementById('employeesBody');
  tbody.innerHTML = users.map(u => {
    const balance = DB.getBalanceForUser(u.id);
    const requests = DB.getRequestsForUser(u.id);
    const pendingCount = requests.filter(r => r.status === 'pending').length;
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="sidebar-avatar" style="width:34px;height:34px;font-size:0.8rem;flex-shrink:0">${Utils.getInitials(u.name)}</div>
          <div><strong>${u.name}</strong><br><small style="color:var(--text-light)">${u.email}</small></div>
        </div>
      </td>
      <td>${u.department}</td>
      <td>${balance ? balance.vacation : '—'}</td>
      <td>${balance ? balance.sick : '—'}</td>
      <td>${balance ? balance.personal : '—'}</td>
      <td>${requests.length}</td>
      <td>${pendingCount > 0 ? `<span class="badge badge-pending">⏳ ${pendingCount} pending</span>` : '<span class="badge badge-approved">✅ Clear</span>'}</td>
    </tr>`;
  }).join('');
}

// ===== VIEW REQUEST MODAL =====
function viewRequest(requestId) {
  const req = DB.getRequests().find(r => r.id === requestId);
  if (!req) return;
  const emp = DB.getUserById(req.userId);
  const mgr = req.managerId ? DB.getUserById(req.managerId) : null;

  document.getElementById('viewModalTitle').textContent = `Leave Request #${req.id}`;
  document.getElementById('viewDetailBody').innerHTML = `
    <div class="detail-row"><span class="label">Employee</span><span class="value">${emp?.name || '—'}</span></div>
    <div class="detail-row"><span class="label">Leave Type</span><span class="value">${Utils.leaveTypeBadge(req.leaveType)}</span></div>
    <div class="detail-row"><span class="label">From</span><span class="value">${Utils.formatDate(req.startDate)}</span></div>
    <div class="detail-row"><span class="label">To</span><span class="value">${Utils.formatDate(req.endDate)}</span></div>
    <div class="detail-row"><span class="label">Total Days</span><span class="value">${req.totalDays} working day${req.totalDays > 1 ? 's' : ''}</span></div>
    <div class="detail-row"><span class="label">Status</span><span class="value">${Utils.statusBadge(req.status)}</span></div>
    <div class="detail-row"><span class="label">Reason</span><span class="value">${req.reason || '—'}</span></div>
    <div class="detail-row"><span class="label">Applied On</span><span class="value">${Utils.formatDate(req.createdAt)}</span></div>
    ${mgr ? `<div class="detail-row"><span class="label">Reviewed By</span><span class="value">${mgr.name}</span></div>` : ''}
    ${req.managerComment ? `<div class="detail-row"><span class="label">Manager Comment</span><span class="value">${req.managerComment}</span></div>` : ''}
  `;
  openModal('viewModal');
}

function cancelRequest(requestId) {
  if (!confirm('Cancel this leave request?')) return;
  DB.updateRequest(requestId, { status: 'rejected', managerComment: 'Cancelled by employee' });
  showToast('Leave request cancelled.', 'error');
  renderMyLeaves();
}

// ===== MODAL HELPERS =====
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ===== FORM VALIDATION HELPERS =====
function setError(fieldId, msg) {
  const fg = document.getElementById(fieldId)?.closest('.form-group');
  if (!fg) return;
  fg.classList.add('error');
  const err = fg.querySelector('.input-error');
  if (err) err.textContent = msg;
}

function clearErrors(fieldIds) {
  fieldIds.forEach(id => {
    const fg = document.getElementById(id)?.closest('.form-group');
    if (fg) fg.classList.remove('error');
  });
}

// ===== LOGIN HANDLER =====
function handleLogin(e) {
  e.preventDefault();
  clearErrors(['loginEmail', 'loginPassword']);

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  let valid = true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) { setError('loginEmail', 'Enter a valid email address'); valid = false; }
  if (!password) { setError('loginPassword', 'Password is required'); valid = false; }
  if (!valid) return;

  const user = Auth.login(email, password);
  if (user) {
    showToast(`Welcome back, ${user.name.split(' ')[0]}! 👋`);
    renderApp();
  } else {
    setError('loginEmail', 'Invalid email or password');
    setError('loginPassword', ' ');
  }
}

// ===== BOOT =====
document.addEventListener('DOMContentLoaded', () => {
  DB.init();

  // Restore session
  if (Auth.restore()) {
    renderApp();
  } else {
    renderLogin();
  }

  // Login form
  document.getElementById('loginForm').addEventListener('submit', handleLogin);

  // Apply form
  document.getElementById('applyLeaveForm').addEventListener('submit', handleApplyLeave);
  document.getElementById('applyStart').addEventListener('change', updateDaysPreview);
  document.getElementById('applyEnd').addEventListener('change', updateDaysPreview);

  // Calendar navigation
  document.getElementById('calPrev').addEventListener('click', () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('calNext').addEventListener('click', () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
  });

  // Filters
  document.getElementById('filterStatus')?.addEventListener('change', renderMyLeaves);
  document.getElementById('filterType')?.addEventListener('change', renderMyLeaves);
  document.getElementById('approvalFilterStatus')?.addEventListener('change', renderApprovals);

  // Modal close on backdrop
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    Auth.logout();
    renderLogin();
    showToast('Logged out successfully.');
  });

  // Approval actions
  document.getElementById('btnApprove')?.addEventListener('click', () => processApproval('approved'));
  document.getElementById('btnReject')?.addEventListener('click', () => processApproval('rejected'));
});
