// ==========================================================
// orders.js
// GoldenThreads IMS – Orders & job orders module – catalog view, order creation helpers
// ==========================================================

// ==========================================
// JOB ORDERS MODULE
// ==========================================

// Helpers for catalog-style orders page
function switchCatalogTab(tab, el) {
    // Update button styles
    document.querySelectorAll('.page-tabs .tab-btn').forEach(btn => {
        if (btn.getAttribute('data-tab') === tab) {
            btn.style.background = 'linear-gradient(135deg, #D4AF37, #B8941E)';
            btn.style.color = 'white';
            btn.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
        } else {
            btn.style.background = '#F0EBE3';
            btn.style.color = 'var(--charcoal)';
            btn.style.boxShadow = 'none';
        }
    });

    const finishedGrid = document.getElementById('finishedGrid');
    const leftoverGrid = document.getElementById('leftoverGrid');

    if (tab === 'finished') {
        if (finishedGrid) {
            finishedGrid.style.display = 'grid';
            finishedGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(240px, 1fr))';
            finishedGrid.style.gap = '1.5rem';
        }
        if (leftoverGrid) leftoverGrid.style.display = 'none';
    } else {
        if (finishedGrid) finishedGrid.style.display = 'none';
        if (leftoverGrid) {
            leftoverGrid.style.display = 'grid';
            leftoverGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(240px, 1fr))';
            leftoverGrid.style.gap = '1.5rem';
        }
    }
}

function populateCatalogFilters() {
    // populate garment type filters based on inventory categories
    const types = new Set((AppState.inventoryCatalogItems || []).map(i => i.category).filter(Boolean));
    ['finishedTypeFilter', 'leftoverTypeFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = '<option value="">All Types</option>' + Array.from(types).map(t => `<option value="${t}">${t}</option>`).join('');
    });
}

function filterOrderCatalog(section) {
    const type = document.getElementById(section + 'TypeFilter')?.value || '';
    const size = document.getElementById(section + 'SizeFilter')?.value || '';
    const search = document.getElementById(section + 'Search')?.value.toLowerCase() || '';

    renderOrderCatalog({ section, type, size, search });
}

function renderOrderCatalog(opts = {}) {
    const { section = 'finished', type = '', size = '', search = '' } = opts;
    const finishedGrid = document.getElementById('finishedGrid');
    const leftoverGrid = document.getElementById('leftoverGrid');

    const items = AppState.inventoryCatalogItems || [];

    // For demo: treat all items as finished unless category === 'Leftover'
    let finishedItems = items.filter(i => (i.category || '').toLowerCase() !== 'leftover');
    let leftoverItems = items.filter(i => (i.category || '').toLowerCase() === 'leftover');

    // Apply search filter if provided
    if (search) {
        const searchLower = search.toLowerCase();
        finishedItems = finishedItems.filter(i =>
            (i.name || '').toLowerCase().includes(searchLower) ||
            (i.sku || '').toLowerCase().includes(searchLower) ||
            (i.category || '').toLowerCase().includes(searchLower)
        );
        leftoverItems = leftoverItems.filter(i =>
            (i.name || '').toLowerCase().includes(searchLower) ||
            (i.sku || '').toLowerCase().includes(searchLower) ||
            (i.category || '').toLowerCase().includes(searchLower)
        );
    }

    function toCards(list) {
        if (!list || list.length === 0) return `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">📦</div><h3 class="empty-state-title">No Items Found</h3><p class="empty-state-text">No garments match your filters</p></div>`;
        return list.map(item => `
            <div class="product-card" onclick="viewCatalogItem('${item.sku || ''}')">
                <div class="product-image">${item.image ? `<img src="${item.image}" style="max-width:100%;max-height:100%;object-fit:cover;display:block;">` : '<span>📦</span>'}${!item.quantity ? `<div class="product-badge leftover">-${item.discount || 0}%</div>` : ''}</div>
                <div class="product-info">
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                        <div class="product-name">${item.name || item.sku || 'Item'}</div>
                        ${item.source === 'production' ? `<div class="product-produced-badge">Produced</div>` : ''}
                    </div>
                    <div class="product-code">${item.sku || ''}</div>
                    <div class="product-details">
                        <div class="product-detail"><span class="product-detail-label">Unit:</span><span class="product-detail-value">${item.unit || ''}</span></div>
                        <div class="product-detail"><span class="product-detail-label">Quantity:</span><span class="product-detail-value">${item.quantity || 0} pcs</span></div>
                        ${item.orderCustomer ? `<div class="product-detail"><span class="product-detail-label">Customer:</span><span class="product-detail-value">${item.orderCustomer}</span></div>` : ''}
                    </div>
                    <div class="product-price">₱${(item.unitPrice || 0).toFixed(2)}</div>
                    <div class="product-actions">${item.source !== 'production' ? `<button class="btn btn-primary" onclick="event.stopPropagation(); showMessage('Order', 'Creating order for: ' + ('${item.sku || item.name}'), 'info');">Order</button>` : ''}<button class="btn btn-secondary" onclick="event.stopPropagation(); viewCatalogItem('${item.sku || ''}')">Details</button></div>
                    <div style="margin-top:0.5rem;">
                        ${isAdminUser() ? `<button class="btn btn-danger" style="width:100%;font-size:0.75rem;padding:0.4rem;" onclick="event.stopPropagation(); deleteCatalogItemConfirm('${item.sku || ''}')">🗑️ Delete</button>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    if (finishedGrid) finishedGrid.innerHTML = toCards(finishedItems);
    if (leftoverGrid) leftoverGrid.innerHTML = toCards(leftoverItems);

    updateOrderStats();
    updateInventoryStats();
}

function updateOrderStats() {
    const items = AppState.inventoryCatalogItems || [];
    const finished = items.filter(i => (i.category || '').toLowerCase() !== 'leftover');
    const leftover = items.filter(i => (i.category || '').toLowerCase() === 'leftover');

    const finishedCountEl = document.getElementById('finishedCount');
    const finishedValueEl = document.getElementById('finishedValue');
    const finishedTypesEl = document.getElementById('finishedTypes');
    const leftoverCountEl = document.getElementById('leftoverCount');
    const leftoverValueEl = document.getElementById('leftoverValue');
    const leftoverDiscountEl = document.getElementById('leftoverDiscount');

    if (finishedCountEl) finishedCountEl.textContent = finished.reduce((s, i) => s + (i.quantity || 0), 0);
    if (finishedValueEl) finishedValueEl.textContent = '₱' + finished.reduce((s, i) => s + ((i.unitPrice || 0) * (i.quantity || 0)), 0).toFixed(2);
    if (finishedTypesEl) finishedTypesEl.textContent = new Set(finished.map(i => i.category)).size || 0;

    if (leftoverCountEl) leftoverCountEl.textContent = leftover.reduce((s, i) => s + (i.quantity || 0), 0);
    if (leftoverValueEl) leftoverValueEl.textContent = '₱' + leftover.reduce((s, i) => s + ((i.unitPrice || 0) * (i.quantity || 0)), 0).toFixed(2);
    const avgDiscount = leftover.length ? Math.round(leftover.reduce((s, i) => s + (i.discount || 0), 0) / leftover.length) : 0;
    if (leftoverDiscountEl) leftoverDiscountEl.textContent = avgDiscount + '%';
}

function updateInventoryStats() {
    const items = AppState.inventoryCatalogItems || [];
    const finished = items.filter(i => (i.category || '').toLowerCase() !== 'leftover');
    const leftover = items.filter(i => (i.category || '').toLowerCase() === 'leftover');

    const totalCountEl = document.getElementById('invTotalCount');
    const finishedCountEl = document.getElementById('invFinishedCount');
    const leftoverCountEl = document.getElementById('invLeftoverCount');

    if (totalCountEl) totalCountEl.textContent = items.length;
    if (finishedCountEl) finishedCountEl.textContent = finished.length;
    if (leftoverCountEl) leftoverCountEl.textContent = leftover.length;
}

function switchOrderTab(tabName) {
    // Deactivate all stat cards
    document.querySelectorAll('.page-stat-card').forEach(card => {
        card.style.borderTopColor = 'transparent';
        card.style.background = '';
    });

    // Deactivate all sections
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
    });

    // Activate selected stat card
    const statCard = document.querySelector(`.page-stat-card[onclick*="'${tabName}'"]`);
    if (statCard) {
        statCard.style.borderTopColor = 'var(--gold-primary)';
        statCard.style.background = 'linear-gradient(to right, rgba(212, 175, 55, 0.05), transparent)';
    }

    // Activate selected section
    const section = document.getElementById(tabName + 'Tab');
    if (section) {
        section.classList.add('active');
        section.style.display = 'block';
    }

    // Render specific content
    if (tabName === 'orders') renderOrdersTable();
    if (tabName === 'inventory') renderOrderCatalog();
}

function renderOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    // Filter out completed and discarded orders
    const activeOrders = AppState.orders.filter(o => o.status !== 'completed' && !o.isDiscarded);

    if (activeOrders.length === 0) {
        tbody.innerHTML = '<tr class="no-data-row"><td colspan="9">No active orders found. Click "New Order" to create one.</td></tr>';
        return;
    }

    const isAdmin = isAdminUser();

    // Helper function to get status styling
    const getStatusStyle = (status) => {
        const statusLower = (status || '').toLowerCase();
        if (statusLower.includes('pickup') || statusLower.includes('ready for pickup')) {
            return { bg: '#E8F5E9', color: '#27AE60', text: 'ready for pickup' };
        } else if (statusLower.includes('delivery') || statusLower.includes('ready for delivery')) {
            return { bg: '#E3F2FD', color: '#1976D2', text: 'ready for delivery' };
        } else if (statusLower.includes('complete') || statusLower.includes('production complete')) {
            return { bg: '#FFF3E0', color: '#F57C00', text: 'production complete' };
        } else if (statusLower.includes('pending')) {
            return { bg: '#F3E5F5', color: '#7B1FA2', text: 'pending' };
        } else if (statusLower.includes('draft')) {
            return { bg: '#ECEFF1', color: '#455A64', text: 'draft' };
        } else {
            return { bg: '#E8F5E9', color: '#27AE60', text: statusLower };
        }
    };

    tbody.innerHTML = activeOrders.map(order => {
        const status = getStatusStyle(order.status);
        return `
        <tr style="border-bottom: 1px solid #F0EBE3; transition: background-color 0.2s ease;">
            <td style="padding: 1.25rem; color: #2c3639; font-weight: 600; font-family: 'Playfair Display', serif;">${order.orderId}</td>
            <td style="padding: 1.25rem; color: #2c3639;">${order.customerName}</td>
            <td style="padding: 1.25rem; color: #2c3639;">${order.garmentType}</td>
            <td style="padding: 1.25rem; color: #576f72; font-size: 0.9rem;">${(order.orderType || '').toString().toUpperCase() || '-'}</td>
            <td style="padding: 1.25rem; color: #2c3639; text-align: center; font-weight: 600;">${order.quantity}</td>
            <td style="padding: 1.25rem; color: #576f72; text-align: center; font-size: 0.9rem;">${order.dueDate || order.deadline || '-'}</td>
            <td style="padding: 1.25rem; color: #576f72; text-align: center; font-size: 0.9rem;">${order.deliveryDate || '-'}</td>
            <td style="padding: 1.25rem; text-align: center;">
                <span style="background: ${status.bg}; color: ${status.color}; padding: 0.5rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; text-transform: lowercase; display: inline-block; min-width: 90px;">${status.text}</span>
            </td>
            <td style="padding: 1.25rem; text-align: center;">
                <div class="gt-btn-group">
                <button class="gt-btn-action gt-btn-view" onclick="viewOrder('${order.orderId}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-edit" onclick="editOrder('${order.orderId}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="confirmDeleteOrder('${order.orderId}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </div>
            </td>
        </tr>
        `;
    }).join('');
}

function filterOrdersTable() {
    const searchInput = document.getElementById('orderSearchInput');
    if (!searchInput) return;

    const searchTerm = searchInput.value.toLowerCase().trim();
    const rows = document.querySelectorAll('#ordersTableBody tr:not(.no-data-row)');

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 4) return;

        const orderId = cells[0]?.textContent.toLowerCase() || '';
        const customer = cells[1]?.textContent.toLowerCase() || '';
        const garmentType = cells[2]?.textContent.toLowerCase() || '';

        const isVisible = searchTerm === '' ||
            orderId.includes(searchTerm) ||
            customer.includes(searchTerm) ||
            garmentType.includes(searchTerm);

        row.style.display = isVisible ? '' : 'none';
    });
}

function renderJobsTable() {
    // Update target to use prodJobsTableBody for Production module
    const tbodyId = document.getElementById('prodJobsTableBody') ? 'prodJobsTableBody' : 'jobsTableBody';
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    // Show all active job orders (not completed or discarded)
    // Job orders may or may not have an orderRef (some are standalone)
    const activeJobs = AppState.jobOrders.filter(job => {
        // Show jobs that are not completed
        if (job.status === 'completed') return false;

        // If job has orderRef, check if that order is not completed/discarded
        if (job.orderRef) {
            const order = AppState.orders.find(o => o.orderId === job.orderRef);
            if (order && (order.status === 'completed' || order.isDiscarded)) {
                return false; // Hide jobs linked to completed/discarded orders
            }
        }

        // Show all other active jobs
        return true;
    });

    if (activeJobs.length === 0) {
        tbody.innerHTML = '<tr class="no-data-row"><td colspan="6">No active job orders found.</td></tr>';
        return;
    }

    const isAdmin = isAdminUser();

    tbody.innerHTML = activeJobs.map(job => {
        // Find the batch(es) linked to this job order to get assigned employee
        // Batches may store jobOrderId as the Firestore document ID (job.id)
        // OR as the human-readable job ID (job.jobId) depending on how they were created
        const linkedBatch = (AppState.productions || []).find(p =>
            p.jobOrderId === job.id || p.jobOrderId === job.jobId
        );

        // Get assigned employee name
        let assignedToDisplay = 'Unassigned';
        if (linkedBatch && linkedBatch.assignedTo) {
            const employee = (AppState.employees || []).find(emp => emp.id === linkedBatch.assignedTo);
            assignedToDisplay = employee ? employee.name : linkedBatch.assignedToName || linkedBatch.assignedTo;
        } else if (linkedBatch && linkedBatch.assignedToName) {
            assignedToDisplay = linkedBatch.assignedToName;
        } else if (job.assignedTo) {
            const employee = (AppState.employees || []).find(emp => emp.id === job.assignedTo);
            assignedToDisplay = employee ? employee.name : job.assignedTo;
        }

        // Determine Order Ref display
        let orderRefDisplay = job.orderRef || 'Direct Job';

        // Derive live status label from linked batch stage
        let statusLabel, statusBg, statusColor;
        if (linkedBatch) {
            if (linkedBatch.isFullyCompleted) {
                statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d';
            } else if (linkedBatch.status === 'completed' && linkedBatch.qcStatus === 'passed' && linkedBatch.deliveryType === 'For Pickup') {
                statusLabel = 'Ready for Pickup'; statusBg = '#f0fdf4'; statusColor = '#16a34a';
            } else if (linkedBatch.status === 'completed' && linkedBatch.qcStatus === 'passed') {
                statusLabel = 'Ready for Delivery'; statusBg = '#ecfeff'; statusColor = '#0891b2';
            } else if (linkedBatch.status === 'completed' && linkedBatch.qcStatus === 'failed') {
                statusLabel = 'QC Failed'; statusBg = '#fef2f2'; statusColor = '#dc2626';
            } else if (linkedBatch.currentStage === 'Quality Control') {
                statusLabel = 'Quality Control'; statusBg = '#faf5ff'; statusColor = '#7c3aed';
            } else if (linkedBatch.currentStage === 'Packaging') {
                statusLabel = 'Packaging'; statusBg = '#fdf4ff'; statusColor = '#a21caf';
            } else if (linkedBatch.currentStage === 'Sewing') {
                statusLabel = 'Sewing'; statusBg = '#eff6ff'; statusColor = '#2563eb';
            } else if (linkedBatch.currentStage === 'Cutting') {
                statusLabel = 'Cutting'; statusBg = '#fffbeb'; statusColor = '#d97706';
            } else {
                statusLabel = 'In Production'; statusBg = '#eff6ff'; statusColor = '#2563eb';
            }
        } else {
            const s = (job.status || 'pending').toLowerCase();
            if (s === 'completed') { statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d'; }
            else if (s === 'in-progress' || s === 'in_progress') { statusLabel = 'In Progress'; statusBg = '#eff6ff'; statusColor = '#2563eb'; }
            else if (s === 'scheduled') { statusLabel = 'Scheduled'; statusBg = '#E6F7FF'; statusColor = '#1565C0'; }
            else { statusLabel = 'Pending'; statusBg = '#FFFBE6'; statusColor = '#92400E'; }
        }

        return `
        <tr>
            <td>${job.jobId || 'J' + String(1000 + (AppState.jobOrders || []).indexOf(job) + 1).slice(1)}</td>
            <td>${orderRefDisplay}</td>
            <td>${assignedToDisplay}</td>
            <td>
                <div class="progress-bar">
                    <div class="progress-fill"><div style="width: ${job.progress || 0}%;"></div></div>
                    <span class="progress-text">${job.progress || 0}%</span>
                </div>
            </td>
            <td><span class="status-badge job-status-badge" style="background: ${statusBg}; color: ${statusColor}; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; font-weight: 600; white-space: nowrap;">${statusLabel}</span></td>
            <td>
                <div class="gt-btn-group"><button class="gt-btn-action gt-btn-view" onclick="viewJob('${job.id || job.jobId}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-edit" onclick="editJob('${job.id || job.jobId}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="confirmDeleteJob('${job.id || job.jobId}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div>
            </td>
        </tr>
        `;
    }).join('');
}

function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;

    const items = AppState.inventoryCatalogItems || [];
    if (items.length === 0) {
        tbody.innerHTML = '<tr class="no-data-row"><td colspan="7">No inventory items found.</td></tr>';
        return;
    }

    const isAdmin = isAdminUser();

    tbody.innerHTML = items.map(item => `
        <tr>
            <td>${item.sku || item.itemId || '-'}</td>
            <td>${item.name || '-'}</td>
            <td>${item.category || item.type || '-'}</td>
            <td>${item.quantity || 0}</td>
            <td>₱${(item.unitPrice || 0).toFixed(2)}</td>
            <td>₱${(((item.unitPrice || 0) * (item.quantity || 0)) || 0).toFixed(2)}</td>
            <td>
                <div class="gt-btn-group"><button class="gt-btn-action gt-btn-view" onclick="viewCatalogItem('${item.sku || item.itemId || ''}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-edit" onclick="editItem('${item.sku || item.itemId || ''}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteCatalogItemConfirm('${item.sku || item.itemId || ''}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div>
            </td>
        </tr>
    `).join('');
}

function viewOrder(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) {
        showMessage('Order Not Found', 'This order could not be found.', 'error');
        return;
    }

    // Handle sizes - can be array of objects or object
    let sizeDetails = 'N/A';
    if (order.sizes) {
        if (Array.isArray(order.sizes) && order.sizes.length > 0) {
            sizeDetails = order.sizes.map(s => `${s.size || s}: ${s.quantity || 0} units`).join(', ');
        } else if (typeof order.sizes === 'object' && Object.keys(order.sizes).length > 0) {
            sizeDetails = Object.entries(order.sizes).map(([size, qty]) => `${size}: ${qty} units`).join(', ');
        }
    }

    const quoteTotal = (typeof order.quotedAmount === 'number') ? order.quotedAmount : 0;
    const orderStatus = order.status || 'unknown';

    // Prefer order.deliveryAddress, fallback to any delivery record for this order
    const relatedDelivery = (AppState.deliveries || []).find(d => d.orderRef === order.orderId) || (AppState.deliveries || []).find(d => {
        const inv = (AppState.billings || []).find(b => b.invoiceId === d.invoiceRef);
        return inv && inv.orderRef === order.orderId;
    });
    const displayedDeliveryAddress = order.deliveryAddress || (relatedDelivery && relatedDelivery.deliveryAddress) || '-';

    // Build color HTML with swatches
    let colorHTML = '<p style="margin: 0.5rem 0; font-size: 1rem; color: #999;">N/A</p>';
    if (order.color) {
        colorHTML = `<p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.color}</p>`;
    } else if (Array.isArray(order.colors) && order.colors.length) {
        // Colors is array of objects with {name, hex, quantity} or just strings
        const colorItems = order.colors.map(c => {
            if (typeof c === 'object') {
                const name = c.name || c.label || 'Unnamed';
                const hex = c.hex || '#CCCCCC';
                return `<div style="display: flex; align-items: center; gap: 0.75rem; margin: 0.5rem 0;">
                    <div style="width: 24px; height: 24px; background: ${hex}; border: 1px solid #ccc; border-radius: 4px;"></div>
                    <span style="font-size: 0.95rem;">${name}</span>
                </div>`;
            } else {
                return `<p style="margin: 0.5rem 0; font-size: 0.95rem;">${c}</p>`;
            }
        }).join('');
        colorHTML = colorItems;
    } else if (typeof order.colors === 'string') {
        colorHTML = `<p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.colors}</p>`;
    } else if (order.selectedColor) {
        colorHTML = `<p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.selectedColor}</p>`;
    }

    const modal = createModal(`View Order - ${orderId}`, `
        <div style="padding: 1.5rem; max-height: 500px; overflow-y: auto;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Customer Name</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.customerName}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Status</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600; color: ${orderStatus === 'approved' ? '#27AE60' : '#F39C12'};">${orderStatus}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Email</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.customerEmail}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Phone</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.customerPhone}</p>
                </div>
                <div style="grid-column: 1 / -1;">
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Delivery Address</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${displayedDeliveryAddress}</p>
                </div>
            </div>
            <hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Garment Type</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.garmentType || 'N/A'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Color</p>
                    ${colorHTML}
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Quantity</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${order.quantity || 0} pieces</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Sizes</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${sizeDetails}</p>
                </div>
                <div style="grid-column: 1 / -1;">
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Special Instructions</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.specialInstructions || order.notes || order.specialNotes || 'None'}</p>
                </div>
            </div>
            <hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;">
            <div style="margin-bottom: 1.5rem;">
                <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Design Files</p>
                ${(() => {
            const files = order.files || [];
            if (files.length === 0) {
                return '<p style="margin: 0.5rem 0; color: #999; font-style: italic;">No design files uploaded</p>';
            }
            return '<div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.75rem;">' +
                files.map(f => {
                    const isImage = /image\/(png|jpg|jpeg|gif|webp)/i.test(f.type);
                    if (isImage) {
                        return `<div style="border: 1px solid #ddd; border-radius: 4px; overflow: hidden;"><img src="${f.data}" style="max-width: 100%; max-height: 150px; display: block;"></div>`;
                    } else {
                        return `<div style="padding: 0.75rem; background: #f5f5f5; border: 1px solid #ddd; border-radius: 4px; color: #666; font-size: 0.9rem;">📄 ${f.name}</div>`;
                    }
                }).join('') +
                '</div>';
        })()}
            </div>
            <div style="margin-bottom:1rem;">
                <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Receipts</p>
                ${(() => {
            const recs = (AppState.billings || []).filter(b => b.type === 'production_receipt' && b.orderRef === order.orderId);
            if (!recs || recs.length === 0) return '<p style="margin:0.5rem 0;color:#999;">No receipts for this order</p>';
            return '<div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.5rem;">' + recs.map(r => `
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                            <div><strong>${r.receiptId}</strong> &nbsp; <span style="color:#666">${r.date}</span></div>
                            <div><button class="gt-btn-action gt-btn-view" onclick="viewReceipt('${r.receiptId}')" title="View"><i class="fas fa-eye"></i></button><button class="gt-btn-action gt-btn-edit" onclick="printStoredReceipt('${r.receiptId}')" title="Print"><i class="fas fa-pen-to-square"></i></button></div>
                        </div>`).join('') + '</div>';
        })()}
            </div>
            <hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Order Created</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.createdDate || '-'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Due Date</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.dueDate || order.deadline || '-'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Quotation Total</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600; color: #D4AF37;">₱${quoteTotal.toLocaleString()}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Delivery Date</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${order.deliveryDate || 'TBD'}</p>
                </div>
            </div>
            <div style="margin-top: 1.5rem; text-align: center;">
                <button class="btn-primary" onclick="closeModal()" style="padding: 0.75rem 2rem;">Close</button>
            </div>
        </div>
    `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function editOrder(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) {
        showMessage('Order Not Found', 'This order could not be found.', 'error');
        return;
    }

    const modal = createModal(`Edit Order - ${orderId}`, `
        <div style="padding: 1.5rem; max-height: 600px; overflow-y: auto;">
            <form onsubmit="saveOrderChanges(event, '${orderId}')">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Customer Name</label>
                        <input type="text" name="customerName" value="${order.customerName}" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Status</label>
                        <select name="status" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px;">
                            <option value="${order.status}" selected>${formatStatus(order.status)}</option>
                            ${order.status !== 'pending' ? '<option value="pending">Pending</option>' : ''}
                            ${order.status !== 'approved' ? '<option value="approved">Approved</option>' : ''}
                            ${order.status !== 'in_production' ? '<option value="in_production">In_Production</option>' : ''}
                            ${order.status !== 'completed' ? '<option value="completed">Completed</option>' : ''}
                        </select>
                    </div>
                </div>
                <div style="margin-top: 1.5rem; text-align: center;">
                    <button type="submit" class="btn-primary" style="padding: 0.75rem 2rem; margin-right: 0.5rem;">Save Changes</button>
                    <button type="button" class="btn-secondary" onclick="closeModal()" style="padding: 0.75rem 2rem; background: #95a5a6;">Cancel</button>
                </div>
            </form>
        </div>
    `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function saveOrderChanges(e, orderId) {
    e.preventDefault();
    showLoading('Saving order changes...');
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (order) {
        try {
            // Read updated values from the form instead of relying on inline handlers
            const form = e.target;
            const customerNameField = form.querySelector('[name="customerName"]');
            const statusField = form.querySelector('[name="status"]');
            if (customerNameField) order.customerName = customerNameField.value;
            if (statusField) order.status = statusField.value;

            await saveItem('orders', order);
            hideLoading();
            showMessage('Success', 'Order updated successfully!', 'success');
            setTimeout(() => closeModal(), 1000);
            loadOrdersContent();
        } catch (err) {
            hideLoading();
            console.error('Failed to save order changes:', err);
            showMessage('Error', 'Failed to save order: ' + err.message, 'error');
        }
    } else {
        hideLoading();
        showMessage('Error', 'Order not found', 'error');
    }
}

function confirmDeleteOrder(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const modal = createModal('Delete Order', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #e74c3c;">⚠️ Delete Order?</p>
            <p style="margin-bottom: 0.5rem; color: #333;">Order ID: <strong>${orderId}</strong></p>
            <p style="margin-bottom: 0.5rem; color: #333;">Customer: <strong>${order.customerName}</strong></p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">This action cannot be undone.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteOrderConfirmed('${orderId}')" style="padding: 0.75rem 1.5rem; background: #e74c3c;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteOrderConfirmed(orderId) {
    showLoading('Deleting order...');
    try {
        const index = AppState.orders.findIndex(o => o.orderId === orderId);
        if (index !== -1) {
            // Delete the order from DB
            await deleteItem('orders', 'order_id', orderId);
            AppState.orders.splice(index, 1);

            // Also delete related job orders
            const relatedJobs = AppState.jobOrders.filter(j => j.orderRef === orderId);
            for (const j of relatedJobs) {
                try { await deleteItem('jobOrders', 'job_id', j.jobId || j.id); } catch (_) { }
            }
            AppState.jobOrders = AppState.jobOrders.filter(j => j.orderRef !== orderId);

            // Delete any delivery records that were associated with this order.
            await deleteDeliveryRecordsByOrderRef(orderId);

            hideLoading();
            closeModal();
            renderOrdersTable();
            renderJobsTable();
            if (typeof renderDeliveryTable === 'function') renderDeliveryTable();
            updateDashboardStats();
            showMessage('Success', 'Order and related jobs deleted successfully', 'success');
        } else {
            hideLoading();
            showMessage('Error', 'Order not found', 'error');
        }
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to delete order: ' + error.message, 'error');
    }
}

function viewJob(jobId) {
    // jobId can be either the Firestore document ID or the jobId field
    const job = AppState.jobOrders.find(j => j.id === jobId || j.jobId === jobId);
    if (!job) {
        showMessage('Job Not Found', 'This job could not be found.', 'error');
        return;
    }

    // Get the linked batch to show assignment info (match on Firestore doc ID or human-readable jobId)
    const linkedBatch = (AppState.productions || []).find(p => p.jobOrderId === job.id || p.jobOrderId === job.jobId);

    // Get assigned employee name
    let assignedToDisplay = 'Unassigned';
    if (linkedBatch && linkedBatch.assignedTo) {
        const employee = (AppState.employees || []).find(emp => emp.id === linkedBatch.assignedTo);
        assignedToDisplay = employee ? employee.name : linkedBatch.assignedToName || linkedBatch.assignedTo;
    } else if (linkedBatch && linkedBatch.assignedToName) {
        assignedToDisplay = linkedBatch.assignedToName;
    }

    // Calculate total quantity from size breakdown
    const sizes = job.sizeBreakdown || {};
    const totalQty = Object.values(sizes).reduce((sum, val) => sum + (parseInt(val) || 0), 0);

    // Format size breakdown display
    let sizeBreakdownHTML = '';
    if (Object.keys(sizes).length > 0) {
        sizeBreakdownHTML = Object.entries(sizes)
            .filter(([size, qty]) => qty > 0)
            .map(([size, qty]) => `<span style="display: inline-block; background: #F0EBE3; padding: 0.25rem 0.75rem; border-radius: 20px; margin: 0.25rem; font-size: 0.85rem;"><strong>${size.toUpperCase()}</strong>: ${qty} pcs</span>`)
            .join('');
    } else {
        sizeBreakdownHTML = '<p style="margin: 0.5rem 0; font-size: 0.9rem; color: #999;">No size breakdown</p>';
    }

    const modal = createModal(`View Job Order - ${job.jobId || jobId}`, `
        <div style="padding: 1.5rem; max-height: 500px; overflow-y: auto;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Client Name</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${job.clientName || 'N/A'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Status</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600; color: #F39C12;">${formatStatus(job.status)}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Description</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${job.description || 'N/A'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Type</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${job.type || 'N/A'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Total Quantity</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${totalQty} pieces</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Assigned To</p>
                    <p style="margin: 0.5rem 0; font-size: 1rem; font-weight: 600;">${assignedToDisplay}</p>
                </div>
                <div style="grid-column: 1 / -1;">
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Size Breakdown</p>
                    <div style="margin: 0.5rem 0;">${sizeBreakdownHTML}</div>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Progress</p>
                    <div style="width: 100%; height: 6px; background: #ecf0f1; border-radius: 3px; overflow: hidden;">
                        <div style="width: ${job.progress || 0}%; height: 100%; background: #D4AF37;"></div>
                    </div>
                    <p style="margin: 0.3rem 0; font-size: 0.85rem; color: #666;">${job.progress || 0}%</p>
                </div>
            </div>
            <hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Created Date</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div>
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Due Date</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem;">${job.dueDate || 'N/A'}</p>
                </div>
                <div style="grid-column: 1 / -1;">
                    <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Special Notes</p>
                    <p style="margin: 0.5rem 0; font-size: 0.9rem; white-space: pre-wrap;">${job.specialNotes || 'None'}</p>
                </div>
            </div>
            ${(job.techPackImage || job.costingSummary?.techPackImage) ? `
            <hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;">
            <div>
                <p style="margin: 0.5rem 0; color: #666; font-size: 0.9rem;">Tech Pack</p>
                <img src="${job.techPackImage || job.costingSummary?.techPackImage}" style="max-width: 100%; max-height: 300px; border-radius: 8px; margin-top: 0.5rem;" alt="Tech Pack">
            </div>
            ` : ''}
            <div style="margin-top: 1.5rem; text-align: center;">
                <button class="btn-primary" onclick="closeModal()" style="padding: 0.75rem 2rem;">Close</button>
            </div>
        </div>
    `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function confirmDeleteJob(jobId) {
    // jobId can be either the Firestore document ID or the jobId field
    const job = AppState.jobOrders.find(j => j.id === jobId || j.jobId === jobId);
    if (!job) return;

    const displayId = job.jobId || jobId;

    const modal = createModal('Delete Production Job', `
        <div style="padding: 0; font-family: inherit;">

            <!-- Red danger banner -->
            <div style="background: linear-gradient(135deg, #ff4444 0%, #c0392b 100%); padding: 2rem 1.5rem 1.5rem; text-align: center; border-radius: 4px 4px 0 0; margin: -1rem -1rem 0 -1rem;">
                <div style="width: 64px; height: 64px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.75rem; font-size: 2rem; line-height: 1;">
                    🗑️
                </div>
                <h3 style="color: #fff; margin: 0 0 0.25rem; font-size: 1.2rem; font-weight: 700; letter-spacing: 0.01em;">Delete Production Job?</h3>
                <p style="color: rgba(255,255,255,0.85); margin: 0; font-size: 0.82rem;">This action cannot be undone.</p>
            </div>

            <!-- Job detail cards -->
            <div style="padding: 1.25rem 1.25rem 0.5rem; background: #fafafa; border-left: 1px solid #eee; border-right: 1px solid #eee;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin-bottom: 0.75rem;">
                    <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                        <div style="font-size: 0.7rem; color: #999; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Job ID</div>
                        <div style="font-size: 0.9rem; font-weight: 700; color: #222;">${displayId}</div>
                    </div>
                    <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                        <div style="font-size: 0.7rem; color: #999; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Status</div>
                        <div style="font-size: 0.9rem; font-weight: 700; color: #e67e22;">${job.status || 'N/A'}</div>
                    </div>
                    <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                        <div style="font-size: 0.7rem; color: #999; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Client</div>
                        <div style="font-size: 0.9rem; font-weight: 700; color: #222;">${job.clientName || 'N/A'}</div>
                    </div>
                    <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                        <div style="font-size: 0.7rem; color: #999; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Order</div>
                        <div style="font-size: 0.9rem; font-weight: 700; color: #222; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${job.description || 'N/A'}</div>
                    </div>
                </div>

                <!-- Warning note -->
                <div style="background: #fff8e1; border: 1px solid #ffe082; border-radius: 8px; padding: 0.6rem 0.85rem; display: flex; align-items: flex-start; gap: 0.5rem; margin-bottom: 1.25rem;">
                    <span style="font-size: 1rem; line-height: 1.4;">⚠️</span>
                    <span style="font-size: 0.8rem; color: #795548; line-height: 1.4;">Deleting this job will permanently remove all associated production data and cannot be recovered.</span>
                </div>
            </div>

            <!-- Action buttons -->
            <div style="display: flex; gap: 0.75rem; padding: 1rem 1.25rem 1.25rem; background: #fafafa; border: 1px solid #eee; border-top: none; border-radius: 0 0 8px 8px;">
                <button class="btn btn-secondary" onclick="closeModal()" style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 600; font-size: 0.9rem; background: #fff; color: #555; border: 1.5px solid #ddd; cursor: pointer;">
                    Cancel
                </button>
                <button class="btn btn-primary" onclick="deleteJobConfirmed('${job.id}')" style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 700; font-size: 0.9rem; background: linear-gradient(135deg, #ff4444, #c0392b); color: #fff; border: none; cursor: pointer; letter-spacing: 0.02em;">
                    🗑️ Yes, Delete
                </button>
            </div>

        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteJobConfirmed(jobId) {
    showLoading('Deleting job order...');
    try {
        // Find by Firestore document ID
        const jobIndex = AppState.jobOrders.findIndex(j => j.id === jobId);
        if (jobIndex === -1) {
            throw new Error('Job order not found');
        }

        const job = AppState.jobOrders[jobIndex];

        // Delete from MySQL
        await deleteItem('jobOrders', 'job_id', jobId);

        // Remove from local state
        AppState.jobOrders.splice(jobIndex, 1);

        hideLoading();
        closeModal();
        renderJobsTable();
        showMessage('Success', 'Production job deleted successfully!', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error deleting job:', error);
        showMessage('Error', 'Failed to delete job: ' + error.message, 'error');
    }
}

function editJob(jobId) {
    // Redirect to the edit function with proper ID
    editJobOrder(jobId);
}

