// ==========================================================
// app-state.js
// GoldenThreads IMS – Global AppState, constants, Firestore config & capacity management
// ==========================================================

// ==========================================
// MySQL / PHP data layer — Firebase removed
// Data is loaded via loadAllDataFromDB() in auth.js
// ==========================================

// ==========================================
// ORDER CAPACITY MANAGEMENT CONFIGURATION
// ==========================================
const ORDER_CAPACITY_CONFIG = {
    maxPendingOrders: 5,           // Maximum draft/pending orders allowed
    maxScheduledBatches: 10,       // Maximum scheduled/in-progress batches
    warningThreshold: 0.8,         // Show warning at 80% capacity (4 out of 5)
    blockNewOrders: false,         // Set to true to completely block new orders when at capacity
    longLeadTimeDays: 30           // Orders with more than 30 days before due date bypass capacity restrictions
};


const AppState = {
    currentPage: 'login',
    currentUser: null,
    realtimeListenerUnsubscribe: null,
    isRegistering: false,
    newQuotation: null,
    inventoryManagementItems: [],
    inventoryCatalogItems: [],
    rejectedItems: [],
    finishedGarments: [],
    leftoverItems: [],
    inventoryDeductionHistory: [],
    orders: [],
    jobOrders: [],
    productions: [],
    billings: [],
    deliveries: [],
    employees: [],
    payrolls: [],
    employeeAttendance: [],
    // Module navigation filters
    filteredJobOrderId: null,
    filteredBatchId: null,
    filteredOrderId: null,
    roleSalaries: {
        'Admin': 35000,
        'Production Manager': 30000,
        'Quality Inspector': 20000,
        'Staff': 15000,
        'Driver': 18000,
        'Warehouse Staff': 14000,
        'Accountant': 28000
    },
    orderCounter: 1004,
    jobCounter: 5004,
    currentOrderData: {},
    currentStep: 1,
    // Dirty tracking: tracks which collections have been modified for selective sync
    _dirty: {
        orders: false,
        jobOrders: false,
        productions: false,
        billings: false,
        deliveries: false,
        employees: false,
        payrolls: false,
        inventoryManagement: false,
        inventoryCatalog: false,
        inventoryDeductionHistory: false,
        rejectedItems: false,
        employeeAttendance: false,
        smsNotifications: false
    },
    // Content hash tracking: helps detect which collections changed (for auto-dirty detection)
    _lastSyncHashes: {
        orders: 0, jobOrders: 0, productions: 0, billings: 0, deliveries: 0,
        employees: 0, payrolls: 0, inventoryManagement: 0, inventoryCatalog: 0,
        inventoryDeductionHistory: 0, employeeAttendance: 0
    }
};

// AppState is populated by loadAllDataFromDB() after login

// ==========================================
// CONSTANTS
// ==========================================

// Size fabric multipliers for accurate estimation
const SIZE_MULTIPLIERS = {
    'XS': 0.85, 'S': 0.9, 'M': 1.0, 'L': 1.1,
    'XL': 1.2, 'XXL': 1.3, '3XL': 1.4
};

// Base fabric usage per garment (in meters)
const BASE_FABRIC_USAGE = {
    'T-Shirt': 1.2, 'Polo Shirt': 1.5, 'Dress Shirt': 1.8,
    'Pants': 2.0, 'Jacket': 2.5, 'Uniform': 2.2, 'Custom': 1.5
};

// Base pricing per garment type (₱)
const BASE_PRICING = {
    'T-Shirt': { fabric: 80, labor: 50, overhead: 20, profit: 30 },
    'Polo Shirt': { fabric: 120, labor: 80, overhead: 30, profit: 50 },
    'Dress Shirt': { fabric: 150, labor: 100, overhead: 40, profit: 60 },
    'Pants': { fabric: 180, labor: 120, overhead: 50, profit: 70 },
    'Jacket': { fabric: 300, labor: 200, overhead: 80, profit: 120 },
    'Uniform': { fabric: 200, labor: 150, overhead: 60, profit: 90 },
    'Custom': { fabric: 100, labor: 80, overhead: 30, profit: 50 }
};


// ==========================================
// ORDER CAPACITY MANAGEMENT FUNCTIONS
// ==========================================

// Get current order capacity status
function getOrderCapacityStatus() {
    const statuses = {
        pending: ['draft', 'submitted', 'pending'],
        scheduled: ['scheduled', 'in-progress', 'production', 'ready for pickup', 'ready for delivery']
    };

    let pendingCount = 0;
    let scheduledCount = 0;
    let totalBatchCount = 0;

    // Count orders by status
    (AppState.orders || []).forEach(order => {
        const orderStatus = (order.status || '').toLowerCase();

        if (statuses.pending.some(s => orderStatus.includes(s))) {
            pendingCount++;
        }
        if (statuses.scheduled.some(s => orderStatus.includes(s))) {
            scheduledCount++;
        }
    });

    // Count job orders (batches) that are in production
    const activeBatches = (AppState.jobOrders || []).filter(job => {
        const jobStatus = (job.status || '').toLowerCase();
        return !jobStatus.includes('completed') && !jobStatus.includes('delivered');
    }).length;

    totalBatchCount = activeBatches;

    return {
        pendingCount,
        scheduledCount,
        activeBatches: totalBatchCount,
        pendingCapacity: ORDER_CAPACITY_CONFIG.maxPendingOrders,
        batchCapacity: ORDER_CAPACITY_CONFIG.maxScheduledBatches,
        pendingPercentage: (pendingCount / ORDER_CAPACITY_CONFIG.maxPendingOrders) * 100,
        batchPercentage: (totalBatchCount / ORDER_CAPACITY_CONFIG.maxScheduledBatches) * 100
    };
}

// Check if order has a long lead time (allows bypass of capacity restrictions)
function hasLongLeadTime(dueDate) {
    if (!dueDate) {
        // No due date specified = unlimited time = treat as long lead time
        return true;
    }

    try {
        const due = new Date(dueDate);
        const today = new Date();

        // Set both to start of day for fair comparison
        due.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        // Calculate days until due date
        const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

        // Return true if due date is far enough in the future
        return daysUntilDue >= ORDER_CAPACITY_CONFIG.longLeadTimeDays;
    } catch (e) {
        console.warn('Error parsing due date:', dueDate);
        // If date parsing fails, treat as long lead time (be lenient)
        return true;
    }
}

// Check if new orders can be accepted
function canAcceptNewOrder(dueDate = null) {
    const capacity = getOrderCapacityStatus();

    // Check if order has long lead time (NOTE: no due date = unlimited time = accepted)
    const longLeadTime = hasLongLeadTime(dueDate);

    if (longLeadTime) {
        // Long lead time orders bypass capacity restrictions
        return {
            allowed: true,
            reason: dueDate ?
                `✅ Order accepted. Due date is far in the future (${ORDER_CAPACITY_CONFIG.longLeadTimeDays}+ days), so capacity limits don't apply.` :
                `✅ Order accepted. No due date specified, so capacity limits don't apply.`,
            severity: 'success',
            bypassedCapacity: true
        };
    }

    // Short lead time orders are subject to capacity checks

    // Check if pending orders are at capacity
    if (capacity.pendingCount >= ORDER_CAPACITY_CONFIG.maxPendingOrders) {
        return {
            allowed: !ORDER_CAPACITY_CONFIG.blockNewOrders,
            reason: `Maximum pending orders (${ORDER_CAPACITY_CONFIG.maxPendingOrders}) reached. ${capacity.pendingCount} orders currently pending.`,
            severity: 'critical',
            bypassedCapacity: false
        };
    }

    // Check if batches are at capacity
    if (capacity.activeBatches >= ORDER_CAPACITY_CONFIG.maxScheduledBatches) {
        return {
            allowed: !ORDER_CAPACITY_CONFIG.blockNewOrders,
            reason: `Production capacity at limit (${capacity.activeBatches}/${ORDER_CAPACITY_CONFIG.maxScheduledBatches} batches). Orders will be queued.`,
            severity: 'critical',
            bypassedCapacity: false
        };
    }

    // Check warning threshold
    if (capacity.pendingPercentage >= (ORDER_CAPACITY_CONFIG.warningThreshold * 100)) {
        return {
            allowed: true,
            reason: `⚠️ WARNING: Approaching order capacity (${capacity.pendingCount}/${ORDER_CAPACITY_CONFIG.maxPendingOrders} pending orders)`,
            severity: 'warning',
            bypassedCapacity: false
        };
    }

    if (capacity.batchPercentage >= (ORDER_CAPACITY_CONFIG.warningThreshold * 100)) {
        return {
            allowed: true,
            reason: `⚠️ WARNING: Production workload is high (${capacity.activeBatches}/${ORDER_CAPACITY_CONFIG.maxScheduledBatches} active batches)`,
            severity: 'warning',
            bypassedCapacity: false
        };
    }

    return {
        allowed: true,
        reason: 'Order capacity is available',
        severity: 'success'
    };
}


// ==========================================
// JOB ORDER DATA FLOW HELPER FUNCTIONS
// ==========================================

/**
 * Get the linked job order for a production batch
 * This ensures data consistency across modules
 */
function getLinkedJobOrder(batchId) {
    const batch = AppState.productions.find(b => b.batchId === batchId);
    if (!batch) return null;

    // Use string coercion for all comparisons — MySQL integers vs JS strings cause === mismatches
    const toStr = v => (v === null || v === undefined) ? '' : String(v);

    // Try to find by jobOrderId first (if stored in batch)
    if (batch.jobOrderId) {
        const jobOrder = AppState.jobOrders.find(jo => toStr(jo.id) === toStr(batch.jobOrderId));
        if (jobOrder) return jobOrder;
    }

    // Fallback: try to match by jobOrderRef or jobId
    if (batch.jobOrderRef) {
        const jobOrder = AppState.jobOrders.find(jo =>
            toStr(jo.jobOrderId) === toStr(batch.jobOrderRef) ||
            toStr(jo.jobId) === toStr(batch.jobOrderRef) ||
            toStr(jo.id) === toStr(batch.jobOrderRef)
        );
        if (jobOrder) return jobOrder;
    }

    // Last resort: match by clientName + garmentType if names are set
    if (batch.clientName && batch.garmentType) {
        const jobOrder = AppState.jobOrders.find(jo =>
            jo.clientName === batch.clientName &&
            (jo.description === batch.garmentType || jo.garmentType === batch.garmentType)
        );
        if (jobOrder) return jobOrder;
    }

    return null;
}

async function deleteDeliveryRecordsByOrderRef(orderRef) {
    if (!orderRef) return 0;
    const normalizedRef = String(orderRef);
    const deliveries = AppState.deliveries || [];
    const toDelete = deliveries.filter(d => String(d.orderRef || '') === normalizedRef);
    if (!toDelete.length) return 0;

    AppState.deliveries = deliveries.filter(d => String(d.orderRef || '') !== normalizedRef);

    for (const delivery of toDelete) {
        try {
            await deleteItem('deliveries', 'delivery_id', delivery.deliveryId);
        } catch (err) {
            console.warn('Failed to delete delivery record for deleted order:', normalizedRef, err?.message || err);
        }
    }
    return toDelete.length;
}

/**
 * Get service type for a batch (checks both batch and linked job order)
 */
function getBatchServiceType(batchId) {
    const batch = AppState.productions.find(b => b.batchId === batchId);
    if (!batch) return 'Unknown';

    // Check if stored directly in batch
    if (batch.serviceType) return batch.serviceType;

    // Check linked job order
    const jobOrder = getLinkedJobOrder(batchId);
    return jobOrder?.serviceType || 'Unknown';
}

/**
 * Get delivery type for a batch (checks both batch and linked job order)
 */
function getBatchDeliveryType(batchId) {
    const batch = AppState.productions.find(b => b.batchId === batchId);
    if (!batch) return 'Unknown';

    // Check if stored directly in batch
    if (batch.deliveryType) return batch.deliveryType;

    // Check linked job order
    const jobOrder = getLinkedJobOrder(batchId);
    return jobOrder?.deliveryType || 'Unknown';
}

/**
 * Get service type badge HTML
 */
function getServiceTypeBadge(serviceType) {
    const badges = {
        'Production Development': { bg: '#FFF9E6', color: '#8B6914', icon: '🏭' },
        'Embroidery': { bg: '#F0F9FF', color: '#075985', icon: '🧵' },
        'Printing': { bg: '#FEF3C7', color: '#92400E', icon: '🖨️' },
        'Cutting and Sewing': { bg: '#FCE7F3', color: '#831843', icon: '✂️' }
    };

    const badge = badges[serviceType] || { bg: '#F3F4F6', color: '#6B7280', icon: '📋' };

    return `<span style="background: ${badge.bg}; color: ${badge.color}; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
        ${badge.icon} ${serviceType || 'N/A'}
    </span>`;
}

/**
 * Get delivery type badge HTML
 */
function getDeliveryTypeBadge(deliveryType) {
    if (deliveryType === 'For Delivery') {
        return `<span style="background: #DBEAFE; color: #1E40AF; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
            🚚 Delivery
        </span>`;
    } else if (deliveryType === 'For Pickup') {
        return `<span style="background: #E0E7FF; color: #3730A3; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
            📦 Pickup
        </span>`;
    }
    return `<span style="background: #F3F4F6; color: #6B7280; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">N/A</span>`;
}


// ─── Firebase stub functions (no-ops) ─────────────────────────────────────────
// Keeps any lingering call sites from throwing "not defined" errors.
function initializeFirestore() { /* no-op — MySQL mode */ }
function setupRealtimeListener() { /* no-op — 30-second polling in db.js handles refresh */ }
function saveCollection() { /* no-op */ }
function saveCollectionTopLevel() { /* no-op */ }
function updateSingleDocument() { /* no-op */ }
function clearAllInventory() {
    if (!confirm('⚠️ WARNING: This will clear inventory from local memory. Are you sure?')) return;
    AppState.inventoryManagementItems = [];
    AppState.inventoryCatalogItems = [];
    AppState.inventoryDeductionHistory = [];
    if (typeof loadInventoryContent === 'function') loadInventoryContent();
    if (typeof showMessage === 'function') showMessage('✅ Done', 'Inventory cleared.', 'success');
}
