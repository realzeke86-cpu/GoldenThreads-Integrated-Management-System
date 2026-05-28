// ==========================================================
// dashboard.js
// GoldenThreads IMS – Dashboard overview, stats cards, activity feed
// ==========================================================

// ==========================================
// DASHBOARD MODULE
// ==========================================
function loadDashboardContent() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="padding:0;">

            <!-- KPI Stat Cards -->
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px;">

                <!-- Active Orders -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#FFF8E1;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Active Job Orders</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashOrderCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="orderTrend">vs last week</div>
                </div>

                <!-- In Production -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#E3F2FD;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">In Production</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashProductionCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="productionTrend">vs last month</div>
                </div>

                <!-- Low Stock Items -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#FFF3E0;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F39C12" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Low Stock Items</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashInventoryCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="inventoryTrend">Need reorder</div>
                </div>

                <!-- Monthly Revenue -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#E8F5E9;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Revenue</span>
                    </div>
                    <div style="font-size:20px;font-weight:700;color:#1A2332;" id="dashRevenueValue">₱0.00</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="revenueTrend">From paid invoices</div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;margin-bottom:20px;">
                <div style="margin-bottom:16px;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Quick Actions</h3>
                    <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Common tasks at a glance</p>
                </div>
                <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;" id="quickActionsGrid">
                </div>
            </div>

            <!-- Charts + Activity Row -->
            <div style="display:grid;grid-template-columns:1fr 340px;gap:16px;margin-bottom:20px;">

                <!-- Revenue Chart Card -->
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                        <div>
                            <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Revenue Overview</h3>
                            <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Paid invoices over time</p>
                        </div>
                        <select id="revenuePeriodSelect" onchange="updateRevenueChart()" style="padding:7px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;outline:none;">
                            <option value="this_day">Today</option>
                            <option value="this_week">This Week</option>
                            <option value="last_6_months" selected>Last 6 Months</option>
                            <option value="this_year">This Year</option>
                        </select>
                    </div>
                    <div class="revenue-bars" style="min-height:240px;display:flex;align-items:center;justify-content:center;color:#9CA3AF;font-size:13px;">
                        No revenue data yet
                    </div>
                </div>

                <!-- Recent Activity Card -->
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="margin-bottom:16px;">
                        <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Recent Activity</h3>
                        <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Latest updates</p>
                    </div>
                    <ul class="activity-list" id="activityList" style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:12px;">
                        <li style="text-align:center;padding:2rem 0;color:#9CA3AF;font-size:13px;">No recent activity yet</li>
                    </ul>
                </div>
            </div>

        </div>
    `;

    updateDashboardStats();
    updateRevenueChart();
    renderQuickActions();
}

function renderQuickActions() {
    const grid = document.getElementById('quickActionsGrid');
    if (!grid) return;

    const rawRole = (AppState.currentUser?.role || '').toLowerCase().trim();
    const isAdmin = (rawRole === 'admin' || rawRole === 'administrator');
    const restricted = AppState._restrictedPages || [];

    // All possible quick action tiles
    const allTiles = [
        {
            page: 'joborders', dataAttr: 'job_orders', label: 'New Order',
            iconBg: '#FFF8E1', iconColor: '#D4AF37',
            icon: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'
        },
        {
            page: 'inventory', dataAttr: 'inventory', label: 'Add Inventory',
            iconBg: '#E3F2FD', iconColor: '#2196F3',
            icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>'
        },
        {
            page: 'production', dataAttr: 'Production_Quality', label: 'Production',
            iconBg: '#E8F5E9', iconColor: '#27AE60',
            icon: '<circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>'
        },
        {
            page: 'reports', dataAttr: 'reports', label: 'View Reports',
            iconBg: '#F3E5F5', iconColor: '#9C27B0',
            icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'
        },
        {
            page: 'billing', dataAttr: 'billing_delivery', label: 'Billing',
            iconBg: '#FEF3C7', iconColor: '#F59E0B',
            icon: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"/>'
        },
        {
            page: 'payroll', dataAttr: 'Employee_Payroll', label: 'Payroll',
            iconBg: '#FCE4EC', iconColor: '#E91E63',
            icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
        }
    ];

    // Filter to only tiles the current role can access
    const visibleTiles = allTiles.filter(t => !restricted.includes(t.dataAttr));

    // Always use 1 row — all tiles in a single row (6 for admin, fewer for restricted roles)
    const cols = visibleTiles.length;
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    const tileStyle = `display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px 16px;border:1px solid #F0F0F0;border-radius:10px;text-decoration:none;transition:all 0.2s;background:#FAFAFA;`;

    grid.innerHTML = visibleTiles.map(t => `
        <a href="#" onclick="event.preventDefault(); safeNavigateTo('${t.page}')"
            style="${tileStyle}"
            onmouseover="this.style.borderColor='#D4AF37';this.style.background='#FFFBF0';"
            onmouseout="this.style.borderColor='#F0F0F0';this.style.background='#FAFAFA';">
            <div style="width:40px;height:40px;background:${t.iconBg};border-radius:8px;display:flex;align-items:center;justify-content:center;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${t.iconColor}" stroke-width="2">${t.icon}</svg>
            </div>
            <span style="font-size:13px;font-weight:600;color:#1A2332;">${t.label}</span>
        </a>
    `).join('');
}

function updateDashboardStats() {
    const orderCountEl = document.getElementById('dashOrderCount');
    const productionCountEl = document.getElementById('dashProductionCount');
    const inventoryCountEl = document.getElementById('dashInventoryCount');
    const revenueValueEl = document.getElementById('dashRevenueValue');
    const orderTrendEl = document.getElementById('orderTrend');
    const productionTrendEl = document.getElementById('productionTrend');
    const inventoryTrendEl = document.getElementById('inventoryTrend');
    const revenueTrendEl = document.getElementById('revenueTrend');

    // Count only active job orders — exclude completed/delivered/cancelled on the job itself,
    // AND exclude any whose linked production batch is fully completed
    const activeOrders = (AppState.jobOrders || []).filter(jo => {
        const s = (jo.status || '').toLowerCase().trim();
        if (s === 'completed' || s === 'delivered' || s === 'cancelled' || s === 'done' || s === 'finished') return false;
        // Also exclude if the linked production batch is fully completed
        const linkedBatch = (AppState.productions || []).find(b =>
            String(b.jobOrderId) === String(jo.id) ||
            String(b.jobOrderRef) === String(jo.jobId) ||
            String(b.jobOrderRef) === String(jo.jobOrderId)
        );
        if (linkedBatch && linkedBatch.isFullyCompleted) return false;
        return true;
    }).length;
    if (orderCountEl) orderCountEl.textContent = activeOrders;

    // Calculate job order trend (this week vs last week)
    if (orderTrendEl) {
        const now = new Date();
        const thisWeekStart = new Date(now);
        thisWeekStart.setDate(now.getDate() - now.getDay());
        const lastWeekStart = new Date(thisWeekStart);
        lastWeekStart.setDate(thisWeekStart.getDate() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 7);

        const thisWeekOrders = (AppState.jobOrders || []).filter(o => new Date(o.createdAt) >= thisWeekStart).length;
        const lastWeekOrders = (AppState.jobOrders || []).filter(o => {
            const d = new Date(o.createdAt);
            return d >= lastWeekStart && d < lastWeekEnd;
        }).length;

        const orderChange = lastWeekOrders > 0 ? Math.round(((thisWeekOrders - lastWeekOrders) / lastWeekOrders) * 100) : 0;
        const dir = orderChange >= 0 ? '↑' : '↓';
        const color = orderChange >= 0 ? '#16A34A' : '#DC2626';
        orderTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(orderChange)}%</span> vs last week`;
    }

    // Count in-progress productions
    const inProgressProductions = (AppState.productions || []).filter(p => p.status !== 'completed').length;
    if (productionCountEl) productionCountEl.textContent = inProgressProductions;

    // Calculate production trend (current vs last month)
    if (productionTrendEl) {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = thisMonthStart;

        const thisMonthProductions = AppState.productions.filter(p => new Date(p.createdAt) >= thisMonthStart).length;
        const lastMonthProductions = AppState.productions.filter(p => {
            const d = new Date(p.createdAt);
            return d >= lastMonthStart && d < lastMonthEnd;
        }).length;

        const productionChange = lastMonthProductions > 0 ? Math.round(((thisMonthProductions - lastMonthProductions) / lastMonthProductions) * 100) : 0;
        const dir = productionChange >= 0 ? '↑' : '↓';
        const color = productionChange >= 0 ? '#16A34A' : '#DC2626';
        productionTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(productionChange)}%</span> vs last month`;
    }

    // Count low-stock inventory items
    const lowStockItems = (AppState.inventoryManagementItems || []).filter(item => {
        const qty = parseFloat(item.quantity) || 0;
        const reorder = parseFloat(item.reorderLevel) || 5;
        return qty <= reorder;
    }).length;
    if (inventoryCountEl) inventoryCountEl.textContent = lowStockItems;
    if (inventoryTrendEl) {
        const color = lowStockItems > 0 ? '#F39C12' : '#16A34A';
        inventoryTrendEl.innerHTML = lowStockItems > 0
            ? `<span style="color:${color};font-weight:600;">${lowStockItems} item${lowStockItems === 1 ? '' : 's'}</span> need reorder`
            : `<span style="color:${color};font-weight:600;">All stocked</span>`;
    }

    // Total revenue — sum actual payments received from invoices only (excludes production_receipts)
    const totalRevenue = (AppState.billings || [])
        .filter(b => (b.type || 'invoice') !== 'production_receipt')
        .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);
    if (revenueValueEl) revenueValueEl.textContent = '₱' + totalRevenue.toLocaleString('en-PH', { maximumFractionDigits: 2 });

    // Revenue trend (this month vs last month)
    if (revenueTrendEl) {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = thisMonthStart;

        const thisMonthRevenue = (AppState.billings || [])
            .filter(b => (b.type || 'invoice') !== 'production_receipt' && new Date(b.createdAt) >= thisMonthStart)
            .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);
        const lastMonthRevenue = (AppState.billings || [])
            .filter(b => {
                const d = new Date(b.createdAt);
                return (b.type || 'invoice') !== 'production_receipt' && d >= lastMonthStart && d < lastMonthEnd;
            })
            .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);

        const revenueChange = lastMonthRevenue > 0 ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100) : 0;
        const dir = revenueChange >= 0 ? '↑' : '↓';
        const color = revenueChange >= 0 ? '#16A34A' : '#DC2626';
        revenueTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(revenueChange)}%</span> from last month`;
    }

    updateActivityFeed();
}

function updateRevenueChart() {
    const sel = document.getElementById('revenuePeriodSelect');
    const selected = sel ? sel.value : 'last_6_months';

    switch (selected) {
        case 'this_year': updateThisYearChart(); break;
        case 'last_12_months': updateLast12MonthsChart(); break;
        case 'last_6_months': updateMonthlyRevenueChart(); break;
        case 'this_week': updateThisWeekChart(); break;
        case 'this_day': updateDailyRevenueChart(); break;
        default: updateMonthlyRevenueChart();
    }
}

function updateMonthlyRevenueChart() {
    const months = [];
    const revenues = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(monthNames[date.getMonth()]);
        const monthRevenue = (AppState.billings || [])
            .filter(b => {
                        if ((b.type || 'invoice') === 'production_receipt') return false;
                
                const d = new Date(b.createdAt);
                return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
            })
            .reduce((sum, b) => sum + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateLast12MonthsChart() {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const months = [];
    const revenues = [];
    for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(monthNames[date.getMonth()]);
        const monthRevenue = (AppState.billings || []).filter(b => {
            
            const d = new Date(b.createdAt);
            return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateThisYearChart() {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const months = [];
    const revenues = [];
    for (let m = 0; m <= now.getMonth(); m++) {
        months.push(monthNames[m]);
        const monthRevenue = (AppState.billings || []).filter(b => {
            
            const d = new Date(b.createdAt);
            return d.getMonth() === m && d.getFullYear() === now.getFullYear();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateThisWeekChart() {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const labels = [];
    const revenues = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(today.getFullYear(), today.getMonth(), diff);
    for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        labels.push(dayNames[i]);
        const dayRevenue = (AppState.billings || []).filter(b => {
            
            const od = new Date(b.createdAt);
            return od.toDateString() === d.toDateString();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(dayRevenue);
    }
    renderBarsChart(labels, revenues);
}

function updateDailyRevenueChart() {
    const labels = [];
    const revenues = [];
    const today = new Date();
    for (let h = 0; h < 24; h++) {
        labels.push(h % 6 === 0 ? (h === 0 ? '12am' : h < 12 ? h + 'am' : h === 12 ? '12pm' : (h - 12) + 'pm') : '');
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, 0, 0);
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, 59, 59);
        const hourRevenue = (AppState.billings || []).filter(b => {
            
            const od = new Date(b.createdAt);
            return od >= start && od <= end;
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(hourRevenue);
    }
    renderBarsChart(labels, revenues);
}

function renderBarsChart(labels, values) {
    const barsContainer = document.querySelector('.revenue-bars');
    if (!barsContainer) return;
    const maxRevenue = Math.max(...values, 0);

    // ── Layout constants ─────────────────────────────────────────
    const W = 700, H = 260;
    const padL = 62, padR = 32, padT = 44, padB = 38;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const n = values.length;
    const hasData = maxRevenue > 0;

    // ── Y-axis: nice rounded max ──────────────────────────────────
    const nTicks = 4;
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxRevenue || 1)));
    const roundedMax = hasData ? (Math.ceil(maxRevenue / magnitude) * magnitude || 1000) : 1000;
    const ticks = [];
    for (let i = 0; i <= nTicks; i++) ticks.push(Math.round(roundedMax * (i / nTicks)));

    const yGridLines = ticks.map(tick => {
        const y = padT + chartH - (tick / roundedMax) * chartH;
        const label = tick >= 1000 ? '₱' + (tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1) + 'K' : '₱' + tick;
        return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}"
                stroke="#EDE9E1" stroke-width="1" stroke-dasharray="5,4"/>
            <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end"
                font-size="11" fill="#B0A898" font-family="inherit" font-weight="500">${label}</text>
        `;
    }).join('');

    // ── Compute point positions ────────────────────────────────────
    const pts = values.map((v, i) => {
        const x = padL + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
        const y = padT + chartH - (v / roundedMax) * chartH;
        return { x, y, v };
    });

    // ── Catmull-Rom smooth path (avoids unnatural humps) ──────────
    function smoothPath(points) {
        if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
        if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[Math.max(i - 1, 0)];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[Math.min(i + 2, points.length - 1)];
            const tension = 0.4;
            const cp1x = p1.x + (p2.x - p0.x) * tension / 2;
            const cp1y = p1.y + (p2.y - p0.y) * tension / 2;
            const cp2x = p2.x - (p3.x - p1.x) * tension / 2;
            const cp2y = p2.y - (p3.y - p1.y) * tension / 2;
            d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
        }
        return d;
    }

    const linePath = smoothPath(pts);
    const baseline = padT + chartH;
    const areaPath = linePath +
        ` L ${pts[pts.length - 1].x.toFixed(2)} ${baseline}` +
        ` L ${pts[0].x.toFixed(2)} ${baseline} Z`;

    // ── X-axis labels ──────────────────────────────────────────────
    const xLabels = labels.map((lbl, i) => {
        const x = padL + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
        return `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle"
            font-size="11.5" fill="#A09488" font-family="inherit" font-weight="500">${lbl}</text>`;
    }).join('');

    // ── Baseline axis line ─────────────────────────────────────────
    const axisLine = `<line x1="${padL}" y1="${baseline}" x2="${W - padR}" y2="${baseline}"
        stroke="#E0DAD0" stroke-width="1.5"/>`;

    // ── Peak callout ───────────────────────────────────────────────
    const peakIdx = values.indexOf(maxRevenue);
    const peak = pts[peakIdx];
    const peakLabel = maxRevenue >= 1000
        ? '₱' + (maxRevenue / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
        : '₱' + Math.round(maxRevenue);
    const pillW = peakLabel.length * 7.5 + 16;
    const pillX = Math.min(Math.max(peak.x - pillW / 2, padL), W - padR - pillW);
    const pillY = peak.y - 32;

    // ── Dot markers ───────────────────────────────────────────────
    const dots = pts.map((p, i) => {
        const isPeak = i === peakIdx;
        return isPeak
            ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#C9A227" stroke="white" stroke-width="2.5"/>`
            : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="white" stroke="#D4AF37" stroke-width="2"/>`;
    }).join('');

    // ── Render ─────────────────────────────────────────────────────
    barsContainer.style.cssText = 'display:block;width:100%;padding:0;';
    barsContainer.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible;" preserveAspectRatio="xMidYMid meet">
            <defs>
                <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stop-color="#D4AF37" stop-opacity="0.20"/>
                    <stop offset="60%"  stop-color="#D4AF37" stop-opacity="0.07"/>
                    <stop offset="100%" stop-color="#D4AF37" stop-opacity="0.00"/>
                </linearGradient>
            </defs>

            <!-- Grid lines & Y labels -->
            ${yGridLines}

            <!-- Baseline -->
            ${axisLine}

            <!-- Area fill -->
            ${hasData ? `<path d="${areaPath}" fill="url(#revenueAreaGrad)"/>` : ''}

            <!-- Line: flat baseline when no data -->
            ${hasData
                ? `<path d="${linePath}" fill="none" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
                : `<line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#D4AF37" stroke-width="2" stroke-dasharray="6,4" opacity="0.4"/>`
            }

            <!-- Dots -->
            ${hasData ? dots : ''}

            <!-- Peak pill callout -->
            ${hasData ? `
            <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="20"
                rx="10" fill="#1A2332" opacity="0.88"/>
            <text x="${(pillX + pillW / 2).toFixed(1)}" y="${(pillY + 13.5).toFixed(1)}"
                text-anchor="middle" font-size="11" font-weight="700"
                fill="#F5D97A" font-family="inherit">${peakLabel}</text>
            ` : `
            <text x="${(padL + chartW / 2).toFixed(1)}" y="${(padT + chartH / 2 + 6).toFixed(1)}"
                text-anchor="middle" font-size="13" fill="#C9C2B8" font-family="inherit" font-weight="500">No revenue data for this period</text>
            `}

            <!-- X labels -->
            ${xLabels}
        </svg>
    `;
}

function updateActivityFeed() {
    const activities = [];

    (AppState.orders || []).forEach(order => {
        if (!order.createdAt) return;
        activities.push({
            type: 'order',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
            iconBg: '#FFF8E1',
            title: 'New Order Received',
            description: `Order #${order.orderId} — ${order.customerName || 'Customer'}`,
            date: new Date(order.createdAt)
        });
    });

    (AppState.jobOrders || []).forEach(jo => {
        if (!jo.createdAt) return;
        activities.push({
            type: 'joborder',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9C27B0" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
            iconBg: '#F3E5F5',
            title: 'Job Order Created',
            description: `Job #${jo.jobId} — ${jo.clientName || 'Client'}`,
            date: new Date(jo.createdAt)
        });
    });

    (AppState.productions || []).forEach(prod => {
        if (!prod.createdAt) return;
        activities.push({
            type: 'production',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2.5"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>`,
            iconBg: '#E3F2FD',
            title: 'Production Batch Created',
            description: `Batch #${prod.batchId} — ${prod.clientName || prod.garmentType || ''}`,
            date: new Date(prod.createdAt)
        });
    });

    (AppState.billings || []).forEach(b => {
        if (!b.createdAt || (b.status||'').toLowerCase() !== 'paid') return;
        activities.push({
            type: 'billing',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
            iconBg: '#E8F5E9',
            title: 'Invoice Paid',
            description: `${b.invoiceId} — ${b.customerName || 'Customer'} · ₱${(parseFloat(b.amount)||0).toLocaleString('en-PH')}`,
            date: new Date(b.createdAt)
        });
    });

    (AppState.inventoryManagementItems || []).forEach(item => {
        if (!item.createdAt) return;
        activities.push({
            type: 'inventory',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F39C12" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
            iconBg: '#FFF3E0',
            title: 'Inventory Added',
            description: `${item.name || item.itemName || 'Item'} — ${item.quantity || 0} ${item.unit || 'units'}`,
            date: new Date(item.createdAt)
        });
    });

    activities.sort((a, b) => b.date - a.date);
    const recentActivities = activities.slice(0, 8);

    const activityList = document.getElementById('activityList');
    if (!activityList) return;

    if (recentActivities.length > 0) {
        activityList.innerHTML = recentActivities.map(activity => {
            const now = new Date();
            const diff = now - activity.date;
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            let timeAgo = 'just now';
            if (minutes > 0 && hours === 0) timeAgo = `${minutes}m ago`;
            if (hours > 0 && hours < 24) timeAgo = `${hours}h ago`;
            if (days >= 1) timeAgo = `${days}d ago`;

            return `
                <li style="display:flex;align-items:flex-start;gap:10px;">
                    <div style="width:28px;height:28px;background:${activity.iconBg};border-radius:6px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">
                        ${activity.icon}
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-size:12px;font-weight:600;color:#1A2332;margin-bottom:2px;">${activity.title}</div>
                        <div style="font-size:11px;color:#9CA3AF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activity.description}</div>
                    </div>
                    <div style="font-size:11px;color:#9CA3AF;white-space:nowrap;flex-shrink:0;">${timeAgo}</div>
                </li>
            `;
        }).join('');
    } else {
        activityList.innerHTML = '<li style="text-align:center;padding:2rem 0;color:#9CA3AF;font-size:13px;">No recent activity yet</li>';
    }
}

// Weekly revenue chart (kept for backward compatibility)
function updateWeeklyRevenueChart(selectedWeek) {
    const weekNumber = parseInt(selectedWeek.replace('week', ''));
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const days = [];
    const revenues = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(today.getFullYear(), today.getMonth(), diff);
    const weeksBack = 5 - weekNumber;
    for (let i = 0; i < weeksBack; i++) weekStart.setDate(weekStart.getDate() - 7);
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        days.push(dayNames[i]);
        const dayRevenue = (AppState.orders || [])
            .filter(order => {
                const orderDateRaw = order.dateCreated || order.createdDate;
                if (!orderDateRaw) return false;
                return new Date(orderDateRaw).toDateString() === date.toDateString();
            })
            .reduce((sum, order) => sum + (parseFloat(order.quotedAmount || order.totalAmount || order.paidTotal || 0) || 0), 0);
        revenues.push(dayRevenue);
    }
    renderBarsChart(days, revenues);// ==========================================================
// dashboard.js
// GoldenThreads IMS – Dashboard overview, stats cards, activity feed
// ==========================================================

// ==========================================
// DASHBOARD MODULE
// ==========================================
function loadDashboardContent() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="padding:0;">

            <!-- KPI Stat Cards -->
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px;">

                <!-- Active Orders -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#FFF8E1;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Active Job Orders</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashOrderCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="orderTrend">vs last week</div>
                </div>

                <!-- In Production -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#E3F2FD;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">In Production</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashProductionCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="productionTrend">vs last month</div>
                </div>

                <!-- Low Stock Items -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#FFF3E0;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F39C12" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Low Stock Items</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="dashInventoryCount">0</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="inventoryTrend">Need reorder</div>
                </div>

                <!-- Monthly Revenue -->
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:#E8F5E9;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Revenue</span>
                    </div>
                    <div style="font-size:20px;font-weight:700;color:#1A2332;" id="dashRevenueValue">₱0.00</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;" id="revenueTrend">From paid invoices</div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;margin-bottom:20px;">
                <div style="margin-bottom:16px;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Quick Actions</h3>
                    <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Common tasks at a glance</p>
                </div>
                <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;" id="quickActionsGrid">
                </div>
            </div>

            <!-- Charts + Activity Row -->
            <div style="display:grid;grid-template-columns:1fr 340px;gap:16px;margin-bottom:20px;">

                <!-- Revenue Chart Card -->
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                        <div>
                            <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Revenue Overview</h3>
                            <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Paid invoices over time</p>
                        </div>
                        <select id="revenuePeriodSelect" onchange="updateRevenueChart()" style="padding:7px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;outline:none;">
                            <option value="this_day">Today</option>
                            <option value="this_week">This Week</option>
                            <option value="last_6_months" selected>Last 6 Months</option>
                            <option value="this_year">This Year</option>
                        </select>
                    </div>
                    <div class="revenue-bars" style="min-height:240px;display:flex;align-items:center;justify-content:center;color:#9CA3AF;font-size:13px;">
                        No revenue data yet
                    </div>
                </div>

                <!-- Recent Activity Card -->
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="margin-bottom:16px;">
                        <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Recent Activity</h3>
                        <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Latest updates</p>
                    </div>
                    <ul class="activity-list" id="activityList" style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:12px;">
                        <li style="text-align:center;padding:2rem 0;color:#9CA3AF;font-size:13px;">No recent activity yet</li>
                    </ul>
                </div>
            </div>

        </div>
    `;

    updateDashboardStats();
    updateRevenueChart();
    renderQuickActions();
}

function renderQuickActions() {
    const grid = document.getElementById('quickActionsGrid');
    if (!grid) return;

    const rawRole = (AppState.currentUser?.role || '').toLowerCase().trim();
    const isAdmin = (rawRole === 'admin' || rawRole === 'administrator');
    const restricted = AppState._restrictedPages || [];

    // All possible quick action tiles
    const allTiles = [
        {
            page: 'joborders', dataAttr: 'job_orders', label: 'New Order',
            iconBg: '#FFF8E1', iconColor: '#D4AF37',
            icon: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'
        },
        {
            page: 'inventory', dataAttr: 'inventory', label: 'Add Inventory',
            iconBg: '#E3F2FD', iconColor: '#2196F3',
            icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>'
        },
        {
            page: 'production', dataAttr: 'Production_Quality', label: 'Production',
            iconBg: '#E8F5E9', iconColor: '#27AE60',
            icon: '<circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>'
        },
        {
            page: 'reports', dataAttr: 'reports', label: 'View Reports',
            iconBg: '#F3E5F5', iconColor: '#9C27B0',
            icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'
        },
        {
            page: 'billing', dataAttr: 'billing_delivery', label: 'Billing',
            iconBg: '#FEF3C7', iconColor: '#F59E0B',
            icon: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"/>'
        },
        {
            page: 'payroll', dataAttr: 'Employee_Payroll', label: 'Payroll',
            iconBg: '#FCE4EC', iconColor: '#E91E63',
            icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
        }
    ];

    // Filter to only tiles the current role can access
    const visibleTiles = allTiles.filter(t => !restricted.includes(t.dataAttr));

    // Always use 1 row — all tiles in a single row (6 for admin, fewer for restricted roles)
    const cols = visibleTiles.length;
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    const tileStyle = `display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px 16px;border:1px solid #F0F0F0;border-radius:10px;text-decoration:none;transition:all 0.2s;background:#FAFAFA;`;

    grid.innerHTML = visibleTiles.map(t => `
        <a href="#" onclick="event.preventDefault(); safeNavigateTo('${t.page}')"
            style="${tileStyle}"
            onmouseover="this.style.borderColor='#D4AF37';this.style.background='#FFFBF0';"
            onmouseout="this.style.borderColor='#F0F0F0';this.style.background='#FAFAFA';">
            <div style="width:40px;height:40px;background:${t.iconBg};border-radius:8px;display:flex;align-items:center;justify-content:center;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${t.iconColor}" stroke-width="2">${t.icon}</svg>
            </div>
            <span style="font-size:13px;font-weight:600;color:#1A2332;">${t.label}</span>
        </a>
    `).join('');
}

function updateDashboardStats() {
    const orderCountEl = document.getElementById('dashOrderCount');
    const productionCountEl = document.getElementById('dashProductionCount');
    const inventoryCountEl = document.getElementById('dashInventoryCount');
    const revenueValueEl = document.getElementById('dashRevenueValue');
    const orderTrendEl = document.getElementById('orderTrend');
    const productionTrendEl = document.getElementById('productionTrend');
    const inventoryTrendEl = document.getElementById('inventoryTrend');
    const revenueTrendEl = document.getElementById('revenueTrend');

    // Count only active job orders — exclude completed/delivered/cancelled on the job itself,
    // AND exclude any whose linked production batch is fully completed
    const activeOrders = (AppState.jobOrders || []).filter(jo => {
        const s = (jo.status || '').toLowerCase().trim();
        if (s === 'completed' || s === 'delivered' || s === 'cancelled' || s === 'done' || s === 'finished') return false;
        // Also exclude if the linked production batch is fully completed
        const linkedBatch = (AppState.productions || []).find(b =>
            String(b.jobOrderId) === String(jo.id) ||
            String(b.jobOrderRef) === String(jo.jobId) ||
            String(b.jobOrderRef) === String(jo.jobOrderId)
        );
        if (linkedBatch && linkedBatch.isFullyCompleted) return false;
        return true;
    }).length;
    if (orderCountEl) orderCountEl.textContent = activeOrders;

    // Calculate job order trend (this week vs last week)
    if (orderTrendEl) {
        const now = new Date();
        const thisWeekStart = new Date(now);
        thisWeekStart.setDate(now.getDate() - now.getDay());
        const lastWeekStart = new Date(thisWeekStart);
        lastWeekStart.setDate(thisWeekStart.getDate() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 7);

        const thisWeekOrders = (AppState.jobOrders || []).filter(o => new Date(o.createdAt) >= thisWeekStart).length;
        const lastWeekOrders = (AppState.jobOrders || []).filter(o => {
            const d = new Date(o.createdAt);
            return d >= lastWeekStart && d < lastWeekEnd;
        }).length;

        const orderChange = lastWeekOrders > 0 ? Math.round(((thisWeekOrders - lastWeekOrders) / lastWeekOrders) * 100) : 0;
        const dir = orderChange >= 0 ? '↑' : '↓';
        const color = orderChange >= 0 ? '#16A34A' : '#DC2626';
        orderTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(orderChange)}%</span> vs last week`;
    }

    // Count in-progress productions
    const inProgressProductions = (AppState.productions || []).filter(p => p.status !== 'completed').length;
    if (productionCountEl) productionCountEl.textContent = inProgressProductions;

    // Calculate production trend (current vs last month)
    if (productionTrendEl) {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = thisMonthStart;

        const thisMonthProductions = AppState.productions.filter(p => new Date(p.createdAt) >= thisMonthStart).length;
        const lastMonthProductions = AppState.productions.filter(p => {
            const d = new Date(p.createdAt);
            return d >= lastMonthStart && d < lastMonthEnd;
        }).length;

        const productionChange = lastMonthProductions > 0 ? Math.round(((thisMonthProductions - lastMonthProductions) / lastMonthProductions) * 100) : 0;
        const dir = productionChange >= 0 ? '↑' : '↓';
        const color = productionChange >= 0 ? '#16A34A' : '#DC2626';
        productionTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(productionChange)}%</span> vs last month`;
    }

    // Count low-stock inventory items
    const lowStockItems = (AppState.inventoryManagementItems || []).filter(item => {
        const qty = parseFloat(item.quantity) || 0;
        const reorder = parseFloat(item.reorderLevel) || 5;
        return qty <= reorder;
    }).length;
    if (inventoryCountEl) inventoryCountEl.textContent = lowStockItems;
    if (inventoryTrendEl) {
        const color = lowStockItems > 0 ? '#F39C12' : '#16A34A';
        inventoryTrendEl.innerHTML = lowStockItems > 0
            ? `<span style="color:${color};font-weight:600;">${lowStockItems} item${lowStockItems === 1 ? '' : 's'}</span> need reorder`
            : `<span style="color:${color};font-weight:600;">All stocked</span>`;
    }

    // Total revenue — sum actual payments received from invoices only (excludes production_receipts)
    const totalRevenue = (AppState.billings || [])
        .filter(b => (b.type || 'invoice') !== 'production_receipt')
        .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);
    if (revenueValueEl) revenueValueEl.textContent = '₱' + totalRevenue.toLocaleString('en-PH', { maximumFractionDigits: 2 });

    // Revenue trend (this month vs last month)
    if (revenueTrendEl) {
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = thisMonthStart;

        const thisMonthRevenue = (AppState.billings || [])
            .filter(b => (b.type || 'invoice') !== 'production_receipt' && new Date(b.createdAt) >= thisMonthStart)
            .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);
        const lastMonthRevenue = (AppState.billings || [])
            .filter(b => {
                const d = new Date(b.createdAt);
                return (b.type || 'invoice') !== 'production_receipt' && d >= lastMonthStart && d < lastMonthEnd;
            })
            .reduce((sum, billing) => sum + (parseFloat(billing.amountPaid) || 0), 0);

        const revenueChange = lastMonthRevenue > 0 ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100) : 0;
        const dir = revenueChange >= 0 ? '↑' : '↓';
        const color = revenueChange >= 0 ? '#16A34A' : '#DC2626';
        revenueTrendEl.innerHTML = `<span style="color:${color};font-weight:600;">${dir} ${Math.abs(revenueChange)}%</span> from last month`;
    }

    updateActivityFeed();
}

function updateRevenueChart() {
    const sel = document.getElementById('revenuePeriodSelect');
    const selected = sel ? sel.value : 'last_6_months';

    switch (selected) {
        case 'this_year': updateThisYearChart(); break;
        case 'last_12_months': updateLast12MonthsChart(); break;
        case 'last_6_months': updateMonthlyRevenueChart(); break;
        case 'this_week': updateThisWeekChart(); break;
        case 'this_day': updateDailyRevenueChart(); break;
        default: updateMonthlyRevenueChart();
    }
}

function updateMonthlyRevenueChart() {
    const months = [];
    const revenues = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(monthNames[date.getMonth()]);
        const monthRevenue = (AppState.billings || [])
            .filter(b => {
                        if ((b.type || 'invoice') === 'production_receipt') return false;
                
                const d = new Date(b.createdAt);
                return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
            })
            .reduce((sum, b) => sum + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateLast12MonthsChart() {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const months = [];
    const revenues = [];
    for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(monthNames[date.getMonth()]);
        const monthRevenue = (AppState.billings || []).filter(b => {
            
            const d = new Date(b.createdAt);
            return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateThisYearChart() {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const months = [];
    const revenues = [];
    for (let m = 0; m <= now.getMonth(); m++) {
        months.push(monthNames[m]);
        const monthRevenue = (AppState.billings || []).filter(b => {
            
            const d = new Date(b.createdAt);
            return d.getMonth() === m && d.getFullYear() === now.getFullYear();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(monthRevenue);
    }
    renderBarsChart(months, revenues);
}

function updateThisWeekChart() {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const labels = [];
    const revenues = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(today.getFullYear(), today.getMonth(), diff);
    for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        labels.push(dayNames[i]);
        const dayRevenue = (AppState.billings || []).filter(b => {
            
            const od = new Date(b.createdAt);
            return od.toDateString() === d.toDateString();
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(dayRevenue);
    }
    renderBarsChart(labels, revenues);
}

function updateDailyRevenueChart() {
    const labels = [];
    const revenues = [];
    const today = new Date();
    for (let h = 0; h < 24; h++) {
        labels.push(h % 6 === 0 ? (h === 0 ? '12am' : h < 12 ? h + 'am' : h === 12 ? '12pm' : (h - 12) + 'pm') : '');
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, 0, 0);
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, 59, 59);
        const hourRevenue = (AppState.billings || []).filter(b => {
            
            const od = new Date(b.createdAt);
            return od >= start && od <= end;
        }).reduce((s, b) => s + (parseFloat(b.amountPaid) || 0), 0);
        revenues.push(hourRevenue);
    }
    renderBarsChart(labels, revenues);
}

function renderBarsChart(labels, values) {
    const barsContainer = document.querySelector('.revenue-bars');
    if (!barsContainer) return;
    const maxRevenue = Math.max(...values, 0);

    if (maxRevenue === 0) {
        barsContainer.style.cssText = 'min-height:280px;display:flex;align-items:center;justify-content:center;color:#9CA3AF;font-size:13px;flex-direction:column;gap:8px;';
        barsContainer.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" stroke-width="1.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            <span>No revenue data for this period</span>
        `;
        return;
    }

    // ── Layout constants ─────────────────────────────────────────
    const W = 700, H = 260;
    const padL = 62, padR = 32, padT = 44, padB = 38;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const n = values.length;

    // ── Y-axis: nice rounded max ──────────────────────────────────
    const nTicks = 4;
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxRevenue || 1)));
    const roundedMax = Math.ceil(maxRevenue / magnitude) * magnitude || 1000;
    const ticks = [];
    for (let i = 0; i <= nTicks; i++) ticks.push(Math.round(roundedMax * (i / nTicks)));

    const yGridLines = ticks.map(tick => {
        const y = padT + chartH - (tick / roundedMax) * chartH;
        const label = tick >= 1000 ? '₱' + (tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1) + 'K' : '₱' + tick;
        return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}"
                stroke="#EDE9E1" stroke-width="1" stroke-dasharray="5,4"/>
            <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end"
                font-size="11" fill="#B0A898" font-family="inherit" font-weight="500">${label}</text>
        `;
    }).join('');

    // ── Compute point positions ────────────────────────────────────
    const pts = values.map((v, i) => {
        const x = padL + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
        const y = padT + chartH - (v / roundedMax) * chartH;
        return { x, y, v };
    });

    // ── Catmull-Rom smooth path (avoids unnatural humps) ──────────
    function smoothPath(points) {
        if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
        if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[Math.max(i - 1, 0)];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[Math.min(i + 2, points.length - 1)];
            const tension = 0.4;
            const cp1x = p1.x + (p2.x - p0.x) * tension / 2;
            const cp1y = p1.y + (p2.y - p0.y) * tension / 2;
            const cp2x = p2.x - (p3.x - p1.x) * tension / 2;
            const cp2y = p2.y - (p3.y - p1.y) * tension / 2;
            d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
        }
        return d;
    }

    const linePath = smoothPath(pts);
    const baseline = padT + chartH;
    const areaPath = linePath +
        ` L ${pts[pts.length - 1].x.toFixed(2)} ${baseline}` +
        ` L ${pts[0].x.toFixed(2)} ${baseline} Z`;

    // ── X-axis labels ──────────────────────────────────────────────
    const xLabels = labels.map((lbl, i) => {
        const x = padL + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
        return `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle"
            font-size="11.5" fill="#A09488" font-family="inherit" font-weight="500">${lbl}</text>`;
    }).join('');

    // ── Baseline axis line ─────────────────────────────────────────
    const axisLine = `<line x1="${padL}" y1="${baseline}" x2="${W - padR}" y2="${baseline}"
        stroke="#E0DAD0" stroke-width="1.5"/>`;

    // ── Peak callout ───────────────────────────────────────────────
    const peakIdx = values.indexOf(maxRevenue);
    const peak = pts[peakIdx];
    const peakLabel = maxRevenue >= 1000
        ? '₱' + (maxRevenue / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
        : '₱' + Math.round(maxRevenue);
    const pillW = peakLabel.length * 7.5 + 16;
    const pillX = Math.min(Math.max(peak.x - pillW / 2, padL), W - padR - pillW);
    const pillY = peak.y - 32;

    // ── Dot markers ───────────────────────────────────────────────
    const dots = pts.map((p, i) => {
        const isPeak = i === peakIdx;
        return isPeak
            ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#C9A227" stroke="white" stroke-width="2.5"/>`
            : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="white" stroke="#D4AF37" stroke-width="2"/>`;
    }).join('');

    // ── Render ─────────────────────────────────────────────────────
    barsContainer.style.cssText = 'display:block;width:100%;padding:0;';
    barsContainer.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible;" preserveAspectRatio="xMidYMid meet">
            <defs>
                <linearGradient id="revenueAreaGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stop-color="#D4AF37" stop-opacity="0.20"/>
                    <stop offset="60%"  stop-color="#D4AF37" stop-opacity="0.07"/>
                    <stop offset="100%" stop-color="#D4AF37" stop-opacity="0.00"/>
                </linearGradient>
            </defs>

            <!-- Grid lines & Y labels -->
            ${yGridLines}

            <!-- Baseline -->
            ${axisLine}

            <!-- Area fill -->
            ${hasData ? `<path d="${areaPath}" fill="url(#revenueAreaGrad2)"/>` : ''}

            <!-- Line: flat baseline when no data -->
            ${hasData
                ? `<path d="${linePath}" fill="none" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
                : `<line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#D4AF37" stroke-width="2" stroke-dasharray="6,4" opacity="0.4"/>`
            }

            <!-- Dots -->
            ${hasData ? dots : ''}

            <!-- Peak pill callout -->
            ${hasData ? `
            <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="20"
                rx="10" fill="#1A2332" opacity="0.88"/>
            <text x="${(pillX + pillW / 2).toFixed(1)}" y="${(pillY + 13.5).toFixed(1)}"
                text-anchor="middle" font-size="11" font-weight="700"
                fill="#F5D97A" font-family="inherit">${peakLabel}</text>
            ` : `
            <text x="${(padL + chartW / 2).toFixed(1)}" y="${(padT + chartH / 2 + 6).toFixed(1)}"
                text-anchor="middle" font-size="13" fill="#C9C2B8" font-family="inherit" font-weight="500">No revenue data for this period</text>
            `}

            <!-- X labels -->
            ${xLabels}
        </svg>
    `;
}

function updateActivityFeed() {
    const activities = [];

    (AppState.orders || []).forEach(order => {
        if (!order.createdAt) return;
        activities.push({
            type: 'order',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
            iconBg: '#FFF8E1',
            title: 'New Order Received',
            description: `Order #${order.orderId} — ${order.customerName || 'Customer'}`,
            date: new Date(order.createdAt)
        });
    });

    (AppState.jobOrders || []).forEach(jo => {
        if (!jo.createdAt) return;
        activities.push({
            type: 'joborder',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9C27B0" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
            iconBg: '#F3E5F5',
            title: 'Job Order Created',
            description: `Job #${jo.jobId} — ${jo.clientName || 'Client'}`,
            date: new Date(jo.createdAt)
        });
    });

    (AppState.productions || []).forEach(prod => {
        if (!prod.createdAt) return;
        activities.push({
            type: 'production',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2.5"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>`,
            iconBg: '#E3F2FD',
            title: 'Production Batch Created',
            description: `Batch #${prod.batchId} — ${prod.clientName || prod.garmentType || ''}`,
            date: new Date(prod.createdAt)
        });
    });

    (AppState.billings || []).forEach(b => {
        if (!b.createdAt || (b.status||'').toLowerCase() !== 'paid') return;
        activities.push({
            type: 'billing',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
            iconBg: '#E8F5E9',
            title: 'Invoice Paid',
            description: `${b.invoiceId} — ${b.customerName || 'Customer'} · ₱${(parseFloat(b.amount)||0).toLocaleString('en-PH')}`,
            date: new Date(b.createdAt)
        });
    });

    (AppState.inventoryManagementItems || []).forEach(item => {
        if (!item.createdAt) return;
        activities.push({
            type: 'inventory',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F39C12" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
            iconBg: '#FFF3E0',
            title: 'Inventory Added',
            description: `${item.name || item.itemName || 'Item'} — ${item.quantity || 0} ${item.unit || 'units'}`,
            date: new Date(item.createdAt)
        });
    });

    activities.sort((a, b) => b.date - a.date);
    const recentActivities = activities.slice(0, 8);

    const activityList = document.getElementById('activityList');
    if (!activityList) return;

    if (recentActivities.length > 0) {
        activityList.innerHTML = recentActivities.map(activity => {
            const now = new Date();
            const diff = now - activity.date;
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            let timeAgo = 'just now';
            if (minutes > 0 && hours === 0) timeAgo = `${minutes}m ago`;
            if (hours > 0 && hours < 24) timeAgo = `${hours}h ago`;
            if (days >= 1) timeAgo = `${days}d ago`;

            return `
                <li style="display:flex;align-items:flex-start;gap:10px;">
                    <div style="width:28px;height:28px;background:${activity.iconBg};border-radius:6px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">
                        ${activity.icon}
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-size:12px;font-weight:600;color:#1A2332;margin-bottom:2px;">${activity.title}</div>
                        <div style="font-size:11px;color:#9CA3AF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activity.description}</div>
                    </div>
                    <div style="font-size:11px;color:#9CA3AF;white-space:nowrap;flex-shrink:0;">${timeAgo}</div>
                </li>
            `;
        }).join('');
    } else {
        activityList.innerHTML = '<li style="text-align:center;padding:2rem 0;color:#9CA3AF;font-size:13px;">No recent activity yet</li>';
    }
}

// Weekly revenue chart (kept for backward compatibility)
function updateWeeklyRevenueChart(selectedWeek) {
    const weekNumber = parseInt(selectedWeek.replace('week', ''));
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const days = [];
    const revenues = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(today.getFullYear(), today.getMonth(), diff);
    const weeksBack = 5 - weekNumber;
    for (let i = 0; i < weeksBack; i++) weekStart.setDate(weekStart.getDate() - 7);
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        days.push(dayNames[i]);
        const dayRevenue = (AppState.orders || [])
            .filter(order => {
                const orderDateRaw = order.dateCreated || order.createdDate;
                if (!orderDateRaw) return false;
                return new Date(orderDateRaw).toDateString() === date.toDateString();
            })
            .reduce((sum, order) => sum + (parseFloat(order.quotedAmount || order.totalAmount || order.paidTotal || 0) || 0), 0);
        revenues.push(dayRevenue);
    }
    renderBarsChart(days, revenues);
}
}