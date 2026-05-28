// ==========================================================
// scheduling.js
// GoldenThreads IMS – Job Order Capacity Checker & Date Picker
//
// HOW IT INTEGRATES (zero impact on order flow):
//   - Reads AppState.jobOrders, PRODUCTION_CONFIG, getCapacityForType(),
//     and autoScheduleProduction() — all defined in production.js
//   - Writes ONLY to <input id="jo_dueDate"> which the submit handler reads
//   - All functions silently no-op if the modal is not open
// ==========================================================

// ─────────────────────────────────────────────────────────
// SECTION 1 — CAPACITY ENGINE  (utilization model)
// Each order contributes  dailyProduction / typeCapacity  to a day's load.
// A day is FULL when total utilization >= 1.0 (100%).
// A day is BUSY when utilization >= busyThreshold (default 80%).
// This correctly handles multiple service types sharing the same day.
// ─────────────────────────────────────────────────────────

function getDayUtilization(dateStr, serviceType) {
    let total = 0;
    const today = new Date(); today.setHours(0,0,0,0);
    const todayStr = _toDateStr(today);
    (AppState.jobOrders || []).forEach(order => {
        // Only count orders of the same service type — each type has its own
        // independent capacity pool (separate machines/workers), so they must
        // not bleed into each other's utilization totals.
        if (serviceType && order.serviceType !== serviceType) return;

        // Skip completed, cancelled, and ready-for-pickup/delivery orders
        if (typeof isJobOrderDoneForCalendar === 'function') {
            if (isJobOrderDoneForCalendar(order)) return;
        } else {
            const s = (order.status || '').toLowerCase();
            if (s === 'completed' || s === 'cancelled') return;
        }
        const schedule = order.productionSchedule || autoScheduleProduction(order);
        if (!schedule) return;
        const { productionEndDate, dailyProduction } = schedule;
        // Skip orders whose entire production window is in the past — they're already done
        if (productionEndDate < todayStr) return;
        // For in-progress orders (started in the past), only count from today onward.
        // This prevents past production days from ghost-blocking future calendar dates.
        const effectiveStart = schedule.productionStartDate < todayStr ? todayStr : schedule.productionStartDate;
        if (dateStr >= effectiveStart && dateStr <= productionEndDate) {
            const cap = getCapacityForType(order.serviceType);
            const util = dailyProduction / cap;
            // Safety cap: a single order can't exceed 100% utilization on its own
            total += Math.min(util, 1.0);
        }
    });
    return total;
}

function canAcceptNewOrder(dueDate, quantity, serviceType) {
    if (!dueDate || !quantity || quantity < 1) {
        return { ok: false, reason: 'Missing date or quantity.' };
    }

    const cfg   = PRODUCTION_CONFIG;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const due   = new Date(dueDate); due.setHours(0, 0, 0, 0);

    const minDue = new Date(today);
    minDue.setDate(minDue.getDate() + cfg.leadTimeDays);
    if (due < minDue) {
        return {
            ok: false,
            reason: `Minimum lead time is ${cfg.leadTimeDays} days. Earliest due date is ${_fmt(minDue)}.`
        };
    }

    const schedule = autoScheduleProduction({ dueDate, quantity, serviceType });
    if (!schedule) return { ok: false, reason: 'Could not compute production schedule.' };

    const { productionStartDate, productionEndDate, dailyProduction } = schedule;

    // Reject if the computed production start is before today — the window falls in the past
    const prodStart = new Date(productionStartDate); prodStart.setHours(0, 0, 0, 0);
    if (prodStart < today) {
        return {
            ok: false,
            reason: `Not enough time — production would need to start ${_fmt(prodStart)}, which is already past.`
        };
    }
    const typeCapacity = getCapacityForType(serviceType);
    const newOrderUtil = dailyProduction / typeCapacity;
    const { busyThreshold } = cfg;

    const conflicts = [];
    const warnings  = [];

    let cur = new Date(productionStartDate);
    const end = new Date(productionEndDate);

    while (cur <= end) {
        const ds       = _toDateStr(cur);
        const existing = getDayUtilization(ds, serviceType);
        const after    = existing + newOrderUtil;
        // Only flag busy/full based on what EXISTING orders contribute.
        // The new order filling its own capacity slot is expected — checking
        // (after > threshold) without this guard would mark every date BUSY
        // whenever the new order alone consumes >= 80% of daily capacity.
        if (existing > 1.0 || after > 1.0)          conflicts.push({ date: ds, existing, newOrderUtil, after });
        else if (existing > 0 && after > busyThreshold) warnings.push({ date: ds, existing, newOrderUtil, after });
        cur.setDate(cur.getDate() + 1);
    }

    if (conflicts.length > 0) {
        const names = conflicts.map(c => _fmt(new Date(c.date))).join(', ');
        return { ok: false, reason: `Production fully booked on: ${names}.`, conflicts, warnings, schedule };
    }
    return { ok: true, overlapType: warnings.length > 0 ? 'warning' : 'clear', warnings, schedule };
}

function findEarliestAvailableDate(quantity, serviceType) {
    if (!quantity || quantity < 1) return null;
    const cfg = PRODUCTION_CONFIG;
    const daysNeeded = Math.ceil(quantity / getCapacityForType(serviceType));
    // Earliest possible due date = today + leadTimeDays + daysNeeded + bufferDays
    // (production must start no earlier than today+leadTimeDays, run daysNeeded days, then buffer before due)
    const candidate = new Date(); candidate.setHours(0, 0, 0, 0);
    candidate.setDate(candidate.getDate() + cfg.leadTimeDays + daysNeeded + cfg.bufferDays);
    const limit = new Date(); limit.setDate(limit.getDate() + 180);
    while (candidate <= limit) {
        const ds = _toDateStr(candidate);
        if (canAcceptNewOrder(ds, quantity, serviceType).ok) return ds;
        candidate.setDate(candidate.getDate() + 1);
    }
    return null;
}


// ─────────────────────────────────────────────────────────
// SECTION 2 — SMART DUE DATE DROPDOWN
// Replaces the full month-by-month calendar picker.
// Generates the next N available (unoccupied) due dates
// using findEarliestAvailableDate() logic and walking forward.
// The earliest clean date is pre-selected; the hidden
// jo_dueDate input is kept in sync for the submit handler.
// ─────────────────────────────────────────────────────────

const JO_DATE_OPTIONS = 8; // how many available dates to offer in the dropdown

/**
 * Return the next N available due-date strings (YYYY-MM-DD), each passing
 * canAcceptNewOrder(), starting from the earliest possible slot.
 */
function _getAvailableDueDates(qty, serviceType, n) {
    n = n || JO_DATE_OPTIONS;
    if (!qty || qty < 1) return [];
    const results = [];
    const limit = new Date(); limit.setDate(limit.getDate() + 365);
    const cfg = PRODUCTION_CONFIG;
    const daysNeeded = Math.ceil(qty / (getCapacityForType(serviceType) || 1));
    const candidate = new Date(); candidate.setHours(0, 0, 0, 0);
    candidate.setDate(candidate.getDate() + cfg.leadTimeDays + daysNeeded + cfg.bufferDays);
    while (candidate <= limit && results.length < n) {
        const ds = _toDateStr(candidate);
        if (canAcceptNewOrder(ds, qty, serviceType).ok) results.push(ds);
        candidate.setDate(candidate.getDate() + 1);
    }
    return results;
}

/**
 * Render (or refresh) the due-date dropdown inside #jo_datepicker_container.
 * Called any time qty or service type changes.
 * Pre-selects the first available date and syncs jo_dueDate hidden input.
 */
function refreshJoDatePicker() {
    const container = document.getElementById('jo_datepicker_container');
    if (!container) return;

    const qty         = _getModalQuantity();
    const serviceType = _getModalServiceType();
    const hidden      = document.getElementById('jo_dueDate');
    const hintEl      = document.getElementById('jo_picker_hint');

    // Hide the old hint bar — no longer used
    if (hintEl) hintEl.style.display = 'none';

    if (qty < 1) {
        container.innerHTML = `
            <div style="padding:12px 14px;border:1.5px dashed #E8E4D9;border-radius:8px;
                        font-size:13px;color:#9CA3AF;background:#FAFAFA;">
                &#8505;&#65039; Enter the size quantities above to see available due dates.
            </div>`;
        if (hidden) hidden.value = '';
        return;
    }

    const dates = _getAvailableDueDates(qty, serviceType, JO_DATE_OPTIONS);

    if (dates.length === 0) {
        container.innerHTML = `
            <div style="padding:12px 14px;border:1.5px solid #FECACA;border-radius:8px;
                        font-size:13px;color:#DC2626;background:#FFF5F5;">
                &#9888;&#65039; No available dates found in the next 365 days for this quantity and service type.
            </div>`;
        if (hidden) hidden.value = '';
        return;
    }

    // Keep previously selected value if it is still in the new list
    const prevVal   = hidden ? hidden.value : '';
    const preselect = dates.includes(prevVal) ? prevVal : dates[0];
    if (hidden) hidden.value = preselect;

    const opts = dates.map((ds, i) => {
        const d     = new Date(ds + 'T00:00:00');
        const label = d.toLocaleDateString('en-PH', { weekday:'short', year:'numeric', month:'short', day:'numeric' });
        const badge = i === 0 ? ' \u2736 Recommended' : '';
        return `<option value="${ds}"${ds === preselect ? ' selected' : ''}>${label}${badge}</option>`;
    }).join('');

    const svcLabel = serviceType
        ? `Showing <strong>${dates.length}</strong> available slots &mdash; <strong>${qty} pcs &middot; ${serviceType}</strong>`
        : `Showing <strong>${dates.length}</strong> available slots for <strong>${qty} pcs</strong>`;

    container.innerHTML = `
        <div>
            <select id="jo_dueDateSelect"
                onchange="joDateDropdownChanged(this.value)"
                style="width:100%;padding:10px 14px;border:2px solid #27AE60;border-radius:8px;
                       font-size:14px;font-weight:600;font-family:inherit;cursor:pointer;
                       background:#EAFAF1;color:#1A7A45;outline:none;box-sizing:border-box;
                       transition:border-color 0.2s,background 0.2s,color 0.2s;"
                onfocus="this.style.borderColor='#D4AF37';this.style.background='#FFFBE6';this.style.color='#B8941E';"
                onblur="this.style.borderColor='#27AE60';this.style.background='#EAFAF1';this.style.color='#1A7A45';">
                ${opts}
            </select>
            <div style="margin-top:7px;font-size:12px;color:#576F72;display:flex;align-items:center;gap:5px;">
                <span style="color:#27AE60;font-size:14px;">&#10003;</span>
                <span>${svcLabel}. First option is the earliest unoccupied date.</span>
            </div>
        </div>`;
}

/** Sync the hidden jo_dueDate whenever the dropdown selection changes. */
function joDateDropdownChanged(dateStr) {
    const hidden = document.getElementById('jo_dueDate');
    if (hidden) hidden.value = dateStr;
}

// ─────────────────────────────────────────────────────────
// SECTION 3 — STUBS (kept so legacy call-sites don't throw)
// ─────────────────────────────────────────────────────────
function joPickerNavigate() {}
function joPickerSelectDate() {}
function joPickerJumpToEarliest() {}
function _renderPickerCalendar() {}
function _renderPickerHint() {}
function _showPickerToast() {}

// ─────────────────────────────────────────────────────────
// SECTION 4 — UTILITIES
// ─────────────────────────────────────────────────────────

function _toDateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function _fmt(d) {
    return d.toLocaleDateString('en-PH', { month:'short', day:'numeric', year:'numeric' });
}
function _getModalQuantity() {
    const ids = ['jo_size_xs','jo_size_s','jo_size_m','jo_size_l','jo_size_xl','jo_size_xxl'];
    const sum = ids.reduce((t,id) => t + (parseInt(document.getElementById(id)?.value)||0), 0);
    return sum || parseInt(document.getElementById('joTotalQty')?.textContent) || 0;
}
function _getModalServiceType() {
    return document.getElementById('jo_serviceType')?.value || '';
}

// ─────────────────────────────────────────────────────────
// SECTION 5 — SCHEDULING HELP MODAL
// ─────────────────────────────────────────────────────────

function showJoSchedulingHelp() {
    const cfg = PRODUCTION_CONFIG;
    const capRows = Object.entries(cfg.capacityByServiceType).map(([type, cap]) => `
        <tr>
            <td style="padding:10px 14px; font-weight:600; color:#1A2332;">${type}</td>
            <td style="padding:10px 14px; text-align:center;">
                <span style="background:#F0FDF4; color:#166534; padding:3px 10px; border-radius:10px; font-weight:700; font-size:13px;">${cap} pcs/day</span>
            </td>
            <td style="padding:10px 14px; color:#576F72; font-size:12px;">${_helpCapNote(type, cap)}</td>
        </tr>
    `).join('');

    const S = (icon, title, body) => `
        <div style="display:flex;gap:14px;padding:16px 18px;background:#F8F6F1;border-radius:10px;margin-bottom:12px;">
            <span style="font-size:22px;flex-shrink:0;line-height:1.2;">${icon}</span>
            <div>
                <div style="font-weight:700;color:#1A2332;font-size:13px;margin-bottom:5px;">${title}</div>
                <div style="color:#576F72;font-size:13px;line-height:1.65;">${body}</div>
            </div>
        </div>`;

    const html = `
        <div style="max-width:620px;font-family:'DM Sans',sans-serif;">

            <!-- ── STEP 1 ─────────────────────────────────── -->
            <div style="font-weight:700;color:#D4AF37;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Step 1 — Client Information & Dates</div>
            ${S('👤', 'Client Name & Contact', 'Full name and mobile number of the client placing the order. Contact number is used for SMS notifications when the order is ready.')}
            ${S('👕', 'Style / Description', 'Brief description of the garment style (e.g. "Polo Shirts", "Embroidered Jackets"). This appears on all job order records and invoices.')}
            ${S('🏷️', 'Garment Type', 'Optional category tag (T-Shirt, Polo Shirt, Jacket, etc.). Helps with filtering and reporting.')}
            ${S('🔧', 'Service Type', '<strong>Production Development</strong> — prototypes & sampling.<br><strong>Embroidery</strong> — stitch-based decoration.<br><strong>Printing</strong> — screen or digital press.<br><strong>Cutting & Sewing</strong> — full garment construction. This also sets the daily production capacity used by the scheduler.')}
            ${S('🚚', 'Delivery Type', '<strong>For Delivery</strong> — courier or driver brings it to the client. You\'ll need to enter a delivery address.<br><strong>For Pickup</strong> — client collects from the shop. No address needed.')}
            ${S('📅', 'Due Date & Scheduling', 'Pick the date the client needs the order. The calendar colours tell you at a glance how loaded production is:<br><span style="color:#1A7A45;font-weight:600;">Green</span> = earliest clean slot • <span style="color:#888;">White</span> = available • <span style="color:#B8741A;font-weight:600;">Yellow</span> = busy (>80% capacity) • <span style="color:#C0392B;font-weight:600;">Red</span> = fully booked • <span style="color:#999;">Gray</span> = past / within lead-time block.')}

            <div style="border-top:1px solid #E8E4D9;margin:18px 0;"></div>

            <!-- ── STEP 2 ─────────────────────────────────── -->
            <div style="font-weight:700;color:#D4AF37;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Step 2 — Sizes & Quantities</div>
            ${S('📐', 'Size Breakdown', 'Enter how many pieces are needed per size (XS → 3XL). The system totals them automatically. Leave a size at 0 if not needed.')}
            ${S('🔢', 'Total Quantity', 'Auto-calculated from the size grid. This drives the production schedule — more pieces = more days needed.')}

            <div style="border-top:1px solid #E8E4D9;margin:18px 0;"></div>

            <!-- ── STEP 3 ─────────────────────────────────── -->
            <div style="font-weight:700;color:#D4AF37;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Step 3 — Materials & Pricing</div>
            ${S('🧵', 'Materials', 'Add the raw materials this job will consume (fabric, thread, buttons, etc.). Pick from existing inventory — it will show current stock levels and unit price. You can add as many rows as needed.')}
            ${S('💰', 'Quoted Amount & Profit %', 'Enter the price you\'ve agreed with the client. The profit % is calculated automatically against material cost. Or set a profit % and let the system suggest a price.')}
            ${S('💳', 'Payment Terms', 'Set the downpayment amount (default is 27.5% of total). The remaining balance becomes due on delivery.')}

            <div style="border-top:1px solid #E8E4D9;margin:18px 0;"></div>

            <!-- ── SCHEDULING DETAIL ──────────────────────── -->
            <div style="font-weight:700;color:#D4AF37;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">How Production Days Are Calculated</div>
            <div style="background:#F8F6F1;border-radius:10px;padding:16px 18px;margin-bottom:12px;font-size:13px;color:#576F72;line-height:1.65;">
                The system works <strong style="color:#1A2332;">backwards from the due date</strong>. It subtracts a
                <strong style="color:#1A2332;">${cfg.bufferDays}-day buffer</strong> (for QC, packaging, and dispatch),
                then calculates how many production days are needed based on quantity ÷ daily capacity.
            </div>
            <div style="background:white;border:1px solid #E8E4D9;border-radius:8px;overflow:hidden;margin-bottom:12px;">
                <table style="width:100%;border-collapse:collapse;font-size:13px;">
                    <thead style="background:linear-gradient(to right,#1A2332,#2C3E50);color:white;">
                        <tr>
                            <th style="padding:10px 14px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Service Type</th>
                            <th style="padding:10px 14px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Capacity</th>
                            <th style="padding:10px 14px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Notes</th>
                        </tr>
                    </thead>
                    <tbody>${capRows}</tbody>
                </table>
            </div>
            <div style="display:flex;align-items:flex-start;gap:10px;padding:14px 16px;background:#FFFBE6;border:1.5px solid #F59E0B;border-radius:8px;font-size:12px;color:#92400E;line-height:1.6;">
                <span style="flex-shrink:0;">💡</span>
                <span><strong>Example:</strong> 90 Embroidery pieces, due March 20. Capacity = 30 pcs/day → 3 production days. Minus ${cfg.bufferDays}-day buffer → production runs March 15–17. If March 16 is full, the calendar highlights it red and suggests March 23 as the next clean slot.</span>
            </div>

            <div style="display:flex;align-items:flex-start;gap:10px;padding:14px 16px;background:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:8px;margin-top:12px;font-size:12px;color:#1E40AF;line-height:1.6;">
                <span style="flex-shrink:0;">ℹ️</span>
                <span><strong>Red dates are warnings, not hard blocks.</strong> You can still save an order on a fully-booked date — production staff will need to coordinate. When in doubt, use the green "Earliest available" suggestion.</span>
            </div>

        </div>
    `;

    showModal(html, '📋 New Job Order — Help Guide');
}

function _helpCapNote(type, cap) {
    const notes = {
        'Production Development': 'Complex prototyping & sampling work',
        'Embroidery':             'Detailed stitch work, machine setup time included',
        'Cutting and Sewing':     'Standard garment construction',
        'Printing':               'Screen or digital press — faster turnaround',
    };
    return notes[type] || '';
}

// ─────────────────────────────────────────────────────────
// DIAGNOSTIC: Call debugCapacityIssue() in browser console
// to see which orders are contributing to busy/full days
// ─────────────────────────────────────────────────────────
window.debugCapacityIssue = function() {
    const today = new Date(); today.setHours(0,0,0,0);
    const todayStr = _toDateStr(today);
    console.group('=== Capacity Debug ===');
    (AppState.jobOrders || []).forEach(order => {
        const done = typeof isJobOrderDoneForCalendar === 'function' ? isJobOrderDoneForCalendar(order) : false;
        const schedule = order.productionSchedule || autoScheduleProduction(order);
        if (!schedule) {
            console.log(`[NO SCHEDULE] ${order.jobId || order.id} | status:${order.status} | dueDate:${order.dueDate} | qty:${order.quantity}`);
            return;
        }
        const { productionStartDate, productionEndDate, dailyProduction } = schedule;
        const cap = getCapacityForType(order.serviceType);
        const util = (dailyProduction / cap * 100).toFixed(1);
        const isPast = productionEndDate < todayStr;
        console.log(`[${done ? 'DONE/SKIP' : isPast ? 'PAST/SKIP' : 'ACTIVE'}] ${order.jobId || order.id} | ${order.clientName} | qty:${order.quantity} | svc:${order.serviceType||'none'} | due:${order.dueDate} | prod:${productionStartDate}→${productionEndDate} | util:${util}%/day`);
    });
    console.groupEnd();
};
