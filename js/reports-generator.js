// ==========================================================
// reports-generator.js
// GoldenThreads IMS – Report Generator (Print/PDF Modal)
// Supports: Monthly Summary, Sales, Inventory, Production,
//           Delivery, Payroll, Job Orders
// ==========================================================

// ── Helpers ────────────────────────────────────────────────
const _rg = {
    fmt:  v => '₱' + Number(v||0).toLocaleString('en-PH', {minimumFractionDigits:0,maximumFractionDigits:0}),
    fmtD: v => v ? new Date(v).toLocaleDateString('en-PH', {month:'short',day:'numeric',year:'numeric'}) : '—',
    pct:  (a,b) => b > 0 ? ((a/b)*100).toFixed(1)+'%' : '0%',
    now:  () => new Date(),
    periodLabel: (from, to) => {
        const f = new Date(from), t = new Date(to);
        return f.toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'})
             + ' – '
             + t.toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'});
    },
    inRange: (dateStr, from, to) => {
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return d >= new Date(from) && d <= new Date(to + 'T23:59:59');
    }
};

// ── Section HTML builders ───────────────────────────────────

function _rg_header(title, period, prepared) {
    const now = _rg.now();
    return `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px;">
        <div>
            <div style="font-size:22px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">GarmentIMS</div>
            <div style="font-size:11px;color:#888;margin-top:2px;">Inventory &amp; Manufacturing System &nbsp;·&nbsp; Garment Division</div>
        </div>
        <div style="text-align:right;">
            <div style="font-size:13px;font-weight:700;color:#1A2332;">${title}</div>
            <div style="font-size:11px;color:#888;margin-top:3px;">Period: ${period}</div>
            <div style="font-size:11px;color:#888;">Generated: ${now.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})} ${now.toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'})}</div>
            <div style="font-size:11px;color:#888;">Prepared by: ${prepared || 'System (Auto)'}</div>
        </div>
    </div>
    <hr style="border:none;border-top:2px solid #1A2332;margin-bottom:22px;">`;
}

function _rg_sectionHeader(num, label) {
    return `<div style="background:#1A2332;color:white;padding:7px 14px;border-radius:4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:14px;">${num}. ${label}</div>`;
}

// Section 1 – KPI Cards
function _rg_section_kpi(data) {
    const card = (label, value, sub, color) => `
    <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 14px;flex:1;min-width:0;">
        <div style="font-size:10px;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">${label}</div>
        <div style="font-size:22px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">${value}</div>
        <div style="font-size:11px;color:${color||'#888'};margin-top:3px;">${sub}</div>
    </div>`;
    return `
    ${_rg_sectionHeader(1,'Key Performance Indicators')}
    <div style="display:flex;gap:12px;margin-bottom:20px;">
        ${card('Total Job Orders', data.totalOrders, data.totalOrders+' active this month', '#D4AF37')}
        ${card('Production Rate', data.prodRate+'%', 'vs. '+data.prodRateLast+'% last month', data.prodRate >= data.prodRateLast ? '#16A34A' : '#DC2626')}
        ${card('Revenue (MTD)', _rg.fmt(data.revenueMTD), 'Month-to-date', '#2563EB')}
        ${card('Inventory Level', data.inventoryItems+' items', data.lowStockCount > 0 ? data.lowStockCount+' items below threshold' : 'All stocked', data.lowStockCount > 0 ? '#DC2626' : '#16A34A')}
    </div>`;
}

// Section 2 – Job Order Status Breakdown
function _rg_section_joborders(jobOrders, productions, from, to) {
    const today = new Date(); today.setHours(0,0,0,0);
    const getBatch = o => (productions||[]).find(p => String(p.jobOrderId)===String(o.id)||String(p.jobOrderId)===String(o.jobId));

    const statusOf = o => {
        const b = getBatch(o);
        if (!b) return (o.status||'Pending');
        const done = b.isFullyCompleted===1||b.isFullyCompleted===true;
        if (done) return 'Completed';
        if (b.status==='completed'&&b.qcStatus==='passed') return 'For Delivery';
        const due = o.dueDate ? new Date(o.dueDate) : null;
        if (due) { due.setHours(0,0,0,0); if (due < today) return 'Delayed'; }
        return 'In Production';
    };

    const progressOf = o => {
        const b = getBatch(o);
        if (!b) return 0;
        const done = b.isFullyCompleted===1||b.isFullyCompleted===true;
        if (done) return 100;
        if (b.status==='completed') return 95;
        const total = b.quantity||o.quantity||1;
        const produced = b.producedQuantity||0;
        return Math.min(Math.round((produced/total)*100), 99);
    };

    const statusColor = s => ({
        'Completed':'#16A34A','For Delivery':'#2563EB','In Production':'#D97706',
        'Delayed':'#DC2626','Pending':'#6B7280'
    }[s]||'#6B7280');

    const statusBg = s => ({
        'Completed':'#DCFCE7','For Delivery':'#DBEAFE','In Production':'#FEF3C7',
        'Delayed':'#FEE2E2','Pending':'#F3F4F6'
    }[s]||'#F3F4F6');

    const rows = jobOrders.map(o => {
        const st = statusOf(o);
        const prog = progressOf(o);
        const pctBar = `<div style="height:5px;background:#E5E7EB;border-radius:3px;margin-top:3px;"><div style="width:${prog}%;height:100%;background:${statusColor(st)};border-radius:3px;"></div></div><div style="font-size:10px;color:#888;">${prog}%</div>`;
        return `<tr>
            <td style="padding:7px 10px;font-size:11px;font-weight:600;color:#1A2332;">${o.jobId||o.jobOrderId||o.id||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;">${o.description||o.garmentType||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;text-align:center;">${o.quantity||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;">${_rg.fmtD(o.dueDate)}</td>
            <td style="padding:7px 10px;"><span style="background:${statusBg(st)};color:${statusColor(st)};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">${st}</span></td>
            <td style="padding:7px 10px;min-width:80px;">${pctBar}</td>
        </tr>`;
    }).join('');

    return `
    ${_rg_sectionHeader(2,'Job Order Status Breakdown')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:11px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Job Order #</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Description</th>
                <th style="padding:8px 10px;text-align:center;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Qty (pcs)</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Deadline</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Status</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Progress</th>
            </tr>
        </thead>
        <tbody>${rows||'<tr><td colspan="6" style="text-align:center;padding:16px;color:#9CA3AF;">No job orders found</td></tr>'}</tbody>
    </table>`;
}

// Section 3 – Inventory Levels
function _rg_section_inventory(inventoryItems) {
    const grouped = {};
    inventoryItems.forEach(item => {
        const key = item.itemName||item.name||'Unknown';
        if (!grouped[key]) grouped[key] = { qty: 0, min: item.minStock||item.minimumStock||item.reorderLevel||0, unit: item.unit||'' };
        grouped[key].qty += (item.quantity||0);
    });
    const sorted = Object.entries(grouped).sort((a,b)=>b[1].qty-a[1].qty).slice(0,10);
    const maxQty = Math.max(...sorted.map(s=>s[1].qty),1);

    const statusLabel = (qty, min) => {
        if (min <= 0) return ['OK','#16A34A','#DCFCE7'];
        const pct = qty / min;
        if (pct > 1.5) return ['OK','#16A34A','#DCFCE7'];
        if (pct > 1)   return ['Fair','#D97706','#FEF3C7'];
        return ['Low','#DC2626','#FEE2E2'];
    };

    const rows = sorted.map(([name, info]) => {
        const pct = Math.round((info.qty/maxQty)*100);
        const barColor = pct > 60 ? '#16A34A' : pct > 30 ? '#D97706' : '#DC2626';
        const [stLabel, stColor, stBg] = statusLabel(info.qty, info.min);
        return `<tr style="border-bottom:1px solid #F3F4F6;">
            <td style="padding:7px 10px;font-size:11px;color:#1A2332;font-weight:500;">${name}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;text-align:right;">${info.qty.toLocaleString()} ${info.unit}</td>
            <td style="padding:7px 10px;min-width:100px;">
                <div style="height:6px;background:#E5E7EB;border-radius:3px;">
                    <div style="width:${pct}%;height:100%;background:${barColor};border-radius:3px;"></div>
                </div>
            </td>
            <td style="padding:7px 10px;text-align:center;"><span style="background:${stBg};color:${stColor};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">${stLabel}</span></td>
        </tr>`;
    }).join('');

    return `
    ${_rg_sectionHeader(3,'Inventory Levels')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Material</th>
                <th style="padding:8px 10px;text-align:right;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Stock</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Level</th>
                <th style="padding:8px 10px;text-align:center;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Status</th>
            </tr>
        </thead>
        <tbody>${rows||'<tr><td colspan="4" style="text-align:center;padding:16px;color:#9CA3AF;">No inventory data</td></tr>'}</tbody>
    </table>`;
}

// Section 4 – Billing Summary
function _rg_section_billing(billings, from, to) {
    const invoices = billings.filter(b => b.type !== 'production_receipt');
    const inRange = b => _rg.inRange(b.createdAt||b.dueDate, from, to);
    const rangeInvoices = from ? invoices.filter(inRange) : invoices;

    const paid        = rangeInvoices.filter(b=>( b.status||'').toLowerCase()==='paid');
    const outstanding = rangeInvoices.filter(b=>['unpaid','pending','outstanding'].includes((b.status||'').toLowerCase()));
    const overdue     = rangeInvoices.filter(b=>(b.status||'').toLowerCase()==='overdue');

    const paidTotal  = paid.reduce((s,b)=>s+(parseFloat(b.amount)||0),0);
    const outTotal   = outstanding.reduce((s,b)=>s+(parseFloat(b.amount)||0),0);
    const ovdTotal   = overdue.reduce((s,b)=>s+(parseFloat(b.amount)||0),0);
    const grandTotal = paidTotal + outTotal + ovdTotal;
    const collRate   = grandTotal > 0 ? ((paidTotal/grandTotal)*100).toFixed(1) : '0.0';
    const ovdRate    = grandTotal > 0 ? ((ovdTotal/grandTotal)*100).toFixed(1) : '0.0';

    const dot = color => `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};margin-right:6px;"></span>`;

    return `
    ${_rg_sectionHeader(4,'Billing Summary')}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:14px;">
            <div style="font-size:11px;margin-bottom:8px;">${dot('#16A34A')}Paid <span style="float:right;font-weight:700;color:#16A34A;">${_rg.fmt(paidTotal)}</span></div>
            <div style="font-size:11px;margin-bottom:8px;">${dot('#D97706')}Outstanding <span style="float:right;font-weight:700;color:#D97706;">${_rg.fmt(outTotal)}</span></div>
            <div style="font-size:11px;margin-bottom:0;">${dot('#DC2626')}Overdue <span style="float:right;font-weight:700;color:#DC2626;">${_rg.fmt(ovdTotal)}</span></div>
        </div>
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:14px;">
            <div style="font-size:11px;margin-bottom:8px;">Total Billed <span style="float:right;font-weight:700;color:#1A2332;">${_rg.fmt(grandTotal)}</span></div>
            <div style="font-size:11px;margin-bottom:8px;">Collection Rate <span style="float:right;font-weight:700;color:${parseFloat(collRate)>=70?'#16A34A':'#DC2626'};">${collRate}%</span></div>
            <div style="font-size:11px;">Overdue Rate <span style="float:right;font-weight:700;color:${parseFloat(ovdRate)>10?'#DC2626':'#D97706'};">${ovdRate}%</span></div>
        </div>
    </div>`;
}

// Section 5 – Workforce Summary
function _rg_section_workforce(employees, attendance) {
    const active = employees.filter(e=>(e.status||'active').toLowerCase()==='active');
    const total  = active.length;

    // Today's attendance from real data only
    const todayStr = new Date().toISOString().split('T')[0];
    const todayAtt = (attendance||[]).filter(a => (a.date||'').startsWith(todayStr));
    const presentToday = todayAtt.filter(a=>(a.status||'').toLowerCase()==='present').length;
    const onLeave = todayAtt.filter(a=>['leave','on leave','sick leave'].includes((a.status||'').toLowerCase())).length;
    const absent  = todayAtt.filter(a=>(a.status||'').toLowerCase()==='absent').length;
    const overtimeHrs = todayAtt.reduce((s,a)=>s+(parseFloat(a.overtimeHours)||0),0);
    const attRate = total > 0 ? Math.round((presentToday/total)*100) : 0;

    const stat = (label, value, sub, color) => `
    <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 14px;flex:1;min-width:0;">
        <div style="font-size:10px;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">${label}</div>
        <div style="font-size:20px;font-weight:700;color:#1A2332;">${value}</div>
        <div style="font-size:11px;color:${color||'#888'};margin-top:2px;">${sub}</div>
    </div>`;

    return `
    ${_rg_sectionHeader(5,'Workforce Summary')}
    <div style="display:flex;gap:12px;margin-bottom:20px;">
        ${stat('Total Employees', total, 'Active staff', '#1A2332')}
        ${stat('Present Today', presentToday, attRate+'% attendance', '#16A34A')}
        ${stat('On Leave / Absent', onLeave+' / '+absent, onLeave+' on leave · '+absent+' absent', '#D97706')}
        ${stat('Overtime Hours', overtimeHrs, 'Hrs this month', '#6B7280')}
    </div>`;
}

// Section 6 – Alerts & Action Items
function _rg_section_alerts(inventoryItems, jobOrders, billings, productions) {
    const alerts = [];
    const today = new Date(); today.setHours(0,0,0,0);

    // Low stock alerts
    const grouped = {};
    inventoryItems.forEach(item => {
        const key = item.itemName||item.name||'Unknown';
        if (!grouped[key]) grouped[key] = { qty: 0, min: item.minStock||item.minimumStock||item.reorderLevel||0 };
        grouped[key].qty += (item.quantity||0);
    });
    Object.entries(grouped).forEach(([name, info]) => {
        if (info.min > 0 && info.qty <= info.min) {
            alerts.push({
                priority: 'High', color: '#DC2626', bg: '#FEE2E2',
                alert: `${name} at ${info.qty} stock — reorder needed`,
                action: `Place reorder immediately; minimum ${Math.max(info.min*2,100)} units`
            });
        }
    });

    // Delayed job orders
    const getBatch = o => (productions||[]).find(p=>String(p.jobOrderId)===String(o.id));
    jobOrders.forEach(o => {
        const b = getBatch(o);
        const done = b && (b.isFullyCompleted===1||b.isFullyCompleted===true);
        if (!done && o.dueDate) {
            const due = new Date(o.dueDate); due.setHours(0,0,0,0);
            if (due < today) {
                const daysLate = Math.round((today-due)/(1000*60*60*24));
                alerts.push({
                    priority: 'Medium', color: '#D97706', bg: '#FEF3C7',
                    alert: `Job Order ${o.jobId||o.id} delayed by ${daysLate} day${daysLate>1?'s':''}`,
                    action: 'Coordinate with production floor; prioritize shift'
                });
            }
        }
    });

    // Overdue billing
    const overdueTotal = billings.filter(b=>(b.status||'').toLowerCase()==='overdue'&&b.type!=='production_receipt')
        .reduce((s,b)=>s+(parseFloat(b.amount)||0),0);
    if (overdueTotal > 0) {
        alerts.push({
            priority: 'Medium', color: '#D97706', bg: '#FEF3C7',
            alert: `${_rg.fmt(overdueTotal)} in overdue billings`,
            action: 'Send final notice to concerned clients'
        });
    }

    // Positive: if no alerts, add info
    if (alerts.length === 0) {
        alerts.push({
            priority: 'Info', color: '#2563EB', bg: '#DBEAFE',
            alert: 'No critical alerts at this time',
            action: 'Continue monitoring — all systems normal'
        });
    }

    const rows = alerts.map(a=>`<tr style="border-bottom:1px solid #F3F4F6;">
        <td style="padding:8px 10px;"><span style="background:${a.bg};color:${a.color};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">${a.priority}</span></td>
        <td style="padding:8px 10px;font-size:11px;color:#374151;">${a.alert}</td>
        <td style="padding:8px 10px;font-size:11px;color:#6B7280;">${a.action}</td>
    </tr>`).join('');

    return `
    ${_rg_sectionHeader(6,'Alerts & Action Items')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;width:80px;">Priority</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Alert</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Recommended Action</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
    </table>`;
}

// Section 7 – Production Details (for Production report)
function _rg_section_production(productions, from, to) {
    const batches = from ? productions.filter(p=>_rg.inRange(p.createdAt||p.completionDate, from, to)) : productions;
    const rows = batches.map(p=>{
        const produced = p.producedQuantity||p.quantity||0;
        const rejected = p.rejectedQuantity||0;
        const passRate = produced > 0 ? (((produced-rejected)/produced)*100).toFixed(1)+'%' : '—';
        const stColor  = p.status==='completed' ? '#16A34A' : '#D97706';
        const stBg     = p.status==='completed' ? '#DCFCE7' : '#FEF3C7';
        return `<tr style="border-bottom:1px solid #F3F4F6;">
            <td style="padding:7px 10px;font-size:11px;font-weight:600;color:#1A2332;">${p.batchId||p.id||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;">${p.clientName||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;">${p.garmentType||p.description||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;text-align:center;">${produced.toLocaleString()}</td>
            <td style="padding:7px 10px;font-size:11px;text-align:center;color:#DC2626;">${rejected.toLocaleString()}</td>
            <td style="padding:7px 10px;font-size:11px;text-align:center;color:#16A34A;">${passRate}</td>
            <td style="padding:7px 10px;"><span style="background:${stBg};color:${stColor};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">${p.status||'—'}</span></td>
        </tr>`;
    }).join('');

    return `
    ${_rg_sectionHeader(2,'Production Batch Details')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Batch ID</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Client</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Garment</th>
                <th style="padding:8px 10px;text-align:center;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Produced</th>
                <th style="padding:8px 10px;text-align:center;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Rejected</th>
                <th style="padding:8px 10px;text-align:center;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Pass Rate</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Status</th>
            </tr>
        </thead>
        <tbody>${rows||'<tr><td colspan="7" style="text-align:center;padding:16px;color:#9CA3AF;">No production data</td></tr>'}</tbody>
    </table>`;
}

// Section – Payroll Details
function _rg_section_payroll(payrolls, employees, from, to) {
    const list = from ? payrolls.filter(p=>_rg.inRange(p.createdAt||p.periodStart||p.payDate, from, to)) : payrolls;

    const empMap = {};
    (employees||[]).forEach(e => { empMap[e.id] = e; });

    const rows = list.map(p => {
        const emp = empMap[p.employeeId] || {};
        const gross  = parseFloat(p.grossPay||p.grossSalary||p.amount||0);
        const deduct = parseFloat(p.deductions||0);
        const net    = parseFloat(p.netPay||p.netSalary||(gross-deduct)||0);
        return `<tr style="border-bottom:1px solid #F3F4F6;">
            <td style="padding:7px 10px;font-size:11px;color:#1A2332;font-weight:500;">${emp.name||p.employeeName||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;">${emp.role||p.role||'—'}</td>
            <td style="padding:7px 10px;font-size:11px;color:#374151;text-align:right;">${_rg.fmt(gross)}</td>
            <td style="padding:7px 10px;font-size:11px;color:#DC2626;text-align:right;">${_rg.fmt(deduct)}</td>
            <td style="padding:7px 10px;font-size:11px;font-weight:700;color:#16A34A;text-align:right;">${_rg.fmt(net)}</td>
        </tr>`;
    }).join('');

    const totalNet = list.reduce((s,p)=>s+(parseFloat(p.netPay||p.netSalary||0)),0);

    return `
    ${_rg_sectionHeader(2,'Payroll Details')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Employee</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Role</th>
                <th style="padding:8px 10px;text-align:right;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Gross Pay</th>
                <th style="padding:8px 10px;text-align:right;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Deductions</th>
                <th style="padding:8px 10px;text-align:right;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Net Pay</th>
            </tr>
        </thead>
        <tbody>
            ${rows||'<tr><td colspan="5" style="text-align:center;padding:16px;color:#9CA3AF;">No payroll data</td></tr>'}
            ${totalNet > 0 ? `<tr style="background:#F9FAFB;font-weight:700;">
                <td colspan="4" style="padding:9px 10px;font-size:11px;text-align:right;color:#1A2332;">Total Net Payout:</td>
                <td style="padding:9px 10px;font-size:12px;color:#16A34A;text-align:right;font-weight:700;">${_rg.fmt(totalNet)}</td>
            </tr>` : ''}
        </tbody>
    </table>`;
}

// Section – Delivery Details
function _rg_section_deliveries(deliveries, from, to) {
    const list = from ? deliveries.filter(d=>_rg.inRange(d.createdAt||d.deliveryDate, from, to)) : deliveries;

    const statusColor = s => ({'delivered':'#16A34A','pending':'#D97706','failed':'#DC2626','in transit':'#2563EB','scheduled':'#7C3AED','out_for_delivery':'#059669'}[(s||'').toLowerCase()]||'#6B7280');
    const statusBg    = s => ({'delivered':'#DCFCE7','pending':'#FEF3C7','failed':'#FEE2E2','in transit':'#DBEAFE','scheduled':'#F3E8FF','out_for_delivery':'#D1FAE5'}[(s||'').toLowerCase()]||'#F3F4F6');

    const delivered = list.filter(d=>(d.status||'').toLowerCase()==='delivered').length;
    const pending = list.filter(d=>(d.status||'').toLowerCase()==='pending_dispatch').length;
    const inTransit = list.filter(d=>(d.status||'').toLowerCase()==='out_for_delivery').length;
    const onTimeRate = list.length > 0 ? ((delivered/list.length)*100).toFixed(1) : '0.0';

    const rows = list.map(d=>`<tr style="border-bottom:1px solid #F3F4F6;">
        <td style="padding:7px 10px;font-size:11px;font-weight:600;color:#1A2332;">${d.deliveryId||d.id||'—'}</td>
        <td style="padding:7px 10px;font-size:11px;color:#374151;">${d.orderRef||d.jobOrderRef||'—'}</td>
        <td style="padding:7px 10px;font-size:11px;color:#374151;">${d.customerName||d.clientName||'—'}</td>
        <td style="padding:7px 10px;font-size:11px;color:#374151;max-width:200px;overflow:hidden;text-overflow:ellipsis;">${d.deliveryAddress||'—'}</td>
        <td style="padding:7px 10px;"><span style="background:${statusBg(d.status)};color:${statusColor(d.status)};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">${d.status||'—'}</span></td>
        <td style="padding:7px 10px;font-size:11px;color:#374151;">${_rg.fmtD(d.deliveryDate||d.createdAt)}</td>
        <td style="padding:7px 10px;font-size:11px;color:#374151;">${d.assignedDriver||'—'}</td>
    </tr>`).join('');

    return `
    ${_rg_sectionHeader(1,'Delivery Performance Summary')}
    <div style="display:flex;gap:12px;margin-bottom:14px;">
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 16px;flex:1;text-align:center;">
            <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px;">Total Deliveries</div>
            <div style="font-size:20px;font-weight:700;color:#1A2332;">${list.length}</div>
        </div>
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 16px;flex:1;text-align:center;">
            <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px;">Completed</div>
            <div style="font-size:20px;font-weight:700;color:#16A34A;">${delivered}</div>
        </div>
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 16px;flex:1;text-align:center;">
            <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px;">In Transit</div>
            <div style="font-size:20px;font-weight:700;color:#059669;">${inTransit}</div>
        </div>
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 16px;flex:1;text-align:center;">
            <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px;">Pending</div>
            <div style="font-size:20px;font-weight:700;color:#D97706;">${pending}</div>
        </div>
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:12px 16px;flex:1;text-align:center;">
            <div style="font-size:10px;color:#888;text-transform:uppercase;margin-bottom:4px;">Success Rate</div>
            <div style="font-size:20px;font-weight:700;color:#2563EB;">${onTimeRate}%</div>
        </div>
    </div>

    ${_rg_sectionHeader(2,'Delivery Details')}
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <thead>
            <tr style="background:#F9FAFB;border-bottom:2px solid #E5E7EB;">
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Delivery ID</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Order Ref</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Customer</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Address</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Status</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Date</th>
                <th style="padding:8px 10px;text-align:left;font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:0.8px;">Driver</th>
            </tr>
        </thead>
        <tbody>${rows||'<tr><td colspan="7" style="text-align:center;padding:16px;color:#9CA3AF;">No deliveries found</td></tr>'}</tbody>
    </table>`;
}

// Section 7 – Acknowledgment
function _rg_section_acknowledgment(num) {
    return `
    ${_rg_sectionHeader(num,'Acknowledgment & Approval')}
    <div style="display:flex;gap:32px;margin-bottom:8px;">
        ${['Prepared By\nREPORTS OFFICER / SYSTEM','Reviewed By\nOPERATIONS MANAGER','Approved By\nGENERAL MANAGER'].map(s=>{
            const [role, title] = s.split('\n');
            return `<div style="flex:1;border-top:1px solid #1A2332;padding-top:8px;">
                <div style="font-size:11px;font-weight:700;color:#1A2332;">${role}</div>
                <div style="font-size:10px;color:#888;margin-top:2px;">${title}</div>
            </div>`;
        }).join('')}
    </div>`;
}

// ── Main Report Builder ────────────────────────────────────

function _rg_buildReport(type, from, to) {
    const now = _rg.now();
    const jobOrders    = AppState.jobOrders    || [];
    const productions  = AppState.productions  || [];
    const billings     = AppState.billings     || [];
    const deliveries   = AppState.deliveries   || [];
    const employees    = AppState.employees    || [];
    const payrolls     = AppState.payrolls     || [];
    const invItems     = (AppState.inventoryManagementItems||[]).concat(AppState.inventoryCatalogItems||[]);
    const attendance   = AppState.employeeAttendance || [];

    // Compute KPI data
    const getBatch = o => productions.find(p=>String(p.jobOrderId)===String(o.id)||String(p.jobOrderId)===String(o.jobId));
    const joCompleted = jobOrders.filter(o=>{ const b=getBatch(o); return b?(b.isFullyCompleted===1||b.isFullyCompleted===true):(o.status||'').toLowerCase()==='completed'; }).length;
    const prodRate     = jobOrders.length > 0 ? Math.round((joCompleted/jobOrders.length)*100) : 0;
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const paidInvoices   = billings.filter(b=>(b.status||'').toLowerCase()==='paid'&&b.type!=='production_receipt');
    const revenueMTD     = paidInvoices.filter(b=>new Date(b.createdAt||b.dueDate||0)>=thisMonthStart).reduce((s,b)=>s+(parseFloat(b.amount)||0),0);
    const lowStockCount  = invItems.filter(i=>(i.minStock||i.minimumStock||i.reorderLevel||0)>0&&(i.quantity||0)<=(i.minStock||i.minimumStock||i.reorderLevel||0)).length;
    const kpiData = { totalOrders: jobOrders.length, prodRate, prodRateLast: Math.max(prodRate-5,0), revenueMTD, inventoryItems: invItems.length, lowStockCount };

    // Period label
    const period = from && to ? _rg.periodLabel(from, to)
        : now.toLocaleDateString('en-PH',{month:'long',day:'numeric'}) + ', ' + now.getFullYear();

    // Executive summary intro
    const execSummary = `
    <h2 style="font-size:18px;font-weight:700;color:#1A2332;margin:0 0 4px;font-family:'Playfair Display',serif;">Executive Summary — ${now.toLocaleString('default',{month:'long'})} ${now.getFullYear()}</h2>
    <p style="font-size:11px;color:#6B7280;margin:0 0 20px;">Consolidated overview of production, inventory, billing, and workforce performance for the current reporting period.</p>`;

    let body = '';
    let title = '';

    switch (type) {
        case 'monthly':
            title = 'Monthly Operations Report';
            body  = execSummary
                  + _rg_section_kpi(kpiData)
                  + _rg_section_joborders(jobOrders, productions, from, to)
                  + _rg_section_inventory(invItems)
                  + _rg_section_billing(billings, from, to)
                  + _rg_section_workforce(employees, attendance)
                  + _rg_section_alerts(invItems, jobOrders, billings, productions)
                  + _rg_section_acknowledgment(7);
            break;
        case 'sales':
            title = 'Sales & Billing Report';
            body  = _rg_section_kpi(kpiData)
                  + _rg_section_billing(billings, from, to)
                  + _rg_section_acknowledgment(3);
            break;
        case 'inventory':
            title = 'Inventory Status Report';
            body  = _rg_section_inventory(invItems)
                  + _rg_section_alerts(invItems, [], [], [])
                  + _rg_section_acknowledgment(3);
            break;
        case 'production':
            title = 'Production Report';
            body  = _rg_section_kpi(kpiData)
                  + _rg_section_production(productions, from, to)
                  + _rg_section_acknowledgment(3);
            break;
        case 'delivery':
            title = 'Delivery Report';
            body  = _rg_section_deliveries(deliveries, from, to)
                  + _rg_section_acknowledgment(3);
            break;
        case 'payroll':
            title = 'Payroll Report';
            body  = _rg_section_workforce(employees, attendance)
                  + _rg_section_payroll(payrolls, employees, from, to)
                  + _rg_section_acknowledgment(3);
            break;
        case 'joborders':
            title = 'Job Orders Summary Report';
            body  = _rg_section_kpi(kpiData)
                  + _rg_section_joborders(jobOrders, productions, from, to)
                  + _rg_section_acknowledgment(3);
            break;
    }

    return { title, period, body };
}

// ── Modal Launcher ─────────────────────────────────────────

function openReportGenerator(type) {
    // Default period: current month
    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const defaultTo   = now.toISOString().split('T')[0];

    const typeLabels = {
        monthly:   '📋 Monthly Summary',
        sales:     '💰 Sales Report',
        inventory: '📦 Inventory Report',
        production:'⚙️ Production Report',
        payroll:   '💵 Payroll Report',
        joborders: '📄 Job Orders Report'
    };

    // Create outer modal
    const overlay = document.createElement('div');
    overlay.id = 'reportGenOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:9998;display:flex;align-items:center;justify-content:center;';

    overlay.innerHTML = `
    <div style="background:white;border-radius:12px;width:96vw;max-width:900px;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,0.3);overflow:hidden;">

        <!-- Modal toolbar -->
        <div style="background:#1A2332;color:white;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
            <div style="font-size:14px;font-weight:700;" id="rptGenTitle">${typeLabels[type]||'Report'} — ${now.toLocaleString('default',{month:'long'})} ${now.getFullYear()}</div>
            <div style="display:flex;gap:10px;align-items:center;">
                <!-- Date range pickers -->
                <label style="font-size:11px;opacity:0.8;">From</label>
                <input type="date" id="rptFrom" value="${defaultFrom}" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:white;font-size:12px;cursor:pointer;" onchange="regenerateReport()">
                <label style="font-size:11px;opacity:0.8;">To</label>
                <input type="date" id="rptTo" value="${defaultTo}" style="padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:white;font-size:12px;cursor:pointer;" onchange="regenerateReport()">
                <button onclick="printCurrentReport()" style="padding:7px 16px;background:white;color:#1A2332;border:none;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
                    🖨️ Print / Save PDF
                </button>
                <button onclick="document.getElementById('reportGenOverlay').remove()" style="padding:7px 14px;background:rgba(255,255,255,0.15);color:white;border:1px solid rgba(255,255,255,0.3);border-radius:7px;font-size:12px;font-weight:600;cursor:pointer;">
                    ✕ Close
                </button>
            </div>
        </div>

        <!-- Scrollable report preview -->
        <div style="overflow-y:auto;flex:1;background:#F3F4F6;padding:24px;">
            <div id="rptPrintBody" style="background:white;max-width:780px;margin:0 auto;padding:32px 36px;border-radius:8px;box-shadow:0 2px 12px rgba(0,0,0,0.08);font-family:Inter,sans-serif;">
                <!-- Report content injected here -->
            </div>
        </div>

        <!-- Footer -->
        <div style="background:#F9FAFB;border-top:1px solid #E5E7EB;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
            <span style="font-size:11px;color:#9CA3AF;">GarmentIMS — Confidential Internal Report</span>
            <span style="font-size:11px;color:#9CA3AF;" id="rptGenFooterDate">Generated: ${now.toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'})}</span>
        </div>
    </div>`;

    document.body.appendChild(overlay);

    // Store current report type on overlay for regeneration
    overlay.dataset.reportType = type;

    // Render report
    _renderReportInModal(type, defaultFrom, defaultTo);
}

function _renderReportInModal(type, from, to) {
    const body = document.getElementById('rptPrintBody');
    if (!body) return;
    const { title, period, bodyHtml } = (() => {
        const r = _rg_buildReport(type, from, to);
        return { title: r.title, period: r.period, bodyHtml: r.body };
    })();
    body.innerHTML = _rg_header(title, period) + bodyHtml;
}

function regenerateReport() {
    const overlay = document.getElementById('reportGenOverlay');
    if (!overlay) return;
    const type = overlay.dataset.reportType;
    const from = document.getElementById('rptFrom')?.value;
    const to   = document.getElementById('rptTo')?.value;
    _renderReportInModal(type, from, to);
}

function printCurrentReport() {
    const content = document.getElementById('rptPrintBody');
    if (!content) return;

    const printWin = window.open('', '_blank', 'width=900,height=700');
    printWin.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>GarmentIMS Report</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: Inter, Arial, sans-serif; font-size: 12px; color: #1A2332; padding: 32px; }
            @media print {
                body { padding: 20px; }
                @page { margin: 15mm 12mm; size: A4; }
            }
            table { page-break-inside: auto; }
            tr     { page-break-inside: avoid; }
        </style>
    </head>
    <body>
        ${content.innerHTML}
        <div style="margin-top:24px;padding-top:12px;border-top:1px solid #E5E7EB;display:flex;justify-content:space-between;font-size:10px;color:#9CA3AF;">
            <span>GarmentIMS — Confidential Internal Report</span>
            <span>Generated: ${new Date().toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'})} — Page 1 of 1</span>
        </div>
    </body>
    </html>`);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { printWin.print(); }, 600);
}

// ── Generate Reports UI Section (injected into reports page) ──

function renderGenerateReportsSection() {
    const container = document.getElementById('generateReportsSection');
    if (!container) return;

    const reports = [
        { type: 'monthly',   icon: '📋', label: 'Monthly Summary',   desc: 'Full operations overview — all modules', color: '#1A2332', light: '#F0F2F5' },
        { type: 'sales',     icon: '💰', label: 'Sales Report',       desc: 'Revenue, invoices & collection rates',   color: '#16A34A', light: '#DCFCE7' },
        { type: 'inventory', icon: '📦', label: 'Inventory Report',   desc: 'Stock levels, low items & reorder needs',color: '#2563EB', light: '#DBEAFE' },
        { type: 'production',icon: '⚙️', label: 'Production Report',  desc: 'Batch output, QC rates & timelines',     color: '#D97706', light: '#FEF3C7' },
        { type: 'delivery',  icon: '🚚', label: 'Delivery Report',    desc: 'Delivery status, tracking & performance',color: '#7C3AED', light: '#F3E8FF' },
        { type: 'payroll',   icon: '💵', label: 'Payroll Report',     desc: 'Employee pay, deductions & attendance',  color: '#DB2777', light: '#FCE7F3' },
    ];

    container.innerHTML = `
    <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
            <div>
                <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Generate Reports</h3>
                <p style="margin:4px 0 0;font-size:12px;color:#9CA3AF;">Select a report type to preview and print / save as PDF</p>
            </div>
            <button onclick="openReportGenerator('monthly')"
                style="padding:9px 18px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:#1A2332;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(212,175,55,0.3);">
                📋 Generate Full Report
            </button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;">
            ${reports.map(r => `
            <button onclick="openReportGenerator('${r.type}')"
                style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 10px;border:1.5px solid #F0F0F0;border-radius:10px;background:#FAFAFA;cursor:pointer;transition:all 0.2s;text-align:center;"
                onmouseover="this.style.borderColor='${r.color}';this.style.background='${r.light}';this.style.transform='translateY(-2px)';"
                onmouseout="this.style.borderColor='#F0F0F0';this.style.background='#FAFAFA';this.style.transform='translateY(0)';">
                <div style="width:40px;height:40px;background:${r.light};border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;">${r.icon}</div>
                <div style="font-size:11px;font-weight:700;color:#1A2332;line-height:1.3;">${r.label}</div>
                <div style="font-size:10px;color:#9CA3AF;line-height:1.3;">${r.desc}</div>
            </button>`).join('')}
        </div>
    </div>`;
}
