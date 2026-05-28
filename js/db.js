// ==========================================================
// db.js
// GoldenThreads IMS – MySQL/PHP API data layer
// Replaces: firebase-config.js + firebase-sync.js
// ==========================================================

// ── API base URL ──────────────────────────────────────────
// Change this to match your Laragon project folder name
const API_BASE = '/goldenthreads/api';

// ── Low-level fetch wrapper ───────────────────────────────
async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        credentials: 'include',     // sends session cookie
        headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': '1'   // bypass ngrok interstitial warning page
        }
    };
    if (body !== null) options.body = JSON.stringify(body);

    const fullUrl = API_BASE + endpoint;
    if (method !== 'GET') {
        console.log(`📡 API ${method} → ${fullUrl}`, body || '');
    }

    const res = await fetch(fullUrl, options);

    // Check content type before parsing — a non-JSON response (e.g. PNG, HTML)
    // means the request hit the wrong file or a server error page
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
        console.error(`❌ API ${method} ${fullUrl} returned non-JSON (${contentType}) — status ${res.status}. Wrong endpoint or server misconfiguration.`);
        throw new Error(`Server returned non-JSON response (${contentType}) for ${method} ${endpoint}. Check server logs.`);
    }

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(json.message || `API error ${res.status}`);
    }
    return json;
}

// ── Auth API ──────────────────────────────────────────────
const Auth = {
    async login(email, password) {
        const res = await apiRequest('/auth/login.php', 'POST', { email, password });
        AppState.currentUser = res.data;
        return res.data;
    },

    async register(username, fullName, email, password, role) {
        return await apiRequest('/auth/register.php', 'POST',
            { username, fullName, email, password, role });
    },

    async logout() {
        await apiRequest('/auth/logout.php', 'POST');
        AppState.currentUser = null;
    },

    async checkSession() {
        try {
            const res = await apiRequest('/auth/session.php');
            AppState.currentUser = res.data;
            return res.data;
        } catch {
            AppState.currentUser = null;
            return null;
        }
    },

    async sendPasswordReset(email) {
        // With PHP sessions there's no built-in reset email.
        // You can implement SMTP (PHPMailer) later.
        // For now, show an admin-contact message.
        throw new Error('Password reset requires admin assistance. Please contact your administrator.');
    }
};

// ── Generic collection loader ─────────────────────────────
async function loadCollection(endpoint) {
    const res = await apiRequest(endpoint);
    return res.data || [];
}

// Fault-tolerant wrapper — returns [] and logs a warning instead of
// throwing, so a single broken endpoint can never block login.
async function safeLoadCollection(endpoint) {
    try {
        return await loadCollection(endpoint);
    } catch (err) {
        console.warn(`⚠️  Could not load ${endpoint}: ${err.message}`);
        return [];
    }
}

// ── Field normalizers: MySQL snake_case → JS camelCase ────
// Each function accepts a raw DB row and returns the shape
// the rest of the app expects. Accepts both formats so saves
// round-trip correctly even before a page refresh.

// Safely parse a value MySQL may return as a JSON string
function parseJSON(val, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    if (typeof val === 'object') return val;
    try { return JSON.parse(val); } catch { return fallback; }
}
function toBit(val) {
    // PHP JSON-encodes MySQL TINYINT(1) as string "0" or "1", or as int 0/1.
    // JS treats the string "0" as truthy, so we must check for it explicitly.
    if (val === '0' || val === 0 || val === false || val === null || val === undefined || val === '') return 0;
    return 1;
}
function toDate(val) { return (val === '' || val === undefined || val === null) ? null : val; }

function normalizeOrder(r) {
    return {
        id: r.id,
        orderId: r.orderId || r.order_id || '',
        customerName: r.customerName || r.customer_name || '',
        customerPhone: r.customerPhone || r.customer_phone || '',
        customerEmail: r.customerEmail || r.customer_email || '',
        garmentType: r.garmentType || r.garment_type || '',
        serviceType: r.serviceType || r.service_type || '',
        deliveryType: r.deliveryType || r.delivery_type || '',
        deliveryAddress: r.deliveryAddress || r.delivery_address || '',
        quantity: parseInt(r.quantity) || 0,
        sizeBreakdown: parseJSON(r.sizeBreakdown || r.size_breakdown, {}),
        colors: parseJSON(r.colors, []),
        quotedAmount: parseFloat(r.quotedAmount || r.quoted_amount) || 0,
        downPayment: parseFloat(r.downPayment || r.down_payment) || 0,
        downPaymentPaid: parseFloat(r.downPaymentPaid || r.down_payment_paid) || 0,
        paidTotal: parseFloat(r.paidTotal || r.paid_total) || 0,
        totalAmount: parseFloat(r.totalAmount || r.total_amount) || 0,
        dueDate: toDate(r.dueDate || r.due_date),
        pickupDate: toDate(r.pickupDate || r.pickup_date),
        deliveryDate: toDate(r.deliveryDate || r.delivery_date),
        status: r.status || 'draft',
        isDiscarded: toBit(r.isDiscarded || r.is_discarded),
        specialNotes: r.specialNotes || r.special_notes || '',
        techPackImage: r.techPackImage || r.tech_pack_image || '',
        productionSchedule: parseJSON(r.productionSchedule || r.production_schedule, null),
        createdBy: r.createdBy || r.created_by || '',
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeJobOrder(r) {
    const costingSummary = parseJSON(r.costingSummary || r.costing_summary, null);
    return {
        id: r.id,
        jobId: r.jobId || r.job_id || '',
        clientName: r.clientName || r.client_name || '',
        contactNumber: r.contactNumber || r.contact_number || '',
        description: r.description || '',
        type: r.type || '',
        serviceType: r.serviceType || r.service_type || '',
        deliveryType: r.deliveryType || r.delivery_type || '',
        deliveryAddress: r.deliveryAddress || r.delivery_address || r.clientAddress || r.client_address || '',
        clientAddress: r.clientAddress || r.client_address || r.deliveryAddress || r.delivery_address || '',
        quantity: parseInt(r.quantity) || 0,
        sizeBreakdown: parseJSON(r.sizeBreakdown || r.size_breakdown, {}),
        materials: parseJSON(r.materials, []),
        specialNotes: r.specialNotes || r.special_notes || '',
        dueDate: toDate(r.dueDate || r.due_date),
        downPaymentPct: parseFloat(r.downPaymentPct || r.down_payment_pct) || 0,
        actualLaborAmt: parseFloat(r.actualLaborAmt || r.actual_labor_amt) || 0,
        actualOverheadAmt: parseFloat(r.actualOverheadAmt || r.actual_overhead_amt) || 0,
        costingSummary,
        techPackImage: r.techPackImage || r.tech_pack_image || costingSummary?.techPackImage || '',
        stage: r.stage || '',
        status: r.status || 'pending',
        assignedTo: r.assignedTo || r.assigned_to || '',
        productionSchedule: parseJSON(r.productionSchedule || r.production_schedule, null),
        createdBy: r.createdBy || r.created_by || '',
        createdAt: r.createdAt || r.created_at || '',
        // Fields required for urgency display and calendar done-filtering
        isUrgent: toBit(r.isUrgent || r.is_urgent),
        assignedStaffId: r.assignedStaffId || r.assigned_staff_id || '',
        assignedStaffName: r.assignedStaffName || r.assigned_staff_name || '',
    };
}

function normalizeProduction(r) {
    return {
        id: r.id,
        batchId: r.batchId || r.batch_id || '',
        orderRef: r.orderRef || r.order_ref || '',
        jobId: r.jobId || r.job_id || '',
        jobOrderId: r.jobOrderId || r.job_order_id || '',
        jobOrderRef: r.jobOrderRef || r.job_order_ref || '',
        clientName: r.clientName || r.client_name || '',
        garmentType: r.garmentType || r.garment_type || '',
        serviceType: r.serviceType || r.service_type || '',
        deliveryType: r.deliveryType || r.delivery_type || '',
        quantity: parseInt(r.quantity) || 0,
        producedQuantity: parseInt(r.producedQuantity || r.produced_quantity) || 0,
        rejectedQuantity: parseInt(r.rejectedQuantity || r.rejected_quantity) || 0,
        currentStage: r.currentStage || r.current_stage || '',
        progress: parseInt(r.progress) || 0,
        status: r.status || 'pending',
        assignedWorker: r.assignedWorker || r.assigned_worker || '',
        assignedInspector: r.assignedInspector || r.assigned_inspector || '',
        qcStatus: r.qcStatus || r.qc_status || 'pending',
        qcDefects: r.qcDefects || r.qc_defects || '',
        reworkProcessed: toBit(r.reworkProcessed || r.rework_processed),
        materials: parseJSON(r.materials, []),
        materialsActualsSaved: toBit(r.materialsActualsSaved || r.materials_actuals_saved),
        materialsActualsDate: toDate(r.materialsActualsDate || r.materials_actuals_date),
        isFullyCompleted: toBit(r.isFullyCompleted || r.is_fully_completed),
        packaging: parseJSON(r.packaging, null),
        packedDate: toDate(r.packedDate || r.packed_date),
        shipped: toBit(r.shipped),
        shippedDate: toDate(r.shippedDate || r.shipped_date),
        productionRecord: parseJSON(r.productionRecord || r.production_record, null),
        laborCost: parseFloat(r.laborCost || r.labor_cost) || 0,
        notes: r.notes || '',
        inspectionDate: toDate(r.inspectionDate || r.inspection_date),
        readyDate: toDate(r.readyDate || r.ready_date),
        completionDate: toDate(r.completionDate || r.completion_date),
        completedDate: toDate(r.completedDate || r.completed_date),
        dueDate: toDate(r.dueDate || r.due_date),
        deliveryDate: toDate(r.deliveryDate || r.delivery_date),
        createdBy: r.createdBy || r.created_by || '',
        createdAt: r.createdAt || r.created_at || '',
        lastUpdated: r.lastUpdated || r.last_updated || null,
        assignedTo: r.assignedTo || r.assigned_to || '',
        assignedToName: r.assignedToName || r.assigned_to_name || '',
        stageHistory: parseJSON(r.stageHistory || r.stage_history, []),
        materialsActuals: parseJSON(r.materialsActuals || r.materials_actuals, []),
    };
}

function normalizeBilling(r) {
    return {
        id: r.id,
        // Invoice fields
        invoiceId: r.invoiceId || r.invoice_id || '',
        orderRef: r.orderRef || r.order_ref || '',
        jobOrderRef: r.jobOrderRef || r.job_order_ref || '',
        batchId: r.batchId || r.batch_id || '',
        customerName: r.customerName || r.customer_name || '',
        amount: parseFloat(r.amount) || 0,
        amountPaid: parseFloat(r.amountPaid || r.amount_paid) || 0,
        dueDate: toDate(r.dueDate || r.due_date),
        status: r.status || 'unpaid',
        type: r.type || 'invoice',
        deliveryAddress: r.deliveryAddress || r.delivery_address || '',
        notes: r.notes || '',
        // Costing fields (invoice detail view)
        materialCost: parseFloat(r.materialCost || r.material_cost) || 0,
        laborCost: parseFloat(r.laborCost || r.labor_cost) || 0,
        overhead: parseFloat(r.overhead) || 0,
        profitMargin: parseFloat(r.profitMargin || r.profit_margin) || 20,
        downpaymentRequired: parseFloat(r.downpaymentRequired || r.downpayment_required) || 0,
        // Payment date (for paid invoices)
        paymentDate: r.paymentDate || r.payment_date || null,
        // Payments array — embedded by the API or empty array
        payments: parseJSON(r.payments, []),
        // Receipt-specific fields
        receiptId: r.receiptId || r.receipt_id || '',
        date: r.date || '',
        dateISO: r.dateISO || r.date_iso || '',
        items: parseJSON(r.items, []),
        subtotal: parseFloat(r.subtotal) || 0,
        tax: parseFloat(r.tax) || 0,
        total: parseFloat(r.total) || 0,
        createdBy: r.createdBy || r.created_by || '',
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeDelivery(r) {
    return {
        id: r.id,
        deliveryId: r.deliveryId || r.delivery_id || '',
        invoiceRef: r.invoiceRef || r.invoice_ref || '',
        orderRef: r.orderRef || r.order_ref || '',
        customerName: r.customerName || r.customer_name || '',
        assignedDriver: r.assignedDriver || r.assigned_driver || '',
        trackingNumber: r.trackingNumber || r.tracking_number || '',
        deliveryAddress: r.deliveryAddress || r.delivery_address || '',
        status: r.status || 'pending',
        deliveryDate: toDate(r.deliveryDate || r.delivery_date),
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeEmployee(r) {
    return {
        id: r.id,
        employeeId: r.employeeId || r.employee_id || '',
        name: r.name || ((r.first_name || r.firstName || '') + ' ' + (r.last_name || r.lastName || '')).trim() || '',
        firstName: r.firstName || r.first_name || '',
        lastName: r.lastName || r.last_name || '',
        role: r.role || r.position || '',
        position: r.position || r.role || '',
        department: r.department || '',
        contact: r.contact || r.phone || r.contact_number || '',
        email: r.email || '',
        address: r.address || '',
        salary: parseFloat(r.salary || r.daily_rate || r.dailyRate || 0),
        startDate: toDate(r.startDate || r.start_date),
        status: r.status || 'active',
        employmentType: r.employmentType || r.employment_type || 'Regular',
        profilePhoto: r.profilePhoto || r.profile_photo || null,
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizePayroll(r) {
    const entries = parseJSON(r.entries, []);
    const totals = parseJSON(r.totals, null);
    const parsedPeriodParts = String(r.period || '').split(/\s+-\s+/);
    const parsedPeriodFrom = parsedPeriodParts.length === 2 ? new Date(parsedPeriodParts[0]) : null;
    const parsedPeriodTo = parsedPeriodParts.length === 2 ? new Date(parsedPeriodParts[1]) : null;
    const computedTotals = Array.isArray(entries) ? entries.reduce((acc, entry) => {
        acc.gross += parseFloat(entry.grossPay || 0) || 0;
        acc.net += parseFloat(entry.netPay || 0) || 0;
        acc.late += parseFloat(entry.lateDeduct || 0) || 0;
        acc.govt += parseFloat(entry.govt || 0) || 0;
        return acc;
    }, { gross: 0, net: 0, late: 0, govt: 0 }) : { gross: 0, net: 0, late: 0, govt: 0 };

    return {
        id: r.id,
        payrollId: r.payrollId || r.payroll_id || '',
        period: r.period || '',
        periodFrom: r.periodFrom || r.period_from || (!Number.isNaN(parsedPeriodFrom?.getTime?.()) ? parsedPeriodFrom.toISOString().split('T')[0] : ''),
        periodTo: r.periodTo || r.period_to || (!Number.isNaN(parsedPeriodTo?.getTime?.()) ? parsedPeriodTo.toISOString().split('T')[0] : ''),
        employeeFilter: r.employeeFilter || r.employee_filter || 'all',
        scopeLabel: r.scopeLabel || r.scope_label || '',
        entries: entries,
        totals: totals || computedTotals,
        totalAmount: parseFloat(r.totalAmount || r.total_amount) || 0,
        processedBy: r.processedBy || r.processed_by || '',
        status: r.status || 'pending',
        createdDate: r.createdDate || r.created_date || '',
        createdAt: r.createdAt || r.created_at || '',
        updatedAt: r.updatedAt || r.updated_at || '',
        finalizedAt: r.finalizedAt || r.finalized_at || r.updatedAt || r.updated_at || '',
    };
}

function normalizeAttendance(r) {
    const attId = r.attendanceId || r.attendance_id || String(r.id || '');
    return {
        id: attId,
        attendanceId: attId,
        employeeId: r.employeeId || r.employee_id || '',
        employeeName: r.employeeName || r.employee_name || '',
        date: toDate(r.date),
        status: r.status || 'Absent',
        timeIn: r.timeIn || r.time_in || '',
        timeOut: r.timeOut || r.time_out || '',
        overtimeHours: parseFloat(r.overtimeHours || r.overtime_hours || 0),
        notes: r.notes || '',
        createdDate: r.createdDate || r.created_date || '',
        createdAt: r.createdAt || r.created_at || '',
        paid: r.paid === true || r.paid === 1 || r.paid === '1', // true = already paid
    };
}

function normalizeInventoryItem(r) {
    return {
        id: r.id,
        itemId: r.itemId || r.item_id || '',
        sku: r.sku || '',
        name: r.name || '',
        category: r.category || '',
        color: r.color || '',
        unit: r.unit || '',
        quantity: parseFloat(r.quantity) || 0,
        reorderLevel: parseFloat(r.reorderLevel || r.reorder_level) || 0,
        minStock: parseFloat(r.minStock || r.min_stock) || 0,
        unitPrice: parseFloat(r.unitPrice || r.unit_price) || 0,
        supplier: r.supplier || '',
        notes: r.notes || '',
        status: r.status || 'available',
        addedBy: r.addedBy || r.added_by || '',
        addedDate: toDate(r.addedDate || r.added_date),
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeCatalogItem(r) {
    return {
        id: r.id,
        itemId: r.itemId || r.item_id || '',
        sku: r.sku || '',
        name: r.name || '',
        category: r.category || '',
        quantity: parseInt(r.quantity) || 0,
        unit: r.unit || '',
        unitPrice: parseFloat(r.unitPrice || r.unit_price) || 0,
        source: r.source || '',
        image: r.image || '',
        notes: r.notes || '',
        status: r.status || 'available',
        addedBy: r.addedBy || r.added_by || '',
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeDeductionLog(r) {
    return {
        id: r.id,
        logId: r.logId || r.log_id || '',
        timestamp: toDate(r.timestamp),
        action: r.action || '',
        material: r.material || '',
        sku: r.sku || '',
        type: r.type || '',
        quantity: parseFloat(r.quantity) || 0,
        unit: r.unit || '',
        jobOrderId: r.jobOrderId || r.job_order_id || '',
        batchId: r.batchId || r.batch_id || '',
        notes: r.notes || '',
        user: r.user || '',
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeRejectedItem(r) {
    return {
        id: r.id,
        rejectionId: r.rejectionId || r.rejection_id || '',
        jobOrderId: r.jobOrderId || r.job_order_id || '',
        batchId: r.batchId || r.batch_id || '',
        garmentType: r.garmentType || r.garment_type || '',
        defectType: r.defectType || r.defect_type || '',
        quantity: parseInt(r.quantity) || 0,
        status: r.status || 'Can Rework',
        reportedDate: toDate(r.reportedDate || r.reported_date),
        createdAt: r.createdAt || r.created_at || '',
    };
}

function normalizeSmsLog(r) {
    return {
        id: r.id,
        smsId: r.smsId || r.sms_id || '',
        phone: r.phone || '',
        recipientName: r.recipientName || r.recipient_name || '',
        message: r.message || '',
        type: r.type || '',
        orderId: r.orderId || r.order_id || '',
        deliveryId: r.deliveryId || r.delivery_id || '',
        status: r.status || 'pending',
        messageId: r.messageId || r.message_id || '',
        provider: r.provider || 'semaphore',
        autoTriggered: toBit(r.autoTriggered || r.auto_triggered),
        sentDate: toDate(r.sentDate || r.sent_date),
        sentTime: toDate(r.sentTime || r.sent_time),
        error: r.error || '',
        createdAt: r.createdAt || r.created_at || '',
    };
}

// ── Load ALL collections into AppState ───────────────────
async function loadAllDataFromDB() {
    const start = performance.now();
    console.log('🔄 Loading all data from MySQL...');

    const [
        orders, jobOrders, productions, billings, deliveries,
        employees, payrolls, attendance,
        inventoryItems, catalogItems, deductions, smsLogs
    ] = await Promise.all([
        safeLoadCollection('/orders/index.php'),
        safeLoadCollection('/job-orders/index.php'),
        safeLoadCollection('/production/index.php'),
        safeLoadCollection('/billing/index.php'),
        safeLoadCollection('/delivery/index.php'),
        safeLoadCollection('/employees/index.php'),
        safeLoadCollection('/payroll/index.php'),
        safeLoadCollection('/attendance/index.php'),
        safeLoadCollection('/inventory/index.php'),
        safeLoadCollection('/inventory/catalog.php'),
        safeLoadCollection('/inventory/deductions.php'),
        safeLoadCollection('/sms/index.php'),
    ]);

    AppState.orders = orders.map(normalizeOrder);
    AppState.jobOrders = jobOrders.map(normalizeJobOrder);
    if (AppState.jobOrders.length === 0 && jobOrders.length === 0) {
        console.warn('⚠️ job-orders API returned empty — check /goldenthreads/api/job-orders/index.php');
    }
    AppState.productions = productions.map(normalizeProduction);
    AppState.billings = billings.map(normalizeBilling);
    AppState.deliveries = deliveries.map(normalizeDelivery);
    AppState.employees = employees.map(normalizeEmployee);
    AppState.payrolls = payrolls.map(normalizePayroll);
    AppState.employeeAttendance = attendance.map(normalizeAttendance);
    AppState.inventoryManagementItems = inventoryItems.map(normalizeInventoryItem);
    AppState.inventoryCatalogItems = catalogItems.map(normalizeCatalogItem);
    AppState.inventoryDeductionHistory = deductions.map(normalizeDeductionLog);
    AppState.rejectedItems = [];
    AppState.smsNotifications = smsLogs.map(normalizeSmsLog);

    // Restore SMS API key / config from localStorage (it's not stored in DB)
    if (typeof restoreSmsConfig === 'function') restoreSmsConfig();

    const elapsed = (performance.now() - start).toFixed(2);
    console.log(`✓ All data loaded from MySQL in ${elapsed}ms`);
}

// ── Save a single item to its collection ─────────────────
const COLLECTION_ENDPOINTS = {
    orders: '/orders/index.php',
    jobOrders: '/job-orders/index.php',
    productions: '/production/index.php',
    billings: '/billing/index.php',
    deliveries: '/delivery/index.php',
    employees: '/employees/index.php',
    payrolls: '/payroll/index.php',
    employeeAttendance: '/attendance/index.php',
    inventoryManagement: '/inventory/index.php',
    inventoryCatalog: '/inventory/catalog.php',
    inventoryDeductionHistory: '/inventory/deductions.php',
    smsNotifications: '/sms/index.php',
};

async function saveItem(collectionName, item) {
    const endpoint = COLLECTION_ENDPOINTS[collectionName];
    if (!endpoint) throw new Error(`Unknown collection: ${collectionName}`);
    // Use PUT for updates (item has an existing id), POST for new records
    const method = item.id ? 'PUT' : 'POST';
    const res = await apiRequest(endpoint, method, item);
    // If the PHP response includes the new auto-increment id, write it back onto the item
    // so that subsequent deletes/edits use the correct DB primary key.
    if (!item.id && res && res.id) {
        item.id = res.id;
    }
    return res;
}

async function deleteItem(collectionName, idField, idValue) {
    const endpoint = COLLECTION_ENDPOINTS[collectionName];
    if (!endpoint) throw new Error(`Unknown collection: ${collectionName}`);
    if (idValue === undefined || idValue === null || idValue === '') {
        throw new Error(`deleteItem: cannot delete ${collectionName} — id value is empty. The record may not have been saved yet (missing DB-assigned id).`);
    }
    const res = await apiRequest(endpoint, 'DELETE', { [idField]: idValue });
    return res;
}

// ── syncNow — replaces Firebase syncNow ──────────────────
// Called throughout the app after any data change.
// Saves only the collections flagged as dirty.
let _syncTimer = null;

async function syncNow(...changedCollections) {
    if (changedCollections.length > 0) {
        changedCollections.forEach(c => {
            if (AppState._dirty.hasOwnProperty(c)) AppState._dirty[c] = true;
        });
    } else {
        // Mark all as dirty if no specific collection given
        Object.keys(AppState._dirty).forEach(k => AppState._dirty[k] = true);
    }
    return new Promise(resolve => {
        clearTimeout(_syncTimer);
        _syncTimer = setTimeout(async () => {
            await syncDirtyCollections();
            resolve();
        }, 500);
    });
}

async function syncNowImmediate(...changedCollections) {
    const scopedCollections = changedCollections.filter(c => AppState._dirty.hasOwnProperty(c));
    scopedCollections.forEach(c => {
        AppState._dirty[c] = true;
    });
    clearTimeout(_syncTimer);
    await syncDirtyCollections(scopedCollections);
}

async function syncDirtyCollections(scopedCollections = null) {
    const collectionMap = {
        orders: { key: 'orders', data: AppState.orders },
        jobOrders: { key: 'jobOrders', data: AppState.jobOrders },
        productions: { key: 'productions', data: AppState.productions },
        billings: { key: 'billings', data: AppState.billings },
        deliveries: { key: 'deliveries', data: AppState.deliveries },
        employees: { key: 'employees', data: AppState.employees },
        payrolls: { key: 'payrolls', data: AppState.payrolls },
        employeeAttendance: { key: 'employeeAttendance', data: AppState.employeeAttendance },
        inventoryManagement: { key: 'inventoryManagement', data: AppState.inventoryManagementItems },
        inventoryCatalog: { key: 'inventoryCatalog', data: AppState.inventoryCatalogItems },
        inventoryDeductionHistory: { key: 'inventoryDeductionHistory', data: AppState.inventoryDeductionHistory },
        rejectedItems: { key: 'rejectedItems', data: AppState.rejectedItems },
        smsNotifications: { key: 'smsNotifications', data: AppState.smsNotifications },
    };

    const scopeSet = Array.isArray(scopedCollections) && scopedCollections.length > 0
        ? new Set(scopedCollections)
        : null;
    const dirty = Object.entries(collectionMap)
        .filter(([k]) => AppState._dirty[k] && (!scopeSet || scopeSet.has(k)));

    if (dirty.length === 0) return;

    await Promise.all(dirty.map(async ([k, { data }]) => {
        const endpoint = COLLECTION_ENDPOINTS[k];
        if (!endpoint || !data || data.length === 0) return;
        try {
            // POST each item individually so the PHP endpoint receives one record at a time.
            // For inventoryManagement, always include setQuantity:true so the PHP upsert
            // treats the sent quantity as an absolute value, not an additive delta.
            for (const item of data) {
                const payload = k === 'inventoryManagement'
                    ? { ...item, setQuantity: true }
                    : item;
                await apiRequest(endpoint, 'POST', payload);
            }
            AppState._dirty[k] = false;
        } catch (err) {
            console.error(`Failed to sync ${k}:`, err.message);
        }
    }));
}

// ── Stubs that replace Firebase-specific functions ────────
// These are called in various JS files - now they're no-ops
// or replaced by the functions above
function markDirty(...collections) {
    collections.forEach(c => {
        if (AppState._dirty.hasOwnProperty(c)) AppState._dirty[c] = true;
    });
}

function setupRealtimeListener() {
    // Firebase had real-time push updates via onSnapshot.
    // With PHP/MySQL we poll instead — refresh every 30 seconds.
    setInterval(async () => {
        if (!AppState.currentUser) return;
        try {
            await loadAllDataFromDB();
            if (typeof updateDashboardStats === 'function' && AppState.currentPage === 'dashboard') updateDashboardStats();
            if (typeof renderReportsOverview === 'function' && AppState.currentPage === 'reports') renderReportsOverview();
        } catch (e) {
            console.warn('Poll refresh failed:', e.message);
        }
    }, 30000);
    console.log('✓ 30-second polling enabled (replaces Firestore real-time listeners)');
}

// Kept for compatibility - now a no-op
function debouncedSyncToFirestore() { syncNow(); }
function finishSyncToFirestore() { return syncNowImmediate(); }
function debouncedUpdateDashboardStats() {
    if (typeof updateDashboardStats === 'function') updateDashboardStats();
}
function debouncedUpdatePayrollTabCards() {
    if (typeof updatePayrollTabCards === 'function') updatePayrollTabCards();
}

console.log('%c🗄️ GoldenThreads IMS – MySQL/PHP data layer loaded', 'color: #D4AF37; font-weight: bold;');

// ── createDebounce ────────────────────────────────────────
// Moved here from firebase-sync.js (no longer loaded).
// Used by payroll.js reports search handlers.
function createDebounce(func, delay = 300) {
    let timer;
    return function debounced(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}
