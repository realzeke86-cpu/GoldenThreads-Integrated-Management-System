// ==========================================================
// firebase-sync.js
// GoldenThreads IMS – Firestore sync engine: debouncing, dirty tracking, real-time listeners
// ==========================================================

// ==========================================
// OPTIMIZED SYNC WITH DEBOUNCING & DIRTY TRACKING
// ==========================================

// Global timer for batching sync operations
let syncTimer = null;

// Helper: Mark collection(s) as dirty to indicate they need syncing
function markDirty(...collectionNames) {
    collectionNames.forEach(name => {
        if (AppState._dirty.hasOwnProperty(name)) {
            AppState._dirty[name] = true;
        }
    });
}

// Smart debounced sync that marks collections dirty first
function debouncedSingleCollectionSync(collectionName) {
    if (collectionName && AppState._dirty.hasOwnProperty(collectionName)) {
        AppState._dirty[collectionName] = true;
    }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
        await syncDataToFirestore();
    }, 2000); // Wait 2s to batch rapid changes
}

// Multi-collection batch sync
function debouncedMultiCollectionSync(...collectionNames) {
    collectionNames.forEach(c => {
        if (AppState._dirty.hasOwnProperty(c)) {
            AppState._dirty[c] = true;
        }
    });
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
        await syncDataToFirestore();
    }, 2000);
}

// Load all data from Firestore - OPTIMIZED: Parallel loading instead of sequential
async function syncDataToFirestore() {
    // Throttle/queue concurrent syncs to avoid exhausting the Firestore write stream.
    // Multiple callers will receive a promise that resolves when the active sync completes.
    if (!syncDataToFirestore._queue) {
        syncDataToFirestore._queue = [];
        syncDataToFirestore._isRunning = false;
        syncDataToFirestore._lastSyncTime = 0; // Track last sync time
        syncDataToFirestore._minSyncInterval = 1000; // Minimum 1s between syncs
        syncDataToFirestore._backoff = 0; // milliseconds
        syncDataToFirestore._retryCount = 0;
        syncDataToFirestore._maxRetries = 6;
    }

    return new Promise((resolve, reject) => {
        syncDataToFirestore._queue.push({ resolve, reject });

        // If a sync is already in progress, new callers will wait for it to finish
        if (syncDataToFirestore._isRunning) return;

        const run = async () => {
            syncDataToFirestore._isRunning = true;
            try {
                if (!AppState.currentUser?.uid) {
                    // Resolve all queued promises immediately when not authenticated
                    while (syncDataToFirestore._queue.length) {
                        const q = syncDataToFirestore._queue.shift();
                        q.resolve();
                    }
                    syncDataToFirestore._isRunning = false;
                    return;
                }

                const startTime = performance.now();
                console.log('🔄 Starting Firebase sync (queued runner)...');

                // Define all collections but filter to only DIRTY ones (that have been modified)
                const allCollections = [
                    { name: FIRESTORE_COLLECTIONS.orders, data: AppState.orders || [], dirty: 'orders' },
                    { name: FIRESTORE_COLLECTIONS.jobOrders, data: AppState.jobOrders || [], dirty: 'jobOrders' },
                    { name: FIRESTORE_COLLECTIONS.productions, data: AppState.productions || [], dirty: 'productions' },
                    { name: FIRESTORE_COLLECTIONS.billings, data: AppState.billings || [], dirty: 'billings' },
                    { name: FIRESTORE_COLLECTIONS.deliveries, data: AppState.deliveries || [], dirty: 'deliveries' },
                    { name: FIRESTORE_COLLECTIONS.employees, data: AppState.employees || [], dirty: 'employees' },
                    { name: FIRESTORE_COLLECTIONS.payrolls, data: AppState.payrolls || [], dirty: 'payrolls' },
                    { name: 'inventory_management', data: AppState.inventoryManagementItems || [], dirty: 'inventoryManagement' },
                    { name: 'inventory_catalog', data: AppState.inventoryCatalogItems || [], dirty: 'inventoryCatalog' },
                    { name: 'inventory_deduction_history', data: AppState.inventoryDeductionHistory || [], dirty: 'inventoryDeductionHistory' },
                    { name: 'rejected_items', data: AppState.rejectedItems || [], dirty: 'rejectedItems' },
                    { name: 'employee_attendance', data: AppState.employeeAttendance || [], dirty: 'employeeAttendance' }
                ];
                // Filter to only sync dirty collections (modified since last sync)
                const collectionsToSave = allCollections.filter(col => AppState._dirty[col.dirty]);
                console.log(`🔄 Syncing ${collectionsToSave.length}/11 dirty collections: ${collectionsToSave.map(c => c.name).join(', ') || 'none'}`);
                if (collectionsToSave.length === 0) {
                    console.log('✓ No dirty collections - skipping sync');
                    syncDataToFirestore._lastSyncTime = Date.now();
                    while (syncDataToFirestore._queue.length) {
                        const q = syncDataToFirestore._queue.shift();
                        q.resolve();
                    }
                    syncDataToFirestore._isRunning = false;
                    return;
                }

                // Save collections with limited concurrency (max 2 at a time, reduced from 3) to avoid write stream exhaustion
                const CONCURRENT_LIMIT = 2;
                for (let i = 0; i < collectionsToSave.length; i += CONCURRENT_LIMIT) {
                    const chunk = collectionsToSave.slice(i, i + CONCURRENT_LIMIT);
                    const savePromises = chunk.map(col => saveCollectionTopLevel(col.name, col.data));
                    await Promise.all(savePromises);
                }

                const syncTime = (performance.now() - startTime).toFixed(2);
                console.log(`✓ Data synced to Firestore in ${syncTime}ms (queued)`);

                // Record sync completion time and mark synced collections as clean
                syncDataToFirestore._lastSyncTime = Date.now();
                collectionsToSave.forEach(col => {
                    AppState._dirty[col.dirty] = false; // Mark collection as no longer dirty
                });

                // Update baseline hashes for change detection
                AppState._lastSyncHashes = {
                    orders: (AppState.orders || []).length,
                    jobOrders: (AppState.jobOrders || []).length,
                    productions: (AppState.productions || []).length,
                    billings: (AppState.billings || []).length,
                    deliveries: (AppState.deliveries || []).length,
                    employees: (AppState.employees || []).length,
                    payrolls: (AppState.payrolls || []).length,
                    inventoryManagement: (AppState.inventoryManagementItems || []).length,
                    inventoryCatalog: (AppState.inventoryCatalogItems || []).length,
                    inventoryDeductionHistory: (AppState.inventoryDeductionHistory || []).length,
                    employeeAttendance: (AppState.employeeAttendance || []).length
                };

                // Reset backoff on success
                syncDataToFirestore._backoff = 0;
                syncDataToFirestore._retryCount = 0;

                // Resolve all queued callers
                while (syncDataToFirestore._queue.length) {
                    const q = syncDataToFirestore._queue.shift();
                    q.resolve();
                }
            } catch (error) {
                console.error('Error syncing data to Firestore (queued):', error);

                // If resource exhausted, apply exponential backoff and retry limited times
                const isResourceExhausted = error && error.code && String(error.code).includes('resource-exhausted');
                if (isResourceExhausted && syncDataToFirestore._retryCount < syncDataToFirestore._maxRetries) {
                    syncDataToFirestore._retryCount += 1;
                    // Exponential backoff with jitter
                    const base = 500 * Math.pow(2, syncDataToFirestore._retryCount);
                    const jitter = Math.floor(Math.random() * 300);
                    syncDataToFirestore._backoff = Math.min(base + jitter, 60000); // cap at 60s
                    console.warn(`Firestore resource exhausted — retrying sync in ${syncDataToFirestore._backoff}ms (attempt ${syncDataToFirestore._retryCount})`);
                    setTimeout(() => {
                        syncDataToFirestore._isRunning = false;
                        // Re-run only if there are queued callers
                        if (syncDataToFirestore._queue.length) run();
                    }, syncDataToFirestore._backoff);
                    return;
                }

                // On other errors or max retries exceeded, reject queued callers
                while (syncDataToFirestore._queue.length) {
                    const q = syncDataToFirestore._queue.shift();
                    q.reject(error);
                }
            } finally {
                syncDataToFirestore._isRunning = false;
            }
        };

        // Check if minimum interval has passed since last sync
        const now = Date.now();
        const timeSinceLastSync = now - syncDataToFirestore._lastSyncTime;
        if (timeSinceLastSync < syncDataToFirestore._minSyncInterval) {
            // Schedule the sync for later instead of running immediately
            const delay = syncDataToFirestore._minSyncInterval - timeSinceLastSync;
            setTimeout(() => run(), delay);
        } else {
            // Start the runner immediately
            run();
        }
    });
}

// Load all top-level collections from Firestore in parallel and populate AppState
async function loadAllDataFromFirestore() {
    try {
        const startTime = performance.now();

        const [orders, jobOrders, productions, billings, deliveries, employees, payrolls, inventoryManagement, inventoryCatalog, inventoryDeductionHistory, rejectedItemsData, employeeAttendance] = await Promise.all([
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.orders),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.jobOrders),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.productions),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.billings),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.deliveries),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.employees),
            loadCollectionByOrg(FIRESTORE_COLLECTIONS.payrolls),
            loadCollectionByOrg('inventory_management'),
            loadCollectionByOrg('inventory_catalog'),
            loadCollectionByOrg('inventory_deduction_history'),
            loadCollectionByOrg('rejected_items'),
            loadCollectionByOrg('employee_attendance').catch(() => [])
        ]);

        // Assign loaded data to AppState
        AppState.orders = orders || [];
        AppState.jobOrders = jobOrders || [];
        AppState.productions = productions || [];
        AppState.billings = billings || [];
        AppState.deliveries = deliveries || [];
        AppState.employees = employees || [];
        AppState.payrolls = payrolls || [];
        AppState.inventoryManagementItems = inventoryManagement || [];
        AppState.inventoryCatalogItems = inventoryCatalog || [];
        AppState.inventoryDeductionHistory = inventoryDeductionHistory || [];
        AppState.rejectedItems = rejectedItemsData || [];
        AppState.employeeAttendance = employeeAttendance || [];

        // Populate finished/leftover from main inventory (as filtered views)
        AppState.finishedGarments = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'finished');
        AppState.leftoverItems = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'leftover');

        // Calculate orderCounter
        if (AppState.orders.length > 0) {
            const maxCounter = Math.max(...AppState.orders.map(order => {
                const match = (order.orderId || '').match(/ORD\s*-\s*\d+\s*-\s*(\d+)/);
                return match ? parseInt(match[1]) : 0;
            }));
            AppState.orderCounter = maxCounter + 1;
        }

        const loadTime = (performance.now() - startTime).toFixed(2);
        console.log(`✓ All data loaded from Firestore in ${loadTime}ms (parallel: 11 collections simultaneous)`);

        // Mark all collections as clean (not dirty) since we just loaded them
        // This prevents an immediate re-sync of all collections back to Firestore
        Object.keys(AppState._dirty).forEach(k => { AppState._dirty[k] = false; });

        // Set baseline hashes for future change detection
        AppState._lastSyncHashes = {
            orders: (AppState.orders || []).length,
            jobOrders: (AppState.jobOrders || []).length,
            productions: (AppState.productions || []).length,
            billings: (AppState.billings || []).length,
            deliveries: (AppState.deliveries || []).length,
            employees: (AppState.employees || []).length,
            payrolls: (AppState.payrolls || []).length,
            inventoryManagement: (AppState.inventoryManagementItems || []).length,
            inventoryCatalog: (AppState.inventoryCatalogItems || []).length,
            inventoryDeductionHistory: (AppState.inventoryDeductionHistory || []).length,
            employeeAttendance: (AppState.employeeAttendance || []).length
        };

        console.log('✓ All collections marked as clean - dirty tracking enabled');

        // Ensure UI badges/tables reflect freshly loaded data
        try {
            if (typeof updateBillingBadges === 'function') updateBillingBadges();
            if (AppState.currentPage === 'billing') {
                renderInvoicesTable();
                renderDeliveriesTable();
                renderDeliveredTable();
            }
        } catch (e) {
            console.warn('Could not refresh billing UI after load:', e);
        }
    } catch (error) {
        console.error('Error loading data from Firestore:', error);
    }
}

// Helper function to load a collection
async function loadCollection(collectionRef) {
    try {
        const snapshot = await collectionRef.get();
        const data = [];
        snapshot.forEach(doc => {
            data.push({ id: doc.id, ...doc.data() });
        });
        return data;
    } catch (error) {
        console.error('Error loading collection:', error);
        return [];
    }
}

// Load a top-level collection (globally shared)
async function loadCollectionByOrg(collectionName) {
    try {
        const snapshot = await db.collection(collectionName).get();
        const data = [];
        snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
        return data;
    } catch (error) {
        console.error('Error loading collection:', collectionName, error);
        return [];
    }
}

// ==========================================
// UTILITY FUNCTIONS: Debouncing & Optimization
// ==========================================

// Debounce timer for attendance syncs to batch rapid toggles
let attendanceSyncTimer = null;
const pendingAttendanceChanges = new Set();

// Debounce helper: delay and batch function calls
function createDebounce(func, delay = 300) {
    let timeoutId = null;
    return function debounced(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

// Attach 300ms debounced handlers to common search inputs across the app.
function attachGlobalDebouncedSearches() {
    const mappings = [
        { id: 'catalogSearch', handler: el => renderOrderCatalog({ search: el.value }) },
        { id: 'pkg_search', handler: () => filterPackagingOrders() },
        { id: 'fabricSearch', handler: () => filterInventoryTab('fabrics') },
        { id: 'accessorySearch', handler: () => filterInventoryTab('accessories') },
        { id: 'otherSearch', handler: () => filterInventoryTab('other') },
        { id: 'finishedSearch', handler: () => renderFinishedGarmentsTab() },
        { id: 'leftoverSearch', handler: () => renderLeftoverItemsTab() },
        { id: 'failedSearch', handler: () => renderFailedTab() },
        { id: 'historySearch', handler: () => renderHistoryTab() },
        { id: 'activeBatchSearch', handler: () => filterProductionTab('active') },
        { id: 'completedBatchSearch', handler: () => filterProductionTab('completed') },
        { id: 'qcInspectionSearch', handler: () => filterProductionTab('qc') },
        { id: 'receipts_search', handler: () => renderReceiptsTable() },
        { id: 'employeeSearch', handler: () => { console.log('employeeSearch handler triggered'); filterPayrollTab('employees'); } },
        { id: 'attendanceSearch', handler: () => { console.log('attendanceSearch handler triggered'); filterPayrollTab('attendance'); } },
        { id: 'payrollSearch', handler: () => { console.log('payrollSearch handler triggered'); filterPayrollTab('payrolls'); } },
        // Report inputs (safe to add - will check dataset flag to avoid duplicate attachments)
        { id: 'invoiceSearch', handler: () => filterReportTab('invoices') },
        { id: 'deliverySearch', handler: () => filterReportTab('deliveries') },
        { id: 'receiptSearch', handler: () => filterReportTab('receipts') }
    ];

    mappings.forEach(m => {
        try {
            const el = document.getElementById(m.id);
            if (!el) return;
            if (el.dataset.debounced === '1') {
                console.log('Already debounced:', m.id);
                return;
            }
            const deb = createDebounce(() => {
                console.log(`[Debounced] ${m.id} firing handler`);
                m.handler(el);
            }, 300);
            el.addEventListener('input', deb);
            el.dataset.debounced = '1';
            console.log('✓ Attached 300ms debounce to:', m.id, '| Element exists:', !!el);
        } catch (e) {
            console.warn('✗ attachGlobalDebouncedSearches error for', m.id, e);
        }
    });
}

// ==========================================
// OPTIMIZED SYNC WITH DEBOUNCING & PARALLELIZATION
// ==========================================

// Debounced sync function - batches rapid changes
// Smart sync wrapper: Auto-detect changed collections or use specified ones
async function syncNow(...changedCollections) {
    // If specific collections are provided, mark only those as dirty
    if (changedCollections.length > 0) {
        changedCollections.forEach(c => {
            if (AppState._dirty.hasOwnProperty(c)) AppState._dirty[c] = true;
        });
    } else {
        // Auto-detect which collections changed by comparing counts
        const collectionMap = {
            orders: AppState.orders,
            jobOrders: AppState.jobOrders,
            productions: AppState.productions,
            billings: AppState.billings,
            deliveries: AppState.deliveries,
            employees: AppState.employees,
            payrolls: AppState.payrolls,
            inventoryManagement: AppState.inventoryManagementItems,
            inventoryCatalog: AppState.inventoryCatalogItems,
            inventoryDeductionHistory: AppState.inventoryDeductionHistory,
            employeeAttendance: AppState.employeeAttendance
        };

        // Check each collection for changes (quick count check)
        Object.keys(collectionMap).forEach(key => {
            const currentCount = (collectionMap[key] || []).length;
            const lastCount = AppState._lastSyncHashes[key] || 0;
            // If size changed, that collection was modified
            if (currentCount !== lastCount) {
                AppState._dirty[key] = true;
            }
        });
    }

    // Use debounced sync to batch rapid changes
    return new Promise((resolve) => {
        clearTimeout(syncTimer);
        syncTimer = setTimeout(async () => {
            await syncDataToFirestore();
            resolve();
        }, 2000);
    });
}

// Immediate sync without debounce (for user-initiated actions like delete, save)
async function syncNowImmediate(...changedCollections) {
    // Mark specified collections as dirty
    if (changedCollections.length > 0) {
        changedCollections.forEach(c => {
            if (AppState._dirty.hasOwnProperty(c)) AppState._dirty[c] = true;
        });
    }
    // Clear any pending debounce and sync immediately
    clearTimeout(syncTimer);
    return await syncDataToFirestore();
}

// Debounced UI update functions to prevent re-renders
const debouncedSyncToFirestore = () => {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
        await syncDataToFirestore();
    }, 2000); // Wait 2s to batch rapid changes and avoid write stream exhaustion
};

// Force immediate sync (useful after user-initiated saves)
async function finishSyncToFirestore() {
    clearTimeout(syncTimer);
    await syncDataToFirestore();
}

// Debounced UI update functions to prevent excessive re-renders on listener changes
let dashboardStatsTimer = null;
const debouncedUpdateDashboardStats = () => {
    clearTimeout(dashboardStatsTimer);
    dashboardStatsTimer = setTimeout(() => {
        if (typeof updateDashboardStats === 'function' && document.getElementById('dashOrderCount')) {
            updateDashboardStats();
        }
    }, 1500); // Batch dashboard updates - increased from 500ms
};

let payrollCardsTimer = null;
const debouncedUpdatePayrollTabCards = () => {
    clearTimeout(payrollCardsTimer);
    payrollCardsTimer = setTimeout(() => {
        if (typeof updatePayrollTabCards === 'function') {
            updatePayrollTabCards();
        }
    }, 1500); // Batch payroll updates - increased from 500ms
};

// ==========================================
// FIRESTORE DATA FUNCTIONS
// ==========================================
// FIRESTORE DATA FUNCTIONS
// ==========================================

// Save all data to Firestore (handled by queued `syncDataToFirestore` implementation above)

// Helper function to save a collection
async function saveCollection(collectionRef, data) {
    try {
        // Get all existing docs to delete those not in the current data
        const existingSnapshot = await collectionRef.get();
        const existingIds = new Set(existingSnapshot.docs.map(doc => doc.id));
        const currentIds = new Set(data.map(item => item.id || item.orderId || item.employeeId || item.productionId || ''));

        // Delete documents that are no longer in data
        for (const docId of existingIds) {
            if (!currentIds.has(docId)) {
                await collectionRef.doc(docId).delete();
            }
        }

        // Helper to remove undefined fields (Firestore rejects undefined)
        function sanitizeForFirestore(value) {
            if (value === undefined) return null;
            if (value === null) return null;
            if (Array.isArray(value)) return value.map(sanitizeForFirestore);
            if (value instanceof Date) return value; // Firestore accepts JS Date
            if (typeof value === 'object') {
                const out = {};
                for (const k of Object.keys(value)) {
                    const v = value[k];
                    if (v === undefined) continue; // skip undefined
                    const sv = sanitizeForFirestore(v);
                    if (sv === undefined) continue;
                    out[k] = sv;
                }
                return out;
            }
            return value;
        }

        // Save or update all current items (sanitize to remove undefined fields)
        for (const item of data) {
            const docId = item.id || item.orderId || item.employeeId || item.productionId || Date.now().toString();
            const docRef = collectionRef.doc(docId);
            const safeItem = sanitizeForFirestore(item);
            await docRef.set(safeItem, { merge: true });
        }
    } catch (error) {
        console.error('Error saving collection to Firestore:', error);
    }
}

// Save a top-level collection (globally shared) - OPTIMIZED with batch writes
async function saveCollectionTopLevel(collectionName, data) {
    try {
        // Query all existing docs in this collection
        const existingSnapshot = await db.collection(collectionName).get();
        const existingIds = new Map();
        existingSnapshot.docs.forEach(doc => existingIds.set(doc.id, doc));

        const currentIds = new Set(data.map(item => item.id || item.orderId || item.employeeId || item.productionId || ''));

        // Helper to sanitize
        function sanitizeForFirestore(value) {
            if (value === undefined) return null;
            if (value === null) return null;
            if (Array.isArray(value)) return value.map(sanitizeForFirestore);
            if (value instanceof Date) return value;
            if (typeof value === 'object') {
                const out = {};
                for (const k of Object.keys(value)) {
                    const v = value[k];
                    if (v === undefined) continue;
                    const sv = sanitizeForFirestore(v);
                    if (sv === undefined) continue;
                    out[k] = sv;
                }
                return out;
            }
            return value;
        }

        // Batch operations - Firestore limits to 500 writes per batch
        const MAX_BATCH_SIZE = 50; // Reduced to 50 to avoid write stream exhaustion
        const docsToDelete = [];
        const docsToUpsert = [];

        // Find docs to delete
        for (const [docId, doc] of existingIds) {
            if (!currentIds.has(docId)) {
                docsToDelete.push(doc);
            }
        }

        // Prepare docs to upsert
        for (const item of data) {
            const docId = item.id || item.orderId || item.employeeId || item.productionId || Date.now().toString();
            docsToUpsert.push({ docId, data: sanitizeForFirestore(item) });
        }

        // Process deletions in sequential batches
        for (let i = 0; i < docsToDelete.length; i += MAX_BATCH_SIZE) {
            const batch = db.batch();
            const chunk = docsToDelete.slice(i, i + MAX_BATCH_SIZE);
            chunk.forEach(doc => batch.delete(doc.ref));
            await batch.commit(); // Sequential: await each batch
        }

        // Process upserts in sequential batches
        for (let i = 0; i < docsToUpsert.length; i += MAX_BATCH_SIZE) {
            const batch = db.batch();
            const chunk = docsToUpsert.slice(i, i + MAX_BATCH_SIZE);
            chunk.forEach(({ docId, data: itemData }) => {
                batch.set(db.collection(collectionName).doc(docId), itemData, { merge: true });
            });
            await batch.commit(); // Sequential: await each batch
        }
    } catch (error) {
        console.error('Error saving top-level collection:', collectionName, error);
    }
}

// OPTIMIZED: Update a single document (faster than syncing entire collection)
async function updateSingleDocument(collectionName, docId, data) {
    try {
        if (!AppState.currentUser?.uid || !docId) return;

        function sanitizeForFirestore(value) {
            if (value === undefined) return null;
            if (value === null) return null;
            if (Array.isArray(value)) return value.map(sanitizeForFirestore);
            if (value instanceof Date) return value;
            if (typeof value === 'object') {
                const out = {};
                for (const k of Object.keys(value)) {
                    const v = value[k];
                    if (v === undefined) continue;
                    const sv = sanitizeForFirestore(v);
                    if (sv === undefined) continue;
                    out[k] = sv;
                }
                return out;
            }
            return value;
        }

        const safeData = sanitizeForFirestore(data);
        await db.collection(collectionName).doc(docId).set(safeData, { merge: true });
        console.log(`✓ Updated ${collectionName}/${docId} (targeted update)`);
    } catch (error) {
        console.error(`Error updating single document in ${collectionName}:`, error);
    }
}

// Cleanup function to delete all inventory data
async function clearAllInventory() {
    if (!confirm('⚠️ WARNING: This will DELETE all inventory items. Are you sure?')) {
        return;
    }

    try {
        showLoading('Clearing inventory...');
        console.log('📝 Clearing all inventory...');

        // Clear memory
        AppState.inventoryManagementItems = [];
        AppState.inventoryCatalogItems = [];
        AppState.finishedGarments = [];
        AppState.leftoverItems = [];
        AppState.inventoryUsageHistory = [];

        // Clear from Firestore
        console.log('Deleting all items from inventory_management...');
        const invSnapshot = await db.collection('inventory_management').get();
        for (const doc of invSnapshot.docs) {
            await doc.ref.delete();
        }

        console.log('Deleting all items from inventory_catalog...');
        const catSnapshot = await db.collection('inventory_catalog').get();
        for (const doc of catSnapshot.docs) {
            await doc.ref.delete();
        }

        console.log('Deleting all items from inventory_usage_history...');
        const histSnapshot = await db.collection('inventory_usage_history').get();
        for (const doc of histSnapshot.docs) {
            await doc.ref.delete();
        }

        hideLoading();
        showMessage('✅ Success', 'All inventory data has been cleared', 'success');
        console.log('✓ Inventory cleared successfully');

        // Refresh UI
        if (typeof loadInventoryContent === 'function') {
            loadInventoryContent();
        }
    } catch (error) {
        hideLoading();
        console.error('❌ Error clearing inventory:', error);
        showMessage('❌ Error', 'Failed to clear inventory: ' + error.message, 'error');
    }
}

// Setup real-time listeners for Firestore collections (globally shared)
function setupRealtimeListener() {
    if (!AppState.currentUser?.uid) return;

    // Collect unsubscribe functions so we can detach listeners on logout
    const unsubscribers = [];

    // Orders
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.orders).onSnapshot(
        snapshot => {
            AppState.orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            console.log('✓ Orders updated from Firestore (org)');
            debouncedUpdateDashboardStats(); // Use debounced update
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to orders:', error); }
    ));

    // Job Orders
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.jobOrders).onSnapshot(
        snapshot => {
            AppState.jobOrders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Refresh job orders page if it's currently active
            if (AppState.currentPage === 'joborders') {
                const calendarContainer = document.getElementById('jobOrdersCalendarContainer');
                const listContainer = document.getElementById('jobOrdersListContainer');
                if (calendarContainer) renderJobOrdersCalendar();
                if (listContainer) renderJobOrdersList();
            }
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to jobOrders:', error); }
    ));

    // Productions
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.productions).onSnapshot(
        snapshot => {
            AppState.productions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            debouncedUpdateDashboardStats(); // Use debounced update
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to productions:', error); }
    ));

    // Billings
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.billings).onSnapshot(
        snapshot => {
            AppState.billings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to billings:', error); }
    ));

    // Deliveries
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.deliveries).onSnapshot(
        snapshot => {
            AppState.deliveries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to deliveries:', error); }
    ));

    // Employees
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.employees).onSnapshot(
        snapshot => {
            AppState.employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            debouncedUpdatePayrollTabCards(); // Use debounced update
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to employees:', error); }
    ));

    // Payrolls
    unsubscribers.push(db.collection(FIRESTORE_COLLECTIONS.payrolls).onSnapshot(
        snapshot => {
            AppState.payrolls = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            debouncedUpdatePayrollTabCards(); // Use debounced update
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to payrolls:', error); }
    ));

    // Employee Attendance
    unsubscribers.push(db.collection('employee_attendance').onSnapshot(
        snapshot => {
            AppState.employeeAttendance = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            debouncedUpdatePayrollTabCards(); // Use debounced update
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to employee_attendance:', error); }
    ));

    // Inventory Management
    unsubscribers.push(db.collection('inventory_management').onSnapshot(
        snapshot => {
            AppState.inventoryManagementItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            if (document.getElementById('dashInventoryCount')) {
                updateDashboardStats();
            }
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to inventory_management:', error); }
    ));

    // Inventory Catalog
    unsubscribers.push(db.collection('inventory_catalog').onSnapshot(
        snapshot => {
            AppState.inventoryCatalogItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        error => { if (AppState.signingOut || !auth.currentUser) return; console.error('Error listening to inventory_catalog:', error); }
    ));

    // Store a single unsubscribe function that detaches all listeners
    AppState.realtimeListenerUnsubscribe = () => {
        try {
            unsubscribers.forEach(u => { try { u(); } catch (e) { } });
        } finally {
            AppState.realtimeListenerUnsubscribe = null;
        }
    };

    console.log('✓ Real-time data sync enabled with Firestore (globally shared)');
}

