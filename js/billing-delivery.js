// ==========================================================
// billing-delivery.js
// GoldenThreads IMS – Billing, invoices, deliveries, receipts, reports & analytics
// ==========================================================

// ==========================================
// MODULE NAVIGATION FUNCTIONS
// ==========================================

// Navigate to production page for a specific job order
function viewJobOrderProduction(jobOrderId) {
    const jobOrder = (AppState.jobOrders || []).find(j => j.id === jobOrderId);
    if (!jobOrder) {
        showNotification('Job order not found', 'error');
        return;
    }

    // Store the job order ID in app state for filtering
    AppState.filteredJobOrderId = jobOrderId;

    // Navigate to production page
    navigateTo('production');
}

// Get all production batches related to a job order
function getRelatedProductions(jobOrderId) {
    // Find all orders that belong to this job order
    const relatedOrders = (AppState.orders || []).filter(o => o.jobOrderRef === jobOrderId);
    const orderIds = relatedOrders.map(o => o.orderId);

    // Find all production batches for those orders
    const relatedProductions = (AppState.productions || []).filter(p => orderIds.includes(p.orderRef));
    return relatedProductions;
}

// Get all billings (invoices) related to a production batch
function getRelatedBillings(batchId) {
    return (AppState.billings || []).filter(b => b.batchId === batchId);
}

// Get all billings related to an order
function getRelatedBillingsByOrder(orderId) {
    return (AppState.billings || []).filter(b => b.orderRef === orderId);
}

// Navigate from production to billing for a batch
function viewBatchBilling(batchId) {
    // Find the batch
    const batch = (AppState.productions || []).find(p => p.batchId === batchId);
    if (!batch) {
        showNotification('Batch not found', 'error');
        return;
    }

    // Store batch ID for filtering
    AppState.filteredBatchId = batchId;
    AppState.filteredOrderId = batch.orderRef;

    // Navigate to billing page
    navigateTo('billing');
}

// Clear production filter and show all batches
function clearProductionFilter() {
    AppState.filteredJobOrderId = null;
    AppState.filteredBatchId = null;
    AppState.filteredOrderId = null;
    loadProductionContent();
}

// Clear billing filter and show all invoices
function clearBillingFilter() {
    AppState.filteredBatchId = null;
    AppState.filteredOrderId = null;
    AppState.currentInvoiceRef = null;
    loadBillingContent();
}

// Generate workflow breadcrumb HTML
function generateWorkflowBreadcrumb() {
    const currentPage = AppState.currentPage;
    const jobOrder = AppState.filteredJobOrderId ? (AppState.jobOrders || []).find(j => j.id === AppState.filteredJobOrderId) : null;

    // Return empty string if no job order is active (prevents empty card)
    if (!jobOrder) {
        return '';
    }

    let breadcrumb = `
        <div style="background: #F3F4F6; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
            <!-- Workflow Breadcrumb (Job Orders button removed) -->
    `;

    // Production Step (no leading Job Orders button)
    breadcrumb += `<button onclick="navigateTo('production')" style="background: ${currentPage === 'production' ? 'white' : 'transparent'}; border: 1px solid ${currentPage === 'production' ? '#D4AF37' : '#D1D5DB'}; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; color: ${currentPage === 'production' ? '#D4AF37' : '#4B5563'}; transition: all 0.2s;">
        ⚙️ Production
    </button>`;

    breadcrumb += `<span style="color: #9CA3AF; font-size: 18px;">→</span>`;

    // Billing Step
    breadcrumb += `<button onclick="navigateTo('billing')" style="background: ${currentPage === 'billing' ? 'white' : 'transparent'}; border: 1px solid ${currentPage === 'billing' ? '#D4AF37' : '#D1D5DB'}; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; color: ${currentPage === 'billing' ? '#D4AF37' : '#4B5563'}; transition: all 0.2s;">
        💰 Billing
    </button>`;

    breadcrumb += `<span style="margin-left: auto; color: #576F72; font-size: 13px; font-weight: 600;">
        Job: <strong>${jobOrder.clientName || 'N/A'}</strong> - ${jobOrder.description || 'N/A'}
    </span>`;

    breadcrumb += `</div>`;
    return breadcrumb;
}

// Edit job order
function editJobOrder(jobOrderId) {
    const job = AppState.jobOrders.find(j => j.id === jobOrderId || j.jobId === jobOrderId);
    if (!job) {
        showMessage('Job Order Not Found', 'This job order could not be found.', 'error');
        return;
    }

    // Navigate to Job Orders page then open the edit modal
    navigateTo('joborders');

    setTimeout(() => {
        if (typeof openEditJobOrderModal === 'function') {
            openEditJobOrderModal(job.id || jobOrderId);
        } else if (typeof openCreateJobOrderModal === 'function') {
            openCreateJobOrderModal(job.id || jobOrderId);
        }
    }, 300);
}

// Open job order filter modal
function openJobOrderFilter() {
    const html = `
        <div style="max-width: 400px; width: 100%;">
            <form id="jobOrderFilterForm" style="display: flex; flex-direction: column; gap: 20px;">
                
                <div>
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 13px;">Status</label>
                    <select id="filterStatus" style="width: 100%; padding: 10px 12px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 14px;">
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                <div>
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 13px;">Client Name</label>
                    <input type="text" id="filterClient" placeholder="Search by client..." style="width: 100%; padding: 10px 12px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 14px;">
                </div>

                <div>
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 13px;">Date Range</label>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <div>
                            <label style="font-size: 12px; color: #576F72;">From</label>
                            <input type="date" id="filterDateFrom" style="width: 100%; padding: 8px 10px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 13px;">
                        </div>
                        <div>
                            <label style="font-size: 12px; color: #576F72;">To</label>
                            <input type="date" id="filterDateTo" style="width: 100%; padding: 8px 10px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 13px;">
                        </div>
                    </div>
                </div>

                <div style="display: flex; gap: 10px; margin-top: 20px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                    <button type="button" onclick="applyJobOrderFilters()" style="flex: 1; padding: 10px 16px; background: #4F46E5; color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Apply Filters
                    </button>
                    <button type="button" onclick="resetJobOrderFilters()" style="flex: 1; padding: 10px 16px; background: white; color: #4F46E5; border: 1px solid #4F46E5; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Reset
                    </button>
                    <button type="button" onclick="window.closeModalNow()" style="flex: 1; padding: 10px 16px; background: #F3F4F6; color: #576F72; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Close
                    </button>
                </div>
            </form>
        </div>
    `;

    showModal(html, 'Filter Job Orders');
}

// Apply job order filters
function applyJobOrderFilters() {
    const status = document.getElementById('filterStatus')?.value;
    const client = document.getElementById('filterClient')?.value?.toLowerCase();
    const dateFrom = document.getElementById('filterDateFrom')?.value;
    const dateTo = document.getElementById('filterDateTo')?.value;

    let filtered = (AppState.jobOrders || []);

    if (status) {
        filtered = filtered.filter(o => o.status === status);
    }

    if (client) {
        filtered = filtered.filter(o => (o.clientName || '').toLowerCase().includes(client));
    }

    if (dateFrom) {
        const fromDate = new Date(dateFrom).getTime();
        filtered = filtered.filter(o => new Date(o.dueDate).getTime() >= fromDate);
    }

    if (dateTo) {
        const toDate = new Date(dateTo).getTime();
        filtered = filtered.filter(o => new Date(o.dueDate).getTime() <= toDate);
    }

    // Render filtered results
    renderFilteredJobOrdersList(filtered);
    closeModal();
    switchJobOrderView('list');
    showNotification(`✓ Found ${filtered.length} matching job orders`, 'success');
}

// Reset job order filters
function resetJobOrderFilters() {
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterClient').value = '';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    renderJobOrdersList();
    closeModal();
    showNotification('✓ Filters reset - showing all job orders', 'success');
}

// Delete job order
async function deleteJobOrder(jobOrderId) {
    // NOTE: Confirmation is handled by confirmDeleteJobOrder (native confirm).
    // This function performs the actual delete directly without a second dialog.
    try {
        // Delete job order from MySQL
        console.log('🔥 Sending DELETE job_id =', jobOrderId);
        await deleteItem('jobOrders', 'job_id', jobOrderId);

        // ── FIX: Cascade delete linked production batch ──
        const linkedBatch = (AppState.productions || []).find(p =>
            p.jobOrderId === jobOrderId ||
            p.jobOrderRef === jobOrderId ||
            p.jobOrderId === (AppState.jobOrders || []).find(j => j.id === jobOrderId)?.jobId ||
            p.jobOrderRef === (AppState.jobOrders || []).find(j => j.id === jobOrderId)?.jobId
        );
        if (linkedBatch) {
            try {
                await deleteItem('productions', 'batch_id', linkedBatch.batchId);
                AppState.productions = (AppState.productions || []).filter(p => p.batchId !== linkedBatch.batchId);
                console.log('✓ Linked production batch deleted:', linkedBatch.batchId);
            } catch (batchDelErr) {
                console.warn('Could not delete linked batch (non-fatal):', batchDelErr);
            }
        }

        // ── FIX: Cascade delete linked billing invoice ──
        const jo = (AppState.jobOrders || []).find(j => j.id === jobOrderId);
        const linkedInvoice = (AppState.billings || []).find(b =>
            b.type !== 'production_receipt' && (
                b.jobOrderRef === jobOrderId || b.jobOrderRef === jo?.jobId ||
                b.orderRef === jobOrderId || b.orderRef === jo?.jobId
            )
        );
        if (linkedInvoice) {
            try {
                await apiRequest('/billing/index.php', 'DELETE', { invoice_id: linkedInvoice.invoiceId });
                AppState.billings = (AppState.billings || []).filter(b => b.invoiceId !== linkedInvoice.invoiceId);
                console.log('✓ Linked invoice deleted:', linkedInvoice.invoiceId);
            } catch (invDelErr) {
                console.warn('Could not delete linked invoice (non-fatal):', invDelErr);
            }
        }

        // Remove job order from AppState
        AppState.jobOrders = (AppState.jobOrders || []).filter(o => o.id !== jobOrderId);

        // Refresh views
        renderJobOrdersCalendar();
        renderJobOrdersList();

        showNotification('✓ Job order deleted successfully!', 'success');

    } catch (error) {
        console.error('Error deleting job order:', error);
        showNotification('Error deleting job order: ' + (error.message || 'Unknown error'), 'error');
    }
}

// ==========================================
// HELPER FUNCTIONS FOR MODALS AND NOTIFICATIONS
// ==========================================

function showModal(content, title = '') {
    const modalContainer = document.getElementById('modalContainer') || document.body;

    const modalHTML = `
        <div id="modalOverlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px); z-index: 9998; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.3s ease-out; padding: clamp(12px, 2vw, 24px); box-sizing: border-box;">
            <div id="modalContent" style="background: white; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2); max-height: min(88vh, 960px); animation: slideUp 0.3s ease-out; max-width: min(1180px, calc(100vw - 48px)); width: min(1180px, calc(100vw - 48px)); display: flex; flex-direction: column; overflow: hidden;">
                <div style="display: flex; justify-content: space-between; align-items: center; ${title ? 'padding: 24px 28px 18px; border-bottom: 1px solid #F0EBE3;' : 'padding: 18px 22px 0;'} flex-shrink: 0;">
                    <h2 style="margin: 0; font-family: 'Playfair Display', serif; font-size: 24px; color: #1A2332; font-weight: 700; ${title ? '' : 'visibility:hidden;height:0;overflow:hidden;'}">${title}</h2>
                    <button id="modalCloseBtnCenter" type="button" style="background: none; border: none; font-size: 28px; color: #576F72; cursor: pointer; padding: 0; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.color='#1A2332'" onmouseout="this.style.color='#576F72'" onclick="window.closeModalNow()">×</button>
                </div>
                <div id="modalBody" class="modal-body" style="padding:${title ? '24px 28px 0' : '0 28px 0'};flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;">${content}</div>
                <div class="modal-footer"></div>
            </div>
        </div>
        <style>
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    `;

    // Remove existing modal if present
    const existingOverlay = document.getElementById('modalOverlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }

    // Create modal container div
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = modalHTML;
    const overlayEl = tempDiv.firstElementChild;
    document.body.appendChild(overlayEl);
    if (typeof normalizeModalLayout === 'function') {
        try { normalizeModalLayout(overlayEl); } catch (err) { console.warn('normalizeModalLayout failed:', err); }
    }

    // Prevent background from scrolling while modal is open
    try {
        // store previous overflow so we can restore it
        window._previousBodyOverflow = document.body.style.overflow || '';
        window._previousHtmlOverflow = document.documentElement.style.overflow || '';
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        // compensate for disappearing scrollbar to avoid layout shift
        try {
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            if (scrollbarWidth > 0) {
                window._previousBodyPaddingRight = document.body.style.paddingRight || '';
                document.body.style.paddingRight = (parseFloat(getComputedStyle(document.body).paddingRight) || 0) + scrollbarWidth + 'px';
            }
        } catch (err) {
            console.warn('Could not apply padding compensation for modal.', err);
        }
    } catch (e) {
        console.warn('Could not disable body scroll for modal.', e);
    }

    // Close modal on overlay click (attach after inserted)
    setTimeout(() => {
        const overlay = document.getElementById('modalOverlay');
        if (overlay) {
            overlay.addEventListener('click', function (e) {
                if (e.target === this) {
                    window.closeModalNow();
                }
            });

            // Ensure header close button reliably closes modal
            const headerClose = document.getElementById('modalCloseBtnCenter');
            if (headerClose) {
                headerClose.addEventListener('click', function (ev) {
                    ev.preventDefault(); ev.stopPropagation(); window.closeModalNow();
                });
            }

            // Attach listeners to any Close/Cancel buttons inside this modal as a fallback
            try {
                const buttons = overlay.querySelectorAll('button[type="button"]');
                buttons.forEach(btn => {
                    const txt = (btn.textContent || '').trim().toLowerCase();
                    if (txt === 'close' || txt === 'cancel' || txt === 'close') {
                        btn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); window.closeModalNow(); });
                    }
                });
            } catch (err) { /* ignore */ }
        }
    }, 50);
}

function showModalFromRight(content, title = '') {
    const modalContainer = document.getElementById('modalContainer') || document.body;

    const modalHTML = `
        <div id="modalOverlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px); z-index: 9998; animation: fadeIn 0.3s ease-out; padding: clamp(12px, 2vw, 24px); box-sizing: border-box;">
            <div id="modalContent" class="modal-right-side" style="position: fixed; top: 12px; right: 12px; background: white; height: calc(100vh - 24px); width: min(calc(100vw - 24px), 600px); box-shadow: -10px 0 40px rgba(0, 0, 0, 0.2); animation: slideInRight 0.4s ease-out; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden;">
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 24px 32px; border-bottom: 1px solid #E8E4D9;">
                    <h2 style="margin: 0; font-family: 'Playfair Display', serif; font-size: 24px; color: #1A2332; font-weight: 700;">${title}</h2>
                    <button id="modalCloseBtn" type="button" style="background: none; border: none; font-size: 28px; color: #576F72; cursor: pointer; padding: 0; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="this.style.color='#1A2332'" onmouseout="this.style.color='#576F72'" onclick="window.closeModalNow()">×</button>
                </div>
                <div id="modalBody" class="modal-body" style="flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 24px 32px 0;">${content}</div>
                <div class="modal-footer"></div>
            </div>
        </div>
        <style>
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        </style>
    `;

    // Remove existing modal if present
    const existingOverlay = document.getElementById('modalOverlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }

    // Create modal container div
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = modalHTML;
    const overlayEl = tempDiv.firstElementChild;
    document.body.appendChild(overlayEl);
    if (typeof normalizeModalLayout === 'function') {
        try { normalizeModalLayout(overlayEl); } catch (err) { console.warn('normalizeModalLayout failed:', err); }
    }

    // Close modal on overlay click
    setTimeout(() => {
        const overlay = document.getElementById('modalOverlay');
        if (overlay) {
            overlay.addEventListener('click', function (e) {
                if (e.target === this) {
                    window.closeModalNow();
                }
            });
            // ensure header close button works
            const headerClose = document.getElementById('modalCloseBtn');
            if (headerClose) {
                headerClose.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); window.closeModalNow(); });
            }
            // attach to any Close/Cancel buttons inside
            try {
                const buttons = overlay.querySelectorAll('button[type="button"]');
                buttons.forEach(btn => {
                    const txt = (btn.textContent || '').trim().toLowerCase();
                    if (txt === 'close' || txt === 'cancel') {
                        btn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); window.closeModalNow(); });
                    }
                });
            } catch (err) { }
        }
    }, 50);
}

function closeModal() {
    // Handle #modalOverlay pattern (used by showModal / showModalFromRight)
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
        window.closeModalNow();
        return;
    }
    // Handle .modal pattern (used by createModal in ui-utils.js and openAddEmployeeModal)
    const modals = document.querySelectorAll('.modal');
    if (modals.length > 0) {
        modals.forEach(modal => {
            modal.classList.remove('active');
            modal.style.display = 'none';
            setTimeout(() => { try { modal.remove(); } catch (e) { } }, 300);
        });
        const mc = document.getElementById('modalContainer');
        if (mc) setTimeout(() => { mc.innerHTML = ''; }, 350);
        setTimeout(() => {
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            document.body.style.paddingRight = '';
        }, 350);
    }
}

// Flag to prevent multiple close attempts
let isModalClosing = false;

function windowCloseModalNow() {
    // Prevent multiple close attempts
    if (isModalClosing) return;

    const overlay = document.getElementById('modalOverlay');
    if (!overlay) {
        return;
    }

    isModalClosing = true;

    const modalContent = document.getElementById('modalContent');

    // Apply exit animations
    overlay.style.animation = 'none';
    overlay.offsetHeight; // Trigger reflow
    overlay.style.animation = 'fadeOut 0.3s ease-out forwards';

    if (modalContent) {
        modalContent.style.animation = 'none';
        modalContent.offsetHeight; // Trigger reflow
        modalContent.style.animation = 'slideOutRight 0.3s ease-out forwards';
    }

    // Remove modal after animation completes
    setTimeout(() => {
        const modal = document.getElementById('modalOverlay');
        if (modal && modal.parentNode) {
            modal.remove();
        }
        // restore body and html overflow
        try {
            document.body.style.overflow = window._previousBodyOverflow || '';
            document.documentElement.style.overflow = window._previousHtmlOverflow || '';
            delete window._previousBodyOverflow;
            delete window._previousHtmlOverflow;
            // restore body padding-right if we adjusted it
            try {
                if (typeof window._previousBodyPaddingRight !== 'undefined') {
                    document.body.style.paddingRight = window._previousBodyPaddingRight || '';
                    delete window._previousBodyPaddingRight;
                }
            } catch (err) {
                console.warn('Could not restore body padding after modal close.', err);
            }
        } catch (e) {
            console.warn('Could not restore page scroll after modal close.', e);
        }
        isModalClosing = false;
    }, 300);
}

// Create global reference
window.closeModalNow = windowCloseModalNow;

// Add slideOutRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
if (!document.querySelector('style[data-slide-out-right]')) {
    style.setAttribute('data-slide-out-right', 'true');
    document.head.appendChild(style);
}

// Show confirm modal
function showConfirmModal(title, message) {
    return new Promise((resolve) => {
        const modalHTML = `
            <div id="confirmModalOverlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px); z-index: 9999; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.3s ease-out;">
                <div id="confirmModalContent" style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2); max-width: 450px; animation: slideUp 0.3s ease-out;">
                    <h2 style="margin: 0 0 16px 0; font-family: 'Playfair Display', serif; font-size: 20px; color: #1A2332; font-weight: 700;">${title}</h2>
                    <p style="margin: 0 0 24px 0; font-size: 14px; color: #576F72; line-height: 1.6;">${message}</p>
                    <div style="display: flex; gap: 12px; margin-top: 32px;">
                        <button id="confirmCancelBtn" style="flex: 1; padding: 12px 20px; background: transparent; color: #D4AF37; border: 2px solid #D4AF37; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.3s;" onmouseover="this.style.background='#FFFBE6'" onmouseout="this.style.background='transparent'">
                            Cancel
                        </button>
                        <button id="confirmDeleteBtn" style="flex: 1; padding: 12px 20px; background: linear-gradient(135deg, #F5222D, #D9141F); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.3s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
            <style>
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            </style>
        `;

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = modalHTML;
        document.body.appendChild(tempDiv.firstElementChild);

        const overlay = document.getElementById('confirmModalOverlay');
        const cancelBtn = document.getElementById('confirmCancelBtn');
        const deleteBtn = document.getElementById('confirmDeleteBtn');

        // Cancel button
        cancelBtn.addEventListener('click', () => {
            overlay.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                overlay.remove();
                resolve(false);
            }, 300);
        });

        // Delete button
        deleteBtn.addEventListener('click', () => {
            overlay.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                overlay.remove();
                resolve(true);
            }, 300);
        });

        // Close on overlay click
        overlay.addEventListener('click', function (e) {
            if (e.target === this) {
                overlay.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    overlay.remove();
                    resolve(false);
                }, 300);
            }
        });

        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                document.removeEventListener('keydown', handleEscape);
                overlay.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    overlay.remove();
                    resolve(false);
                }, 300);
            }
        };
        document.addEventListener('keydown', handleEscape);
    });
}

function showNotification(message, type = 'info') {
    const colors = {
        'success': { bg: '#F6FFED', border: '#52C41A', icon: '✓' },
        'error': { bg: '#FFF1F0', border: '#F5222D', icon: '✕' },
        'warning': { bg: '#FFFBE6', border: '#FAAD14', icon: '!' },
        'info': { bg: '#E6F7FF', border: '#1890FF', icon: 'ℹ' }
    };

    const notifStyle = colors[type] || colors.info;

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${notifStyle.bg};
        border-left: 4px solid ${notifStyle.border};
        border-radius: 8px;
        padding: 16px 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
        font-family: 'Source Sans 3', sans-serif;
        color: #1A2332;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 12px;
    `;

    notification.innerHTML = `
        <span style="color: ${notifStyle.border}; font-size: 18px; font-weight: 700;">${notifStyle.icon}</span>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(400px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(400px);
            }
        }
    `;
    if (!document.head.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        document.head.appendChild(style);
    }

    // Auto-remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ==========================================
// BILLING STATE
// ==========================================
// ==========================================================
// BILLING MODULE — GoldenThreads IMS
// Matches reference UI: list view, detail/invoice view,
// record payment view, receipt modal, payment history tab
// ==========================================================

const BillingState = {
    activeFilter: 'all',      // 'all' | 'unpaid' | 'partial' | 'paid'
    searchQuery: '',
    currentView: 'list',      // 'list' | 'detail' | 'payment'
    selectedJobOrderId: null,
};

// ----------------------------------------------------------
// INJECT BILLING STYLES ONCE
// ----------------------------------------------------------
function injectBillingStyles() {
    if (document.getElementById('billingModuleStyles')) return;
    const s = document.createElement('style');
    s.id = 'billingModuleStyles';
    s.textContent = `
        /* ---- STAT CARDS ---- */
        .bp-stat-card {
            background:#fff; border-radius:14px; padding:22px 24px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07);
            display:flex; align-items:flex-start; gap:18px;
            transition:transform 0.2s, box-shadow 0.2s;
        }
        .bp-stat-card:hover { transform:translateY(-3px); box-shadow:0 8px 24px rgba(26,35,50,0.12); }
        .bp-stat-icon {
            width:52px; height:52px; border-radius:13px;
            display:flex; align-items:center; justify-content:center; flex-shrink:0;
        }

        /* ---- FILTER TABS ---- */
        .bp-filter-tab {
            padding:8px 20px; border:none; background:transparent;
            font-size:14px; font-weight:500; color:#6B7280; cursor:pointer;
            border-radius:8px; transition:all 0.2s; font-family:'Source Sans 3',sans-serif;
        }
        .bp-filter-tab.active { background:#D4AF37; color:#fff; font-weight:700; }
        .bp-filter-tab:hover:not(.active) { background:#F3F4F6; color:#1A2332; }

        /* ---- TABLE ---- */
        .bp-table { width:100%; border-collapse:collapse; }
        .bp-table th {
            padding:13px 16px; text-align:left; font-size:11px; font-weight:700;
            color:#9CA3AF; text-transform:uppercase; letter-spacing:0.6px;
            background:#FAFAF9; border-bottom:1.5px solid #EDE8E0; white-space:nowrap;
            font-family:'Source Sans 3',sans-serif;
        }
        .bp-table td {
            padding:15px 16px; font-size:13.5px; color:#374151;
            border-bottom:1px solid #F5F0EA; vertical-align:middle;
            font-family:'Source Sans 3',sans-serif;
        }
        .bp-table tbody tr { transition:background 0.15s; cursor:pointer; }
        .bp-table tbody tr:hover { background:#FDFAF4; }
        .bp-table tbody tr:last-child td { border-bottom:none; }

        /* ---- STATUS BADGES ---- */
        .bp-jo-badge {
            display:inline-block; padding:4px 11px; border-radius:7px;
            font-size:12px; font-weight:700; background:#EFF6FF; color:#2563EB; letter-spacing:0.3px;
        }
        .bp-status-paid {
            display:inline-block; padding:4px 13px; border-radius:20px;
            font-size:12px; font-weight:700; background:#DCFCE7; color:#16A34A;
        }
        .bp-status-unpaid {
            display:inline-block; padding:4px 13px; border-radius:20px;
            font-size:12px; font-weight:700; background:#FEE2E2; color:#DC2626;
        }
        .bp-status-partial {
            display:inline-block; padding:4px 13px; border-radius:20px;
            font-size:12px; font-weight:700; background:#FEF9C3; color:#B45309;
        }

        /* ---- ACTION BUTTONS ---- */
        .bp-btn-view {
            padding:7px 16px; background:#fff; color:#374151;
            border:1.5px solid #D1D5DB; border-radius:7px; font-size:13px;
            font-weight:600; cursor:pointer; transition:all 0.2s; font-family:'Source Sans 3',sans-serif;
        }
        .bp-btn-view:hover { border-color:#9CA3AF; background:#F9FAFB; }
        .bp-btn-invoice {
            padding:7px 16px; background:#D4AF37; color:#fff; border:none;
            border-radius:7px; font-size:13px; font-weight:700; cursor:pointer;
            transition:all 0.2s; font-family:'Source Sans 3',sans-serif;
        }
        .bp-btn-invoice:hover { background:#B8941E; }

        /* ---- DETAIL HEADER ---- */
        .bp-detail-header {
            background:#fff; border-radius:13px; padding:20px 26px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07); margin-bottom:16px;
            display:flex; align-items:center; justify-content:space-between;
            flex-wrap:wrap; gap:12px;
        }
        .bp-back-btn {
            display:inline-flex; align-items:center; gap:6px; padding:8px 16px;
            background:#fff; border:1.5px solid #E5E7EB; border-radius:8px;
            font-size:13px; font-weight:600; color:#374151; cursor:pointer;
            transition:all 0.2s; font-family:'Source Sans 3',sans-serif;
        }
        .bp-back-btn:hover { border-color:#D4AF37; color:#D4AF37; }
        .bp-save-btn {
            padding:9px 20px; background:#D4AF37; color:#fff; border:none;
            border-radius:8px; font-size:13px; font-weight:700; cursor:pointer;
            display:flex; align-items:center; gap:6px; transition:all 0.2s;
            box-shadow:0 2px 10px rgba(212,175,55,0.35); font-family:'Source Sans 3',sans-serif;
        }
        .bp-save-btn:hover { background:#B8941E; }
        .bp-record-btn {
            padding:9px 20px; background:#fff; color:#374151; border:1.5px solid #D1D5DB;
            border-radius:8px; font-size:13px; font-weight:600; cursor:pointer;
            transition:all 0.2s; font-family:'Source Sans 3',sans-serif;
        }
        .bp-record-btn:hover { border-color:#D4AF37; color:#D4AF37; }

        /* ---- INVOICE CARD / TABS ---- */
        .bp-invoice-card {
            background:#fff; border-radius:13px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07); overflow:hidden;
        }
        .bp-inv-tab {
            padding:14px 22px; border:none; background:transparent;
            font-size:14px; font-weight:500; color:#9CA3AF; cursor:pointer;
            border-bottom:3px solid transparent; transition:all 0.2s;
            font-family:'Source Sans 3',sans-serif;
        }
        .bp-inv-tab.active { color:#D4AF37; border-bottom-color:#D4AF37; font-weight:700; }

        /* ---- COST ROWS ---- */
        .bp-cost-row {
            display:flex; justify-content:space-between; align-items:center;
            padding:14px 22px; border-bottom:1px solid #F5F0EA; font-size:14px;
        }
        .bp-cost-row:last-child { border-bottom:none; }
        .bp-cost-label { color:#374151; font-family:'Source Sans 3',sans-serif; }
        .bp-cost-amount { color:#1A2332; font-weight:700; font-family:'Source Sans 3',sans-serif; }
        .bp-locked-badge {
            display:inline-flex; align-items:center; gap:4px; padding:3px 9px;
            background:#FEF3C7; color:#92400E; border-radius:5px; font-size:11px; font-weight:700;
        }
        .bp-total-row {
            background:#1A2332; padding:18px 22px;
            display:flex; justify-content:space-between; align-items:center;
        }
        .bp-summary-tiles {
            display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:14px;
        }
        .bp-summary-tile { padding:18px 20px; border-radius:10px; }

        /* ---- EDITABLE INPUTS ---- */
        .bp-editable-input {
            border:2px solid #D4AF37; border-radius:7px; padding:6px 10px;
            font-size:14px; font-family:'Source Sans 3',sans-serif;
            width:120px; text-align:right; outline:none; transition:box-shadow 0.2s;
        }
        .bp-editable-input:focus { box-shadow:0 0 0 3px rgba(212,175,55,0.18); }

        /* ---- PAYMENT VIEW ---- */
        .bp-pay-stat {
            background:#fff; border-radius:13px; padding:24px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07); text-align:left;
        }
        .bp-progress-bar {
            height:9px; background:#F3F4F6; border-radius:5px;
            overflow:hidden; margin:10px 0 4px;
        }
        .bp-progress-fill {
            height:100%; background:linear-gradient(90deg,#D4AF37,#F59E0B);
            border-radius:5px; transition:width 0.5s ease;
        }
        .bp-payment-form {
            background:#fff; border-radius:13px; padding:26px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07);
        }
        .bp-pay-history {
            background:#fff; border-radius:13px; padding:22px;
            box-shadow:0 2px 10px rgba(26,35,50,0.07);
        }
        .bp-pay-entry {
            background:#fff; border:1.5px solid #E5E7EB; border-radius:10px;
            padding:14px 16px; margin-bottom:10px; transition:border-color 0.2s;
        }
        .bp-pay-entry:hover { border-color:#D4AF37; }
        .bp-pay-entry:last-child { margin-bottom:0; }
        .bp-pay-full-btn {
            padding:10px 20px; background:#fff; color:#374151;
            border:1.5px solid #D1D5DB; border-radius:8px; font-size:13px;
            font-weight:600; cursor:pointer; transition:all 0.2s;
            font-family:'Source Sans 3',sans-serif;
        }
        .bp-pay-full-btn:hover { border-color:#D4AF37; color:#D4AF37; }
        .bp-pay-submit-btn {
            padding:10px 22px; background:#D4AF37; color:#fff; border:none;
            border-radius:8px; font-size:13px; font-weight:700; cursor:pointer;
            transition:all 0.2s; display:flex; align-items:center; gap:7px;
            box-shadow:0 2px 10px rgba(212,175,55,0.35);
            font-family:'Source Sans 3',sans-serif;
        }
        .bp-pay-submit-btn:hover { background:#B8941E; }

        /* ---- FORM INPUTS ---- */
        .bp-form-input {
            width:100%; padding:10px 13px; border:1.5px solid #E5E7EB; border-radius:8px;
            font-size:13.5px; font-family:'Source Sans 3',sans-serif; outline:none;
            box-sizing:border-box; transition:border-color 0.2s; background:#fff; color:#1A2332;
        }
        .bp-form-input:focus { border-color:#D4AF37; box-shadow:0 0 0 3px rgba(212,175,55,0.12); }
        .bp-form-label {
            font-size:11px; font-weight:700; color:#9CA3AF; text-transform:uppercase;
            letter-spacing:0.6px; display:block; margin-bottom:6px;
            font-family:'Source Sans 3',sans-serif;
        }

        /* ---- RECEIPT MODAL ---- */
        .bp-receipt-overlay {
            position:fixed; top:0; left:0; right:0; bottom:0;
            background:rgba(0,0,0,0.52); z-index:10000;
            display:flex; align-items:center; justify-content:center; padding:20px;
            animation:bpFadeIn 0.2s ease;
        }
        .bp-receipt-modal {
            background:#fff; border-radius:18px; width:100%; max-width:440px;
            box-shadow:0 24px 64px rgba(0,0,0,0.28); overflow:hidden;
            animation:bpSlideUp 0.28s ease-out;
        }
        .bp-receipt-header {
            background:#D4AF37; padding:18px 26px;
            display:flex; justify-content:space-between; align-items:center;
        }
        .bp-receipt-body { padding:28px 32px; }
        .bp-receipt-amount-box {
            background:#F8F6F1; border-radius:11px; padding:20px;
            text-align:center; margin:18px 0;
        }

        /* ---- ANIMATIONS ---- */
        @keyframes bpFadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes bpSlideUp {
            from { opacity:0; transform:translateY(22px); }
            to   { opacity:1; transform:translateY(0); }
        }

        /* ---- RESPONSIVE ---- */
        @media (max-width:768px) {
            .bp-summary-tiles { grid-template-columns:1fr; }
            .bp-table th, .bp-table td { padding:10px 10px; }
        }
    `;
    document.head.appendChild(s);
}

// ----------------------------------------------------------
// LOAD BILLING CONTENT (main list view)
// ----------------------------------------------------------
async function loadBillingContent(initialTab = 'billing') {
    // FIX Bug 2: showSkeletonBillingPage() was called but never defined — replaced with inline stub
    // (use getElementById directly to avoid conflicting with the const contentArea declared below)
    const _loadingArea = document.getElementById('contentArea');
    if (_loadingArea) {
        _loadingArea.innerHTML = '<div style="padding:2rem;text-align:center;color:#9CA3AF;font-size:14px;">Loading billing data…</div>';
    }
    injectBillingStyles();

    // Update top bar
    const pageTitleEl = document.getElementById('pageTitle');
    if (pageTitleEl) pageTitleEl.textContent = 'Billing';
    const pageSubtitleEl = document.getElementById('pageSubtitle');
    if (pageSubtitleEl) pageSubtitleEl.textContent = 'Manage invoices, balances, and payment records';

    // Clear any injected header-actions buttons
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) headerActions.innerHTML = '';

    BillingState.currentView = 'list';

    // Fetch fresh billing data from the database
    try {
        const json = await apiRequest('/billing/index.php');
        if (json.success && Array.isArray(json.data)) {
            AppState.billings = json.data;
        }
    } catch (err) {
        console.error('Could not load billings from API:', err);
        // Fall through — AppState.billings may still have cached data
    }

    const jobOrders = AppState.jobOrders || [];
    const billings = AppState.billings || [];

    // --- local stat helpers ---
    function _payStatus(jo) {
        const invs = billings.filter(b => b.type !== 'production_receipt' && (
            b.jobOrderRef === jo.id || b.jobOrderRef === jo.jobId ||
            b.orderRef === jo.id || b.orderRef === jo.jobId
        ));
        if (!invs.length) return 'unpaid';
        const total = _totalBill(jo);
        // amountPaid comes from DB (already summed from billing_payments by the API)
        const paid = invs.reduce((s, i) => s + (parseFloat(i.amountPaid) || 0), 0);
        if (paid <= 0) return 'unpaid';
        if (paid >= total) return 'paid';
        return 'partial';
    }

    const totalJOs = jobOrders.length;
    const unpaidCnt = jobOrders.filter(jo => _payStatus(jo) === 'unpaid').length;
    const partialCnt = jobOrders.filter(jo => _payStatus(jo) === 'partial').length;
    const paidCnt = jobOrders.filter(jo => _payStatus(jo) === 'paid').length;

    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
    <div style="padding:0; font-family:'Source Sans 3',sans-serif;">

        <!-- MODULE SHORTCUTS -->
        <div style="display:flex; gap:0; margin-bottom:22px; background:white; border-radius:12px; padding:6px; box-shadow:0 1px 4px rgba(0,0,0,0.07); border:1px solid #F0EBE3; width:fit-content;">
            <button id="bn-tab-billing" onclick="switchBillingTab('billing')"
                style="padding:9px 22px; border:none; border-radius:8px; font-size:13px; font-weight:700; cursor:pointer; font-family:inherit; transition:all 0.18s; background:linear-gradient(135deg,#D4AF37,#B8941E); color:white;">
                💰 Billing
            </button>
            <button id="bn-tab-sms" onclick="loadDeliveryContent('sms')"
                style="padding:9px 22px; border:none; border-radius:8px; font-size:13px; font-weight:700; cursor:pointer; font-family:inherit; transition:all 0.18s; background:transparent; color:#9CA3AF;">
                🚚 Delivery & SMS
            </button>
        </div>

        <!-- BILLING TAB CONTENT -->
        <div id="bn-content-billing">

        <!-- STAT CARDS -->
        <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:22px;">

            <div class="bp-stat-card">
                <div class="bp-stat-icon" style="background:#FEF3C7;">
                    <svg width="24" height="24" fill="none" stroke="#F59E0B" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                </div>
                <div>
                    <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">Total Invoices</div>
                    <div style="font-size:34px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;line-height:1;" id="bp-stat-total">${totalJOs}</div>
                    <div style="font-size:11.5px;color:#9CA3AF;margin-top:5px;">Generated invoices</div>
                </div>
            </div>

            <div class="bp-stat-card">
                <div class="bp-stat-icon" style="background:#FEE2E2;">
                    <svg width="24" height="24" fill="none" stroke="#EF4444" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div>
                    <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">Unpaid</div>
                    <div style="font-size:34px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;line-height:1;" id="bp-stat-unpaid">${unpaidCnt}</div>
                    <div style="font-size:11.5px;color:#9CA3AF;margin-top:5px;">Awaiting payment</div>
                </div>
            </div>

            <div class="bp-stat-card">
                <div class="bp-stat-icon" style="background:#FEF9C3;">
                    <svg width="24" height="24" fill="none" stroke="#D97706" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div>
                    <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">Partially Paid</div>
                    <div style="font-size:34px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;line-height:1;" id="bp-stat-partial">${partialCnt}</div>
                    <div style="font-size:11.5px;color:#9CA3AF;margin-top:5px;">With balance due</div>
                </div>
            </div>

            <div class="bp-stat-card">
                <div class="bp-stat-icon" style="background:#DCFCE7;">
                    <svg width="24" height="24" fill="none" stroke="#16A34A" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div>
                    <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">Fully Paid</div>
                    <div style="font-size:34px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;line-height:1;" id="bp-stat-paid">${paidCnt}</div>
                    <div style="font-size:11.5px;color:#9CA3AF;margin-top:5px;">Completed payments</div>
                </div>
            </div>

        </div>

        <!-- MAIN TABLE CARD -->
        <div style="background:#fff; border-radius:13px; box-shadow:0 2px 10px rgba(26,35,50,0.07); overflow:hidden;">

            <!-- Toolbar -->
            <div style="display:flex; align-items:center; justify-content:space-between; padding:16px 22px; border-bottom:1.5px solid #F0EBE3; gap:16px; flex-wrap:wrap;">
                <div style="flex:1; min-width:200px; position:relative;">
                    <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;pointer-events:none;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input id="bp-search" type="text" placeholder="Search by name or ID..."
                        style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;"
                        onfocus="this.style.borderColor='#D1D5DB'" onblur="this.style.borderColor='#E5E7EB'"
                        oninput="renderBillingJobOrdersTable()">
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                    <button class="bp-filter-tab active" id="bp-tab-all"     onclick="applyBillingFilter('all')">All</button>
                    <button class="bp-filter-tab"        id="bp-tab-unpaid"  onclick="applyBillingFilter('unpaid')">Unpaid</button>
                    <button class="bp-filter-tab"        id="bp-tab-partial" onclick="applyBillingFilter('partial')">Partially Paid</button>
                    <button class="bp-filter-tab"        id="bp-tab-paid"    onclick="applyBillingFilter('paid')">Paid</button>
                    <button class="bp-filter-tab"        id="bp-tab-history" onclick="applyBillingFilter('history')">Payment History</button>
                </div>
            </div>

            <!-- Table -->
            <div style="overflow-x:auto;">
                <table class="bp-table">
                    <thead>
                        <tr>
                            <th>Job Order ID</th>
                            <th>Client Name</th>
                            <th>Quantity</th>
                            <th>Mat. Cost (Actual)</th>
                            <th>Labor</th>
                            <th>Overhead</th>
                            <th>Profit %</th>
                            <th>Total Bill</th>
                            <th>Payment Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="billingJobOrdersTableBody">
                        <tr><td colspan="10" style="padding:3rem;text-align:center;color:#9CA3AF;">Loading…</td></tr>
                    </tbody>
                </table>
            </div>

            <!-- Footer count -->
            <div style="padding:13px 22px; border-top:1px solid #F5F0EA;">
                <span id="bp-table-count" style="font-size:12.5px;color:#9CA3AF;font-family:'Source Sans 3',sans-serif;"></span>
            </div>
        </div>

        </div><!-- /bn-content-billing -->

        <!-- SMS TAB CONTENT -->
        <div id="bn-content-sms" style="display:none;">
        </div><!-- /bn-content-sms -->

    </div>
    `;

    const legacyBillingShortcutBar = document.getElementById('bn-tab-billing')?.parentElement;
    if (legacyBillingShortcutBar) legacyBillingShortcutBar.remove();

    renderBillingJobOrdersTable();
}

// ----------------------------------------------------------
// BILLING ↔ SMS TAB SWITCHER
// ----------------------------------------------------------
function switchBillingTab(tab) {
    const billingDiv = document.getElementById('bn-content-billing');
    const smsDiv = document.getElementById('bn-content-sms');
    const billingBtn = document.getElementById('bn-tab-billing');
    const smsBtn = document.getElementById('bn-tab-sms');
    if (!billingDiv || !smsDiv) return;

    const activeStyle = 'padding:9px 22px;border:none;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;transition:all 0.18s;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;';
    const inactiveStyle = 'padding:9px 22px;border:none;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;transition:all 0.18s;background:transparent;color:#9CA3AF;';

    if (tab === 'billing') {
        billingDiv.style.display = '';
        smsDiv.style.display = 'none';
        if (billingBtn) billingBtn.style.cssText = activeStyle;
        if (smsBtn) smsBtn.style.cssText = inactiveStyle;
    } else {
        billingDiv.style.display = 'none';
        smsDiv.style.display = '';
        if (billingBtn) billingBtn.style.cssText = inactiveStyle;
        if (smsBtn) smsBtn.style.cssText = activeStyle.replace('#D4AF37', '#2196F3').replace('#B8941E', '#1565C0');
        // Refresh SMS history every time user opens the tab
        if (typeof loadSMSHistory === 'function') {
            setTimeout(() => {
                if (typeof loadSMSHistory === 'function') loadSMSHistory();
                if (typeof renderSMSOverview === 'function') renderSMSOverview();
                if (typeof populateSMSDeliveryDropdown === 'function') populateSMSDeliveryDropdown();
            }, 300);
        }
    }
}

// Render the full SMS notifications panel inside bn-content-sms
function _renderSMSTabContent() {
    const smsDiv = document.getElementById('bn-content-sms');
    if (!smsDiv) return;
    if (typeof renderSMSNotificationsPanel === 'function') {
        renderSMSNotificationsPanel('bn-content-sms');
        return;
    }
    if (!AppState.smsNotifications) AppState.smsNotifications = [];

    const stats = {
        total: AppState.smsNotifications.length,
        pending: AppState.smsNotifications.filter(s => s.status === 'pending').length,
        delivered: AppState.smsNotifications.filter(s => s.status === 'delivered' || s.status === 'sent').length,
        failed: AppState.smsNotifications.filter(s => s.status === 'failed').length
    };

    smsDiv.innerHTML = `
    <div style="font-family:'Source Sans 3',sans-serif;">

        <!-- SMS Stats -->
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px;">
            ${[
            { id: 'sms_totalSent', label: 'Total Sent', val: stats.total, bg: '#E3F2FD', stroke: '#2196F3', icon: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>', sub: 'All time messages' },
            { id: 'sms_pending', label: 'Pending', val: stats.pending, bg: '#FFF8E1', stroke: '#D4AF37', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', sub: 'Awaiting delivery' },
            { id: 'sms_delivered', label: 'Delivered', val: stats.delivered, bg: '#E8F5E9', stroke: '#27AE60', icon: '<polyline points="20 6 9 17 4 12"/>', sub: 'Successfully delivered' },
            { id: 'sms_failed', label: 'Failed', val: stats.failed, bg: '#FEE2E2', stroke: '#DC2626', icon: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>', sub: 'Delivery failed' }
        ].map(s => `
                <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                        <div style="width:36px;height:36px;background:${s.bg};border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${s.stroke}" stroke-width="2">${s.icon}</svg>
                        </div>
                        <span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">${s.label}</span>
                    </div>
                    <div style="font-size:28px;font-weight:700;color:#1A2332;" id="${s.id}">${s.val}</div>
                    <div style="font-size:12px;color:#9CA3AF;margin-top:4px;">${s.sub}</div>
                </div>
            `).join('')}
        </div>

        <!-- Send Panel + History -->
        <div style="display:grid;grid-template-columns:400px 1fr;gap:16px;">

            <!-- Send Notification Panel -->
            <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;height:fit-content;">
                <div style="margin-bottom:16px;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Send Notification</h3>
                    <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Notify clients about billing & delivery updates</p>
                </div>

                <div style="margin-bottom:12px;">
                    <label style="display:block;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px;">Order</label>
                    <select id="sms_delivery" onchange="updateSMSPhoneNumber()" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;color:#1A2332;font-family:inherit;outline:none;cursor:pointer;">
                        <option value="">Select order...</option>
                    </select>
                </div>

                <div style="margin-bottom:12px;">
                    <label style="display:block;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px;">Template</label>
                    <select id="sms_template" onchange="updateSMSPreview()" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;color:#1A2332;font-family:inherit;outline:none;cursor:pointer;">
                        <option value="payment_received">✅ Payment Received</option>
                        <option value="invoice_ready">🧾 Invoice Ready</option>
                        <option value="ready">📦 Ready for Pickup</option>
                        <option value="transit">🚚 Out for Delivery</option>
                        <option value="delivered">✔️ Delivered Successfully</option>
                        <option value="order_completed">🎉 Order Completed</option>
                        <option value="rework_needed">⚠️ Rework Needed</option>
                        <option value="rework_completed">✅ Rework Completed</option>
                        <option value="custom">✏️ Custom Message</option>
                    </select>
                </div>

                <div style="margin-bottom:12px;">
                    <label style="display:block;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px;">Phone Number</label>
                    <div style="position:relative;">
                        <input type="tel" id="sms_phoneDisplay"
                            placeholder="09XXXXXXXXX or +639XXXXXXXXX"
                            autocomplete="off"
                            oninput="validateSMSPhoneInput(this)"
                            style="width:100%;padding:10px 12px;padding-right:36px;border:1px solid #E5E7EB;border-radius:8px;font-size:14px;color:#1A2332;font-weight:600;font-family:'DM Mono',monospace;outline:none;box-sizing:border-box;background:white;cursor:text;pointer-events:auto;-webkit-user-select:text;" />
                        <svg id="sms_phoneValidIcon" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);display:none;pointer-events:none;" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div id="sms_phoneError" style="font-size:11px;color:#DC2626;margin-top:4px;display:none;">Invalid Philippine mobile number</div>
                </div>

                <div style="margin-bottom:12px;">
                    <label style="display:block;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:6px;">Message</label>
                    <textarea id="sms_message" placeholder="Message preview..." rows="4"
                        oninput="document.getElementById('sms_charCount').textContent = this.value.length"
                        style="width:100%;padding:10px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;color:#1A2332;font-family:'DM Mono',monospace;resize:vertical;outline:none;box-sizing:border-box;line-height:1.5;"></textarea>
                    <div style="font-size:11px;color:#9CA3AF;margin-top:4px;text-align:right;"><span id="sms_charCount">0</span>/160 characters</div>
                </div>

                <div style="display:flex;gap:8px;">
                    <button onclick="sendSMSNotification()" style="flex:1;padding:10px 16px;background:linear-gradient(135deg,#2196F3,#1565C0);color:white;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:6px;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        Send SMS
                    </button>
                    <button onclick="testSMS()" style="padding:10px 14px;background:white;color:#576F72;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">Test</button>
                </div>
            </div>

            <!-- SMS History Panel -->
            <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                <div style="margin-bottom:16px;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">SMS History</h3>
                    <p style="margin:4px 0 0 0;font-size:12px;color:#9CA3AF;">Recent notification log — auto-triggered on billing events</p>
                </div>
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:13px;">
                        <thead>
                            <tr style="border-bottom:2px solid #F0F0F0;">
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Recipient</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Phone</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Template</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Date</th>
                                <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Status</th>
                            </tr>
                        </thead>
                        <tbody id="sms_historyBody">
                            <tr><td colspan="5" style="padding:3rem;text-align:center;color:#9CA3AF;font-size:13px;">No notifications sent yet</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    `;

    setTimeout(() => {
        // FIX Bug 4: guard SMS calls in case sms.js hasn't loaded yet
        if (typeof updateSMSPreview === 'function') updateSMSPreview();
        if (typeof populateSMSDeliveryDropdown === 'function') populateSMSDeliveryDropdown();
        if (typeof loadSMSHistory === 'function') loadSMSHistory();
        // Ensure phone input is always editable
        const phoneInput = document.getElementById('sms_phoneDisplay');
        if (phoneInput) {
            phoneInput.removeAttribute('readonly');
            phoneInput.removeAttribute('disabled');
            phoneInput.style.pointerEvents = 'auto';
            phoneInput.style.cursor = 'text';
        }
    }, 100);
}

const DELIVERY_STATUS_META = {
    locked: { label: '-', color: '#6B7280', bg: '#F3F4F6' },
    pending_release: { label: '-', color: '#6B7280', bg: '#F3F4F6' },
    ready_for_pickup: { label: 'Ready for Pick Up', color: '#166534', bg: '#DCFCE7' },
    picked_up: { label: 'Picked Up', color: '#14532D', bg: '#BBF7D0' },
    ready_for_delivery: { label: 'Ready for Delivery', color: '#1D4ED8', bg: '#DBEAFE' },
    out_for_delivery: { label: 'Out for Delivery', color: '#0369A1', bg: '#E0F2FE' },
    delivered: { label: 'Delivered', color: '#15803D', bg: '#DCFCE7' }
};

function normalizeDeliveryStatus(status, workflowType = '') {
    const key = String(status || '').trim().toLowerCase().replace(/\s+/g, '_');
    if (DELIVERY_STATUS_META[key]) return key;
    if (key === 'pending' || key === 'pending_dispatch' || key === 'scheduled') {
        return 'pending_release';
    }
    if (key === 'ready_for_pickup' || key === 'picked_up') return key;
    if (key === 'ready_for_delivery') return 'ready_for_delivery';
    return 'pending_release';
}

function getDeliveryStatusMeta(status) {
    return DELIVERY_STATUS_META[normalizeDeliveryStatus(status)] || DELIVERY_STATUS_META.locked;
}

function getDeliveryStatusBadge(status) {
    const meta = getDeliveryStatusMeta(status);
    return `<span style="display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:${meta.bg};color:${meta.color};font-size:11px;font-weight:700;white-space:nowrap;">${meta.label}</span>`;
}

function firstFiniteNumber(...values) {
    for (const value of values) {
        const parsed = typeof value === 'number' ? value : parseFloat(value);
        if (Number.isFinite(parsed)) return parsed;
    }
    return null;
}

function getDeliveryOrder(orderRef) {
    return (AppState.orders || []).find(order =>
        String(order.orderId || '') === String(orderRef || '') ||
        String(order.jobOrderRef || '') === String(orderRef || '') ||
        String(order.jobId || '') === String(orderRef || '') ||
        String(order.id || '') === String(orderRef || '')
    ) || null;
}

function getDeliveryBatch(orderRef) {
    return (AppState.productions || []).find(batch =>
        String(batch.orderRef || '') === String(orderRef || '') ||
        String(batch.jobOrderRef || '') === String(orderRef || '') ||
        String(batch.jobOrderId || '') === String(orderRef || '') ||
        String(batch.jobId || '') === String(orderRef || '')
    ) || null;
}

function getDeliveryRecordAddress(delivery) {
    if (!delivery) return '';
    const order = getDeliveryOrder(delivery.orderRef);
    const batch = getDeliveryBatch(delivery.orderRef);
    const jobOrder = (AppState.jobOrders || []).find(item =>
        String(item.orderRef || '') === String(delivery.orderRef || '') ||
        String(item.jobId || '') === String(delivery.orderRef || '') ||
        String(item.id || '') === String(delivery.orderRef || '') ||
        String(item.orderRef || '') === String(batch?.orderRef || '') ||
        String(item.jobId || '') === String(batch?.jobOrderRef || '') ||
        String(item.id || '') === String(batch?.jobOrderId || '') ||
        String(item.jobId || '') === String(order?.jobOrderRef || '') ||
        String(item.id || '') === String(order?.jobOrderId || '')
    ) || null;

    return delivery.deliveryAddress ||
        order?.deliveryAddress ||
        order?.clientAddress ||
        batch?.deliveryAddress ||
        batch?.clientAddress ||
        jobOrder?.deliveryAddress ||
        jobOrder?.clientAddress ||
        '';
}

function isDeliveryWorkflowOrder(orderLike = null, batchLike = null) {
    const deliveryType = String(
        orderLike?.deliveryType ||
        batchLike?.deliveryType ||
        getDeliveryOrder(orderLike?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef)?.deliveryType ||
        getDeliveryBatch(orderLike?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef)?.deliveryType ||
        ''
    ).trim().toLowerCase();

    return deliveryType.includes('delivery') || deliveryType.includes('pickup');
}

function getDeliveryWorkflowType(orderLike = null, batchLike = null, jobOrderLike = null) {
    const deliveryType = String(
        orderLike?.deliveryType ||
        batchLike?.deliveryType ||
        jobOrderLike?.deliveryType ||
        getDeliveryOrder(orderLike?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef)?.deliveryType ||
        getDeliveryBatch(orderLike?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef)?.deliveryType ||
        ''
    ).trim().toLowerCase();

    if (deliveryType.includes('pickup')) return 'pickup';
    if (deliveryType.includes('delivery')) return 'delivery';
    return '';
}

async function resolvePaidBatchReleaseStage(batch, jobOrder = null) {
    const serviceType = String(batch?.serviceType || jobOrder?.serviceType || '').trim();
    const deliveryType = String(batch?.deliveryType || jobOrder?.deliveryType || '').trim();
    const workflowType = deliveryType.toLowerCase().includes('pickup') ? 'pickup' : 'delivery';
    const legacyFallback = workflowType === 'pickup' ? 'Ready for Pickup' : 'Ready for Delivery';

    if (!serviceType || typeof loadPipelineStages !== 'function' || typeof getPipelineStages !== 'function') {
        return legacyFallback;
    }

    try {
        await loadPipelineStages(serviceType, deliveryType || (workflowType === 'pickup' ? 'For Pickup' : 'For Delivery'));
        const pipeline = getPipelineStages(serviceType, deliveryType || (workflowType === 'pickup' ? 'For Pickup' : 'For Delivery')) || [];
        const packagingIndex = pipeline.findIndex(stage => String(stage?.key || '').trim().toLowerCase() === 'packaging');
        if (packagingIndex >= 0) {
            const nextStage = String(pipeline[packagingIndex + 1]?.key || '').trim();
            if (nextStage) return nextStage;
        }
    } catch (error) {
        console.warn('Could not resolve paid batch release stage from pipeline:', error);
    }

    return legacyFallback;
}

function mapProductionStageToDeliveryStatus(stageName, deliveryType = '') {
    const stage = String(stageName || '').trim().toLowerCase();
    const isPickup = String(deliveryType || '').toLowerCase().includes('pickup');

    if (stage === 'ready for pickup') return 'ready_for_pickup';
    if (stage === 'ready for delivery') return 'ready_for_delivery';
    if (stage === 'out for delivery') return 'out_for_delivery';
    if (stage === 'completed') return isPickup ? 'picked_up' : 'delivered';
    return isPickup ? 'ready_for_pickup' : 'ready_for_delivery';
}

function getDeliveryLinkedJobOrder(orderRef, order = null, batch = null) {
    return (AppState.jobOrders || []).find(item =>
        String(item.orderRef || '') === String(orderRef || '') ||
        String(item.jobId || '') === String(orderRef || '') ||
        String(item.id || '') === String(orderRef || '') ||
        String(item.orderRef || '') === String(batch?.orderRef || '') ||
        String(item.jobId || '') === String(batch?.jobOrderRef || '') ||
        String(item.id || '') === String(batch?.jobOrderId || '') ||
        String(item.jobId || '') === String(order?.jobOrderRef || '') ||
        String(item.id || '') === String(order?.jobOrderId || '')
    ) || null;
}

function isBatchReadyForDeliveryModule(batch) {
    const stage = String(batch?.currentStage || '').trim().toLowerCase();
    return [
        'packaging',
        'ready for pickup',
        'ready for delivery',
        'out for delivery',
        'completed'
    ].includes(stage);
}

function shouldCreatePendingDeliveryPlaceholder(batch) {
    const stage = String(batch?.currentStage || '').trim().toLowerCase();
    const isFullyCompleted = batch?.isFullyCompleted === 1 || batch?.isFullyCompleted === true;
    if (isFullyCompleted) return false;
    return stage === 'packaging';
}

function isDeliveryWorkflowUnlocked(orderRef, order = null, batch = null, jobOrder = null) {
    const linkedJobOrder = jobOrder || getDeliveryLinkedJobOrder(orderRef, order, batch);
    if (linkedJobOrder && typeof getBillingPaymentStatus === 'function') {
        return getBillingPaymentStatus(linkedJobOrder) === 'paid';
    }
    return getDeliveryPaymentStatus(orderRef, order || {}) === 'paid';
}

function resolveDeliveryModuleStatus(delivery) {
    const order = getDeliveryOrder(delivery.orderRef);
    const batch = getDeliveryBatch(delivery.orderRef);
    const jobOrder = delivery.linkedJobOrder || getDeliveryLinkedJobOrder(delivery.orderRef, order, batch);
    const workflowType = delivery.workflowType || getDeliveryWorkflowType(order, batch, jobOrder);
    const normalized = normalizeDeliveryStatus(delivery.status, workflowType);
    const unlocked = delivery.canUpdate ?? isDeliveryWorkflowUnlocked(delivery.orderRef, order, batch, jobOrder);

    if (normalized === 'picked_up' || normalized === 'delivered' || normalized === 'out_for_delivery') return normalized;
    if (!unlocked) return 'locked';
    if (normalized === 'pending_release') return 'pending_release';
    if (normalized === 'ready_for_pickup' || normalized === 'ready_for_delivery') return normalized;
    return 'pending_release';
}

function getAvailableDeliveryDrivers() {
    return (AppState.employees || []).filter(emp => {
        const status = String(emp.status || '').trim().toLowerCase();
        const role = String(emp.role || emp.position || '').trim().toLowerCase();
        const department = String(emp.department || '').trim().toLowerCase();
        const isActive = !status || !['inactive', 'terminated'].includes(status);
        const isDriver = role.includes('driver') || department.includes('delivery') || department.includes('logistics');
        return isActive && isDriver;
    });
}

function getEmployeeDisplayName(employee) {
    return String(
        employee?.name ||
        employee?.fullName ||
        `${employee?.firstName || ''} ${employee?.lastName || ''}`.trim() ||
        employee?.employeeId ||
        employee?.id ||
        ''
    ).trim();
}

function buildDeliveryDriverOptions(selectedDriver = '') {
    const selected = String(selectedDriver || '').trim().toLowerCase();
    const drivers = getAvailableDeliveryDrivers();

    if (!drivers.length) {
        return '<option value="">No driver employees found</option>';
    }

    return [
        '<option value="">Select driver</option>',
        ...drivers.map(driver => {
            const name = getEmployeeDisplayName(driver);
            const meta = [driver.employeeId || driver.id, driver.department || driver.position || driver.role]
                .filter(Boolean)
                .join(' - ');
            const isSelected = name.toLowerCase() === selected;
            return `<option value="${name.replace(/"/g, '&quot;')}" ${isSelected ? 'selected' : ''}>${name}${meta ? ` (${meta})` : ''}</option>`;
        })
    ].join('');
}

function generateDeliveryTrackingNumber(delivery = {}) {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const orderPart = String(delivery.orderRef || delivery.deliveryId || 'DLV')
        .replace(/[^A-Za-z0-9]/g, '')
        .toUpperCase()
        .slice(-6)
        .padStart(6, '0');
    return `GT-${datePart}-${orderPart}`;
}

function buildDeliveryStatusOptions(currentStatus, workflowType) {
    const normalized = normalizeDeliveryStatus(currentStatus, workflowType);
    const isPickup = workflowType === 'pickup';
    const flow = isPickup
        ? ['pending_release', 'ready_for_pickup', 'picked_up']
        : ['pending_release', 'ready_for_delivery', 'out_for_delivery', 'delivered'];

    const currentIndex = flow.indexOf(normalized);
    const options = [];

    if (currentIndex <= 0) {
        const firstAction = flow[1];
        if (firstAction) {
            options.push(`<option value="${firstAction}" selected>${DELIVERY_STATUS_META[firstAction].label}</option>`);
        }
        return options.join('');
    }

    options.push(`<option value="${normalized}" selected>${DELIVERY_STATUS_META[normalized].label}</option>`);

    const nextStatus = flow[currentIndex + 1];
    if (nextStatus) {
        options.push(`<option value="${nextStatus}">${DELIVERY_STATUS_META[nextStatus].label}</option>`);
    }

    return options.join('');
}

function ensureTrackingNumberInput(deliveryId) {
    const input = document.getElementById('delivery_tracking');
    if (!input) return;

    const delivery = (AppState.deliveries || []).find(item => item.deliveryId === deliveryId) || {};
    if (!String(input.value || '').trim()) {
        input.value = delivery.trackingNumber || generateDeliveryTrackingNumber(delivery);
    }
}

function getDeliveryRecordsForModule() {
    const existingDeliveries = (AppState.deliveries || [])
        .map(delivery => {
            const order = getDeliveryOrder(delivery.orderRef);
            const batch = getDeliveryBatch(delivery.orderRef);
            const jobOrder = getDeliveryLinkedJobOrder(delivery.orderRef, order, batch);
            const workflowType = getDeliveryWorkflowType(order, batch, jobOrder);
            if (!workflowType || !isBatchReadyForDeliveryModule(batch)) return null;
            return {
                ...delivery,
                workflowType,
                linkedJobOrder: jobOrder,
                canUpdate: isDeliveryWorkflowUnlocked(delivery.orderRef, order, batch, jobOrder)
            };
        })
        .filter(Boolean);

    const existingRefs = new Set(existingDeliveries.map(item => String(item.orderRef || '')));

    const pseudoRecords = (AppState.productions || [])
        .filter(batch => shouldCreatePendingDeliveryPlaceholder(batch))
        .map(batch => {
            const orderRef = batch.orderRef || batch.jobOrderRef || batch.jobOrderId || batch.batchId;
            const order = getDeliveryOrder(orderRef);
            const jobOrder = getDeliveryLinkedJobOrder(orderRef, order, batch);
            const workflowType = getDeliveryWorkflowType(order, batch, jobOrder);
            if (!workflowType || existingRefs.has(String(orderRef || ''))) return null;

            const canUpdate = isDeliveryWorkflowUnlocked(orderRef, order, batch, jobOrder);
            return {
                deliveryId: `PENDING-${orderRef}`,
                orderRef,
                customerName: batch.clientName || order?.customerName || order?.clientName || jobOrder?.clientName || 'Customer',
                deliveryAddress: batch.deliveryAddress || batch.clientAddress || order?.deliveryAddress || order?.clientAddress || jobOrder?.deliveryAddress || jobOrder?.clientAddress || '',
                deliveryDate: batch.deliveryDate || order?.deliveryDate || jobOrder?.dueDate || '',
                assignedDriver: '',
                trackingNumber: '',
                status: canUpdate
                    ? 'pending_release'
                    : 'locked',
                workflowType,
                canUpdate,
                isPseudoRecord: true,
                linkedJobOrder: jobOrder
            };
        })
        .filter(Boolean);

    return [...existingDeliveries, ...pseudoRecords];
}

function renderDeliveryStatCard({ bg, stroke, icon, label, value, subtext }) {
    return `
        <div class="bp-stat-card">
            <div class="bp-stat-icon" style="background:${bg};color:${stroke};">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
            </div>
            <div>
                <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:5px;">${label}</div>
                <div style="font-size:34px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;line-height:1;">${value}</div>
                <div style="font-size:11.5px;color:#9CA3AF;margin-top:5px;">${subtext}</div>
            </div>
        </div>
    `;
}

async function ensureDeliveryRecordForOrder(orderLike, batchLike = null, overrides = {}) {
    const order = orderLike || getDeliveryOrder(batchLike?.orderRef || batchLike?.jobOrderRef);
    const linkedJobOrder = (AppState.jobOrders || []).find(job =>
        String(job.jobId || '') === String(order?.jobOrderRef || batchLike?.jobOrderRef || overrides?.orderRef || '') ||
        String(job.id || '') === String(order?.jobOrderId || batchLike?.jobOrderId || overrides?.orderRef || '') ||
        String(job.jobId || '') === String(order?.orderId || batchLike?.orderRef || overrides?.orderRef || '') ||
        String(job.id || '') === String(order?.orderId || batchLike?.orderRef || overrides?.orderRef || '')
    ) || null;

    // Allow creation if we have overrides with orderRef (for manual delivery record creation)
    const hasValidOrderRef = order?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef || overrides?.orderRef;
    if (!hasValidOrderRef) return null;

    // Check if this is a delivery workflow order
    const isValidWorkflow = order || batchLike || (overrides?.orderRef && linkedJobOrder && String(linkedJobOrder.deliveryType || '').toLowerCase().includes('delivery'));
    if (!isValidWorkflow) return null;

    const orderRef = order?.orderId || batchLike?.orderRef || batchLike?.jobOrderRef || overrides?.orderRef || '';
    if (!orderRef) return null;

    const existing = (AppState.deliveries || []).find(delivery =>
        String(delivery.orderRef || '') === String(orderRef)
    );
    const delivery = existing || {
        deliveryId: `DLV-${Date.now()}`,
        orderRef,
        createdAt: new Date().toISOString()
    };

    const relatedInvoice = (AppState.billings || []).find(invoice =>
        String(invoice.orderRef || '') === String(orderRef) && invoice.type !== 'production_receipt'
    ) || null;

    delivery.orderRef = orderRef;
    delivery.invoiceRef = overrides.invoiceRef || relatedInvoice?.invoiceId || delivery.invoiceRef || '';
    delivery.customerName = overrides.customerName || order?.customerName || order?.clientName || batchLike?.clientName || delivery.customerName || 'Customer';
    delivery.deliveryAddress = overrides.deliveryAddress || order?.deliveryAddress || order?.clientAddress || batchLike?.deliveryAddress || batchLike?.clientAddress || linkedJobOrder?.deliveryAddress || linkedJobOrder?.clientAddress || delivery.deliveryAddress || '';
    delivery.deliveryDate = overrides.deliveryDate || order?.deliveryDate || batchLike?.deliveryDate || delivery.deliveryDate || new Date().toISOString().slice(0, 10);
    delivery.assignedDriver = overrides.assignedDriver ?? delivery.assignedDriver ?? '';
    delivery.trackingNumber = overrides.trackingNumber ?? delivery.trackingNumber ?? generateDeliveryTrackingNumber(delivery);
    const workflowType = getDeliveryWorkflowType(order, batchLike, linkedJobOrder);
    delivery.status = normalizeDeliveryStatus(
        overrides.status || delivery.status || 'pending_release',
        workflowType
    );

    const response = await saveItem('deliveries', delivery);
    if (!existing) {
        AppState.deliveries = [...(AppState.deliveries || []), delivery];
    }
    if (response && response.id && !delivery.id) {
        delivery.id = response.id;
    }
    return delivery;
}

async function loadDeliveryContent(initialTab = 'delivery') {
    injectBillingStyles();

    const view = initialTab === 'sms' ? 'sms' : 'delivery';

    const pageTitleEl = document.getElementById('pageTitle');
    if (pageTitleEl) pageTitleEl.textContent = view === 'sms' ? 'Delivery SMS Notifications' : 'Delivery Management';
    const pageSubtitleEl = document.getElementById('pageSubtitle');
    if (pageSubtitleEl) pageSubtitleEl.textContent = view === 'sms'
        ? 'Send and manage delivery-related SMS notifications'
        : 'Track dispatch, handoff to drivers, and delivery SMS updates';

    try {
        const json = await apiRequest('/delivery/index.php');
        if (json.success && Array.isArray(json.data)) {
            AppState.deliveries = json.data;
        }
    } catch (err) {
        console.error('Could not load deliveries from API:', err);
    }

    AppState.deliveries = (AppState.deliveries || []).map(delivery => ({
        ...delivery,
        status: normalizeDeliveryStatus(delivery.status)
    }));

    const deliveryRecords = getDeliveryRecordsForModule();

    const stats = {
        pending: deliveryRecords.filter(item => resolveDeliveryModuleStatus(item) === 'locked').length,
        scheduled: deliveryRecords.filter(item => ['ready_for_pickup', 'ready_for_delivery'].includes(resolveDeliveryModuleStatus(item))).length,
        transit: deliveryRecords.filter(item => resolveDeliveryModuleStatus(item) === 'out_for_delivery').length,
        delivered: deliveryRecords.filter(item => ['picked_up', 'delivered'].includes(resolveDeliveryModuleStatus(item))).length
    };

    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;
    if (view === 'sms') {
        contentArea.innerHTML = `<div id="dlv-content-sms" style="padding:0;font-family:'Source Sans 3',sans-serif;"></div>`;
        if (typeof renderSMSNotificationsPanel === 'function') {
            renderSMSNotificationsPanel('dlv-content-sms');
        }
        if (typeof loadSMSHistory === 'function') {
            setTimeout(() => loadSMSHistory(), 150);
        }
        return;
    }

    contentArea.innerHTML = `
        <div style="padding:0;font-family:'Source Sans 3',sans-serif;">
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:22px;">
                    ${renderDeliveryStatCard({ bg: '#FEF3C7', stroke: '#D97706', icon: '<path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M3 6h.01"></path><path d="M3 12h.01"></path><path d="M3 18h.01"></path>', label: 'Awaiting Billing', value: stats.pending, subtext: 'Visible but still locked' })}
                    ${renderDeliveryStatCard({ bg: '#DBEAFE', stroke: '#2563EB', icon: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4"></path><path d="M8 3v4"></path><path d="M3 11h18"></path>', label: 'Ready', value: stats.scheduled, subtext: 'Ready for pickup or delivery' })}
                    ${renderDeliveryStatCard({ bg: '#E0F2FE', stroke: '#0284C7', icon: '<path d="M3 7h11v8H3z"></path><path d="M14 10h3l4 3v2h-7z"></path><circle cx="7.5" cy="18" r="1.5"></circle><circle cx="18.5" cy="18" r="1.5"></circle>', label: 'In Progress', value: stats.transit, subtext: 'Out for delivery or picked up' })}
                    ${renderDeliveryStatCard({ bg: '#DCFCE7', stroke: '#16A34A', icon: '<path d="M20 6L9 17l-5-5"></path>', label: 'Delivered', value: stats.delivered, subtext: 'Completed handoffs' })}
                </div>

                <div style="background:#fff;border-radius:13px;box-shadow:0 2px 10px rgba(26,35,50,0.07);overflow:hidden;">
                    <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 22px;border-bottom:1.5px solid #F0EBE3;gap:16px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:240px;position:relative;">
                            <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;pointer-events:none;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            <input id="delivery-search" type="text" placeholder="Search by delivery ID, order ID, or customer..." oninput="renderDeliveryTable()" style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;">
                        </div>
                        <select id="delivery-status-filter" onchange="renderDeliveryTable()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;">
                            <option value="">All statuses</option>
                            <option value="dash">-</option>
                            <option value="ready_for_pickup">Ready for Pick Up</option>
                            <option value="picked_up">Picked Up</option>
                            <option value="ready_for_delivery">Ready for Delivery</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                        </select>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="bp-table">
                            <thead>
                                <tr>
                                    <th>Delivery ID</th>
                                    <th>Order Ref</th>
                                    <th>Customer</th>
                                    <th>Address</th>
                                    <th>Delivery Date</th>
                                    <th>Driver</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="deliveryTableBody">
                                <tr><td colspan="8" style="padding:3rem;text-align:center;color:#9CA3AF;">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
        </div>
    `;

    renderDeliveryTable();
}

function switchDeliveryTab(tab) {
    if (tab === 'sms') {
        navigateTo('delivery_sms');
    } else {
        navigateTo('delivery');
    }
}

function renderDeliveryTable() {
    const body = document.getElementById('deliveryTableBody');
    if (!body) return;

    const search = String(document.getElementById('delivery-search')?.value || '').toLowerCase();
    const rawStatusFilter = document.getElementById('delivery-status-filter')?.value || '';
    const statusFilter = rawStatusFilter === 'dash'
        ? 'dash'
        : (rawStatusFilter ? normalizeDeliveryStatus(rawStatusFilter) : '');
    const items = getDeliveryRecordsForModule().filter(delivery => {
        const resolvedStatus = resolveDeliveryModuleStatus(delivery);
        const matchesSearch = !search || [
            delivery.deliveryId,
            delivery.orderRef,
            delivery.customerName,
            getDeliveryRecordAddress(delivery),
            delivery.assignedDriver
        ].some(value => String(value || '').toLowerCase().includes(search));
        const matchesStatus = !statusFilter ||
            (statusFilter === 'dash'
                ? ['locked', 'pending_release'].includes(resolvedStatus)
                : resolvedStatus === statusFilter);
        return matchesSearch && matchesStatus;
    });

    if (!items.length) {
        body.innerHTML = '<tr><td colspan="8" style="padding:3rem;text-align:center;color:#9CA3AF;">No delivery records found.</td></tr>';
        return;
    }

    body.innerHTML = items.map(delivery => {
        const resolvedStatus = resolveDeliveryModuleStatus(delivery);
        const isLocked = resolvedStatus === 'locked';
        const isCompleted = resolvedStatus === 'picked_up' || resolvedStatus === 'delivered';
        const buttonLabel = delivery.isPseudoRecord ? (isLocked ? 'Locked' : 'Open') : (isLocked ? 'Locked' : 'Update');
        const onclick = delivery.isPseudoRecord
            ? `startDeliveryWorkflow('${String(delivery.orderRef || '').replace(/'/g, "\\'")}')`
            : `openDeliveryStatusModal('${String(delivery.deliveryId || '').replace(/'/g, "\\'")}')`;
        const actionCell = isCompleted
            ? `<span style="font-size:12px;color:#9CA3AF;">Completed</span>`
            : isLocked
                ? `<span style="font-size:12px;color:#9CA3AF;">-</span>`
            : `<button class="btn btn-secondary" ${isLocked ? 'disabled' : ''} onclick="${isLocked ? '' : onclick}" style="padding:6px 12px;${isLocked ? 'opacity:.55;cursor:not-allowed;' : ''}">${buttonLabel}</button>`;
        return `
        <tr>
            <td>${delivery.deliveryId || '-'}</td>
            <td>${delivery.orderRef || '-'}</td>
            <td>${delivery.customerName || '-'}</td>
            <td>${getDeliveryRecordAddress(delivery) || '-'}</td>
            <td>${delivery.deliveryDate || '-'}</td>
            <td>${delivery.workflowType === 'pickup' ? 'Customer Pickup' : (delivery.assignedDriver || '-')}</td>
            <td>${getDeliveryStatusBadge(resolvedStatus)}</td>
            <td>${actionCell}</td>
        </tr>
    `;
    }).join('');
}

function startDeliveryWorkflow(orderRef) {
    const order = getDeliveryOrder(orderRef);
    const batch = getDeliveryBatch(orderRef);
    const jobOrder = getDeliveryLinkedJobOrder(orderRef, order, batch);
    const workflowType = getDeliveryWorkflowType(order, batch, jobOrder);
    const canUpdate = isDeliveryWorkflowUnlocked(orderRef, order, batch, jobOrder);

    if (!workflowType || !batch || !isBatchReadyForDeliveryModule(batch)) {
        showMessage('Unavailable', 'This order is not yet eligible for the delivery module.', 'warning');
        return;
    }
    if (!canUpdate) {
        showMessage('Billing Required', 'This order is visible now, but delivery updates stay locked until billing is paid.', 'warning');
        return;
    }

    ensureDeliveryRecordForOrder(order, batch, {
        orderRef,
        customerName: jobOrder?.clientName || order?.customerName || order?.clientName || batch?.clientName || 'Customer',
        deliveryAddress: jobOrder?.deliveryAddress || jobOrder?.clientAddress || order?.deliveryAddress || order?.clientAddress || batch?.deliveryAddress || batch?.clientAddress || '',
        deliveryDate: order?.deliveryDate || batch?.deliveryDate || jobOrder?.dueDate || new Date().toISOString().slice(0, 10),
        status: 'pending_release'
    }).then(delivery => {
        if (!delivery) throw new Error('Failed to create workflow record.');
        delivery.workflowType = workflowType;
        delivery.canUpdate = true;
        renderDeliveryTable();
        openDeliveryStatusModal(delivery.deliveryId);
    }).catch(error => {
        console.error('Error starting delivery workflow:', error);
        showMessage('Error', 'Failed to open delivery workflow: ' + error.message, 'error');
    });
}

function openDeliveryStatusModal(deliveryId) {
    const delivery = (AppState.deliveries || []).find(item => item.deliveryId === deliveryId);
    if (!delivery) {
        showMessage('Error', 'Delivery record not found.', 'error');
        return;
    }

    const order = getDeliveryOrder(delivery.orderRef);
    const batch = getDeliveryBatch(delivery.orderRef);
    const jobOrder = getDeliveryLinkedJobOrder(delivery.orderRef, order, batch);
    const workflowType = delivery.workflowType || getDeliveryWorkflowType(order, batch, jobOrder);
    const currentStatus = resolveDeliveryModuleStatus({ ...delivery, workflowType, linkedJobOrder: jobOrder });
    const showDriverFields = workflowType === 'delivery';
    const statusOptions = buildDeliveryStatusOptions(currentStatus, workflowType);

    const modal = createModal('Update Delivery Status', `
        <div style="display:grid;gap:14px;">
            <div style="font-size:13px;color:#576F72;">Order <strong>${delivery.orderRef || '-'}</strong> for <strong>${delivery.customerName || '-'}</strong><br/><span style="font-size:12px;color:#4B5563;margin-top:6px;display:block;">📍 ${delivery.deliveryAddress || 'No address provided'}</span></div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#6B7280;margin-bottom:6px;">Status</label>
                <select id="delivery_status" style="width:100%;padding:10px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;">
                    ${statusOptions}
                </select>
            </div>
            ${showDriverFields ? `
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#6B7280;margin-bottom:6px;">Assigned Driver</label>
                <select id="delivery_driver" onchange="ensureTrackingNumberInput('${delivery.deliveryId}')" style="width:100%;padding:10px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;">
                    ${buildDeliveryDriverOptions(delivery.assignedDriver || '')}
                </select>
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#6B7280;margin-bottom:6px;">Tracking Number</label>
                <input id="delivery_tracking" type="text" value="${delivery.trackingNumber || generateDeliveryTrackingNumber(delivery)}" style="width:100%;padding:10px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;" placeholder="Auto-generated tracking number">
            </div>
            ` : ''}
            <div class="modal-action-group" style="display:flex;justify-content:flex-end;gap:10px;">
                <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="saveDeliveryStatusUpdate('${delivery.deliveryId}')">Save</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
    ensureTrackingNumberInput(deliveryId);
}

async function syncDeliveryLinkedRecords(delivery, previousStatus) {
    const order = getDeliveryOrder(delivery.orderRef);
    const batch = getDeliveryBatch(delivery.orderRef);
    const jobOrder = getDeliveryLinkedJobOrder(delivery.orderRef, order, batch);
    const workflowType = delivery.workflowType || getDeliveryWorkflowType(order, batch, jobOrder);
    const status = normalizeDeliveryStatus(delivery.status, workflowType);

    if (order) {
        if (status === 'ready_for_pickup') order.status = 'ready_for_pickup';
        else if (status === 'picked_up') order.status = 'completed';
        else if (status === 'ready_for_delivery') order.status = 'ready_for_delivery';
        else if (status === 'out_for_delivery') order.status = 'out_for_delivery';
        else if (status === 'delivered') order.status = 'completed';
        else order.status = 'packaged';
        await saveItem('orders', order);
    }

    if (jobOrder) {
        if (status === 'ready_for_pickup') jobOrder.status = 'ready_for_pickup';
        else if (status === 'picked_up') jobOrder.status = 'completed';
        else if (status === 'ready_for_delivery') jobOrder.status = 'ready_for_delivery';
        else if (status === 'out_for_delivery') jobOrder.status = 'out_for_delivery';
        else if (status === 'delivered') jobOrder.status = 'completed';
        else jobOrder.status = 'packaged';
        await saveItem('jobOrders', jobOrder);
    }

    if (batch) {
        const explicitReadyStage = status === 'ready_for_pickup'
            ? 'Ready for Pickup'
            : status === 'ready_for_delivery'
                ? 'Ready for Delivery'
                : '';
        const resolvedReleaseStage = explicitReadyStage
            ? await resolvePaidBatchReleaseStage(batch, jobOrder)
            : '';
        const supportsExplicitReadyStage = !explicitReadyStage ||
            String(resolvedReleaseStage || '').trim().toLowerCase() === explicitReadyStage.toLowerCase();
        const openStage = Array.isArray(batch.stageHistory)
            ? batch.stageHistory.slice().reverse().find(entry => entry && !entry.finishedAt)?.stage
            : null;
        const currentProdStage = batch.currentStage || openStage || (typeof mapStatusToPipelineKey === 'function' ? mapStatusToPipelineKey(batch) : batch.currentStage);
        const nextProdStage = status === 'ready_for_pickup'
            ? 'Ready for Pickup'
            : status === 'picked_up'
                ? 'Completed'
                : status === 'ready_for_delivery'
                    ? 'Ready for Delivery'
                    : status === 'out_for_delivery'
                        ? 'Out for Delivery'
                        : status === 'delivered'
                            ? 'Completed'
                            : 'Packaging';
        if (typeof updateBatchStageHistory === 'function' && supportsExplicitReadyStage) {
            updateBatchStageHistory(batch, currentProdStage, nextProdStage);
        }

        if (status === 'ready_for_pickup' && supportsExplicitReadyStage) {
            batch.status = 'completed';
            batch.currentStage = 'Ready for Pickup';
            batch.deliveryType = 'For Pickup';
            batch.progress = 100;
            batch.qcStatus = 'passed';
        } else if (status === 'picked_up') {
            batch.status = 'completed';
            batch.currentStage = 'Completed';
            batch.deliveryType = 'For Pickup';
            batch.progress = 100;
            batch.qcStatus = 'passed';
            batch.isFullyCompleted = true;
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        } else if (status === 'ready_for_delivery' && supportsExplicitReadyStage) {
            batch.status = 'completed';
            batch.currentStage = 'Ready for Delivery';
            batch.deliveryType = 'For Delivery';
            batch.progress = 100;
            batch.qcStatus = 'passed';
        } else if (status === 'out_for_delivery') {
            batch.status = 'completed';
            batch.currentStage = 'Out for Delivery';
            batch.deliveryType = 'For Delivery';
            batch.progress = 100;
            batch.qcStatus = 'passed';
        } else if (status === 'delivered') {
            batch.status = 'completed';
            batch.currentStage = 'Completed';
            batch.deliveryType = 'For Delivery';
            batch.progress = 100;
            batch.qcStatus = 'passed';
            batch.isFullyCompleted = true;
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        } else {
            batch.status = 'in_production';
            batch.currentStage = 'Packaging';
            batch.progress = computeProductionStageProgress(
                batch.serviceType || getBatchServiceType(batch.batchId) || 'Cutting and Sewing',
                batch.deliveryType || 'For Delivery',
                'Packaging',
                'in_production',
                false
            );
        }
        if (status !== 'ready_for_pickup' && status !== 'ready_for_delivery' || supportsExplicitReadyStage) {
            await saveItem('productions', batch);
        }
    }

    if (typeof autoSendSMS === 'function') {
        if (status === 'ready_for_delivery' && previousStatus !== 'ready_for_delivery') {
            Promise.resolve(autoSendSMS(delivery.orderRef, 'ready_for_delivery', { deliveryId: delivery.deliveryId }))
                .catch(err => console.warn('Delivery ready SMS failed:', err?.message || err));
        } else if (status === 'ready_for_pickup' && previousStatus !== 'ready_for_pickup') {
            Promise.resolve(autoSendSMS(delivery.orderRef, 'ready_for_pickup', { deliveryId: delivery.deliveryId }))
                .catch(err => console.warn('Pickup ready SMS failed:', err?.message || err));
        } else if (status === 'out_for_delivery' && previousStatus !== 'out_for_delivery') {
            Promise.resolve(autoSendSMS(delivery.orderRef, 'transit', { deliveryId: delivery.deliveryId }))
                .catch(err => console.warn('Delivery transit SMS failed:', err?.message || err));
        } else if ((status === 'picked_up' && previousStatus !== 'picked_up') || (status === 'delivered' && previousStatus !== 'delivered')) {
            Promise.resolve(autoSendSMS(delivery.orderRef, 'delivered', { deliveryId: delivery.deliveryId }))
                .catch(err => console.warn('Delivery completion SMS failed:', err?.message || err));
        }
    }
}

async function saveDeliveryStatusUpdate(deliveryId) {
    showLoading('Saving delivery update...');
    try {
        const delivery = (AppState.deliveries || []).find(item => item.deliveryId === deliveryId);
        if (!delivery) throw new Error('Delivery record not found');

        const order = getDeliveryOrder(delivery.orderRef);
        const batch = getDeliveryBatch(delivery.orderRef);
        const jobOrder = getDeliveryLinkedJobOrder(delivery.orderRef, order, batch);
        const workflowType = delivery.workflowType || getDeliveryWorkflowType(order, batch, jobOrder);
        const previousStatus = normalizeDeliveryStatus(delivery.status, workflowType);
        const nextStatus = normalizeDeliveryStatus(document.getElementById('delivery_status')?.value, workflowType);
        const assignedDriver = document.getElementById('delivery_driver')?.value?.trim() || '';
        const trackingNumber = document.getElementById('delivery_tracking')?.value?.trim() || generateDeliveryTrackingNumber(delivery);
        const paymentStatus = jobOrder && typeof getBillingPaymentStatus === 'function'
            ? getBillingPaymentStatus(jobOrder)
            : getDeliveryPaymentStatus(delivery.orderRef, order);

        if (paymentStatus !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Delivery updates stay locked until billing is fully paid.', 'warning');
            return;
        }

        delivery.status = nextStatus;
        delivery.workflowType = workflowType;
        delivery.assignedDriver = workflowType === 'delivery' ? assignedDriver : '';
        delivery.trackingNumber = workflowType === 'delivery' ? trackingNumber : '';
        await saveItem('deliveries', delivery);
        await syncDeliveryLinkedRecords(delivery, previousStatus);
        if (typeof loadProductionContent === 'function') {
            try { loadProductionContent(); } catch (err) { console.warn('Could not refresh production content after delivery update:', err.message); }
        }
        if (typeof renderProductionTable === 'function') {
            try { renderProductionTable(); } catch (err) { console.warn('Could not refresh production table after delivery update:', err.message); }
        }

        hideLoading();
        closeModal();
        await loadDeliveryContent();
        updateDashboardStats();
        showMessage('Success', 'Delivery status updated successfully.', 'success');
    } catch (error) {
        hideLoading();
        console.error('Failed to save delivery update:', error);
        showMessage('Error', 'Failed to update delivery: ' + error.message, 'error');
    }
}

// ----------------------------------------------------------
// FILTER TABS
// ----------------------------------------------------------
function applyBillingFilter(filter) {
    BillingState.activeFilter = filter;
    ['all', 'unpaid', 'partial', 'paid', 'history'].forEach(f => {
        const tabId = f === 'partial' ? 'bp-tab-partial' : `bp-tab-${f}`;
        const btn = document.getElementById(tabId);
        if (btn) btn.classList.toggle('active', f === filter);
    });
    renderBillingJobOrdersTable();
}

// ----------------------------------------------------------
// BILLING AMOUNT HELPERS
// ----------------------------------------------------------
function getBillingDownpaymentValue(jo, inv = null) {
    return firstFiniteNumber(inv?.downpaymentRequired, jo?.downPayment, jo?.costingSummary?.downPayment, 0) || 0;
}

function getBillingRecordedPaidValue(inv = null) {
    return firstFiniteNumber(
        inv?.amountPaid,
        Array.isArray(inv?.payments)
            ? inv.payments.reduce((sum, payment) => sum + (parseFloat(payment?.amount) || 0), 0)
            : null,
        0
    ) || 0;
}

function getBillingSettlementSummary(jo, inv = null, totalBill = null) {
    const resolvedTotalBill = Number.isFinite(totalBill) ? totalBill : _totalBill(jo);
    const downpayment = Math.max(0, getBillingDownpaymentValue(jo, inv));
    const recordedPaid = Math.max(0, getBillingRecordedPaidValue(inv));
    const appliedDownpayment = resolvedTotalBill > 0 ? downpayment : 0;
    const creditedPaidRaw = recordedPaid + appliedDownpayment;
    const creditedPaid = resolvedTotalBill > 0
        ? Math.min(resolvedTotalBill, creditedPaidRaw)
        : recordedPaid;
    const balanceDue = Math.max(0, resolvedTotalBill - creditedPaid);

    let status = 'unpaid';
    if (resolvedTotalBill <= 0) status = recordedPaid > 0 ? 'partial' : 'unpaid';
    else if (creditedPaid > 0 && creditedPaid < resolvedTotalBill) status = 'partial';
    else if (creditedPaid >= resolvedTotalBill) status = 'paid';

    return {
        recordedPaid,
        downpayment,
        appliedDownpayment,
        creditedPaid,
        balanceDue,
        status
    };
}

function _billingAmounts(jo) {
    const joId = jo.id; // FIX Bug 1: declare joId so linked-batch lookup doesn't throw ReferenceError
    const billings = AppState.billings || [];
    // Match on all possible reference formats:
    // DB stores jobOrderRef as the human-readable jobId (e.g. "J001") OR Firestore doc ID
    const inv = billings.find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === jo.id || b.jobOrderRef === jo.jobId ||
        b.orderRef === jo.id || b.orderRef === jo.jobId
    ));
    // ── Material cost resolution (priority order) ─────────────────────────────
    // 1. Actual cost from production batch materials (most authoritative — set by QC actuals save)
    // 2. Actual cost from job-order materials (if actuals were back-synced there)
    // 3. Server-patched billing row materialCost (set by actuals.php at save time)
    // 4. Costing summary / job-order planned estimate (fallback before actuals)

    // Look up the linked production batch — actuals are stored here after QC.
    const linkedBatch = (AppState.productions || []).find(p => {
        const refs = [joId, jo.jobId, jo.id, jo.orderId].map(v => v === null || v === undefined ? '' : String(v));
        return refs.some(ref => ref && (
            String(p.jobOrderRef || '') === ref ||
            String(p.orderRef || '') === ref ||
            String(p.jobOrderId || '') === ref ||
            String(p.jobId || '') === ref
        ));
    });
    const resolvedBatchMaterials = typeof getQCActualMaterials === 'function'
        ? getQCActualMaterials(linkedBatch)
        : (Array.isArray(linkedBatch?.materials) ? linkedBatch.materials : []);
    const batchMaterials = Array.isArray(resolvedBatchMaterials) ? resolvedBatchMaterials : [];

    // Check if actuals were entered (batch is the primary source of truth)
    const batchActualsEntered = linkedBatch?.materialsActualsSaved === true ||
        linkedBatch?.materialsActualsSaved === 1 ||
        batchMaterials.some(m => m.actualUsed != null);

    // Also check job-order materials as a secondary source
    const joActualsEntered = Array.isArray(jo.materials) && jo.materials.some(m => m.actualUsed != null);
    const actualsEntered = batchActualsEntered || joActualsEntered;

    // Only actual-used rows count here so temporary job-order estimates do not
    // leak into Billing before production updates are recorded.
    let actualMatFromMaterials = null;
    if (batchActualsEntered && batchMaterials.length > 0) {
        actualMatFromMaterials = batchMaterials.reduce((s, m) => {
            const used = parseFloat(m.actualUsed ?? m.actual_used ?? 0);
            const price = parseFloat(m.unitPrice ?? m.unit_price ?? 0);
            return s + (used * price);
        }, 0);
    } else if (joActualsEntered && Array.isArray(jo.materials)) {
        actualMatFromMaterials = jo.materials.reduce((s, m) => {
            if (m.actualUsed != null) {
                return s + (parseFloat(m.actualUsed) * (parseFloat(m.unitPrice) || 0));
            }
            return s;
        }, 0);
    }

    // Rule: when actuals exist, actual cost WINS over any stale cached billing figure.
    // inv.materialCost is patched by the server at actuals-save time but the
    // AppState copy may lag until the next full DB reload.
    const savedBillingMaterialCost = firstFiniteNumber(inv?.materialCost, 0) || 0;
    const resolvedActualMaterialCost = actualMatFromMaterials != null && actualMatFromMaterials > 0
        ? actualMatFromMaterials
        : null;
    const matCost = actualsEntered
        ? (firstFiniteNumber(resolvedActualMaterialCost, savedBillingMaterialCost, 0) || 0)
        : savedBillingMaterialCost;
    const laborCost = firstFiniteNumber(inv?.laborCost, jo.laborCost, jo.actualLaborAmt, 0) || 0;
    const overhead = firstFiniteNumber(inv?.overhead, jo.overhead, jo.actualOverheadAmt, 0) || 0;
    const profitPct = firstFiniteNumber(inv?.profitMargin, jo.profitMargin, 0) || 0;
    const subtotal = matCost + laborCost + overhead;
    const profitAmt = subtotal * (profitPct / 100);
    const totalBill = subtotal + profitAmt;
    return { matCost, laborCost, overhead, profitPct, subtotal, profitAmt, totalBill, inv, actualsEntered };
}

function _totalBill(jo) { return _billingAmounts(jo).totalBill; }

function getBillingAmounts(jo) { return _billingAmounts(jo); }
function getBillingTotalBill(jo) { return _totalBill(jo); }

function getBillingPaymentStatus(jo) {
    const billings = AppState.billings || [];
    const inv = billings.find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === jo.id || b.jobOrderRef === jo.jobId ||
        b.orderRef === jo.id || b.orderRef === jo.jobId
    ));
    return getBillingSettlementSummary(jo, inv, _totalBill(jo)).status;
}

function getDeliveryPaymentStatus(orderRef, order = {}) {
    const billings = AppState.billings || [];
    const refs = [
        orderRef,
        order?.orderId,
        order?.jobOrderRef,
        order?.jobOrderId,
        order?.jobOrderRef
    ].filter(Boolean).map(String);
    const invs = billings.filter(b => b.type !== 'production_receipt' && (
        refs.includes(String(b.orderRef || '')) || refs.includes(String(b.jobOrderRef || ''))
    ));
    if (!invs.length) return 'unknown';
    const total = invs.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
    const creditedPaid = invs.reduce((sum, inv) => {
        const invoiceAmount = parseFloat(inv.amount) || 0;
        const appliedDownpayment = invoiceAmount > 0 ? (parseFloat(inv.downpaymentRequired) || 0) : 0;
        return sum + getBillingRecordedPaidValue(inv) + appliedDownpayment;
    }, 0);
    if (total <= 0) return creditedPaid > 0 ? 'partial' : 'unpaid';
    if (creditedPaid <= 0) return 'unpaid';
    if (creditedPaid >= total) return 'paid';
    return 'partial';
}

function _statusBadge(status) {
    if (status === 'paid') return `<span class="bp-status-paid">Paid</span>`;
    if (status === 'partial') return `<span class="bp-status-partial">Partially Paid</span>`;
    return `<span class="bp-status-unpaid">Unpaid</span>`;
}

// ----------------------------------------------------------
// RENDER TABLE
// ----------------------------------------------------------
function renderBillingJobOrdersTable() {
    const tbody = document.getElementById('billingJobOrdersTableBody');
    const countEl = document.getElementById('bp-table-count');
    if (!tbody) return;

    const search = (document.getElementById('bp-search')?.value || '').toLowerCase().trim();
    const filter = BillingState.activeFilter;

    // ---- Payment History view ----
    if (filter === 'history') {
        const allPayments = [];
        const billings = AppState.billings || [];
        (AppState.jobOrders || []).forEach(jo => {
            const inv = billings.find(b => b.type !== 'production_receipt' && (
                b.jobOrderRef === jo.id || b.jobOrderRef === jo.jobId ||
                b.orderRef === jo.id || b.orderRef === jo.jobId
            ));
            if (inv && Array.isArray(inv.payments)) {
                inv.payments.forEach(p => {
                    allPayments.push({ ...p, joId: jo.jobId || jo.id, clientName: jo.clientName, invId: inv.invoiceId });
                });
            }
        });
        // Sort by date desc
        allPayments.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
        if (countEl) countEl.textContent = `${allPayments.length} payment records`;
        const headers = `<tr>
            <th>Date</th><th>Job Order</th><th>Client</th><th>Method</th>
            <th>Reference</th><th>Remarks</th><th>Amount</th>
        </tr>`;
        const rows = allPayments.length === 0
            ? `<tr><td colspan="7" style="padding:3rem;text-align:center;color:#9CA3AF;">No payment records found.</td></tr>`
            : allPayments.map(p => `<tr>
                <td>${p.date || '-'}</td>
                <td><span class="bp-jo-badge">${p.joId}</span></td>
                <td style="font-weight:700;color:#1A2332;">${p.clientName || '-'}</td>
                <td>${p.method || '-'}</td>
                <td style="color:#6B7280;">${p.reference || '-'}</td>
                <td style="color:#6B7280;">${p.remarks || ''}</td>
                <td style="font-weight:700;color:#16A34A;">${fmt(parseFloat(p.amount) || 0)}</td>
            </tr>`).join('');
        // Override table headers
        const table = tbody.closest('table');
        if (table) {
            const thead = table.querySelector('thead');
            if (thead) thead.innerHTML = headers;
        }
        tbody.innerHTML = rows;
        return;
    }

    // ---- Restore normal headers if switching back from history ----
    const table = tbody.closest('table');
    if (table) {
        const thead = table.querySelector('thead');
        if (thead && !thead.querySelector('th[data-billing-header]')) {
            thead.innerHTML = `<tr>
                <th data-billing-header>Job Order ID</th>
                <th>Client Name</th><th>Quantity</th><th>Material Cost</th>
                <th>Labor</th><th>Overhead</th><th>Profit %</th>
                <th>Total Bill</th><th>Payment Status</th><th>Actions</th>
            </tr>`;
        }
    }

    let jobs = (AppState.jobOrders || []).filter(jo => {
        if (search) {
            const hay = `${jo.id || ''} ${jo.jobId || ''} ${jo.clientName || ''} ${jo.description || ''}`.toLowerCase();
            if (!hay.includes(search)) return false;
        }
        if (filter !== 'all') {
            if (getBillingPaymentStatus(jo) !== filter) return false;
        }
        return true;
    });

    if (countEl) countEl.textContent = `Showing ${jobs.length} of ${(AppState.jobOrders || []).length} job orders`;

    if (!jobs.length) {
        tbody.innerHTML = `<tr><td colspan="10" style="padding:3rem;text-align:center;color:#9CA3AF;font-size:14px;">No job orders found.</td></tr>`;
        return;
    }

    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });

    tbody.innerHTML = jobs.map(jo => {
        const { matCost, laborCost, overhead, profitPct, totalBill } = _billingAmounts(jo);
        const qty = jo.quantity || jo.totalQuantity || 0;
        const status = getBillingPaymentStatus(jo);
        const joId = jo.jobId || jo.id || '';

        const invoiceBtn = status !== 'paid'
            ? `<button class="bp-btn-invoice" onclick="event.stopPropagation();openBillingInvoiceView('${jo.id}')">Invoice</button>`
            : '';

        return `
        <tr onclick="openBillingDetailView('${jo.id}')">
            <td><span class="bp-jo-badge">${joId}</span></td>
            <td style="font-weight:700;color:#1A2332;">${jo.clientName || '-'}</td>
            <td>${qty > 0 ? qty + ' pcs' : '-'}</td>
            <td>${fmt(matCost)}</td>
            <td>${fmt(laborCost)}</td>
            <td>${fmt(overhead)}</td>
            <td>${profitPct}%</td>
            <td style="font-weight:700;color:#1A2332;">${fmt(totalBill)}</td>
            <td>${_statusBadge(status)}</td>
            <td onclick="event.stopPropagation();" style="display:flex;gap:7px;align-items:center;">
                <button class="bp-btn-view" onclick="openBillingDetailView('${jo.id}')" style="display:none;">View</button>
                ${invoiceBtn}
            </td>
        </tr>`;
    }).join('');
}

// ----------------------------------------------------------
// DETAIL / INVOICE VIEW
// ----------------------------------------------------------
function openBillingDetailView(jobOrderId) {
    BillingState.selectedJobOrderId = jobOrderId;
    BillingState.currentView = 'detail';
    renderBillingDetailView('invoice');
}

function openBillingInvoiceView(joId) { openBillingDetailView(joId); }

function renderBillingDetailView(activeTab) {
    injectBillingStyles();
    const contentArea = document.getElementById('contentArea');
    const joId = BillingState.selectedJobOrderId;
    const jo = (AppState.jobOrders || []).find(j => j.id === joId);
    if (!jo) return;

    const billings = AppState.billings || [];
    const inv = billings.find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === joId || b.jobOrderRef === jo.jobId ||
        b.orderRef === joId || b.orderRef === jo.jobId
    ));
    // payments are embedded by the API GET — always an array
    const payments = Array.isArray(inv?.payments) ? inv.payments : [];

    const { matCost, laborCost, overhead, profitPct, subtotal, profitAmt, totalBill, actualsEntered } = _billingAmounts(jo);
    const savedDownpayment = getBillingDownpaymentValue(jo, inv);
    const settlement = getBillingSettlementSummary(jo, inv, totalBill);
    const totalPaid = settlement.creditedPaid;
    const balanceDue = settlement.balanceDue;
    const status = settlement.status;
    const joDisplayId = jo.jobId || jo.id || '';
    const invId = inv?.invoiceId || ('INV-' + joDisplayId);
    const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const completionDate = jo.completionDate || jo.dueDate || '-';

    const relatedOrder = (AppState.orders || []).find(o => o.jobOrderId === joId || o.orderId === jo.orderRef);
    const style = jo.garmentStyle || jo.garmentType || jo.description || relatedOrder?.garmentType || '-';
    const qty = jo.quantity || jo.totalQuantity || relatedOrder?.quantity || 0;
    const sizes = jo.sizes || relatedOrder?.sizes || '';

    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });

    // ---- INVOICE TAB ----
    const materialCostBadge = actualsEntered
        ? 'Actual Cost Locked'
        : (matCost > 0 ? 'Saved in Billing' : 'Waiting for Production Actuals');

    const invoiceTabContent = `
    <div style="padding:26px;">

        <!-- Invoice header -->
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:26px;">
            <div>
                <div style="font-size:22px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;letter-spacing:0.5px;">INVOICE</div>
                <div style="font-size:13px;color:#9CA3AF;margin-top:3px;">${invId}</div>
            </div>
            <div style="text-align:right;font-size:13px;color:#6B7280;font-family:'Source Sans 3',sans-serif;line-height:1.7;">
                <div>Date: ${today}</div>
                <div>Completion: ${completionDate}</div>
            </div>
        </div>

        <!-- Bill To / Order Info -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-bottom:28px;">
            <div>
                <div style="font-size:10.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.9px;margin-bottom:9px;">Bill To</div>
                <div style="font-size:16px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">${jo.clientName || '-'}</div>
                <div style="font-size:13px;color:#6B7280;margin-top:5px;line-height:1.75;font-family:'Source Sans 3',sans-serif;">
                    ${jo.clientEmail || relatedOrder?.clientEmail || ''}
                    ${(jo.clientPhone || relatedOrder?.clientPhone) ? '<br>' + (jo.clientPhone || relatedOrder?.clientPhone) : ''}
                    ${(jo.clientAddress || relatedOrder?.deliveryAddress) ? '<br>' + (jo.clientAddress || relatedOrder?.deliveryAddress) : ''}
                </div>
            </div>
            <div>
                <div style="font-size:10.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.9px;margin-bottom:9px;">Order Info</div>
                <div style="font-size:13.5px;color:#374151;line-height:2.1;font-family:'Source Sans 3',sans-serif;">
                    <strong>Style:</strong> ${style}<br>
                    <strong>Qty:</strong> ${qty > 0 ? qty + ' pcs' : '-'}<br>
                    ${sizes ? `<strong>Sizes:</strong> ${sizes}` : ''}
                </div>
            </div>
        </div>

        <!-- Cost Breakdown -->
        <div style="border:1px solid #F0EBE3;border-radius:9px;overflow:hidden;margin-bottom:16px;">

            <!-- Header row -->
            <div style="display:flex;justify-content:space-between;padding:10px 22px;background:#F8F6F1;border-bottom:1px solid #F0EBE3;">
                <span style="font-size:11.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;">Description</span>
                <span style="font-size:11.5px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;">Amount</span>
            </div>

            <!-- Material Cost (locked) -->
            <div class="bp-cost-row">
                <span class="bp-cost-label">Material Cost</span>
                <span style="display:flex;align-items:center;gap:9px;">
                    <span class="bp-cost-amount">${fmt(matCost)}</span>
                    <span class="bp-locked-badge">${materialCostBadge}</span>
                </span>
            </div>
            <!-- Labor Cost (editable) -->
            <div class="bp-cost-row">
                <span class="bp-cost-label">Labor Cost</span>
                <span style="display:flex;align-items:center;gap:8px;">
                    <input class="bp-editable-input" id="bp-labor-input" type="number"
                        value="${laborCost.toFixed(2)}" min="0" step="0.01"
                        placeholder="Enter labor cost"
                        oninput="updateBillingField('${joId}','laborCost',this.value)">
                </span>
            </div>

            <!-- Overhead -->
            <div class="bp-cost-row">
                <span class="bp-cost-label">Overhead / Operating Cost</span>
                <span style="display:flex;align-items:center;gap:8px;">
                    <input class="bp-editable-input" id="bp-overhead-input" type="number"
                        value="${overhead.toFixed(2)}" min="0" step="0.01"
                        placeholder="Enter overhead"
                        oninput="updateBillingField('${joId}','overhead',this.value)">
                </span>
            </div>

            <!-- Subtotal -->
            <div class="bp-cost-row" style="background:#FAFAF9;">
                <span class="bp-cost-label" style="font-weight:700;">Subtotal</span>
                <span class="bp-cost-amount" id="bp-subtotal-display">${fmt(subtotal)}</span>
            </div>

            <!-- Profit Margin -->
            <div class="bp-cost-row">
                <span style="color:#D4AF37;font-weight:700;font-family:'Source Sans 3',sans-serif;">Profit Margin</span>
                <span style="display:flex;align-items:center;gap:10px;">
                    <span style="color:#D4AF37;font-weight:700;display:flex;align-items:center;gap:4px;">
                        <input class="bp-editable-input" id="bp-profit-input" type="number"
                            value="${profitPct}" min="0" max="100" step="0.5"
                            style="width:72px;"
                            oninput="updateBillingField('${joId}','profitMargin',this.value)">%
                    </span>
                    <span class="bp-cost-amount" style="color:#D4AF37;" id="bp-profit-display">${fmt(profitAmt)}</span>
                </span>
            </div>

            <!-- Customer Downpayment -->
            <div class="bp-cost-row">
                <span class="bp-cost-label">Customer Downpayment</span>
                <span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                    <input class="bp-editable-input" id="bp-downpayment-input" type="number"
                        value="${savedDownpayment.toFixed(2)}" min="0" step="0.01"
                        readonly
                        style="width:140px;background:#F9FAFB;color:#6B7280;border-color:#E5E7EB;cursor:not-allowed;">
                </span>
            </div>

            <!-- Total Row -->
            <div class="bp-total-row">
                <span style="color:#fff;font-weight:700;font-size:15px;font-family:'Source Sans 3',sans-serif;">Total Amount Due</span>
                <span style="color:#D4AF37;font-weight:700;font-size:20px;font-family:'Playfair Display',serif;" id="bp-total-display">${fmt(totalBill)}</span>
            </div>
        </div>

        <!-- Summary Tiles -->
        <div class="bp-summary-tiles">
            <div class="bp-summary-tile" style="background:#DCFCE7;">
                <div style="font-size:20px;font-weight:700;color:#16A34A;font-family:'Playfair Display',serif;">${fmt(totalPaid)}</div>
                <div style="font-size:12px;color:#15803D;margin-top:5px;font-weight:600;">Amount Credited</div>
            </div>
            <div class="bp-summary-tile" style="background:#FEF9C3;">
                <div style="font-size:20px;font-weight:700;color:#B45309;font-family:'Playfair Display',serif;">${fmt(savedDownpayment)}</div>
                <div style="font-size:12px;color:#92400E;margin-top:5px;font-weight:600;">Downpayment Set</div>
            </div>
            <div class="bp-summary-tile" style="background:#FEE2E2;">
                <div style="font-size:20px;font-weight:700;color:#DC2626;font-family:'Playfair Display',serif;">${fmt(balanceDue)}</div>
                <div style="font-size:12px;color:#B91C1C;margin-top:5px;font-weight:600;">Balance Due</div>
            </div>
        </div>
    </div>
    `;

    // ---- PAYMENT HISTORY TAB ----
    const payHistoryTabContent = _renderPaymentHistoryTab(jo, inv, payments);

    // Render as a modal instead of replacing the page
    const existingModal = document.getElementById('billingDetailModal');
    if (existingModal) existingModal.remove();

    const modalDiv = document.createElement('div');
    modalDiv.id = 'billingDetailModal';
    modalDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:40px 20px;box-sizing:border-box;overflow-y:auto;';
    modalDiv.innerHTML = `
    <div style="font-family:'Source Sans 3',sans-serif;background:white;border-radius:16px;width:100%;max-width:860px;box-shadow:0 20px 60px rgba(0,0,0,0.25);max-height:90vh;overflow:hidden;display:flex;flex-direction:column;">

        <!-- Modal Header -->
        <div class="bp-detail-header" style="border-radius:16px 16px 0 0;position:sticky;top:0;z-index:10;">
            <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
                <div>
                    <div style="font-size:19px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">${joDisplayId}</div>
                    <div style="font-size:12.5px;color:#9CA3AF;margin-top:2px;">${jo.clientName || ''} · ${invId}</div>
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                ${_statusBadge(status)}
                <button onclick="document.getElementById('billingDetailModal').remove()" style="padding:8px 14px;background:white;border:1.5px solid #E5E7EB;border-radius:8px;cursor:pointer;font-weight:700;color:#6B7280;font-size:18px;line-height:1;">&times;</button>
            </div>
        </div>

        <!-- Tabs + Content -->
        <div class="bp-invoice-card" style="border-radius:0 0 16px 16px;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;">
            <div style="display:flex;border-bottom:1.5px solid #F0EBE3;padding:0 22px;">
                <button class="bp-inv-tab ${activeTab === 'invoice' ? 'active' : ''}" onclick="renderBillingDetailView('invoice')">Invoice</button>
                <button class="bp-inv-tab ${activeTab === 'history' ? 'active' : ''}" onclick="renderBillingDetailView('history')">Payment History</button>
            </div>
            <div id="bp-tab-content" style="flex:1 1 auto;min-height:0;overflow:auto;">
                ${activeTab === 'invoice' ? invoiceTabContent : payHistoryTabContent}
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;align-items:center;padding:14px 22px;border-top:1px solid rgba(212,175,55,0.18);background:linear-gradient(180deg,#fffaf0 0%,#ffffff 100%);position:sticky;bottom:0;z-index:3;box-shadow:0 -10px 24px rgba(26,35,50,0.06);">
                <button class="bp-record-btn" onclick="document.getElementById('billingDetailModal').remove(); openBillingPaymentModal('${joId}')">+ Record Payment</button>
                <button class="bp-save-btn" onclick="saveBillingInvoice('${joId}')">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>
                    Save Billing
                </button>
                <button onclick="document.getElementById('billingDetailModal').remove()" style="padding:10px 18px;background:white;border:1.5px solid #E5E7EB;border-radius:8px;cursor:pointer;font-weight:700;color:#6B7280;font-size:14px;line-height:1;">Close</button>
            </div>
        </div>

    </div>
    `;

    // Close on backdrop click
    modalDiv.addEventListener('click', (e) => { if (e.target === modalDiv) modalDiv.remove(); });
    document.body.appendChild(modalDiv);
}

// ----------------------------------------------------------
// PAYMENT HISTORY TAB CONTENT
// ----------------------------------------------------------
function _renderPaymentHistoryTab(jo, inv, payments) {
    if (!payments || !payments.length) {
        return `<div style="padding:48px;text-align:center;color:#9CA3AF;font-size:14px;">No payments recorded yet.</div>`;
    }
    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const rows = payments.map(p => `
        <tr>
            <td>${p.date || '-'}</td>
            <td style="font-weight:700;">${p.method || '-'}</td>
            <td>${p.reference || '-'}</td>
            <td style="color:#6B7280;">${p.remarks || ''}</td>
            <td style="font-weight:700;color:#1A2332;">${fmt(parseFloat(p.amount) || 0)}</td>
            <td><span class="bp-status-paid">Paid</span></td>
        </tr>
    `).join('');

    return `
    <div style="padding:26px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
            <h3 style="font-size:16px;font-weight:700;color:#1A2332;margin:0;font-family:'Playfair Display',serif;">Payment History (${payments.length})</h3>
            <button class="bp-btn-invoice" onclick="openBillingPaymentView('${jo.id}')">+ Record Payment</button>
        </div>
        <div style="overflow-x:auto;border:1px solid #F0EBE3;border-radius:9px;">
            <table class="bp-table" style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Reference</th>
                        <th>Remarks</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    </div>`;
}

// Keep old function name for compatibility
function renderPaymentHistoryTabContent(jo, inv, payments, totalBill, totalPaid) {
    return _renderPaymentHistoryTab(jo, inv, payments);
}

function _renderPaymentHistoryTab(jo, inv, payments) {
    const downpayment = getBillingDownpaymentValue(jo, inv);
    const downpaymentDateRaw = jo?.createdAt || jo?.dueDate || '';
    const downpaymentDate = downpaymentDateRaw
        ? String(downpaymentDateRaw).split('T')[0]
        : '-';
    const historyItems = [];

    if (downpayment > 0) {
        historyItems.push({
            date: downpaymentDate,
            method: 'Order Downpayment',
            reference: 'Job Order',
            remarks: 'Saved from job order ordering modal',
            amount: downpayment,
            statusLabel: 'Applied'
        });
    }

    (payments || []).forEach(payment => {
        historyItems.push({
            date: payment.date || '-',
            method: payment.method || '-',
            reference: payment.reference || '-',
            remarks: payment.remarks || '',
            amount: parseFloat(payment.amount) || 0,
            statusLabel: 'Paid'
        });
    });

    if (!historyItems.length) {
        return `<div style="padding:48px;text-align:center;color:#9CA3AF;font-size:14px;">No payments recorded yet.</div>`;
    }

    const fmt = v => 'â‚±' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const rows = historyItems.map(p => `
        <tr>
            <td>${p.date || '-'}</td>
            <td style="font-weight:700;">${p.method || '-'}</td>
            <td>${p.reference || '-'}</td>
            <td style="color:#6B7280;">${p.remarks || ''}</td>
            <td style="font-weight:700;color:#1A2332;">${fmt(parseFloat(p.amount) || 0)}</td>
            <td><span class="bp-status-paid">${p.statusLabel || 'Paid'}</span></td>
        </tr>
    `).join('');

    return `
    <div style="padding:26px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
            <h3 style="font-size:16px;font-weight:700;color:#1A2332;margin:0;font-family:'Playfair Display',serif;">Payment History (${historyItems.length})</h3>
            <button class="bp-btn-invoice" onclick="openBillingPaymentView('${jo.id}')">+ Record Payment</button>
        </div>
        <div style="overflow-x:auto;border:1px solid #F0EBE3;border-radius:9px;">
            <table class="bp-table" style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Reference</th>
                        <th>Remarks</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    </div>`;
}

// ----------------------------------------------------------
// INLINE FIELD EDITING
// ----------------------------------------------------------
function toggleBillingFieldEdit(field) {
    if (field === 'overhead') {
        const display = document.getElementById('bp-overhead-display');
        const input = document.getElementById('bp-overhead-input');
        if (display && input) {
            const hidden = input.style.display === 'none';
            display.style.display = hidden ? 'none' : 'inline';
            input.style.display = hidden ? 'inline-block' : 'none';
            if (hidden) input.focus();
        }
    }
}

function updateBillingField(joId, field, value) {
    const jo = (AppState.jobOrders || []).find(j => j.id === joId);
    if (!jo) return;
    let inv = (AppState.billings || []).find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === joId || b.jobOrderRef === jo.jobId ||
        b.orderRef === joId || b.orderRef === jo.jobId
    ));
    if (!inv) {
        inv = { jobOrderRef: jo.jobId || joId, orderRef: jo.jobId || joId, type: 'invoice', payments: [] };
        if (!AppState.billings) AppState.billings = [];
        AppState.billings.push(inv);
    }
    inv[field] = parseFloat(value) || 0;
    const { subtotal, profitAmt, totalBill } = _billingAmounts(jo);
    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('bp-subtotal-display', fmt(subtotal));
    set('bp-profit-display', fmt(profitAmt));
    set('bp-total-display', fmt(totalBill));
}

// ----------------------------------------------------------
// SAVE BILLING INVOICE
// ----------------------------------------------------------
async function saveBillingInvoice(joId) {
    const jo = (AppState.jobOrders || []).find(j => j.id === joId);
    if (!jo) return;
    try {
        showLoading('Saving billing…');
        const billings = AppState.billings || [];
        let inv = billings.find(b => b.type !== 'production_receipt' && (
            b.jobOrderRef === joId || b.jobOrderRef === jo.jobId ||
            b.orderRef === joId || b.orderRef === jo.jobId
        ));
        const { matCost, laborCost, overhead, profitPct } = _billingAmounts(jo);

        // Read live input values if on the invoice view
        const liveLaborCost = firstFiniteNumber(document.getElementById('bp-labor-input')?.value, laborCost, 0) || 0;
        const liveOverhead = firstFiniteNumber(document.getElementById('bp-overhead-input')?.value, overhead, 0) || 0;
        const liveProfitPct = firstFiniteNumber(document.getElementById('bp-profit-input')?.value, profitPct, 0) || 0;
        const liveSubtotal = matCost + liveLaborCost + liveOverhead;
        const liveTotalBill = liveSubtotal + liveSubtotal * (liveProfitPct / 100);
        const liveDownpayment = firstFiniteNumber(document.getElementById('bp-downpayment-input')?.value, getBillingDownpaymentValue(jo, inv), 0) || 0;

        const invoiceId = inv?.invoiceId || ('INV-' + (jo.jobId || jo.id));

        const payload = {
            invoiceId: invoiceId,
            jobOrderRef: jo.jobId || joId,
            orderRef: jo.jobId || joId,
            customerName: jo.clientName || '',
            materialCost: matCost,
            laborCost: liveLaborCost,
            overhead: liveOverhead,
            profitMargin: liveProfitPct,
            downpaymentRequired: liveDownpayment,
            amount: liveTotalBill,
            amountPaid: inv?.amountPaid || 0,
            status: inv?.status || 'unpaid',
            type: 'invoice',
        };

        const hasPersistedInvoice = Boolean(inv?.invoiceId);
        const res = await apiRequest('/billing/index.php', hasPersistedInvoice ? 'PUT' : 'POST', payload);
        const json = res;
        if (!json.success) throw new Error(json.message || 'Save failed');

        // Keep AppState in sync so the UI reflects changes immediately
        if (!inv || !hasPersistedInvoice) {
            payload.payments = [];
            if (!AppState.billings) AppState.billings = [];
            if (!inv) AppState.billings.push(payload);
            else Object.assign(inv, payload);
        } else {
            Object.assign(inv, payload);
        }

        hideLoading();
        showNotification('✓ Billing saved successfully!', 'success');

        // Close the detail modal and re-open it with the freshly saved data
        // (AppState is already updated above, so no reload needed)
        document.getElementById('billingDetailModal')?.remove();
        renderBillingDetailView('invoice');

        // Refresh the main table and stat cards in the background
        updateBillingStats();
        updateBillingBadges();
        renderBillingJobOrdersTable();
    } catch (err) {
        hideLoading();
        console.error('Error saving billing:', err);
        showNotification('Error saving billing: ' + err.message, 'error');
    }
}

// ----------------------------------------------------------
// RECORD PAYMENT VIEW (original page-based - kept for backwards compat)
// ----------------------------------------------------------
function openBillingPaymentView(jobOrderId) {
    BillingState.selectedJobOrderId = jobOrderId;
    BillingState.currentView = 'payment';
    openBillingPaymentModal(jobOrderId);
}

// Modal-based payment recording with auto-generated ref number
function openBillingPaymentModal(jobOrderId) {
    BillingState.selectedJobOrderId = jobOrderId;
    const joId = jobOrderId;
    const jo = (AppState.jobOrders || []).find(j => j.id === joId);
    if (!jo) return;
    injectBillingStyles();

    const billings = AppState.billings || [];
    const inv = billings.find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === joId || b.jobOrderRef === jo.jobId ||
        b.orderRef === joId || b.orderRef === jo.jobId
    ));
    const payments = Array.isArray(inv?.payments) ? inv.payments : [];
    const { totalBill } = _billingAmounts(jo);
    const settlement = getBillingSettlementSummary(jo, inv, totalBill);
    const totalPaid = settlement.creditedPaid;
    const balanceDue = settlement.balanceDue;
    const status = settlement.status;
    const joDisplayId = jo.jobId || jo.id || '';
    const today = new Date().toISOString().split('T')[0];
    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });

    // Auto-generate ref number: PAY-YYYYMMDD-XXXX
    const dateStr = today.replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const autoRef = `PAY-${dateStr}-${randomSuffix}`;

    const existingModal = document.getElementById('billingPaymentModal');
    if (existingModal) existingModal.remove();

    const modalDiv = document.createElement('div');
    modalDiv.id = 'billingPaymentModal';
    modalDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    modalDiv.innerHTML = `
    <div style="font-family:'Source Sans 3',sans-serif;background:white;border-radius:16px;width:100%;max-width:560px;box-shadow:0 20px 60px rgba(0,0,0,0.3);max-height:90vh;overflow-y:auto;">
        <!-- Modal Header -->
        <div style="display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1.5px solid #F0EBE3;">
            <div>
                <div style="font-size:18px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">Record Payment</div>
                <div style="font-size:12.5px;color:#9CA3AF;margin-top:2px;">${joDisplayId} · ${jo.clientName || ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
                ${_statusBadge(status)}
                <button onclick="document.getElementById('billingPaymentModal').remove()" style="width:32px;height:32px;border-radius:8px;border:1.5px solid #E5E7EB;background:white;cursor:pointer;font-size:18px;color:#6B7280;display:flex;align-items:center;justify-content:center;">&times;</button>
            </div>
        </div>

        <!-- Stats Row -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:#F0EBE3;border-bottom:1.5px solid #F0EBE3;">
            <div style="padding:14px 20px;background:white;text-align:center;">
                <div style="font-size:18px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;">${fmt(totalBill)}</div>
                <div style="font-size:11px;color:#9CA3AF;margin-top:3px;text-transform:uppercase;letter-spacing:0.4px;">Total Bill</div>
            </div>
            <div style="padding:14px 20px;background:#F0FDF4;text-align:center;">
                <div style="font-size:18px;font-weight:700;color:#16A34A;font-family:'Playfair Display',serif;">${fmt(totalPaid)}</div>
                <div style="font-size:11px;color:#6B7280;margin-top:3px;text-transform:uppercase;letter-spacing:0.4px;">Total Credited</div>
            </div>
            <div style="padding:14px 20px;background:#FEF2F2;text-align:center;">
                <div style="font-size:18px;font-weight:700;color:#DC2626;font-family:'Playfair Display',serif;">${fmt(balanceDue)}</div>
                <div style="font-size:11px;color:#6B7280;margin-top:3px;text-transform:uppercase;letter-spacing:0.4px;">Balance Due</div>
            </div>
        </div>

        <!-- Payment Form -->
        <div style="padding:24px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;">
                <div>
                    <label class="bp-form-label">Payment Date *</label>
                    <input type="date" id="bpm-pay-date" value="${today}" class="bp-form-input">
                </div>
                <div>
                    <label class="bp-form-label">Payment Method *</label>
                    <select id="bpm-pay-method" class="bp-form-input">
                        <option>Cash</option>
                        <option>GCash</option>
                    </select>
                </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;">
                <div>
                    <label class="bp-form-label">Amount *</label>
                    <input type="number" id="bpm-pay-amount" value="${balanceDue.toFixed(2)}" min="0" step="0.01" class="bp-form-input">
                    <div style="font-size:11.5px;color:#9CA3AF;margin-top:4px;">Balance: ${fmt(balanceDue)}</div>
                </div>
                <div>
                    <label class="bp-form-label">Reference No. <span style="font-size:10px;color:#D4AF37;font-weight:600;">(auto-generated)</span></label>
                    <input type="text" id="bpm-pay-ref" value="${autoRef}" class="bp-form-input" placeholder="PAY-YYYYMMDD-XXXX">
                </div>
            </div>
            <div style="margin-bottom:22px;">
                <label class="bp-form-label">Remarks</label>
                <input type="text" id="bpm-pay-remarks" placeholder="e.g. Downpayment, Final payment…" class="bp-form-input">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
                <button onclick="document.getElementById('billingPaymentModal').remove()" style="padding:10px 20px;background:white;border:1.5px solid #E5E7EB;border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;color:#6B7280;font-family:inherit;">Cancel</button>
                <button class="bp-pay-submit-btn" onclick="recordBillingPaymentModal('${joId}')">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                    Record Payment
                </button>
            </div>
        </div>
    </div>
    `;

    modalDiv.addEventListener('click', (e) => { if (e.target === modalDiv) modalDiv.remove(); });
    document.body.appendChild(modalDiv);
}

async function recordBillingPaymentModal(joId) {
    const date = document.getElementById('bpm-pay-date')?.value;
    const method = document.getElementById('bpm-pay-method')?.value;
    const amount = parseFloat(document.getElementById('bpm-pay-amount')?.value) || 0;
    const ref = document.getElementById('bpm-pay-ref')?.value?.trim();
    const remarks = document.getElementById('bpm-pay-remarks')?.value?.trim();

    if (!amount || amount <= 0) { showNotification('Please enter a valid amount', 'error'); return; }
    if (!ref) { showNotification('Please enter a reference number', 'error'); return; }

    // Re-use the existing recordBillingPayment logic by temporarily setting input values
    // Delegate to the shared helper
    await _recordPaymentShared(joId, { date, method, amount, ref, remarks });
    document.getElementById('billingPaymentModal')?.remove();
    // Refresh billing detail modal if open
    const detailModal = document.getElementById('billingDetailModal');
    if (detailModal) { renderBillingDetailView('history'); }
}

// Shared payment recording logic
async function _recordPaymentShared(joId, { date, method, amount, ref, remarks }) {
    const jo = (AppState.jobOrders || []).find(j => j.id === joId);
    if (!jo) return;

    showLoading('Recording payment…');
    try {
        let inv = (AppState.billings || []).find(b => b.type !== 'production_receipt' && (
            b.jobOrderRef === joId || b.jobOrderRef === jo.jobId ||
            b.orderRef === joId || b.orderRef === jo.jobId
        ));
        const { matCost, laborCost, overhead, profitPct, totalBill } = _billingAmounts(jo);

        if (!inv) {
            const invoiceId = 'INV-' + (jo.jobId || jo.id);
            const autoPayload = {
                invoiceId,
                jobOrderRef: jo.jobId || joId,
                orderRef: jo.jobId || joId,
                customerName: jo.clientName || '',
                materialCost: matCost,
                laborCost,
                overhead,
                profitMargin: profitPct,
                downpaymentRequired: getBillingDownpaymentValue(jo, inv),
                amount: totalBill,
                amountPaid: 0,
                status: 'unpaid',
                type: 'invoice',
            };
            const autoJson = await apiRequest('/billing/index.php', 'POST', autoPayload);
            if (!autoJson.success) throw new Error('Could not create invoice: ' + autoJson.message);
            autoPayload.payments = [];
            if (!AppState.billings) AppState.billings = [];
            AppState.billings.push(autoPayload);
            inv = autoPayload;
        }

        const payJson = await apiRequest('/billing/payments/index.php', 'POST', {
            invoiceId: inv.invoiceId,
            jobOrderRef: jo.jobId || joId,
            date, method, amount, reference: ref, remarks,
        });
        if (!payJson.success) throw new Error(payJson.message || 'Payment failed');

        const { totalPaid, creditedPaid, balanceDue, status } = payJson.data;
        const payment = { paymentId: payJson.data.paymentId, date, method, amount, reference: ref, remarks };
        if (!inv.payments) inv.payments = [];
        inv.payments.push(payment);
        inv.amountPaid = totalPaid;
        inv.status = status;

        let paymentSideEffectError = null;
        if (status === 'paid' && typeof promotePaidBatchToReadyStatus === 'function') {
            try {
                await promotePaidBatchToReadyStatus(jo);
            } catch (sideEffectError) {
                paymentSideEffectError = sideEffectError;
                console.error('Payment saved but post-payment delivery sync failed:', sideEffectError);
            }
        }

        // 🔔 Auto-notify client via SMS on payment event
        try {
            const orderId = jo.jobId || joId;
            if (status === 'paid') {
                if (typeof autoSendSMS === 'function') autoSendSMS(orderId, 'order_completed', {
                    paymentAmount: amount,
                    totalPaid: creditedPaid ?? totalPaid,
                    balanceDue,
                    totalBill,
                    paymentMethod: method,
                    reference: ref
                });
            } else {
                if (typeof autoSendSMS === 'function') autoSendSMS(orderId, 'payment_received', {
                    paymentAmount: amount,
                    totalPaid: creditedPaid ?? totalPaid,
                    balanceDue,
                    totalBill,
                    paymentMethod: method,
                    reference: ref
                });
            }
        } catch (e) { console.warn('SMS auto-send skipped:', e.message); }

        hideLoading();
        showOfficialReceiptModal({
            jo, payment, totalBill, totalPaid: creditedPaid ?? totalPaid,
            balanceDue: balanceDue ?? Math.max(0, totalBill - (creditedPaid ?? totalPaid)),
            refNo: ref
        });
        updateBillingStats();
        updateBillingBadges();
        if (paymentSideEffectError) {
            showNotification('Payment was recorded, but delivery auto-sync failed: ' + paymentSideEffectError.message, 'warning');
        }
    } catch (err) {
        hideLoading();
        console.error('Error recording payment:', err);
        showNotification('Error recording payment: ' + err.message, 'error');
    }
}

async function promotePaidBatchToReadyStatus(jo) {
    const refs = [jo?.id, jo?.jobId].filter(Boolean).map(String);
    const batch = (AppState.productions || []).find(item =>
        refs.includes(String(item.jobOrderId || '')) ||
        refs.includes(String(item.jobOrderRef || '')) ||
        refs.includes(String(item.orderRef || ''))
    );
    if (!batch || String(batch.currentStage || '').toLowerCase() !== 'packaging') return;

    const deliveryType = String(batch.deliveryType || jo?.deliveryType || '');
    const workflowType = String(deliveryType || '').toLowerCase().includes('pickup') ? 'pickup' : 'delivery';
    const order = (AppState.orders || []).find(item =>
        String(item.orderId || '') === String(batch.orderRef || '') ||
        String(item.orderId || '') === String(batch.jobOrderRef || '') ||
        String(item.jobOrderId || '') === String(batch.jobOrderId || '')
    ) || null;

    const delivery = await ensureDeliveryRecordForOrder(order, batch, {
        orderRef: batch.orderRef || batch.jobOrderRef || jo?.jobId || jo?.id,
        status: 'pending_release'
    });
    if (!delivery) return;

    delivery.status = 'pending_release';
    delivery.workflowType = workflowType;
    delivery.canUpdate = true;
    await saveItem('deliveries', delivery);
    await syncNowImmediate('deliveries');
}

// OFFICIAL RECEIPT MODAL
// ----------------------------------------------------------
function showOfficialReceiptModal({ jo, payment, totalBill, totalPaid, balanceDue, refNo }) {
    const receiptNo = 'OR-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(Math.random() * 900 + 100);
    const joDisplayId = jo.jobId || jo.id || '';
    const fmt = v => '₱' + (v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });

    const overlay = document.createElement('div');
    overlay.className = 'bp-receipt-overlay';
    overlay.innerHTML = `
    <div class="bp-receipt-modal">
        <div class="bp-receipt-header">
            <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.9);">Payment Recorded Successfully</div>
            <button onclick="this.closest('.bp-receipt-overlay').remove(); renderBillingJobOrdersTable();"
                style="background:none;border:none;color:#fff;font-size:24px;cursor:pointer;line-height:1;padding:0;">×</button>
        </div>
        <div class="bp-receipt-body">
            <div style="text-align:center;margin-bottom:22px;">
                <div style="font-size:11px;font-weight:700;color:#9CA3AF;letter-spacing:2px;text-transform:uppercase;">Garment IMS</div>
                <div style="font-size:24px;font-weight:700;color:#1A2332;font-family:'Playfair Display',serif;margin:5px 0;">OFFICIAL RECEIPT</div>
                <div style="font-size:13px;color:#D4AF37;font-weight:700;">${receiptNo}</div>
            </div>

            <div style="display:grid;gap:11px;font-size:13.5px;margin-bottom:18px;font-family:'Source Sans 3',sans-serif;">
                <div style="display:flex;justify-content:space-between;">
                    <span style="color:#6B7280;">Date</span>
                    <span style="font-weight:700;">${payment.date}</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                    <span style="color:#6B7280;">Received From</span>
                    <span style="font-weight:700;">${jo.clientName || '-'}</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                    <span style="color:#6B7280;">Job Order</span>
                    <span style="font-weight:700;color:#2563EB;">${joDisplayId}</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                    <span style="color:#6B7280;">Payment Method</span>
                    <span style="font-weight:700;">${payment.method}</span>
                </div>
                <div style="display:flex;justify-content:space-between;">
                    <span style="color:#6B7280;">Reference No.</span>
                    <span style="font-weight:700;">${refNo}</span>
                </div>
            </div>

            <div class="bp-receipt-amount-box">
                <div style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:9px;">Amount Received</div>
                <div style="font-size:30px;font-weight:700;color:#D4AF37;font-family:'Playfair Display',serif;">${fmt(parseFloat(payment.amount) || 0)}</div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;background:#FEF9C3;border-radius:9px;padding:12px 18px;margin-bottom:22px;">
                <span style="font-size:13px;font-weight:700;color:#92400E;">Remaining Balance</span>
                <span style="font-size:15px;font-weight:700;color:#B45309;">${fmt(balanceDue)}</span>
            </div>

            <div style="text-align:center;font-size:12px;color:#9CA3AF;margin-bottom:22px;font-family:'Source Sans 3',sans-serif;">
                This serves as your official receipt.<br>Thank you for your payment.
            </div>

            <div style="display:flex;gap:10px;">
                <button onclick="this.closest('.bp-receipt-overlay').remove(); renderBillingJobOrdersTable();"
                    style="flex:1;padding:12px;border:1.5px solid #E5E7EB;border-radius:9px;background:#fff;font-size:13px;font-weight:600;cursor:pointer;font-family:'Source Sans 3',sans-serif;">
                    Close
                </button>
                <button onclick="printBillingReceipt('${receiptNo}','${jo.clientName}','${joDisplayId}','${payment.date}','${payment.method}','${refNo}',${payment.amount},${balanceDue})"
                    style="flex:1;padding:12px;border:none;border-radius:9px;background:#D4AF37;color:#fff;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;font-family:'Source Sans 3',sans-serif;">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
                    Print Receipt
                </button>
            </div>
        </div>
    </div>
    `;
    document.body.appendChild(overlay);
}

// ----------------------------------------------------------
// PRINT RECEIPT
// ----------------------------------------------------------
function printBillingReceipt(receiptNo, clientName, joId, date, method, ref, amount, balance) {
    const fmt = v => '₱' + parseFloat(v).toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const html = `
    <html><head><title>Official Receipt</title>
    <style>
        body { font-family:'Georgia',serif; max-width:400px; margin:40px auto; padding:20px; }
        .hdr { text-align:center; margin-bottom:24px; }
        .amt-box { background:#F8F6F1; border-radius:8px; padding:20px; text-align:center; margin:20px 0; }
        .row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #eee; font-size:14px; }
        .label { color:#666; }
        .value { font-weight:700; }
    </style>
    </head><body>
    <div class="hdr">
        <div style="font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;">Garment IMS</div>
        <h2 style="margin:8px 0;font-size:20px;">OFFICIAL RECEIPT</h2>
        <div style="color:#D4AF37;font-size:13px;font-weight:700;">${receiptNo}</div>
    </div>
    <div class="row"><span class="label">Date</span><span class="value">${date}</span></div>
    <div class="row"><span class="label">Received From</span><span class="value">${clientName}</span></div>
    <div class="row"><span class="label">Job Order</span><span class="value">${joId}</span></div>
    <div class="row"><span class="label">Payment Method</span><span class="value">${method}</span></div>
    <div class="row"><span class="label">Reference No.</span><span class="value">${ref}</span></div>
    <div class="amt-box">
        <div style="font-size:11px;color:#888;margin-bottom:8px;letter-spacing:1px;">AMOUNT RECEIVED</div>
        <div style="font-size:28px;font-weight:700;color:#D4AF37;">${fmt(amount)}</div>
    </div>
    <div class="row"><span class="label">Remaining Balance</span><span class="value">${fmt(balance)}</span></div>
    <div style="text-align:center;margin-top:24px;font-size:12px;color:#888;">
        This serves as your official receipt.<br>Thank you for your payment.
    </div>
    </body></html>`;
    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.print();
}

// ----------------------------------------------------------
// STATS / BADGE UPDATERS
// ----------------------------------------------------------
function updateBillingBadges() {
    setTimeout(() => {
        const jobOrders = AppState.jobOrders || [];
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('bp-stat-total', jobOrders.length);
        set('bp-stat-unpaid', jobOrders.filter(jo => getBillingPaymentStatus(jo) === 'unpaid').length);
        set('bp-stat-partial', jobOrders.filter(jo => getBillingPaymentStatus(jo) === 'partial').length);
        set('bp-stat-paid', jobOrders.filter(jo => getBillingPaymentStatus(jo) === 'paid').length);
    }, 100);
}

function updateBillingStats() { updateBillingBadges(); }

// ----------------------------------------------------------
// LEGACY / COMPAT FUNCTIONS
// ----------------------------------------------------------
function switchBillingStatSection(sectionName) {
    if (BillingState && BillingState.currentView !== 'list') { loadBillingContent(); return; }
    const filterMap = { 'invoices': 'unpaid', 'receipts': 'all' };
    applyBillingFilter(filterMap[sectionName] || 'all');
}
function _legacySwitchBillingSection(tabName) {
    const filterMap = { 'invoices': 'unpaid', 'receipts': 'all' };
    applyBillingFilter(filterMap[tabName] || 'all');
}
function restoreBillingTab() { /* no-op in new layout */ }

// ----------------------------------------------------------
// LEGACY INVOICE / RECEIPT TABLE FUNCTIONS (kept for compat)
// ----------------------------------------------------------
function renderInvoicesTable() {
    const tbody = document.getElementById('invoicesTableBody');
    if (!tbody) return;
    const billings = AppState.billings || [];
    const filteredBillings = billings.filter(inv => inv.type !== 'production_receipt' && inv.status !== 'paid');
    if (!filteredBillings.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:2rem;text-align:center;color:#9CA3AF;">No unpaid invoices found.</td></tr>';
        return;
    }
    tbody.innerHTML = filteredBillings.map(inv => `
        <tr>
            <td>${inv.invoiceId}</td>
            <td>${inv.orderRef || '-'}</td>
            <td>${inv.customerName || '-'}</td>
            <td>₱${(inv.amount || 0).toFixed(2)}</td>
            <td>${inv.dueDate || '-'}</td>
            <td><span class="bp-status-unpaid">${inv.status || 'Unpaid'}</span></td>
            <td>
                <div class="gt-btn-group">
                <button class="gt-btn-action gt-btn-view" onclick="viewInvoice('${inv.invoiceId}')" title="View"><i class="fas fa-eye"></i></button>
                ${inv.status !== 'paid' ? `<button class="gt-btn-action gt-btn-edit" onclick="confirmMarkInvoicePaid('${inv.invoiceId}')" title="Mark Paid"><i class="fas fa-pen-to-square"></i></button>` : ''}
                ${inv.status === 'paid' ? `<button class="gt-btn-action gt-btn-edit" onclick="markInvoiceUnpaidConfirm('${inv.invoiceId}')" title="Mark Unpaid"><i class="fas fa-pen-to-square"></i></button>` : ''}
                <button class="gt-btn-action gt-btn-delete" onclick="deleteInvoice('${inv.invoiceId}')" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>`).join('');
}
function openGenerateReceiptModal() {
    // Get completed batches that passed QC and don't have receipts yet
    const eligibleBatches = (AppState.productions || []).filter(p => {
        if (p.status !== 'completed' || p.qcStatus !== 'passed') return false;
        const hasReceipt = (AppState.billings || []).some(b => b.type === 'production_receipt' && b.batchId === p.batchId);
        return !hasReceipt;
    });

    if (eligibleBatches.length === 0) {
        showMessage('No Batches Available', 'All completed batches already have receipts. Complete and QC-pass a batch first.', 'info');
        return;
    }

    const batchOptions = eligibleBatches.map(b =>
        `<option value="${b.batchId}">${b.batchId} - ${b.garmentType || 'N/A'} (${b.quantity || 0} pcs)${b.orderRef ? ' - ' + b.orderRef : ''}</option>`
    ).join('');

    const html = `
        <div style="max-width: 600px; width: 100%;">
            <form id="generateReceiptForm">
                <div style="margin-bottom: 24px;">
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 14px;">Select Batch *</label>
                    <select id="receipt_batchId" required style="width: 100%; padding: 12px; border: 2px solid #E8E4D9; border-radius: 8px; font-size: 14px;">
                        <option value="">-- Select a completed batch --</option>
                        ${batchOptions}
                    </select>
                    <p style="margin: 8px 0 0 0; font-size: 12px; color: #9CA3AF;">Only batches that completed production and passed QC are shown</p>
                </div>
                
                <div style="background: #E8F5E9; border: 1px solid #27AE60; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                    <div style="font-weight: 600; color: #1B5E20; margin-bottom: 8px; font-size: 13px;">ℹ️ What happens next:</div>
                    <ul style="margin: 0; padding-left: 20px; color: #2E7D32; font-size: 13px; line-height: 1.8;">
                        <li>Production receipt will be generated</li>
                        <li>Receipt will be saved to billing records</li>
                        <li>Print preview will open automatically</li>
                    </ul>
                </div>
                
                <div style="display: flex; gap: 12px; border-top: 1px solid #E8E4D9; padding-top: 20px;">
                    <button type="submit" style="flex: 1; padding: 12px 20px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Generate Receipt</button>
                    <button type="button" onclick="closeModal()" style="flex: 0 0 120px; padding: 12px 20px; background: white; color: #666; border: 2px solid #DDD; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Cancel</button>
                </div>
            </form>
        </div>
    `;

    showModal(html, 'Generate Production Receipt');

    document.getElementById('generateReceiptForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const batchId = document.getElementById('receipt_batchId').value;
        if (!batchId) {
            showMessage('Validation Error', 'Please select a batch', 'warning');
            return;
        }
        closeModal();
        await generateReceiptForBatch(batchId);
    });
}

function renderReceiptsTable() {
    const tbody = document.getElementById('receiptsTableBody');
    if (!tbody) return;
    // Read filters
    const q = document.getElementById('receipts_search')?.value.trim().toLowerCase() || '';
    const from = document.getElementById('receipts_from')?.value || '';
    const to = document.getElementById('receipts_to')?.value || '';

    const allReceipts = (AppState.billings || []).filter(b => b.type === 'production_receipt');
    const receipts = allReceipts.filter(r => {
        // Search filter
        if (q) {
            const hay = `${r.receiptId || ''} ${r.orderRef || ''} ${r.customerName || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        // Date range filter using ISO date if available
        if (from || to) {
            const d = r.dateISO ? new Date(r.dateISO) : new Date(r.date);
            if (from) {
                const fromD = new Date(from + 'T00:00:00');
                if (d < fromD) return false;
            }
            if (to) {
                const toD = new Date(to + 'T23:59:59');
                if (d > toD) return false;
            }
        }
        return true;
    });
    if (!receipts || receipts.length === 0) {
        tbody.innerHTML = '<tr class="no-data-row"><td colspan="7">No receipts found.</td></tr>';
        return;
    }

    tbody.innerHTML = receipts.map(r => `
        <tr>
            <td style="padding:0.5rem;">${r.receiptId}</td>
            <td style="padding:0.5rem;">${r.date}</td>
            <td style="padding:0.5rem;">${r.batchId || '-'}</td>
            <td style="padding:0.5rem;">${r.orderRef || '-'}</td>
            <td style="padding:0.5rem;">${r.customerName || '-'}</td>
            <td style="padding:0.5rem;">₱${(r.total || 0).toFixed(2)}</td>
            <td style="padding:0.5rem;">
                <div class="gt-btn-group">
                <button class="gt-btn-action gt-btn-view" onclick="viewReceipt('${r.receiptId}')" title="View"><i class="fas fa-eye"></i></button>
                <button class="gt-btn-action gt-btn-edit" onclick="printStoredReceipt('${r.receiptId}')" title="Print"><i class="fas fa-pen-to-square"></i></button>
                <button class="gt-btn-action gt-btn-delete" onclick="deleteReceipt('${r.receiptId}')" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

// View a receipt in a modal
function viewReceipt(receiptId) {
    const r = (AppState.billings || []).find(b => b.receiptId === receiptId);
    if (!r) {
        showMessage('Not found', 'Receipt not found', 'error');
        return;
    }

    const itemsHtml = (r.items || []).map(it => `
        <tr>
            <td style="padding:8px;border:1px solid #ddd;">${it.description}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${it.quantity}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.unitPrice.toFixed(2)}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.subtotal.toFixed(2)}</td>
        </tr>`).join('');

    const html = `
        <div style="padding:1rem;max-height:600px;overflow:auto;">
            <h3>Receipt: ${r.receiptId}</h3>
            <p><strong>Date:</strong> ${r.date}</p>
            <p><strong>Batch:</strong> ${r.batchId || '-'}</p>
            <p><strong>Order:</strong> ${r.orderRef || '-'}</p>
            <p><strong>Customer:</strong> ${r.customerName || '-'}</p>
            <table style="width:100%;border-collapse:collapse;margin-top:12px;">
                <thead>
                    <tr>
                        <th style="padding:8px;border:1px solid #ddd;text-align:left;">Description</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Qty</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Unit</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${(r.subtotal || 0).toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;">Tax</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${(r.tax || 0).toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;font-weight:700;">Total</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;font-weight:700;">₱${(r.total || 0).toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <div style="margin-top:12px;text-align:right;">
                <button class="btn btn-secondary" onclick="closeModal()" style="margin-right:8px;">Close</button>
                <button class="btn btn-primary" onclick="printStoredReceipt('${r.receiptId}')">Print</button>
            </div>
        </div>
    `;

    const modal = createModal(`Receipt - ${r.receiptId}`, html);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Print a stored receipt by building html from stored record
function printStoredReceipt(receiptId) {
    const r = (AppState.billings || []).find(b => b.receiptId === receiptId);
    if (!r) return showMessage('Error', 'Receipt not found', 'error');
    const itemsHtml = (r.items || []).map(it => `
        <tr>
            <td style="padding:8px;border:1px solid #ddd;">${it.description}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${it.quantity}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.unitPrice.toFixed(2)}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.subtotal.toFixed(2)}</td>
        </tr>`).join('');

    const html = `
      <div style="font-family: Arial, serif; max-width:800px; margin:0 auto;">
        <h2>GoldenThreads IMS</h2>
        <p>${r.date} - Receipt ${r.receiptId}</p>
        <p>Customer: ${r.customerName || '-'}</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;">
          <thead>
            <tr><th style="padding:8px;border:1px solid #ddd;text-align:left">Description</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Qty</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Unit</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Subtotal</th></tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr><td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right">Total</td><td style="padding:8px;border:1px solid #ddd;text-align:right">₱${(r.total || 0).toFixed(2)}</td></tr>
          </tfoot>
        </table>
      </div>
    `;
    printReceipt(html);
}

function clearReceiptsFilters() {
    const s = document.getElementById('receipts_search');
    const f = document.getElementById('receipts_from');
    const t = document.getElementById('receipts_to');
    if (s) s.value = '';
    if (f) f.value = '';
    if (t) t.value = '';
    renderReceiptsTable();
}

function openCreateInvoiceModal() {
    const modalContent = `
            <form id="createInvoiceForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>Order Reference</label>
                        <select id="inv_orderRef" class="q-input">
                            <option value="">-- Select Order (optional) --</option>
                            ${AppState.orders.filter(o => {
        // For delivery: must be ready_for_delivery
        // For pickup: can be packaged (going to invoke for pickup)
        let isValidStatus = false;
        if (o.deliveryType === 'for_delivery') isValidStatus = o.status === 'ready_for_delivery';
        if (o.deliveryType === 'for_pickup') isValidStatus = (o.status === 'packaged' || o.status === 'ready_for_pickup');
        if (!isValidStatus) return false;

        // Check if order already has an invoice (exclude it if it does)
        const hasInvoice = (AppState.billings || []).some(b => b.orderRef === o.orderId && b.type !== 'production_receipt');
        return !hasInvoice;
    }).map(o => `<option value="${o.orderId}">${o.orderId} - ${o.customerName}${o.deliveryType === 'for_pickup' ? ' (Pickup)' : ' (Delivery)'}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Invoice Amount (₱)</label>
                        <input type="number" id="inv_amount" class="q-input" min="0" step="0.01" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Customer Name</label>
                        <input type="text" id="inv_customer" class="q-input" required>
                    </div>
                    <div class="form-group" id="dueDateGroup">
                        <label>Due Date</label>
                        <input type="date" id="inv_due" class="q-input">
                    </div>
                </div>
                <div class="form-row" id="orderDetailsRow" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-light); display:none;">
                    <div style="font-size: 0.85rem; color: var(--text-muted);">
                        <strong>Order Details:</strong> <span id="orderDetailsText"></span>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Create Invoice</button>
                </div>
            </form>
        `;

    const modal = createLargeModal('Create Invoice', modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    // Auto-populate when order is selected
    document.getElementById('inv_orderRef').addEventListener('change', function () {
        const orderId = this.value;
        if (orderId) {
            const order = AppState.orders.find(o => o.orderId === orderId);
            if (order) {
                // Calculate total costs from production batches
                let fabricCosts = 0;
                let laborCosts = 0;

                // Find all production batches for this order
                const relatedBatches = (AppState.productions || []).filter(p =>
                    p.orderRef === orderId || p.orderId === orderId
                );

                // Sum up fabric costs from production records
                relatedBatches.forEach(batch => {
                    if (batch.productionRecord && Array.isArray(batch.productionRecord)) {
                        batch.productionRecord.forEach(record => {
                            if (record.type === 'fabric' && record.totalPrice) {
                                fabricCosts += parseFloat(record.totalPrice) || 0;
                            }
                        });
                    }

                    // Add labor costs if available
                    if (batch.laborCost) {
                        laborCosts += parseFloat(batch.laborCost) || 0;
                    }
                });

                // Calculate total or use quoted amount
                const materialsCost = fabricCosts + laborCosts;
                const markup = 1.3; // 30% markup over costs
                const calculatedAmount = materialsCost > 0 ? materialsCost * markup : 0;

                // Use quoted amount if available, otherwise use calculated amount, fall back to quantity * 500
                let totalAmount = order.quotedAmount || (calculatedAmount > 0 ? calculatedAmount : (order.quantity * 500));

                // Check if this is a job order (might have downpayment)
                let downPayment = 0;
                let balanceDue = totalAmount;

                // Try to find related job order
                const jobOrder = (AppState.jobOrders || []).find(jo =>
                    jo.id === order.jobOrderId || jo.jobId === orderId || jo.clientName === order.customerName
                );

                if (jobOrder && jobOrder.downPayment && jobOrder.downPayment > 0) {
                    downPayment = jobOrder.downPayment;
                    balanceDue = totalAmount - downPayment;
                }

                // Set the invoice amount to balance due
                document.getElementById('inv_amount').value = balanceDue.toFixed(2);
                document.getElementById('inv_customer').value = order.customerName || '';

                // Enhanced order details with cost breakdown
                let detailsText = `${order.garmentType} | ${order.quantity} pcs | Delivery: ${order.deliveryDate}`;
                if (materialsCost > 0) {
                    detailsText += ` | 📊 Costs: Fabric ₱${fabricCosts.toFixed(2)} + Labor ₱${laborCosts.toFixed(2)} = ₱${materialsCost.toFixed(2)}`;
                }
                if (downPayment > 0) {
                    detailsText += ` | 💰 Total: ₱${totalAmount.toFixed(2)} - Down Payment: ₱${downPayment.toFixed(2)} = Balance: ₱${balanceDue.toFixed(2)}`;
                }
                document.getElementById('orderDetailsText').textContent = detailsText;
                document.getElementById('orderDetailsRow').style.display = 'block';

                // Show/hide due date based on delivery type
                const dueDateGroup = document.getElementById('dueDateGroup');
                if (order.deliveryType === 'for_pickup') {
                    dueDateGroup.style.display = 'none';
                    document.getElementById('inv_due').value = '';
                } else {
                    dueDateGroup.style.display = 'block';
                }
            }
        } else {
            document.getElementById('inv_amount').value = '';
            document.getElementById('inv_customer').value = '';
            document.getElementById('orderDetailsRow').style.display = 'none';
            document.getElementById('dueDateGroup').style.display = 'block';
        }
    });

    document.getElementById('createInvoiceForm').addEventListener('submit', (e) => {
        e.preventDefault();
        createInvoice();
    });
}

async function createInvoice() {
    showLoading('Creating invoice...');
    try {
        const orderRef = document.getElementById('inv_orderRef')?.value || '';
        const amount = parseFloat(document.getElementById('inv_amount')?.value) || 0;
        const customer = document.getElementById('inv_customer')?.value || (orderRef ? (AppState.orders.find(o => o.orderId === orderRef)?.customerName || '') : '');
        const due = document.getElementById('inv_due')?.value || '';

        if (!amount || amount <= 0) {
            hideLoading();
            showMessage('Validation Error', 'Please enter a valid amount', 'warning');
            return;
        }

        const invoice = {
            invoiceId: `INV-${Date.now()}`,
            orderRef: orderRef,
            customerName: customer,
            amount: amount,
            dueDate: due,
            status: 'unpaid',
            type: 'invoice',
            createdDate: new Date().toLocaleDateString()
        };

        const res = await apiRequest('/billing/index.php', 'POST', invoice);
        const json = res;
        if (!json.success) throw new Error(json.message);
        invoice.payments = [];
        AppState.billings.push(invoice);
        try {
            if (orderRef && typeof autoSendSMS === 'function') await autoSendSMS(orderRef, 'invoice_ready', {
                invoiceAmount: amount,
                dueDate: due || null
            });
        } catch (e) { console.warn('Invoice-ready SMS auto-send skipped:', e.message); }
        hideLoading();
        closeModal();
        renderInvoicesTable();
        updateBillingStats();
        updateBillingBadges();
        showMessage('Success', 'Invoice ' + invoice.invoiceId + ' created!', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error creating invoice:', error);
        showMessage('Error', 'Failed to create invoice: ' + error.message, 'error');
    }
}

function viewInvoice(invoiceId) {
    const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
    if (!inv) return;
    // Find related order and delivery for address fallback
    const relatedOrder = inv.orderRef ? (AppState.orders || []).find(o => o.orderId === inv.orderRef) : null;
    const relatedDelivery = (AppState.deliveries || []).find(d => d.invoiceRef === inv.invoiceId) || null;
    const displayedAddress = (relatedDelivery && relatedDelivery.deliveryAddress) || (relatedOrder && relatedOrder.deliveryAddress) || '-';

    const content = `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                <div>
                    <p><strong>Invoice:</strong> ${inv.invoiceId}</p>
                    <p><strong>Order Ref:</strong> ${inv.orderRef || '-'}</p>
                    <p><strong>Customer:</strong> ${inv.customerName || '-'}</p>
                    <p><strong>Delivery Address:</strong> ${displayedAddress}</p>
                    <p><strong>Amount:</strong> ₱${(inv.amount || 0).toFixed(2)}</p>
                    <p><strong>Due Date:</strong> ${inv.dueDate || '-'}</p>
                    <p><strong>Status:</strong> ${formatStatus(inv.status)}</p>
                </div>
                <div>
                    <p><strong>Created:</strong> ${inv.createdDate}</p>
                    <div style="margin-top:1rem;display:flex;gap:0.5rem;">
                        ${inv.status !== 'paid' ? `<button class="btn btn-primary" onclick="confirmMarkInvoicePaid('${inv.invoiceId}')">Mark as Paid</button>` : ''}
                        <button class="btn btn-secondary" onclick="closeModal()">Close</button>
                    </div>
                </div>
            </div>
        `;
    const modal = createModal('Invoice - ' + inv.invoiceId, content);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Override with footer-safe layout so invoice actions stay pinned at the bottom.
viewInvoice = function (invoiceId) {
    const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
    if (!inv) return;

    const relatedOrder = inv.orderRef ? (AppState.orders || []).find(o => o.orderId === inv.orderRef) : null;
    const relatedDelivery = (AppState.deliveries || []).find(d => d.invoiceRef === inv.invoiceId) || null;
    const displayedAddress = (relatedDelivery && relatedDelivery.deliveryAddress) || (relatedOrder && relatedOrder.deliveryAddress) || '-';

    const content = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;">
                <div style="background:#FAFAFA;border:1px solid #E8E4D9;border-radius:12px;padding:1rem 1.1rem;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#8A8F98;margin-bottom:0.85rem;">Invoice Details</div>
                    <div style="display:grid;gap:0.75rem;">
                        <div><strong>Invoice:</strong> ${inv.invoiceId}</div>
                        <div><strong>Order Ref:</strong> ${inv.orderRef || '-'}</div>
                        <div><strong>Customer:</strong> ${inv.customerName || '-'}</div>
                        <div><strong>Delivery Address:</strong> ${displayedAddress}</div>
                    </div>
                </div>
                <div style="background:#FAFAFA;border:1px solid #E8E4D9;border-radius:12px;padding:1rem 1.1rem;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#8A8F98;margin-bottom:0.85rem;">Billing Summary</div>
                    <div style="display:grid;gap:0.75rem;">
                        <div><strong>Amount:</strong> PHP ${(inv.amount || 0).toFixed(2)}</div>
                        <div><strong>Due Date:</strong> ${inv.dueDate || '-'}</div>
                        <div><strong>Status:</strong> ${formatStatus(inv.status)}</div>
                        <div><strong>Created:</strong> ${inv.createdDate || '-'}</div>
                    </div>
                </div>
            </div>
            <div class="modal-action-group" style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:1.25rem;">
                ${inv.status !== 'paid' ? `<button class="btn btn-primary" onclick="confirmMarkInvoicePaid('${inv.invoiceId}')">Mark as Paid</button>` : ''}
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            </div>
        `;
    const modal = createModal('Invoice - ' + inv.invoiceId, content);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
};

function confirmMarkInvoicePaid(invoiceId) {
    const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
    if (!inv) return;
    const modal = createModal('Confirm Payment', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark invoice <strong>${invoiceId}</strong> as paid?</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Amount: <strong>₱${(inv.amount || 0).toFixed(2)}</strong></p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="markInvoicePaidConfirmed('${invoiceId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Confirm</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function markInvoicePaidConfirmed(invoiceId) {
    showLoading('Marking invoice as paid...');
    try {
        const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
        if (!inv) {
            hideLoading();
            showMessage('Error', 'Invoice not found', 'error');
            return;
        }
        inv.status = 'paid';
        inv.paymentDate = new Date().toLocaleDateString();
        const res = await apiRequest('/billing/index.php', 'POST', inv);
        const json = res;
        if (!json.success) throw new Error(json.message);
        hideLoading();
        renderInvoicesTable();
        updateBillingBadges();
        updateBillingStats();
        // 🔔 Auto-notify client via SMS
        try {
            const orderId = inv.jobOrderRef || inv.orderRef;
            if (orderId && typeof autoSendSMS === 'function') autoSendSMS(orderId, 'order_completed', {
                paymentAmount: inv.amount || 0,
                totalPaid: inv.amount || 0,
                balanceDue: 0,
                totalBill: inv.amount || 0,
                paymentMethod: 'Manual Mark Paid'
            });
        } catch (e) { console.warn('SMS auto-send skipped:', e.message); }
        showMessage('Success', 'Invoice marked as paid successfully!', 'success');
        closeModal();
    } catch (error) {
        hideLoading();
        console.error('Error marking invoice as paid:', error);
        showMessage('Error', 'Failed to update invoice: ' + error.message, 'error');
    }
}

function deleteInvoice(invoiceId) {
    const modal = createModal('Delete Invoice', `
        <div style="padding: 1rem; text-align: center;">
            <div style="margin-bottom: 1rem; font-size: 1rem; color: #e74c3c;">⚠️ Delete Invoice?</div>
            <p style="margin-bottom: 1.5rem; color: #333; font-size: 0.9rem;">This action cannot be undone.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteInvoiceConfirmed('${invoiceId}')" style="padding: 0.75rem 1.5rem; background: #e74c3c;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteInvoiceConfirmed(invoiceId) {
    closeModal();
    showLoading('Deleting invoice...');
    try {
        const res = await apiRequest('/billing/index.php', 'DELETE', { invoiceId });
        const json = res;
        if (!json.success) throw new Error(json.message);
        AppState.billings = AppState.billings.filter(i => i.invoiceId !== invoiceId);
        hideLoading();
        renderInvoicesTable();
        updateBillingBadges();
        updateBillingStats();
        showMessage('Success', 'Invoice deleted successfully!', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error deleting invoice:', error);
        showMessage('Error', 'Failed to delete invoice: ' + error.message, 'error');
    }
}

function deleteReceipt(receiptId) {
    const modal = createModal('Delete Receipt', `
        <div style="padding: 1rem; text-align: center;">
            <div style="margin-bottom: 1rem; font-size: 1rem; color: #e74c3c;">⚠️ Delete Receipt?</div>
            <p style="margin-bottom: 1.5rem; color: #333; font-size: 0.9rem;">This action cannot be undone.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteReceiptConfirmed('${receiptId}')" style="padding: 0.75rem 1.5rem; background: #e74c3c;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteReceiptConfirmed(receiptId) {
    closeModal(); // Close the confirmation modal
    showLoading('Deleting receipt...');
    try {
        const receiptToDelete = (AppState.billings || []).find(b => b.receiptId === receiptId);
        const batchId = receiptToDelete?.batchId;

        const res = await apiRequest('/billing/index.php', 'DELETE', { invoiceId: receiptId });
        const json = res;
        if (!json.success) throw new Error(json.message);
        AppState.billings = (AppState.billings || []).filter(b => b.receiptId !== receiptId);
        hideLoading();
        renderReceiptsTable();
        updateBillingBadges();

        // Close any open "Generate Receipt" modal that might have stale data
        const modalContainer = document.getElementById('modalContainer');
        if (modalContainer) {
            const generateModal = modalContainer.querySelector('.modal');
            if (generateModal) {
                generateModal.remove();
            }
        }

        showMessage('Success',
            `Receipt deleted successfully! ${batchId ? `Batch ${batchId} can now have a new receipt generated.` : ''}`,
            'success');
    } catch (error) {
        hideLoading();
        console.error('Error deleting receipt:', error);
        showMessage('Error', 'Failed to delete receipt: ' + error.message, 'error');
    }
}

async function markInvoiceUnpaidConfirm(invoiceId) {
    const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
    if (!inv) return;
    const modal = createModal('Revert to Unpaid', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark invoice <strong>${invoiceId}</strong> as unpaid?</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="markInvoiceUnpaidConfirmed('${invoiceId}')" style="padding: 0.75rem 1.5rem; background: #F39C12;">Confirm</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function markInvoiceUnpaidConfirmed(invoiceId) {
    showLoading('Reverting to unpaid...');
    try {
        const inv = AppState.billings.find(i => i.invoiceId === invoiceId);
        if (!inv) {
            hideLoading();
            showMessage('Error', 'Invoice not found', 'error');
            return;
        }
        inv.status = 'unpaid';
        delete inv.paymentDate;
        const json2 = await apiRequest('/billing/index.php', 'POST', inv);
        if (!json2.success) throw new Error(json2.message);
        hideLoading();
        renderInvoicesTable();
        updateBillingBadges();
        updateBillingStats();
        showMessage('Success', 'Invoice reverted to unpaid!', 'success');
        closeModal();
    } catch (error) {
        hideLoading();
        console.error('Error updating invoice:', error);
        showMessage('Error', 'Failed to update invoice: ' + error.message, 'error');
    }
}

function getBillingInvoiceForJobOrder(jo) {
    if (!jo) return null;
    const billings = AppState.billings || [];
    return billings.find(b => b.type !== 'production_receipt' && (
        b.jobOrderRef === jo.id || b.jobOrderRef === jo.jobId ||
        b.orderRef === jo.id || b.orderRef === jo.jobId
    )) || null;
}

function getBillingPaymentHistoryEntries(jo, inv = null, payments = null) {
    const invoice = inv || getBillingInvoiceForJobOrder(jo);
    const paymentRows = Array.isArray(payments)
        ? payments
        : (Array.isArray(invoice?.payments) ? invoice.payments : []);
    const { totalBill } = _billingAmounts(jo);
    const downpayment = Math.max(0, getBillingDownpaymentValue(jo, invoice));
    const downpaymentDateRaw = jo?.createdAt || jo?.dueDate || '';
    const historyItems = [];
    let creditedRunning = 0;

    if (downpayment > 0) {
        const appliedAmount = totalBill > 0 ? Math.min(downpayment, totalBill) : 0;
        creditedRunning += appliedAmount;
        historyItems.push({
            kind: 'downpayment',
            date: downpaymentDateRaw ? String(downpaymentDateRaw).replace('T', ' ').trim() : '-',
            method: 'Order Downpayment',
            reference: 'Job Order',
            remarks: 'Saved from job order ordering modal',
            amount: downpayment,
            statusLabel: 'Applied',
            receiptNo: `DP-${jo?.jobId || jo?.id || 'JOB'}`,
            balanceAfter: totalBill > 0 ? Math.max(0, totalBill - creditedRunning) : 0
        });
    }

    paymentRows.forEach((payment, index) => {
        const amount = parseFloat(payment?.amount) || 0;
        creditedRunning += amount;
        historyItems.push({
            kind: 'payment',
            index,
            date: payment?.date || '-',
            method: payment?.method || '-',
            reference: payment?.reference || '-',
            remarks: payment?.remarks || '',
            amount,
            statusLabel: 'Paid',
            receiptNo: payment?.receiptNo || payment?.reference || `OR-${jo?.jobId || jo?.id || 'JOB'}-${index + 1}`,
            balanceAfter: totalBill > 0 ? Math.max(0, totalBill - creditedRunning) : 0
        });
    });

    return historyItems;
}

function _renderPaymentHistoryTab(jo, inv, payments) {
    const historyItems = getBillingPaymentHistoryEntries(jo, inv, payments);
    if (!historyItems.length) {
        return `<div style="padding:48px;text-align:center;color:#9CA3AF;font-size:14px;">No payments recorded yet.</div>`;
    }

    const peso = '\u20B1';
    const fmt = v => `${peso}${(v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
    const rows = historyItems.map((item, index) => {
        const dateDisplay = String(item.date || '-').replace('T', '<br>');
        return `
        <tr>
            <td>${dateDisplay}</td>
            <td style="font-weight:700;">${item.method || '-'}</td>
            <td>${item.reference || '-'}</td>
            <td style="color:#6B7280;">${item.remarks || ''}</td>
            <td style="font-weight:700;color:#1A2332;">${fmt(parseFloat(item.amount) || 0)}</td>
            <td><span class="bp-status-paid">${item.statusLabel || 'Paid'}</span></td>
            <td>
                <button
                    class="bp-btn-invoice"
                    style="padding:6px 12px;font-size:12px;"
                    onclick="event.stopPropagation();printBillingHistoryReceipt('${jo.id}', ${index})">
                    Print Receipt
                </button>
            </td>
        </tr>`;
    }).join('');

    return `
    <div style="padding:26px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
            <h3 style="font-size:16px;font-weight:700;color:#1A2332;margin:0;font-family:'Playfair Display',serif;">Payment History (${historyItems.length})</h3>
            <button class="bp-btn-invoice" onclick="openBillingPaymentView('${jo.id}')">+ Record Payment</button>
        </div>
        <div style="overflow-x:auto;border:1px solid #F0EBE3;border-radius:9px;">
            <table class="bp-table" style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Reference</th>
                        <th>Remarks</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    </div>`;
}

function printBillingHistoryReceipt(jobOrderId, entryIndex) {
    const jo = (AppState.jobOrders || []).find(j => j.id === jobOrderId);
    if (!jo) return;

    const inv = getBillingInvoiceForJobOrder(jo);
    const historyItems = getBillingPaymentHistoryEntries(jo, inv);
    const entry = historyItems[entryIndex];
    if (!entry) return;

    printBillingReceipt(
        entry.receiptNo || `OR-${jo.jobId || jo.id || 'JOB'}-${entryIndex + 1}`,
        jo.clientName || '-',
        jo.jobId || jo.id || '-',
        entry.date || '-',
        entry.method || '-',
        entry.reference || '-',
        parseFloat(entry.amount) || 0,
        Math.max(0, parseFloat(entry.balanceAfter) || 0)
    );
}

function printBillingReceipt(receiptNo, clientName, joId, date, method, ref, amount, balance) {
    const peso = '\u20B1';
    const fmt = v => `${peso}${(parseFloat(v) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
    const html = `
    <html><head><title>Official Receipt</title>
    <style>
        body { font-family:'Georgia',serif; max-width:400px; margin:40px auto; padding:20px; }
        .hdr { text-align:center; margin-bottom:24px; }
        .amt-box { background:#F8F6F1; border-radius:8px; padding:20px; text-align:center; margin:20px 0; }
        .row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #eee; gap:16px; font-size:14px; }
        .label { color:#666; }
        .value { font-weight:700; text-align:right; }
    </style>
    </head><body>
    <div class="hdr">
        <div style="font-size:11px;color:#888;letter-spacing:2px;text-transform:uppercase;">Garment IMS</div>
        <h2 style="margin:8px 0;font-size:20px;">OFFICIAL RECEIPT</h2>
        <div style="color:#D4AF37;font-size:13px;font-weight:700;">${receiptNo}</div>
    </div>
    <div class="row"><span class="label">Date</span><span class="value">${date}</span></div>
    <div class="row"><span class="label">Received From</span><span class="value">${clientName}</span></div>
    <div class="row"><span class="label">Job Order</span><span class="value">${joId}</span></div>
    <div class="row"><span class="label">Payment Method</span><span class="value">${method}</span></div>
    <div class="row"><span class="label">Reference No.</span><span class="value">${ref}</span></div>
    <div class="amt-box">
        <div style="font-size:11px;color:#888;margin-bottom:8px;letter-spacing:1px;">AMOUNT RECEIVED</div>
        <div style="font-size:28px;font-weight:700;color:#D4AF37;">${fmt(amount)}</div>
    </div>
    <div class="row"><span class="label">Remaining Balance</span><span class="value">${fmt(balance)}</span></div>
    <div style="text-align:center;margin-top:24px;font-size:12px;color:#888;">
        This serves as your official receipt.<br>Thank you for your payment.
    </div>
    </body></html>`;

    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
}
