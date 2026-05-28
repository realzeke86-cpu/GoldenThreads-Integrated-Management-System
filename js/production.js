// ==========================================================
// production.js
// GoldenThreads IMS – Production batches, QC, job order modal, calendar scheduling
// ==========================================================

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

function isArchivedReadyStage(batch) {
    const stage = String(batch?.currentStage || '').toLowerCase();
    return stage === 'ready for pickup' || stage === 'ready for delivery';
}

// ==========================================
// OTHER MODULES (Placeholder Content)
// ==========================================
function loadProductionContent() {
    // Data is automatically synced from Firestore via real-time listeners

    const contentArea = document.getElementById('contentArea');

    // Get job order context if filtering by job order
    let jobOrderContextHtml = '';
    if (AppState.filteredJobOrderId) {
        const jobOrder = (AppState.jobOrders || []).find(j => j.id === AppState.filteredJobOrderId);
        if (jobOrder) {
            jobOrderContextHtml = `
                <div style="background: linear-gradient(135deg, #FFF9E6, #FFE8B3); border-left: 4px solid #D4AF37; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin: 0 0 0.5rem 0; color: #856404; font-weight: 600; font-size: 14px;">JOB ORDER CONTEXT</h3>
                        <p style="margin: 0; color: #856404; font-size: 13px;">Client: <strong>${jobOrder.clientName || 'N/A'}</strong> | Order: <strong>${jobOrder.description || 'N/A'}</strong></p>
                    </div>
                    <button onclick="clearProductionFilter()" style="background: white; color: #D4AF37; border: 1px solid #D4AF37; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; transition: all 0.2s;" onmouseover="this.style.background='#D4AF37'; this.style.color='white'" onmouseout="this.style.background='white'; this.style.color='#D4AF37'">Clear Filter</button>
                </div>
            `;
        }
    }

    // Compute stat counts
    const inProductionCount = (AppState.productions || []).filter(p => p.status !== 'completed').length;
    const packagingCount = (AppState.productions || []).filter(p => p.currentStage === 'Packaging' && p.status !== 'completed').length;
    const isFullyDone = p => p.isFullyCompleted === 1 || p.isFullyCompleted === true;
    const isReady = p => p.status === 'completed' && p.qcStatus === 'passed' && !isFullyDone(p);
    const readyOrdersCount = (AppState.productions || []).filter(isReady).length;
    const completedOrdersCount = (AppState.productions || []).filter(isFullyDone).length;
    const rejectedItemsCount = (AppState.productions || []).reduce((sum, p) => sum + (parseInt(p.rejectedQuantity) || 0), 0);

    contentArea.innerHTML = `
        <div class="production-page" style="display: flex; flex-direction: column; gap: 1.75rem; padding: 0.25rem 0.25rem;">
            ${generateWorkflowBreadcrumb()}
            ${jobOrderContextHtml}

            <!-- Stat Cards -->
            <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.25rem;">
                <!-- In Production -->
                <div style="background: white; padding: 1.5rem 1.75rem; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); display: flex; align-items: center; gap: 1.2rem;">
                    <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #FFF3D4, #FFE8A3); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">📋</div>
                    <div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #576f72; margin-bottom: 0.3rem;">In Production</div>
                        <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #2c3639; line-height: 1;" id="prodInProgressCount">${inProductionCount}</div>
                        <div style="font-size: 11px; color: #90a4a8; margin-top: 0.2rem;">Active orders</div>
                    </div>
                </div>
                <!-- Packaging -->
                <div style="background: white; padding: 1.5rem 1.75rem; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); display: flex; align-items: center; gap: 1.2rem;">
                    <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #E8F4FD, #C9E8FA); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">📦</div>
                    <div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #576f72; margin-bottom: 0.3rem;">Packaging</div>
                        <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #2c3639; line-height: 1;" id="prodPackagingCount">${packagingCount}</div>
                        <div style="font-size: 11px; color: #90a4a8; margin-top: 0.2rem;">Being packaged</div>
                    </div>
                </div>
                <!-- Ready Orders -->
                <div style="background: white; padding: 1.5rem 1.75rem; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); display: flex; align-items: center; gap: 1.2rem;">
                    <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #E8F8F2, #C3EED9); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">👤</div>
                    <div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #576f72; margin-bottom: 0.3rem;">Ready Orders</div>
                        <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #2c3639; line-height: 1;" id="prodReadyCount">${readyOrdersCount}</div>
                        <div style="font-size: 11px; color: #90a4a8; margin-top: 0.2rem;">Ready for pickup/delivery</div>
                    </div>
                </div>
                <!-- Completed Orders -->
                <div style="background: white; padding: 1.5rem 1.75rem; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); display: flex; align-items: center; gap: 1.2rem;">
                    <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #d1fae5, #a7f3d0); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">✅</div>
                    <div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #576f72; margin-bottom: 0.3rem;">Completed</div>
                        <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #15803d; line-height: 1;" id="prodCompletedCount">${completedOrdersCount}</div>
                        <div style="font-size: 11px; color: #90a4a8; margin-top: 0.2rem;">Fully completed orders</div>
                    </div>
                </div>
                <!-- Rejected Items -->
                <div style="background: white; padding: 1.5rem 1.75rem; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); display: flex; align-items: center; gap: 1.2rem;">
                    <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #FDECEC, #FAC9C9); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">⛔</div>
                    <div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #576f72; margin-bottom: 0.3rem;">Rejected Items</div>
                        <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #2c3639; line-height: 1;" id="prodRejectedCount">${rejectedItemsCount}</div>
                        <div style="font-size: 11px; color: #90a4a8; margin-top: 0.2rem;">Failed QC</div>
                    </div>
                </div>
            </div>

            <!-- Production Tabs: Active Orders / Order History -->
            <div style="background: white; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); overflow: hidden;">

                <!-- Search + filters above tabs -->
                <div style="display:flex; gap:10px; align-items:center; padding: 1.1rem 1.5rem 0.75rem; background: white; flex-wrap:wrap;">
                    <div style="flex:1; min-width:200px; position:relative;">
                        <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        <input type="text" id="prodOverviewSearch" style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;" placeholder="Search by job ID or client..." onfocus="this.style.borderColor='#D1D5DB'" onblur="this.style.borderColor='#E5E7EB'" oninput="renderProductionOverview()">
                    </div>
                    <select id="prodStatusFilter" onchange="renderProductionOverview()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;flex-shrink:0;">
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="cutting">Cutting</option>
                        <option value="sewing">Sewing</option>
                        <option value="embellishment">Embellishment</option>
                        <option value="quality control">Quality Control</option>
                        <option value="packaging">Packaging</option>
                        <option value="ready">Ready</option>
                        <option value="in production">In Production</option>
                    </select>
                    <select id="prodServiceFilter" onchange="renderProductionOverview()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;flex-shrink:0;">
                        <option value="">All Services</option>
                        <option value="Cutting and Sewing">Cutting &amp; Sewing</option>
                        <option value="Embroidery">Embroidery</option>
                        <option value="Printing">Printing</option>
                        <option value="Production Development">Production Development</option>
                    </select>
                </div>

                <!-- Tab Bar -->
                <div style="display: flex; align-items: center; padding: 0 2rem 0; border-bottom: 2px solid #F0EBE3; background: white;">
                    <div style="display: flex; gap: 0; align-items: flex-end;">
                        <button id="prodTab_active" onclick="switchProdTab('active')" style="padding: 0.65rem 1.6rem; font-size: 13.5px; font-weight: 700; font-family: inherit; border: none; background: none; cursor: pointer; border-bottom: 3px solid #D4AF37; color: #D4AF37; margin-bottom: -2px; transition: all 0.2s;">
                            📋 Active Orders
                        </button>
                        <button id="prodTab_history" onclick="switchProdTab('history')" style="padding: 0.65rem 1.6rem; font-size: 13.5px; font-weight: 700; font-family: inherit; border: none; background: none; cursor: pointer; border-bottom: 3px solid transparent; color: #90a4a8; margin-bottom: -2px; transition: all 0.2s;">
                            🏁 Order History
                        </button>
                    </div>
                </div>

                <!-- Active Orders Table -->
                <div id="prodTabPanel_active" style="padding: 1.5rem 2rem 2rem; display: block;">
                    <div style="overflow-x: auto; border-radius: 10px; border: 1px solid #F0EBE3;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 0.875rem;">
                            <thead style="background: linear-gradient(to right, #faf7f0, #f5f0e8);">
                                <tr>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Job #</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Client</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Garment</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: center; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Total Qty</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Progress</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Status</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Delivery</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: center; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="prodOverviewBody">
                                <tr><td colspan="8" style="padding: 2.5rem; text-align: center; color: #90a4a8;">Loading production data...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Order History Table -->
                <div id="prodTabPanel_history" style="padding: 1.5rem 2rem 2rem; display: none;">
                    <div style="overflow-x: auto; border-radius: 10px; border: 1px solid #F0EBE3;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 0.875rem;">
                            <thead style="background: linear-gradient(to right, #f0fdf4, #dcfce7);">
                                <tr>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Job #</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Client</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Garment</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: center; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Total Qty</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Final Status</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Delivery</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: left; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Completed On</th>
                                    <th style="padding: 0.85rem 1.25rem; text-align: center; color: #576f72; border-bottom: 1.5px solid #EAE0D0; font-weight: 700; font-size: 10.5px; text-transform: uppercase; letter-spacing: 1px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="prodHistoryBody">
                                <tr><td colspan="8" style="padding: 2.5rem; text-align: center; color: #90a4a8;">Loading history...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    `;

    renderProductionHistory();
    updateProductionStats();
    preloadProductionPipelinesForOverview()
        .then(() => renderProductionOverview())
        .catch(() => renderProductionOverview());
}

// Switch between Active Orders and Order History tabs
function switchProdTab(tab) {
    const activeBtn = document.getElementById('prodTab_active');
    const historyBtn = document.getElementById('prodTab_history');
    const activePanel = document.getElementById('prodTabPanel_active');
    const historyPanel = document.getElementById('prodTabPanel_history');
    if (!activeBtn || !historyBtn) return;

    if (tab === 'active') {
        activeBtn.style.borderBottomColor = '#D4AF37';
        activeBtn.style.color = '#D4AF37';
        historyBtn.style.borderBottomColor = 'transparent';
        historyBtn.style.color = '#90a4a8';
        if (activePanel) activePanel.style.display = 'block';
        if (historyPanel) historyPanel.style.display = 'none';
    } else {
        historyBtn.style.borderBottomColor = '#D4AF37';
        historyBtn.style.color = '#D4AF37';
        activeBtn.style.borderBottomColor = 'transparent';
        activeBtn.style.color = '#90a4a8';
        if (historyPanel) historyPanel.style.display = 'block';
        if (activePanel) activePanel.style.display = 'none';
        renderProductionHistory();
    }
}

// Render the unified production overview table
function renderProductionOverview() {
    const tbody = document.getElementById('prodOverviewBody');
    if (!tbody) return;

    const search = (document.getElementById('prodOverviewSearch')?.value || '').toLowerCase().trim();
    const statusFilter = (document.getElementById('prodStatusFilter')?.value || '').toLowerCase().trim();
    const serviceFilter = (document.getElementById('prodServiceFilter')?.value || '').trim();

    // Active batches only — only fully completed ones live in the History tab
    let batches = (AppState.productions || []).filter(p => {
        // Only exclude batches explicitly marked as fully Completed
        if (p.isFullyCompleted === 1 || p.isFullyCompleted === true) return false;
        if (isArchivedReadyStage(p)) return false;
        // Exclude batches linked to discarded orders
        if (p.orderRef) {
            const order = AppState.orders.find(o => o.orderId === p.orderRef);
            if (order && order.isDiscarded) return false;
        }
        return true;
    });

    // Apply job order filter if set
    if (AppState.filteredJobOrderId) {
        batches = batches.filter(p => p.jobOrderId === AppState.filteredJobOrderId || p.orderRef === AppState.filteredJobOrderId);
    }

    // Apply search
    if (search) {
        batches = batches.filter(b =>
            (b.batchId || '').toLowerCase().includes(search) ||
            (b.clientName || '').toLowerCase().includes(search) ||
            (b.garmentType || '').toLowerCase().includes(search)
        );
    }

    // Apply status filter
    if (statusFilter) {
        batches = batches.filter(b => {
            const stage = (b.currentStage || b.status || '').toLowerCase();
            return stage.includes(statusFilter);
        });
    }

    // Apply service type filter
    if (serviceFilter) {
        batches = batches.filter(b => (b.serviceType || '') === serviceFilter);
    }

    if (batches.length === 0) {
        tbody.innerHTML = `<tr class="no-data-row"><td colspan="8" style="padding: 2.5rem; text-align: center; color: #90a4a8;">${search ? 'No results match your search.' : 'No production batches found. Create a Job Order to get started.'}</td></tr>`;
        return;
    }

    const isAdmin = isAdminUser();

    tbody.innerHTML = batches.map((batch, idx) => {
        // Determine job display ID (prefer jobId from linked job order, fallback to batchId)
        let jobDisplay = batch.batchId;
        if (batch.jobOrderId) {
            const jo = (AppState.jobOrders || []).find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
            if (jo && jo.jobId) jobDisplay = jo.jobId;
        }

        const totalQty = parseInt(batch.quantity) || 0;
        const produced = parseInt(batch.producedQuantity) || 0;

        const progressPct = computeProductionStageProgress(
            batch.serviceType || 'Cutting and Sewing',
            batch.deliveryType || getBatchDeliveryType(batch.batchId) || 'For Pickup',
            batch.currentStage || '',
            batch.status || '',
            batch.isFullyCompleted === 1 || batch.isFullyCompleted === true
        );

        // Determine status display — full 7-stage pipeline
        // Each status: [label, background, text color, border color]
        let statusLabel, statusBg, statusColor, statusBorder;
        if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true) {
            statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d'; statusBorder = '#86efac';
        } else if (batch.status === 'completed' && batch.qcStatus === 'passed' && String(batch.deliveryType || '').toLowerCase().includes('pickup')) {
            statusLabel = 'Ready for Pickup'; statusBg = '#f0fdf4'; statusColor = '#16a34a'; statusBorder = '#86efac';
        } else if (batch.status === 'completed' && batch.qcStatus === 'passed') {
            statusLabel = batch.currentStage && isDeliveryTransitStage(batch.currentStage) ? batch.currentStage : 'Out for Delivery'; statusBg = '#ecfeff'; statusColor = '#0891b2'; statusBorder = '#67e8f9';
        } else if (batch.status === 'completed' && batch.qcStatus === 'failed') {
            statusLabel = 'QC Failed'; statusBg = '#fef2f2'; statusColor = '#dc2626'; statusBorder = '#fca5a5';
        } else if (batch.status === 'completed') {
            statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d'; statusBorder = '#86efac';
        } else if (batch.currentStage && isDeliveryTransitStage(batch.currentStage)) {
            statusLabel = batch.currentStage; statusBg = '#ecfeff'; statusColor = '#0891b2'; statusBorder = '#67e8f9';
        } else if (isPickupReadyStage(batch.currentStage)) {
            statusLabel = 'Ready for Pickup'; statusBg = '#f0fdf4'; statusColor = '#16a34a'; statusBorder = '#86efac';
        } else if (batch.currentStage === 'Quality Control') {
            statusLabel = 'Quality Control'; statusBg = '#faf5ff'; statusColor = '#7c3aed'; statusBorder = '#c4b5fd';
        } else if (batch.currentStage === 'Packaging') {
            statusLabel = 'Packaging'; statusBg = '#fdf4ff'; statusColor = '#a21caf'; statusBorder = '#e879f9';
        } else if (batch.currentStage === 'Sewing') {
            statusLabel = 'Sewing'; statusBg = '#eff6ff'; statusColor = '#2563eb'; statusBorder = '#93c5fd';
        } else if (batch.currentStage === 'Cutting') {
            statusLabel = 'Cutting'; statusBg = '#fffbeb'; statusColor = '#d97706'; statusBorder = '#fcd34d';
        } else if (batch.status === 'pending') {
            statusLabel = 'Pending'; statusBg = '#fffbeb'; statusColor = '#d97706'; statusBorder = '#fcd34d';
        } else {
            statusLabel = 'In Production'; statusBg = '#eff6ff'; statusColor = '#2563eb'; statusBorder = '#93c5fd';
        }

        // QC actuals shortcut is shown only until actuals are entered.
        const isQC = batch.currentStage === 'Quality Control';
        const needsActuals = isQC && !batch.materialsActualsSaved;
        const qcBtn = '';

        // Delivery mode display
        const deliveryType = batch.deliveryType || getBatchDeliveryType(batch.batchId) || 'For Pickup';
        const isDelivery = deliveryType === 'For Delivery';
        const deliveryBg = isDelivery ? '#eff6ff' : '#fdf4ff';
        const deliveryColor = isDelivery ? '#2563eb' : '#a21caf';
        const deliveryBorder = isDelivery ? '#93c5fd' : '#e879f9';
        const deliveryLabel = isDelivery ? 'Delivery' : 'Pickup';

        // Urgency: flagged manually OR due within 3 days
        const daysUntilDue = batch.dueDate
            ? Math.ceil((new Date(batch.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
            : null;
        const isUrgent = batch.isUrgent === 1 || batch.isUrgent === true;
        const rushBadge = isUrgent
            ? `<span style="margin-left:5px;background:#ef4444;color:white;padding:2px 6px;border-radius:3px;font-size:10px;font-weight:700;letter-spacing:0.3px;">🚨 RUSH</span>`
            : '';
        const urgentRowStyle = isUrgent ? 'border-left: 3px solid #ef4444;' : '';

        // Row hover style
        const rowBg = idx % 2 === 0 ? 'white' : '#FDFCFA';

        return `
        <tr style="background: ${rowBg}; ${urgentRowStyle} border-bottom: 1px solid #F5F0EA; transition: background 0.15s;" onmouseover="this.style.background='#FFFBF0'" onmouseout="this.style.background='${rowBg}'">
            <td style="padding: 0.9rem 1.25rem; font-weight: 700; color: #2c3639; font-size: 0.85rem;">${jobDisplay}${rushBadge}</td>
            <td style="padding: 0.9rem 1.25rem; color: #3d5052; font-size: 0.85rem;">${batch.clientName || '—'}</td>
            <td style="padding: 0.9rem 1.25rem; color: #3d5052; font-size: 0.85rem;">${batch.garmentType || '—'}</td>
            <td style="padding: 0.9rem 1.25rem; text-align: center; font-weight: 700; color: #2c3639; font-size: 0.85rem;">${totalQty}</td>
            <td style="padding: 0.9rem 1.25rem; min-width: 120px;">
                <div style="display: flex; flex-direction: column; gap: 3px;">
                    <div style="height: 6px; background: #EEE; border-radius: 3px; overflow: hidden;">
                        <div style="height: 100%; width: ${progressPct}%; background: ${progressPct === 100 ? '#27AE60' : '#D4AF37'}; border-radius: 3px; transition: width 0.3s;"></div>
                    </div>
                    <span style="font-size: 11px; color: #576f72; font-weight: 600;">${progressPct}%</span>
                </div>
            </td>
            <td style="padding: 0.9rem 1.25rem;">
                <span style="display:inline-block;padding:0.28rem 0.85rem;border-radius:20px;font-size:12px;font-weight:600;font-style:italic;background:${statusBg};color:${statusColor};border:1.5px solid ${statusBorder};white-space:nowrap;">${statusLabel}</span>
            </td>
            <td style="padding: 0.9rem 1.25rem;">
                <span style="display:inline-block;padding:0.28rem 0.85rem;border-radius:20px;font-size:12px;font-weight:600;font-style:italic;background:${deliveryBg};color:${deliveryColor};border:1.5px solid ${deliveryBorder};white-space:nowrap;">${deliveryLabel}</span>
            </td>
            <td style="padding: 0.9rem 1.25rem; text-align: center;">
                <div class="gt-btn-group"><button onclick="openProductionUpdateModal('${batch.batchId}')" class="gt-btn-action gt-btn-edit" title="Update"><i class="fas fa-pen-to-square"></i></button>
                    ${qcBtn}
                    ${isAdmin ? `<button onclick="confirmDeleteBatch('${batch.batchId}')" class="gt-btn-action gt-btn-delete" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </div>
            </td>
        </tr>`;
    }).join('');
}

// ─── Production Pipeline Constants ───────────────────────────────────────────

// Render the Order History table (completed batches only)
function renderProductionHistory() {
    const tbody = document.getElementById('prodHistoryBody');
    if (!tbody) return;

    const search = (document.getElementById('prodOverviewSearch')?.value || '').toLowerCase().trim();

    let batches = (AppState.productions || []).filter(p => {
        const stage = String(p.currentStage || '').toLowerCase();
        return p.isFullyCompleted === 1 || p.isFullyCompleted === true || stage === 'ready for pickup' || stage === 'ready for delivery';
    });

    if (search) {
        batches = batches.filter(b =>
            (b.batchId || '').toLowerCase().includes(search) ||
            (b.clientName || '').toLowerCase().includes(search) ||
            (b.garmentType || '').toLowerCase().includes(search)
        );
    }

    if (batches.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="padding: 2.5rem; text-align: center; color: #90a4a8;">${search ? 'No completed orders match your search.' : 'No completed orders yet. Completed orders will appear here.'}</td></tr>`;
        return;
    }

    // Sort newest completion first
    batches = [...batches].sort((a, b) => new Date(b.completionDate || b.createdAt || 0) - new Date(a.completionDate || a.createdAt || 0));

    const isAdmin = isAdminUser();

    tbody.innerHTML = batches.map((batch, idx) => {
        let jobDisplay = batch.batchId;
        if (batch.jobOrderId) {
            const jo = (AppState.jobOrders || []).find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
            if (jo && jo.jobId) jobDisplay = jo.jobId;
        }

        const totalQty = parseInt(batch.quantity) || 0;
        // Final status label
        let statusLabel, statusBg, statusColor, statusBorder;
        if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true) {
            statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d'; statusBorder = '#86efac';
        } else if (String(batch.currentStage || '').toLowerCase() === 'ready for pickup') {
            statusLabel = 'Ready for Pickup'; statusBg = '#f0fdf4'; statusColor = '#16a34a'; statusBorder = '#86efac';
        } else if (String(batch.currentStage || '').toLowerCase() === 'ready for delivery') {
            statusLabel = 'Ready for Delivery'; statusBg = '#ecfeff'; statusColor = '#0891b2'; statusBorder = '#67e8f9';
        } else if (batch.qcStatus === 'failed') {
            statusLabel = 'QC Failed'; statusBg = '#fef2f2'; statusColor = '#dc2626'; statusBorder = '#fca5a5';
        } else {
            statusLabel = 'Completed'; statusBg = '#f0fdf4'; statusColor = '#15803d'; statusBorder = '#86efac';
        }

        const deliveryType = batch.deliveryType || 'For Pickup';
        const isDelivery = deliveryType === 'For Delivery';
        const deliveryBg = isDelivery ? '#eff6ff' : '#fdf4ff';
        const deliveryColor = isDelivery ? '#2563eb' : '#a21caf';
        const deliveryBorder = isDelivery ? '#93c5fd' : '#e879f9';
        const deliveryLabel = isDelivery ? 'Delivery' : 'Pickup';

        const completedOn = batch.completionDate || '—';
        const rowBg = idx % 2 === 0 ? 'white' : '#f9fdfb';

        return `
        <tr style="background: ${rowBg}; border-bottom: 1px solid #F0F9F4; transition: background 0.15s;" onmouseover="this.style.background='#f0fdf4'" onmouseout="this.style.background='${rowBg}'">
            <td style="padding: 0.9rem 1.25rem; font-weight: 700; color: #2c3639; font-size: 0.85rem;">${jobDisplay}</td>
            <td style="padding: 0.9rem 1.25rem; color: #3d5052; font-size: 0.85rem;">${batch.clientName || '—'}</td>
            <td style="padding: 0.9rem 1.25rem; color: #3d5052; font-size: 0.85rem;">${batch.garmentType || '—'}</td>
            <td style="padding: 0.9rem 1.25rem; text-align: center; font-weight: 700; color: #2c3639; font-size: 0.85rem;">${totalQty}</td>
            <td style="padding: 0.9rem 1.25rem;">
                <span style="display:inline-block;padding:0.28rem 0.85rem;border-radius:20px;font-size:12px;font-weight:600;background:${statusBg};color:${statusColor};border:1.5px solid ${statusBorder};white-space:nowrap;">${statusLabel}</span>
            </td>
            <td style="padding: 0.9rem 1.25rem;">
                <span style="display:inline-block;padding:0.28rem 0.85rem;border-radius:20px;font-size:12px;font-weight:600;background:${deliveryBg};color:${deliveryColor};border:1.5px solid ${deliveryBorder};white-space:nowrap;">${deliveryLabel}</span>
            </td>
            <td style="padding: 0.9rem 1.25rem; color: #576f72; font-size: 0.85rem;">${completedOn}</td>
            <td style="padding: 0.9rem 1.25rem; text-align: center;">
                <div class="gt-btn-group">
                    <button onclick="openProductionUpdateModal('${batch.batchId}')" class="gt-btn-action gt-btn-view" title="View"><i class="fas fa-eye"></i></button>
                    ${isAdmin ? `<button onclick="confirmDeleteBatch('${batch.batchId}')" class="gt-btn-action gt-btn-delete" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </div>
            </td>
        </tr>`;
    }).join('');
}

// ─── Production pipeline — fully database-driven ──────────────────────────────
// Stages are stored in `production_stage_templates` (MySQL) and loaded at
// runtime via /api/production/get_stages.php.
//
// IMPORTANT: loadPipelineStages(serviceType, orderType) MUST be awaited before
// any code that calls getPipelineStages() or getFirstStageForService().
// There is intentionally NO static fallback — using a wrong fallback (e.g.
// 'Cutting' for an Embroidery order) is worse than an empty pipeline.

// ─── DB-driven pipeline cache ──────────────────────────────────────────────────
// Populated by loadPipelineStages().  Key: "serviceType||normalisedOrderType"
// Value: [{ key, short, icon }, ...]  (full pipeline incl. Ready + Completed)
const _pipelineCache = {};

/**
 * Fetch the pipeline for a specific service_type + order_type from the DB API
 * and store the result in the in-memory cache.
 *
 * Always await this before calling getPipelineStages() or getFirstStageForService().
 *
 * @param {string} serviceType
 * @param {string} orderType   - 'For Pickup' | 'For Delivery'
 * @returns {Promise<{ key: string, short: string, icon: string }[]>}
 */
async function loadPipelineStages(serviceType, orderType) {
    const normOrder = (orderType === 'Delivery' || orderType === 'For Delivery')
        ? 'For Delivery' : 'For Pickup';
    const cacheKey = `${serviceType}||${normOrder}`;
    if (_pipelineCache[cacheKey]) return _pipelineCache[cacheKey];

    try {
        const params = new URLSearchParams({ service_type: serviceType, order_type: normOrder });
        const res = await apiRequest(`/production/get_stages.php?${params}`);

        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
            // Map DB row shape { stage_name, icon, short_name } → { key, icon, short }
            const stages = res.data.map(row => ({
                key: row.stage_name,
                icon: row.icon || '●',
                short: row.short_name || row.stage_name,
            }));
            _pipelineCache[cacheKey] = stages;
            return stages;
        }

        // DB returned success but empty array — table not seeded for this combination
        console.error(`❌ loadPipelineStages: DB returned no stages for "${serviceType}" / "${normOrder}". Run the migration SQL to seed production_stage_templates.`);
    } catch (err) {
        console.error(`❌ loadPipelineStages: API call failed for "${serviceType}" / "${normOrder}":`, err);
    }

    // Do NOT fall back to static arrays — return empty so callers can detect the problem.
    _pipelineCache[cacheKey] = [];
    return [];
}

/**
 * Returns the cached DB pipeline for a given service type and order type.
 *
 * MUST only be called after awaiting loadPipelineStages() for this combination.
 * Returns [] and logs an error if the cache is empty (loadPipelineStages not yet called).
 *
 * @param {string} serviceType  - e.g. 'Cutting and Sewing'
 * @param {string} [orderType]  - 'For Pickup' | 'For Delivery' | 'Pickup' | 'Delivery'
 * @returns {{ key: string, short: string, icon: string }[]}
 */
function getPipelineStages(serviceType, orderType) {
    const normOrder = (orderType === 'Delivery' || orderType === 'For Delivery')
        ? 'For Delivery' : 'For Pickup';
    const cacheKey = `${serviceType}||${normOrder}`;

    if (_pipelineCache[cacheKey] !== undefined) {
        return _pipelineCache[cacheKey];
    }

    // Cache miss — loadPipelineStages() was not awaited before this call
    console.error(`❌ getPipelineStages: pipeline not loaded for "${serviceType}" / "${normOrder}". Ensure loadPipelineStages() was awaited before calling getPipelineStages().`);
    return [];
}


/**
 * Returns the first stage key from the DB-cached pipeline for a service type.
 *
 * MUST only be called after awaiting loadPipelineStages() for this combination.
 * Returns null if the pipeline is not loaded — callers MUST check for null and
 * abort rather than proceeding with an undefined stage.
 *
 * @param {string} serviceType
 * @param {string} [orderType]  - 'For Pickup' | 'For Delivery' (default: 'For Pickup')
 * @returns {string|null}
 */
function getFirstStageForService(serviceType, orderType = 'For Pickup') {
    const stages = getPipelineStages(serviceType, orderType);

    if (!stages || stages.length === 0) {
        console.error(`❌ getFirstStageForService: no pipeline stages loaded for "${serviceType}" / "${orderType}". Ensure loadPipelineStages() was awaited first.`);
        return null;
    }

    return stages[0].key;
}

function isPickupReadyStage(stageName) {
    const stage = String(stageName || '').trim().toLowerCase();
    return stage === 'ready for pickup';
}

function isDeliveryTransitStage(stageName) {
    const stage = String(stageName || '').trim().toLowerCase();
    return stage === 'ready for delivery' || stage === 'out for delivery';
}

function isCompletedStage(stageName) {
    return String(stageName || '').trim().toLowerCase() === 'completed';
}

function computeProductionStageProgress(serviceType, deliveryType, currentStage, rawStatus = '', isFullyCompleted = false) {
    if (isFullyCompleted) return 100;

    const statusText = String(rawStatus || '').toLowerCase();
    const stageText = String(currentStage || '').trim();

    if (!stageText || statusText === 'pending') return 0;
    if (isPickupReadyStage(stageText) || isDeliveryTransitStage(stageText) || isCompletedStage(stageText)) return 100;

    const pipeline = getPipelineStages(serviceType || 'Cutting and Sewing', deliveryType || 'For Pickup') || [];
    const productionStages = pipeline.filter(stage => !['Ready for Pickup', 'Ready for Delivery', 'Completed'].includes(stage.key));
    const qcIndex = productionStages.findIndex(stage => stage.key === 'Quality Control' || stage.key === 'Quality Check');
    const finalIndex = qcIndex >= 0 ? qcIndex : productionStages.length - 1;
    const currentIndex = productionStages.findIndex(stage => stage.key === stageText);

    if (currentIndex < 0 || finalIndex < 0) return 0;

    return Math.max(0, Math.min(100, Math.round(((currentIndex + 1) / (finalIndex + 1)) * 100)));
}

async function preloadProductionPipelinesForOverview() {
    const batches = AppState.productions || [];
    const uniqueCombos = new Map();

    batches.forEach(batch => {
        const serviceType = batch.serviceType || 'Cutting and Sewing';
        const deliveryType = batch.deliveryType || getBatchDeliveryType(batch.batchId) || 'For Pickup';
        const key = `${serviceType}||${deliveryType}`;
        if (!uniqueCombos.has(key)) {
            uniqueCombos.set(key, { serviceType, deliveryType });
        }
    });

    await Promise.all(
        Array.from(uniqueCombos.values()).map(({ serviceType, deliveryType }) =>
            loadPipelineStages(serviceType, deliveryType).catch(() => [])
        )
    );
}


/**
 * Given a batch object, resolve its current status back to the correct pipeline
 * key for the *service type* of that batch.
 * @param {object} batch
 * @returns {string|null}
 */
function mapBatchToPipelineKey(batch) {
    if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true) return 'Completed';
    // currentStage is the canonical source of truth once production starts
    if (batch.currentStage) return batch.currentStage;
    if (batch.status === 'completed' && batch.qcStatus === 'passed') {
        return batch.deliveryType === 'For Pickup' ? 'Ready for Pickup' : 'Ready for Delivery';
    }
    if (batch.status === 'completed') return 'Completed';
    if (batch.status === 'pending') return null;
    return null;
}

const PROD_STAGE_NOTES = {
    'Cutting': {
        bg: '#fef3c7', border: '#fde68a', color: '#92400e',
        text: 'Cutting stage: Fabric panels are being cut to pattern. Ensure cutting tables are clear and blade guards are in place.'
    },
    'Sewing': {
        bg: '#dbeafe', border: '#bfdbfe', color: '#1e40af',
        text: 'Sewing stage: Cut panels are being stitched together. Monitor stitch tension and seam allowances per spec sheet.'
    },
    'Quality Control': {
        bg: '#ede9fe', border: '#ddd6fe', color: '#5b21b6',
        text: 'Quality Control: Finished units are being inspected. <strong>Moving to QC will prompt you to log material actuals for inventory reconciliation.</strong>'
    },
    'Packaging': {
        bg: '#fce7f3', border: '#fbcfe8', color: '#be185d',
        text: 'Packaging stage: Approved units are being folded, tagged, and packed. Verify hang-tags and poly-bag sizes match the order spec.'
    },
    'Ready for Pickup': {
        bg: '#d1fae5', border: '#a7f3d0', color: '#065f46',
        text: 'Ready for Pickup: Order has passed QC and packaging. Notify the client that their order is available for collection.'
    },
    'Ready for Delivery': {
        bg: '#cffafe', border: '#a5f3fc', color: '#0e7490',
        text: 'Ready for Delivery: Order is packed and awaiting dispatch. Coordinate with logistics for route scheduling.'
    },
    'Completed': {
        bg: '#dcfce7', border: '#bbf7d0', color: '#166534',
        text: 'Completed: Order has been successfully delivered or picked up. All production records are now finalized.'
    },
    // ── Service-type-specific stage notes ──
    'Embroidery': {
        bg: '#f0f9ff', border: '#bae6fd', color: '#0369a1',
        text: 'Embroidery stage: Designs are being stitched onto the garment. Monitor thread tension, colour consistency and hoop marks.'
    },
    'Printing': {
        bg: '#fef3c7', border: '#fde68a', color: '#92400e',
        text: 'Printing stage: Designs are being applied via screen, DTG, or sublimation printing. Check ink coverage and cure temperatures.'
    },
    'Sampling': {
        bg: '#f5f3ff', border: '#ddd6fe', color: '#5b21b6',
        text: 'Sampling stage: Prototype garments are being constructed. Compare against the client tech-pack before proceeding to Review.'
    },
    'Review': {
        bg: '#fdf4ff', border: '#f5d0fe', color: '#86198f',
        text: 'Review stage: Client or production manager is evaluating the sample. Document any revision notes before advancing.'
    },
    'Quality Check': {
        bg: '#ede9fe', border: '#ddd6fe', color: '#5b21b6',
        text: 'Quality Check: Final sample inspection before sign-off. Ensure dimensions, finish, and labelling meet the agreed specification.'
    },
    'In Production': {
        bg: '#dbeafe', border: '#bfdbfe', color: '#1e40af',
        text: 'In Production: Work is actively underway. Update the specific stage below to reflect the current step.'
    },
    'Pending': {
        bg: '#fef3c7', border: '#fde68a', color: '#92400e',
        text: 'Pending: This batch is queued and awaiting production start.'
    },
};

// Maps a batch back to its pipeline stage key for visual highlighting.
// Now delegates to mapBatchToPipelineKey (service-type-aware).
function mapStatusToPipelineKey(batch) {
    return mapBatchToPipelineKey(batch);
}

function buildProdPipeline(activeKey, deliveryType, serviceType) {
    const isCompleted = activeKey === 'Completed';
    // getPipelineStages now returns exactly one Ready stage for the given deliveryType,
    // so no post-filter for the wrong Ready stage is needed.
    // When completed we still hide the Ready stage from the visual pipeline.
    const stages = getPipelineStages(serviceType, deliveryType).filter(s => {
        if (isCompleted && (s.key === 'Ready for Pickup' || s.key === 'Ready for Delivery')) return false;
        return true;
    });
    const activeIdx = stages.findIndex(s => s.key === activeKey);
    return stages.map((stage, i) => {
        let cls = '';
        if (activeIdx >= 0) {
            if (i < activeIdx) cls = 'pipeline-done';
            else if (i === activeIdx) cls = 'pipeline-active';
        }
        const dotContent = (activeIdx >= 0 && i < activeIdx) ? '✓' : stage.icon;
        return `<div class="prod-pipeline-step ${cls}">
            <div class="prod-pipeline-dot">${dotContent}</div>
            <div class="prod-pipeline-label">${stage.short}</div>
        </div>`;
    }).join('');
}

function onProdStatusSelChange() {
    const sel = document.getElementById('pu_status')?.value;
    if (!sel) return;

    const deliveryType = document.getElementById('pu_delivery')?.value || 'For Pickup';
    const serviceType = document.getElementById('pu_serviceType')?.value || '';
    const track = document.getElementById('prodPipelineTrack');
    if (track) track.innerHTML = buildProdPipeline(sel, deliveryType, serviceType);

    // Update note
    const note = PROD_STAGE_NOTES[sel] || PROD_STAGE_NOTES['In Production'];
    const noteBox = document.getElementById('prodStageNote');
    if (noteBox) {
        noteBox.style.background = note.bg;
        noteBox.style.borderColor = note.border;
        noteBox.style.color = note.color;
        noteBox.querySelector('span').innerHTML = note.text;
    }
    refreshProductionStageMaterialsSection();
    if (typeof refreshProductionStageStaffOptions === 'function') refreshProductionStageStaffOptions();
}

/**
 * Rebuild the #pu_status <select> options whenever the delivery type changes.
 * Keeps the previously selected stage if it still exists in the new list.
 */
function onProdDeliveryChange() {
    const deliverySel = document.getElementById('pu_delivery');
    const statusSel = document.getElementById('pu_status');
    const serviceType = document.getElementById('pu_serviceType')?.value || '';
    if (!deliverySel || !statusSel) return;

    const deliveryType = deliverySel.value;
    const currentStage = statusSel.dataset.currentStage || statusSel.value;
    const actualsEntered = statusSel.dataset.actualsEntered === 'true';
    const alreadyCompleted = statusSel.dataset.alreadyCompleted === 'true';

    statusSel.innerHTML = buildStatusOptions(serviceType, deliveryType, currentStage, actualsEntered, alreadyCompleted);
    onProdStatusSelChange();
}

function getProductionStageDepartment(stageName) {
    const stage = String(stageName || '').toLowerCase();
    if (stage.includes('cut')) return 'cutting';
    if (stage.includes('sew')) return 'sewing';
    if (stage.includes('print')) return 'printing';
    if (stage.includes('embro')) return 'embroidery';
    if (stage.includes('quality') || stage.includes('qc')) return 'quality control';
    if (stage.includes('pack')) return 'packaging';
    if (stage.includes('delivery') || stage.includes('pickup') || stage.includes('transit') || stage.includes('driver')) return 'delivery';
    if (stage.includes('finish')) return 'finishing';
    return '';
}

function refreshProductionStageStaffOptions(batch = null) {
    const stage = document.getElementById('pu_status')?.value || '';
    const staffSelect = document.getElementById('pu_stageStaff');
    const hint = document.getElementById('pu_stageStaffHint');
    if (!staffSelect) return;

    const department = getProductionStageDepartment(stage);
    const employees = (AppState.employees || []).filter(emp => {
        const status = String(emp.status || '').toLowerCase();
        return status !== 'terminated' && status !== 'inactive';
    });
    const matchingEmployees = department
        ? employees.filter(emp => String(emp.department || '').toLowerCase().includes(department))
        : employees;

    const selectedId = String(
        batch?.assignedTo ||
        batch?.employeeId ||
        ''
    );

    staffSelect.innerHTML = ['<option value="">Select stage staff</option>']
        .concat(matchingEmployees.map(emp => {
            const empId = String(emp.employeeId || emp.id || '');
            const selected = empId === selectedId ? ' selected' : '';
            const deptLabel = emp.department ? ` (${emp.department})` : '';
            return `<option value="${empId}"${selected}>${emp.name || emp.fullName || emp.username || empId}${deptLabel}</option>`;
        }))
        .join('');

    if (hint) {
        hint.textContent = department
            ? `Showing staff assigned to the ${department} department for this stage.`
            : 'Showing all active staff because this stage does not have a mapped department yet.';
    }
}

function getNextProductionStageOption(serviceType, deliveryType, currentStage, actualsEntered, alreadyCompleted) {
    const pipeline = getPipelineStages(serviceType, deliveryType);
    if (!pipeline.length) return '';

    const postQC = ['Packaging', 'Ready for Pickup', 'Ready for Delivery', 'Completed'];
    const isDeliveryWorkflow = String(deliveryType || '').toLowerCase().includes('delivery');
    const currentIndex = pipeline.findIndex(stage => stage.key === currentStage);

    if (alreadyCompleted) {
        return 'Completed';
    }

    if (currentIndex === -1) {
        return pipeline[0]?.key || '';
    }

    const nextStage = pipeline[currentIndex + 1]?.key || pipeline[currentIndex]?.key || '';
    if (isDeliveryWorkflow && String(currentStage || '').trim().toLowerCase() === 'packaging') {
        return currentStage || 'Packaging';
    }
    if (!actualsEntered && (postQC.includes(nextStage) || isDeliveryTransitStage(nextStage))) {
        return pipeline[currentIndex]?.key || '';
    }

    return nextStage;
}

/**
 * Build <option> elements for the status dropdown.
 * Shared between the initial render and the delivery-change handler.
 */
function buildStatusOptions(serviceType, deliveryType, currentStatus, actualsEntered, alreadyCompleted) {
    const currentStage = currentStatus || '';
    const nextStage = getNextProductionStageOption(serviceType, deliveryType, currentStage, actualsEntered, alreadyCompleted);
    const options = [];

    if (currentStage) {
        options.push(`<option value="${currentStage}" selected>${currentStage}</option>`);
    }

    if (nextStage && nextStage !== currentStage) {
        options.push(`<option value="${nextStage}">${nextStage}</option>`);
    }

    if (!options.length && nextStage) {
        options.push(`<option value="${nextStage}" selected>${nextStage}</option>`);
    }

    return options.join('');
}

// Pipeline CSS injected once into the page head (called lazily from openProductionUpdateModal)
function injectProdPipelineStyles() {
    if (document.getElementById('prodPipelineStyles')) return;
    const style = document.createElement('style');
    style.id = 'prodPipelineStyles';
    style.textContent = `
        .prod-pipeline-wrap { margin-bottom: 18px; }
        .prod-pipeline-label-top { font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; letter-spacing: .06em; margin-bottom: 8px; }
        .prod-pipeline {
            display: flex; align-items: flex-start; gap: 0; overflow-x: auto; padding-bottom: 4px;
        }
        .prod-pipeline-step {
            display: flex; flex-direction: column; align-items: center;
            flex: 1; min-width: 58px; position: relative;
        }
        .prod-pipeline-step:not(:last-child)::after {
            content: ''; position: absolute; top: 14px;
            left: calc(50% + 13px); right: calc(-50% + 13px);
            height: 2px; background: #e5e9f0; z-index: 0;
        }
        .prod-pipeline-step.pipeline-done:not(:last-child)::after { background: #10b981; }
        .prod-pipeline-dot {
            width: 28px; height: 28px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 11px; font-weight: 700;
            border: 2px solid #e5e9f0; background: #fff; color: #9ca3af;
            z-index: 1; position: relative; transition: all .2s;
        }
        .prod-pipeline-step.pipeline-done .prod-pipeline-dot {
            background: #10b981; border-color: #10b981; color: #fff;
        }
        .prod-pipeline-step.pipeline-active .prod-pipeline-dot {
            background: #D4AF37; border-color: #D4AF37; color: #fff;
            box-shadow: 0 0 0 4px rgba(212,175,55,0.2);
        }
        .prod-pipeline-label {
            font-size: 10px; font-weight: 600; color: #9ca3af;
            margin-top: 5px; text-align: center; line-height: 1.2; white-space: nowrap;
        }
        .prod-pipeline-step.pipeline-done .prod-pipeline-label { color: #059669; }
        .prod-pipeline-step.pipeline-active .prod-pipeline-label { color: #B8941E; font-weight: 700; }
        .prod-section-divider {
            font-size: 11px; font-weight: 700; color: #9ca3af;
            text-transform: uppercase; letter-spacing: .06em;
            margin: 14px 0 10px; display: flex; align-items: center; gap: 8px;
        }
        .prod-section-divider::after { content: ''; flex: 1; height: 1px; background: #F0EBE3; }
        .prod-stage-note {
            border-radius: 8px; padding: 0.85rem 1.1rem;
            margin-bottom: 1.25rem; font-size: 12.5px;
            border-width: 1px; border-style: solid;
            display: flex; gap: 8px; align-items: flex-start;
        }
        .prod-stage-note svg { flex-shrink: 0; width: 15px; height: 15px; margin-top: 1px; }
        .prod-info-grid {
            display: grid; grid-template-columns: 1fr 1fr;
            border: 1px solid #F0EBE3; border-radius: 10px; overflow: hidden;
            margin-bottom: 16px;
        }
        .prod-info-cell {
            padding: 9px 14px; border-right: 1px solid #F0EBE3; border-bottom: 1px solid #F0EBE3;
        }
        .prod-info-cell:nth-child(2n) { border-right: none; }
        .prod-info-cell:nth-last-child(-n+2) { border-bottom: none; }
        .prod-info-lbl { font-size: 11px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 2px; }
        .prod-info-val { font-size: 13px; color: #1a202c; font-weight: 600; }
        .prod-info-val.green { color: #27AE60; }
        .prod-info-val.red   { color: #E74C3C; }

        /* Stage chips in table */
        .prod-stage-chip {
            display: inline-flex; align-items: center; gap: 4px;
            font-size: 11px; font-weight: 600;
            border-radius: 5px; padding: 3px 8px;
            border-width: 1px; border-style: solid; white-space: nowrap;
        }
    `;
    document.head.appendChild(style);
}

// Open the unified Update Production Status modal
async function openProductionUpdateModal(batchId) {
    injectProdPipelineStyles();

    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;

    const totalQty = parseInt(batch.quantity) || 0;
    const produced = parseInt(batch.producedQuantity) || 0;
    const passedQC = Math.max(0, produced);
    // Resolve due date — batch rarely stores it directly, check job order and order
    const linkedJO = getLinkedJobOrder(batchId);
    const linkedOrder = AppState.orders?.find(o =>
        o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef
    );
    const dueDate = batch.dueDate
        || batch.deliveryDate
        || linkedJO?.dueDate
        || linkedJO?.deliveryDate
        || linkedOrder?.dueDate
        || linkedOrder?.deliveryDate
        || linkedOrder?.deadline
        || '—';

    // Determine current pipeline key
    const pipelineKey = mapStatusToPipelineKey(batch);

    // ── Resolve service type (batch → linked job order → linked order → fallback) ──
    const resolvedServiceType = batch.serviceType
        || linkedJO?.serviceType
        || linkedOrder?.serviceType
        || 'Cutting and Sewing';

    const currentDelivery = batch.deliveryType || getBatchDeliveryType(batch.batchId) || 'For Pickup';

    // ── Pre-warm the pipeline cache from the DB ───────────────────────────────
    // This await populates _pipelineCache so the synchronous getPipelineStages()
    // calls that follow (buildProdPipeline, buildStatusOptions, etc.) pick up the
    // DB-sourced stages automatically.  Falls back to static arrays on error.
    await loadPipelineStages(resolvedServiceType, currentDelivery);

    // Determine status dropdown initial value using the service-type-aware pipeline.
    // Cache is already warm from the await above, so this reads the DB-sourced first stage.
    const firstStage = getFirstStageForService(resolvedServiceType, currentDelivery);
    let currentStatus = batch.currentStage || pipelineKey || firstStage;
    if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true) currentStatus = 'Completed';
    else if (batch.currentStage) currentStatus = batch.currentStage;
    else if (batch.status === 'completed' && batch.qcStatus === 'passed' && batch.deliveryType === 'For Pickup') currentStatus = 'Ready for Pickup';
    else if (batch.status === 'completed' && batch.qcStatus === 'passed') currentStatus = 'Ready for Delivery';
    else if (batch.status === 'completed') currentStatus = 'Completed';
    else if (batch.status === 'pending') currentStatus = firstStage;

    const stageNote = PROD_STAGE_NOTES[currentStatus] || PROD_STAGE_NOTES[firstStage] || PROD_STAGE_NOTES['Cutting'] || PROD_STAGE_NOTES['In Production'];

    const historyTimeline = renderProductionHistoryTimeline(batch, resolvedServiceType, currentDelivery);
    const stageMaterialsSection = renderProductionStageMaterialsSection(batch, currentStatus);

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'prodUpdateModal';
    modal.innerHTML = `
        <div class="modal-content modal-xlarge" style="max-width: 980px; width: min(980px, calc(100vw - 48px)); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.15);">
            <div class="modal-header" style="background: white; padding: 1.5rem 2rem; border-bottom: 1px solid #F0EBE3; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h2 style="font-size: 18px; font-weight: 700; color: #2c3639; margin: 0;">Update Production Status</h2>
                    <p style="margin: 3px 0 0; font-size: 12px; color: #90a4a8;">${batchId} · ${batch.clientName || '—'} · ${batch.garmentType || '—'}</p>
                </div>
                <button onclick="closeModal()" style="background: none; border: none; font-size: 22px; color: #90a4a8; cursor: pointer; line-height: 1; padding: 0;">&times;</button>
            </div>
            <div class="modal-body" style="padding: 1.5rem 2rem 0; background: white; max-height: calc(88vh - 132px); overflow-y: auto; overflow-x: hidden; flex: 1 1 auto; min-height: 0;">
                <div style="display:flex;gap:10px;border-bottom:1px solid #F0EBE3;padding-bottom:14px;margin-bottom:18px;">
                    <button id="prodUpdateTab_update" onclick="switchProdUpdateModalTab('update')" style="padding:9px 16px;border:none;border-radius:999px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;font-size:12px;font-weight:700;cursor:pointer;">Update Status</button>
                    <button id="prodUpdateTab_history" onclick="switchProdUpdateModalTab('history')" style="padding:9px 16px;border:1px solid #E8E4D9;border-radius:999px;background:white;color:#6B7280;font-size:12px;font-weight:700;cursor:pointer;">Production History</button>
                </div>

                <div id="prodUpdatePanel_update">
                <!-- Pipeline Tracker -->
                <div class="prod-pipeline-wrap">
                    <div class="prod-pipeline-label-top">Production Pipeline</div>
                    <div class="prod-pipeline" id="prodPipelineTrack">
                        ${buildProdPipeline(pipelineKey || currentStatus, currentDelivery, resolvedServiceType)}
                    </div>
                </div>

                <!-- Order Details Grid -->
                <div class="prod-section-divider">Order Details</div>
                <div class="prod-info-grid">
                    <div class="prod-info-cell"><div class="prod-info-lbl">Job #</div><div class="prod-info-val">${batchId}</div></div>
                    <div class="prod-info-cell"><div class="prod-info-lbl">Client</div><div class="prod-info-val">${batch.clientName || '—'}</div></div>
                    <div class="prod-info-cell"><div class="prod-info-lbl">Garment</div><div class="prod-info-val">${batch.garmentType || '—'}</div></div>
                    <div class="prod-info-cell"><div class="prod-info-lbl">Due Date</div><div class="prod-info-val">${dueDate}</div></div>
                    <div class="prod-info-cell"><div class="prod-info-lbl">Total Qty</div><div class="prod-info-val">${totalQty} pcs</div></div>
                    <div class="prod-info-cell"><div class="prod-info-lbl">Assigned</div><div class="prod-info-val">${batch.assignedToName || batch.assignedWorker || '—'}</div></div>
                </div>

                <!-- Update Fields -->
                <div class="prod-section-divider">Update Status</div>
                <!-- Hidden: carries service type so JS helpers can read it -->
                <input type="hidden" id="pu_batchId" value="${batchId}">
                <input type="hidden" id="pu_serviceType" value="${resolvedServiceType}">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; margin-bottom: 1.2rem;">
                    <div>
                        <label style="display: block; font-size: 12.5px; font-weight: 600; color: #576f72; margin-bottom: 0.5rem;">
                            Production Status
                            <span style="font-size: 10.5px; font-weight: 500; color: #9ca3af; margin-left: 4px;">(${resolvedServiceType})</span>
                        </label>
                        <select id="pu_status" onchange="onProdStatusSelChange()"
                            data-actuals-entered="${batch.materialsActualsSaved === 1 || batch.materialsActualsSaved === true}"
                            data-already-completed="${batch.status === 'completed'}"
                            data-current-stage="${currentStatus}"
                            style="width: 100%; padding: 0.6rem 0.85rem; border: 1.5px solid #E8E4D9; border-radius: 8px; font-size: 13px; font-family: inherit; outline: none; cursor: pointer; background: white;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                            ${buildStatusOptions(
        resolvedServiceType,
        currentDelivery,
        currentStatus,
        batch.materialsActualsSaved === 1 || batch.materialsActualsSaved === true,
        batch.status === 'completed'
    )}
                        </select>
                        ${!batch.materialsActualsSaved ? `<p style="margin: 4px 0 0; font-size: 11px; color: #d97706;">⚠ Packaging, Ready &amp; Completed unlock after entering actuals in QC.</p>` : ''}
                    </div>
                    <div>
                        <label style="display: block; font-size: 12.5px; font-weight: 600; color: #576f72; margin-bottom: 0.5rem;">Delivery Mode</label>
                        <select id="pu_delivery" onchange="onProdDeliveryChange()" style="width: 100%; padding: 0.6rem 0.85rem; border: 1.5px solid #E8E4D9; border-radius: 8px; font-size: 13px; font-family: inherit; outline: none; cursor: pointer; background: white;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                            <option value="For Pickup" ${currentDelivery === 'For Pickup' ? 'selected' : ''}>Pickup</option>
                            <option value="For Delivery" ${currentDelivery === 'For Delivery' ? 'selected' : ''}>Delivery</option>
                        </select>
                    </div>
                </div>
                <div style="margin-bottom: 1.25rem;">
                    <label style="display: block; font-size: 12.5px; font-weight: 600; color: #576f72; margin-bottom: 0.5rem;">Stage Staff Assignment</label>
                    <select id="pu_stageStaff" style="width: 100%; padding: 0.6rem 0.85rem; border: 1.5px solid #E8E4D9; border-radius: 8px; font-size: 13px; font-family: inherit; outline: none; cursor: pointer; background: white;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'"></select>
                    <p id="pu_stageStaffHint" style="margin: 6px 0 0; font-size: 11px; color: #9CA3AF;">Assign the staff member handling the selected stage.</p>
                </div>
                <div id="prodStageMaterialsSection">${stageMaterialsSection}</div>

                <!-- Stage-specific contextual note -->
                <div class="prod-stage-note" id="prodStageNote" style="background:${stageNote.bg}; border-color:${stageNote.border}; color:${stageNote.color};">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    <span>${stageNote.text}</span>
                </div>

                <!-- Actions -->
                <div class="modal-action-group" style="display: flex; justify-content: flex-end; gap: 0.75rem;">
                    <button onclick="closeModal()" style="padding: 0.6rem 1.3rem; border: 1.5px solid #E8E4D9; background: white; color: #576f72; border-radius: 8px; cursor: pointer; font-size: 13.5px; font-weight: 600; transition: all 0.2s;" onmouseover="this.style.borderColor='#D4AF37'" onmouseout="this.style.borderColor='#E8E4D9'">Cancel</button>
                    <button onclick="saveProductionUpdate('${batchId}')" style="padding: 0.6rem 1.5rem; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 13.5px; font-weight: 600; box-shadow: 0 4px 12px rgba(212,175,55,0.3); transition: all 0.2s;" onmouseover="this.style.transform='translateY(-1px)'" onmouseout="this.style.transform='none'">Save Changes</button>
                </div>
                </div>

                <div id="prodUpdatePanel_history" style="display:none;">
                    <div class="prod-section-divider">Production History</div>
                    <div id="prodHistoryTimeline">${historyTimeline}</div>
                </div>
            </div>
            <div class="modal-footer"></div>
        </div>
    `;

    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = '';
    if (typeof normalizeModalLayout === 'function') {
        try { normalizeModalLayout(modal); } catch (err) { console.warn('normalizeModalLayout failed:', err); }
    }
    modalContainer.appendChild(modal);
    toggleProductionStageMaterialsEmpty();
    if (typeof refreshProductionStageStaffOptions === 'function') refreshProductionStageStaffOptions(batch);
}

// Live update of passedQC display in the modal
function updatePassedQCDisplay(totalQty) {
    // just a helper for future use; QC display shows on save confirmation
}

function switchProdUpdateModalTab(tab) {
    const updatePanel = document.getElementById('prodUpdatePanel_update');
    const historyPanel = document.getElementById('prodUpdatePanel_history');
    const updateBtn = document.getElementById('prodUpdateTab_update');
    const historyBtn = document.getElementById('prodUpdateTab_history');
    if (!updatePanel || !historyPanel || !updateBtn || !historyBtn) return;

    const activeBtn = 'padding:9px 16px;border:none;border-radius:999px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;font-size:12px;font-weight:700;cursor:pointer;';
    const inactiveBtn = 'padding:9px 16px;border:1px solid #E8E4D9;border-radius:999px;background:white;color:#6B7280;font-size:12px;font-weight:700;cursor:pointer;';

    if (tab === 'history') {
        updatePanel.style.display = 'none';
        historyPanel.style.display = '';
        updateBtn.style.cssText = inactiveBtn;
        historyBtn.style.cssText = activeBtn;
    } else {
        updatePanel.style.display = '';
        historyPanel.style.display = 'none';
        updateBtn.style.cssText = activeBtn;
        historyBtn.style.cssText = inactiveBtn;
    }
}

function renderProductionHistoryTimeline(batch, serviceType, deliveryType) {
    const stages = getPipelineStages(serviceType, deliveryType);
    const history = Array.isArray(batch.stageHistory) ? batch.stageHistory : [];
    const currentStage = mapStatusToPipelineKey(batch);

    if (!stages.length) {
        return '<div style="padding:1rem;border:1px solid #F0EBE3;border-radius:12px;color:#9CA3AF;font-size:13px;">No production pipeline history is available for this batch yet.</div>';
    }

    return `
        <div style="display:flex;flex-direction:column;gap:14px;">
            ${stages.map((stage, index) => renderProductionHistoryStage(batch, stage.key, index, stages.length, history, currentStage)).join('')}
        </div>
    `;
}

function renderProductionHistoryStage(batch, stageName, index, totalStages, history, currentStage) {
    const entries = history.filter(entry => entry.stage === stageName);
    const fallbackCurrent = !entries.length && currentStage === stageName ? {
        assignedToName: batch.assignedToName || batch.assignedWorker || '',
        assignedWorker: batch.assignedWorker || '',
        startedAt: batch.lastUpdated || batch.createdAt || null,
        finishedAt: null,
        materialsUsed: []
    } : null;
    const latest = entries.length ? entries[entries.length - 1] : fallbackCurrent;
    const isDone = !!(latest && latest.finishedAt);
    const isCurrent = !isDone && (currentStage === stageName || (latest && latest.startedAt));
    const dotColor = isDone ? '#16A34A' : isCurrent ? '#D4AF37' : '#CBD5E1';
    const lineColor = isDone ? '#16A34A' : '#E5E7EB';
    const assigned = latest?.assignedToName || latest?.assignedWorker || 'Unassigned';
    const started = latest?.startedAt ? formatProductionHistoryTime(latest.startedAt) : 'Not started';
    const finished = latest?.finishedAt ? formatProductionHistoryTime(latest.finishedAt) : (isCurrent ? 'In progress' : 'Pending');
    const materialsUsed = Array.isArray(latest?.materialsUsed) ? latest.materialsUsed.filter(item => (parseFloat(item.qtyUsed || item.actualUsed || 0) || 0) > 0) : [];
    const materialsHtml = materialsUsed.length
        ? `
            <div style="margin-top:12px;padding-top:12px;border-top:1px solid #F3F4F6;">
                <div style="color:#9CA3AF;text-transform:uppercase;font-size:10px;font-weight:700;letter-spacing:.7px;margin-bottom:8px;">Materials Logged</div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                    ${materialsUsed.map(item => `
                        <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;">
                            <span style="color:#374151;font-weight:600;">${escapeProductionHtml(item.name || 'Material')}</span>
                            <span style="color:#6B7280;">${parseFloat(item.qtyUsed || item.actualUsed || 0) || 0} ${escapeProductionHtml(item.unit || 'pcs')}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `
        : '';

    return `
        <div style="display:grid;grid-template-columns:32px 1fr;gap:14px;align-items:start;">
            <div style="display:flex;flex-direction:column;align-items:center;height:100%;">
                <div style="width:14px;height:14px;border-radius:999px;background:${dotColor};box-shadow:0 0 0 4px rgba(212,175,55,0.12);margin-top:6px;"></div>
                ${index < totalStages - 1 ? `<div style="width:2px;flex:1;min-height:54px;background:${lineColor};margin-top:6px;"></div>` : ''}
            </div>
            <div style="border:1px solid #F0EBE3;border-radius:14px;padding:14px 16px;background:${isCurrent ? '#FFFBEA' : '#FFFFFF'};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;">
                    <div style="font-size:14px;font-weight:700;color:#1A2332;">${stageName}</div>
                    <span style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${isDone ? '#DCFCE7' : isCurrent ? '#FEF3C7' : '#F3F4F6'};color:${isDone ? '#166534' : isCurrent ? '#92400E' : '#6B7280'};">
                        ${isDone ? 'Finished' : isCurrent ? 'Current' : 'Pending'}
                    </span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;font-size:12px;">
                    <div>
                        <div style="color:#9CA3AF;text-transform:uppercase;font-size:10px;font-weight:700;letter-spacing:.7px;">Assigned Staff</div>
                        <div style="margin-top:3px;color:#374151;font-weight:600;">${assigned}</div>
                    </div>
                    <div>
                        <div style="color:#9CA3AF;text-transform:uppercase;font-size:10px;font-weight:700;letter-spacing:.7px;">Started</div>
                        <div style="margin-top:3px;color:#374151;font-weight:600;">${started}</div>
                    </div>
                    <div>
                        <div style="color:#9CA3AF;text-transform:uppercase;font-size:10px;font-weight:700;letter-spacing:.7px;">Finished</div>
                        <div style="margin-top:3px;color:#374151;font-weight:600;">${finished}</div>
                    </div>
                </div>
                ${materialsHtml}
            </div>
        </div>
    `;
}

function formatProductionHistoryTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

function escapeProductionHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getProductionMaterialCatalog(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    const jobOrder = getLinkedJobOrder(batchId);
    const aggregatedStageMaterials = batch ? Array.from(getAggregatedProductionStageMaterials(batch).values()) : [];
    const inventoryItems = (AppState.inventoryManagementItems || []).map(item => ({
        sku: item.sku || '',
        id: item.id || item.sku || item.name || '',
        name: item.name || item.materialName || 'Unnamed Material',
        category: item.category || item.type || '',
        color: item.color || '',
        unit: item.unit || 'pcs',
        supplier: item.supplier || item.supplierName || '',
        qty: parseFloat(item.quantity ?? item.qty ?? 0) || 0,
        unitPrice: parseFloat(item.unitPrice || item.unit_price || 0) || 0,
        status: item.status || 'Available'
    }));

    let materials = [];
    if (jobOrder && Array.isArray(jobOrder.materials) && jobOrder.materials.length > 0) {
        materials = jobOrder.materials;
    } else if (Array.isArray(batch?.materials) && batch.materials.length > 0) {
        materials = batch.materials;
    } else {
        const fabrics = (batch?.fabrics || []).map(f => ({
            name: f.name || f.sku || 'Fabric',
            category: 'Fabric',
            color: f.color || '',
            unit: 'yards',
            supplier: f.supplier || '',
            qty: f.quantity || 0,
            unitPrice: f.unitPrice || 0,
            sku: f.sku || ''
        }));
        const accessories = (batch?.accessories || []).map(a => ({
            name: a.name || a.sku || 'Accessory',
            category: 'Accessory',
            color: '',
            unit: 'pcs',
            supplier: a.supplier || '',
            qty: a.quantity || 0,
            unitPrice: a.unitPrice || 0,
            sku: a.sku || ''
        }));
        materials = [...fabrics, ...accessories];
    }

    const catalog = [...materials, ...aggregatedStageMaterials, ...inventoryItems];
    const deduped = new Map();

    catalog.forEach((material, index) => {
        const normalized = {
            id: String(material.sku || material.materialId || material.id || material.name || `material-${index}`),
            sku: material.sku || '',
            name: material.name || material.materialName || 'Unnamed Material',
            category: material.category || '',
            color: material.color || '',
            unit: material.unit || 'pcs',
            supplier: material.supplier || material.supplierName || '',
            qty: parseFloat(material.qty ?? material.quantity ?? material.plannedQty ?? 0) || 0,
            unitPrice: parseFloat(material.unitPrice || material.unit_price || 0) || 0,
            status: material.status || 'Available'
        };
        const key = String(normalized.sku || normalized.id || normalized.name).toLowerCase();
        if (!key) return;

        if (!deduped.has(key)) {
            deduped.set(key, normalized);
            return;
        }

        const existing = deduped.get(key);
        deduped.set(key, {
            ...existing,
            category: existing.category || normalized.category,
            color: existing.color || normalized.color,
            unit: existing.unit || normalized.unit,
            supplier: existing.supplier || normalized.supplier,
            qty: existing.qty || normalized.qty,
            unitPrice: existing.unitPrice || normalized.unitPrice,
            status: existing.status || normalized.status
        });
    });

    return Array.from(deduped.values());
}

function getProductionStageHistoryEntry(batch, stageName) {
    const history = Array.isArray(batch?.stageHistory) ? batch.stageHistory : [];
    for (let i = history.length - 1; i >= 0; i--) {
        if (history[i]?.stage === stageName) return history[i];
    }
    return null;
}

function buildProductionStageMaterialOptions(batchId, selectedId = '') {
    const catalog = getProductionMaterialCatalog(batchId);
    const options = catalog.map(material => `
        <option value="${escapeProductionHtml(material.id)}" ${String(material.id) === String(selectedId) ? 'selected' : ''}
            data-name="${escapeProductionHtml(material.name)}"
            data-unit="${escapeProductionHtml(material.unit)}"
            data-unit-price="${material.unitPrice}"
            data-category="${escapeProductionHtml(material.category)}"
            data-color="${escapeProductionHtml(material.color)}"
            data-sku="${escapeProductionHtml(material.sku)}"
            data-status="${escapeProductionHtml(material.status)}">
            ${escapeProductionHtml(material.name)}${material.category ? ` (${escapeProductionHtml(material.category)})` : ''}
        </option>
    `).join('');

    return `<option value="">Select material...</option>${options}`;
}

function renderProductionStageMaterialRow(batchId, rowId, material = {}) {
    const qtyUsed = material.qtyUsed ?? material.actualUsed ?? '';
    const unitPrice = parseFloat(material.unitPrice || 0) || 0;

    return `
        <div class="prod-stage-material-row" id="${rowId}" style="display:grid;grid-template-columns:minmax(150px,2.1fr) minmax(80px,.7fr) minmax(95px,.8fr) minmax(300px,1.8fr) 36px;gap:8px;align-items:center;padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;background:#fff;">
            <select class="prodStageMat-select" onchange="onProductionStageMaterialSelect(this)" style="padding:8px 10px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;font-family:inherit;background:white;min-width:0;">
                ${buildProductionStageMaterialOptions(batchId, material.materialId || material.id || material.sku || material.name || '')}
            </select>
            <input type="text" class="prodStageMat-unit" value="${escapeProductionHtml(material.unit || '')}" placeholder="Unit" readonly style="padding:8px 10px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;background:#F9FAFB;min-width:0;">
            <input type="text" class="prodStageMat-price" value="${unitPrice > 0 ? unitPrice.toFixed(2) : ''}" placeholder="Price" readonly style="padding:8px 10px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;background:#F9FAFB;text-align:right;min-width:0;">
            <div style="display:grid;grid-template-columns:minmax(90px,.7fr) minmax(180px,1.3fr);gap:8px;min-width:0;">
                <input type="number" class="prodStageMat-qty" value="${qtyUsed}" min="0" step="0.01" placeholder="Qty used" style="padding:8px 10px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;min-width:0;">
                <input type="text" class="prodStageMat-remarks" value="${escapeProductionHtml(material.remarks || '')}" placeholder="Remarks" style="padding:8px 10px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;width:100%;min-width:0;box-sizing:border-box;">
            </div>
            <button type="button" onclick="this.closest('.prod-stage-material-row').remove(); toggleProductionStageMaterialsEmpty();" style="width:36px;height:36px;border:none;border-radius:8px;background:#FEE2E2;color:#DC2626;cursor:pointer;font-size:16px;font-weight:700;">&times;</button>
        </div>
    `;
}

function renderProductionStageMaterialsSection(batch, stageName) {
    const normalizedStage = String(stageName || '').toLowerCase();
    const isQCStage = normalizedStage.includes('quality');
    const isLockedStage =
        !isQCStage && (
            normalizedStage.includes('packag') ||
            normalizedStage.includes('pickup') ||
            normalizedStage.includes('delivery') ||
            normalizedStage.includes('deliver') ||
            normalizedStage.includes('ship') ||
            normalizedStage.includes('transit') ||
            normalizedStage.includes('complete')
        );

    if (isLockedStage) {
        return '';
    }

    if (isQCStage && batch.materialsActualsSaved) {
        return `
            <div class="prod-section-divider">QC Materials Confirmed</div>
            <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:18px 20px;color:#166534;font-size:13px;">
                Quality Control has already confirmed material actuals for this batch. Previously logged production materials are no longer pending review.
            </div>
        `;
    }

    const previouslyLoggedMaterials = Array.from(getAggregatedProductionStageMaterials(batch).values());
    const previousMaterialsHtml = previouslyLoggedMaterials.length
        ? `
        <div style="background:#F8FAFC;border:1px solid #DBEAFE;border-radius:12px;padding:14px 16px;margin-bottom:12px;">
            <div style="font-size:13px;font-weight:700;color:#1D4ED8;margin-bottom:8px;">Previously logged materials</div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">These materials were added in earlier stages and are already saved for QC review.</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
                ${previouslyLoggedMaterials.map(material => `
                    <div style="display:grid;grid-template-columns:minmax(150px,2fr) minmax(90px,.8fr) minmax(110px,.9fr) minmax(170px,1.4fr) 36px;gap:8px;align-items:center;padding:10px 12px;border:1px solid #E2E8F0;border-radius:10px;background:white;">
                        <div>
                            <div style="font-size:12px;font-weight:700;color:#0F172A;">${escapeProductionHtml(material.name || 'Unnamed Material')}</div>
                            <div style="font-size:11px;color:#64748B;">${escapeProductionHtml(material.sku || '')}</div>
                        </div>
                        <div style="font-size:12px;color:#334155;">${escapeProductionHtml(material.unit || 'pcs')}</div>
                        <div style="font-size:12px;color:#334155;">${(parseFloat(material.qtyUsed || 0) || 0).toFixed(2)}</div>
                        <div style="font-size:11px;color:#64748B;">${escapeProductionHtml((material.stages || []).join(', ') || 'Previous stage')}</div>
                        <button type="button" title="Remove logged material" onclick="removeLoggedProductionMaterial('${batch.batchId}','${escapeProductionHtml(String(material.sku || material.materialId || material.name || '').toLowerCase())}')" style="width:36px;height:36px;border:none;border-radius:8px;background:#FEE2E2;color:#DC2626;cursor:pointer;font-size:16px;font-weight:700;">&times;</button>
                    </div>
                `).join('')}
            </div>
        </div>`
        : '';

    if (isQCStage) {
        return `
            <div class="prod-section-divider">QC Material Review</div>
            <div style="background:#F8FAFC;border:1px solid #DBEAFE;border-radius:12px;padding:14px 16px;margin-bottom:12px;">
                <div style="font-size:13px;font-weight:700;color:#1D4ED8;margin-bottom:8px;">Production materials review</div>
                <div style="font-size:12px;color:#475569;margin-bottom:12px;">Materials added during previous production updates are shown here for Quality Control confirmation. QC will verify them and deduct inventory from the server.</div>
                ${previousMaterialsHtml || `<div style="padding:12px;border:1px dashed #CBD5E1;border-radius:10px;color:#64748B;font-size:12px;">No production materials have been logged yet. Open QC actuals to review planned usage and inventory reconciliation.</div>`}
                <div style="display:flex;justify-content:flex-end;margin-top:14px;gap:10px;">
                    <button type="button" onclick="openQCInspectionModal('${batch.batchId}')" style="padding:10px 16px;border:none;border-radius:8px;background:#4338CA;color:white;font-size:12px;font-weight:700;cursor:pointer;">Review QC Materials</button>
                </div>
            </div>
        `;
    }

    // Current stage starts with a clean input row. Earlier stage logs are shown
    // above as read-only history and still roll up into QC actuals.
    const initialRows = renderProductionStageMaterialRow(batch.batchId, `prodStageMat_${Date.now()}_0`);

    return `
        <div class="prod-section-divider">Stage Materials Used</div>
        <div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:14px 16px;margin-bottom:1rem;">
            <div style="font-size:13px;font-weight:700;color:#92400E;margin-bottom:4px;">Log materials used in this stage</div>
            <div style="font-size:12px;color:#B45309;">Production staff can record stage-by-stage material usage here. Quality Control will review and finalize the combined actuals before inventory deduction and billing updates.</div>
        </div>
        ${previousMaterialsHtml}
        <div style="display:grid;grid-template-columns:minmax(150px,2.1fr) minmax(80px,.7fr) minmax(95px,.8fr) minmax(300px,1.8fr) 36px;gap:8px;padding:0 12px 6px;color:#9CA3AF;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;">
            <div>Material</div>
            <div>Unit</div>
            <div>Unit Price</div>
            <div>Qty Used / Remarks</div>
            <div></div>
        </div>
        <div id="prodStageMaterialsList" style="display:flex;flex-direction:column;gap:10px;">${initialRows}</div>
        <div id="prodStageMaterialsEmpty" style="display:none;margin-top:10px;padding:12px;border:1px dashed #D1D5DB;border-radius:10px;color:#9CA3AF;font-size:12px;text-align:center;">No stage materials added yet.</div>
        <div style="display:flex;justify-content:flex-start;margin-top:12px;">
            <button type="button" onclick="addProductionStageMaterialRow('${batch.batchId}')" style="padding:8px 14px;border:1px solid #E5E7EB;border-radius:8px;background:white;color:#1F2937;font-size:12px;font-weight:700;cursor:pointer;">+ Add Material</button>
        </div>
    `;
}

function addProductionStageMaterialRow(batchId, material = null) {
    const list = document.getElementById('prodStageMaterialsList');
    if (!list) return;
    const rowId = `prodStageMat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    list.insertAdjacentHTML('beforeend', renderProductionStageMaterialRow(batchId, rowId, material || {}));
    toggleProductionStageMaterialsEmpty();
}

function toggleProductionStageMaterialsEmpty() {
    const list = document.getElementById('prodStageMaterialsList');
    const empty = document.getElementById('prodStageMaterialsEmpty');
    if (!list || !empty) return;
    empty.style.display = list.children.length ? 'none' : 'block';
}

function onProductionStageMaterialSelect(selectEl) {
    const row = selectEl.closest('.prod-stage-material-row');
    if (!row) return;
    const option = selectEl.options[selectEl.selectedIndex];
    row.querySelector('.prodStageMat-unit').value = option?.getAttribute('data-unit') || '';
    const price = parseFloat(option?.getAttribute('data-unit-price') || 0) || 0;
    row.querySelector('.prodStageMat-price').value = price > 0 ? price.toFixed(2) : '';
}

function refreshProductionStageMaterialsSection() {
    const batchId = document.getElementById('pu_batchId')?.value;
    const stageName = document.getElementById('pu_status')?.value;
    const host = document.getElementById('prodStageMaterialsSection');
    if (!batchId || !stageName || !host) return;
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;
    host.innerHTML = renderProductionStageMaterialsSection(batch, stageName);
    toggleProductionStageMaterialsEmpty();
}

function collectProductionStageMaterials(batchId) {
    const list = document.getElementById('prodStageMaterialsList');
    if (!list) return [];

    const catalog = getProductionMaterialCatalog(batchId);
    const materials = [];

    list.querySelectorAll('.prod-stage-material-row').forEach(row => {
        const select = row.querySelector('.prodStageMat-select');
        const qtyInput = row.querySelector('.prodStageMat-qty');
        const remarksInput = row.querySelector('.prodStageMat-remarks');
        const selectedId = select?.value || '';
        const qtyUsed = parseFloat(qtyInput?.value || 0) || 0;
        const remarks = (remarksInput?.value || '').trim();

        if (!selectedId || qtyUsed <= 0) return;

        const matched = catalog.find(item => String(item.id) === String(selectedId))
            || catalog.find(item => String(item.sku) === String(selectedId))
            || catalog.find(item => String(item.name) === String(selectedId));
        if (!matched) return;

        materials.push({
            materialId: matched.id,
            sku: matched.sku || '',
            name: matched.name || '',
            category: matched.category || '',
            color: matched.color || '',
            unit: matched.unit || 'pcs',
            status: matched.status || 'Available',
            unitPrice: matched.unitPrice || 0,
            plannedQty: matched.qty || 0,
            qtyUsed,
            remarks
        });
    });

    return materials;
}

function getAggregatedProductionStageMaterials(batch) {
    const history = Array.isArray(batch?.stageHistory) ? batch.stageHistory : [];
    const aggregated = new Map();

    history.forEach(entry => {
        const stageName = entry?.stage || '';
        const materials = Array.isArray(entry?.materialsUsed) ? entry.materialsUsed : [];
        materials.forEach(material => {
            const key = String(material.sku || material.materialId || material.name || '').toLowerCase();
            if (!key) return;

            const existing = aggregated.get(key) || {
                sku: material.sku || '',
                materialId: material.materialId || '',
                name: material.name || '',
                unit: material.unit || 'pcs',
                unitPrice: parseFloat(material.unitPrice || 0) || 0,
                qtyUsed: 0,
                stages: []
            };

            existing.qtyUsed += parseFloat(material.qtyUsed || material.actualUsed || 0) || 0;
            if (stageName && !existing.stages.includes(stageName)) existing.stages.push(stageName);
            aggregated.set(key, existing);
        });
    });

    return aggregated;
}

function getQCActualMaterials(batch) {
    if (!batch) return [];

    const jobOrder = getLinkedJobOrder(batch.batchId);
    let materials = [];

    if (jobOrder && Array.isArray(jobOrder.materials) && jobOrder.materials.length > 0) {
        materials = jobOrder.materials;
    } else if (Array.isArray(batch.materials) && batch.materials.length > 0) {
        materials = batch.materials;
    } else {
        const fabrics = (batch.fabrics || []).map(f => ({
            name: f.name || f.sku || 'Fabric',
            category: 'Fabric',
            color: f.color || '—',
            unit: 'yards',
            supplier: f.supplier || '—',
            qty: f.quantity || 0,
            unitPrice: f.unitPrice || 0,
            sku: f.sku || ''
        }));
        const accessories = (batch.accessories || []).map(a => ({
            name: a.name || a.sku || 'Accessory',
            category: 'Accessory',
            color: '—',
            unit: 'pcs',
            supplier: a.supplier || '—',
            qty: a.quantity || 0,
            unitPrice: a.unitPrice || 0,
            sku: a.sku || ''
        }));
        materials = [...fabrics, ...accessories];
    }

    const stageMaterialDrafts = getAggregatedProductionStageMaterials(batch);
    const materialMap = new Map(
        materials.map((material, index) => {
            const key = String(material.sku || material.id || material.materialId || material.name || material.materialName || `material-${index}`).toLowerCase();
            return [key, material];
        })
    );

    stageMaterialDrafts.forEach((draft, key) => {
        const existing = materialMap.get(key);
        if (existing) {
            materialMap.set(key, {
                ...existing,
                actualUsed: draft.qtyUsed,
                stageDraftStages: Array.from(new Set([...(existing.stageDraftStages || []), ...(draft.stages || [])])),
                qty: existing.qty || existing.quantity || existing.plannedQty || draft.qtyUsed || 0
            });
            return;
        }

        materialMap.set(key, {
            materialId: draft.materialId || draft.sku || draft.name || draft.materialName || '',
            sku: draft.sku || '',
            name: draft.name || draft.materialName || 'Unnamed Material',
            category: draft.category || '',
            color: draft.color || '',
            unit: draft.unit || 'pcs',
            supplier: draft.supplier || '',
            qty: draft.qty || draft.quantity || draft.plannedQty || draft.qtyUsed || 0,
            unitPrice: draft.unitPrice || 0,
            status: 'Available',
            actualUsed: draft.qtyUsed,
            stageDraftStages: draft.stages || []
        });
    });

    return Array.from(materialMap.values());
}

// QC actuals must only review materials logged from production updates.
// Job-order ordering estimates should never appear in this list.
function getQCActualMaterials(batch) {
    if (!batch) return [];

    const stageMaterialDrafts = getAggregatedProductionStageMaterials(batch);
    const materialMap = new Map();

    stageMaterialDrafts.forEach((draft, key) => {
        materialMap.set(key, {
            materialId: draft.materialId || draft.sku || draft.name || draft.materialName || '',
            sku: draft.sku || '',
            name: draft.name || draft.materialName || 'Unnamed Material',
            category: draft.category || '',
            color: draft.color || '',
            unit: draft.unit || 'pcs',
            supplier: draft.supplier || '',
            qty: draft.qty || draft.quantity || draft.plannedQty || draft.qtyUsed || 0,
            unitPrice: draft.unitPrice || 0,
            status: 'Available',
            actualUsed: draft.qtyUsed,
            stageDraftStages: draft.stages || []
        });
    });

    return Array.from(materialMap.values());
}

async function removeLoggedProductionMaterial(batchId, materialKey) {
    const batch = (AppState.productions || []).find(p => p.batchId === batchId);
    if (!batch) return;

    const normalizedKey = String(materialKey || '').toLowerCase();
    if (!normalizedKey) return;

    let removed = false;
    const history = Array.isArray(batch.stageHistory) ? batch.stageHistory : [];

    history.forEach(entry => {
        if (!Array.isArray(entry?.materialsUsed)) return;
        entry.materialsUsed = entry.materialsUsed.filter(material => {
            const currentKey = String(material.sku || material.materialId || material.name || '').toLowerCase();
            const keep = currentKey !== normalizedKey;
            if (!keep) removed = true;
            return keep;
        });
    });

    if (!removed) {
        showNotification('Material not found in previous stage logs.', 'warning');
        return;
    }

    await saveItem('productions', batch);
    refreshProductionStageMaterialsSection();
    showNotification('Previously logged material removed.', 'success');
}

function updateBatchStageHistory(batch, previousStage, nextStage, assignedStaffId, assignedStaffName) {
    const nowIso = new Date().toISOString();
    const history = Array.isArray(batch.stageHistory) ? [...batch.stageHistory] : [];

    const closeStage = stageName => {
        if (!stageName) return;
        for (let i = history.length - 1; i >= 0; i--) {
            if (history[i].stage === stageName && !history[i].finishedAt) {
                history[i].finishedAt = nowIso;
                break;
            }
        }
    };

    const findOpenStage = stageName => {
        for (let i = history.length - 1; i >= 0; i--) {
            if (history[i].stage === stageName && !history[i].finishedAt) return history[i];
        }
        return null;
    };

    if (previousStage && previousStage !== nextStage) {
        closeStage(previousStage);
    }

    let currentEntry = findOpenStage(nextStage);
    if (!currentEntry) {
        currentEntry = {
            stage: nextStage,
            startedAt: nowIso,
            finishedAt: ['Completed'].includes(nextStage) ? nowIso : null,
            assignedTo: assignedStaffId || batch.assignedTo || '',
            assignedToName: assignedStaffName || batch.assignedToName || batch.assignedWorker || ''
        };
        history.push(currentEntry);
    } else {
        currentEntry.assignedTo = assignedStaffId || currentEntry.assignedTo || batch.assignedTo || '';
        currentEntry.assignedToName = assignedStaffName || currentEntry.assignedToName || batch.assignedToName || batch.assignedWorker || '';
        if (nextStage === 'Completed' && !currentEntry.finishedAt) currentEntry.finishedAt = nowIso;
    }

    if (!previousStage && history.length === 1 && !history[0].startedAt) {
        history[0].startedAt = nowIso;
    }

    batch.stageHistory = history;
    return currentEntry;
}

// Save production update from the unified modal
async function saveProductionUpdate(batchId) {
    showLoading('Saving production update...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }

        const newStatus = document.getElementById('pu_status')?.value;
        const newDelivery = document.getElementById('pu_delivery')?.value;
        const newProduced = Math.max(parseInt(batch.producedQuantity) || 0, parseInt(batch.quantity) || 0);
        const selectedStageStaffId = document.getElementById('pu_stageStaff')?.value || '';
        const totalQty = parseInt(batch.quantity) || 0;
        const previousStage = mapStatusToPipelineKey(batch);
        const stageMaterialsUsed = collectProductionStageMaterials(batchId);
        const effectiveDeliveryType = String(newDelivery || batch.deliveryType || '').toLowerCase();
        const resolveBillingJobOrder = () => {
            const toStr = v => (v === null || v === undefined) ? '' : String(v);
            return (AppState.jobOrders || []).find(j =>
                toStr(j.id) === toStr(batch.jobOrderId) ||
                toStr(j.jobId) === toStr(batch.jobOrderId) ||
                toStr(j.jobId) === toStr(batch.jobOrderRef) ||
                toStr(j.id) === toStr(batch.jobOrderRef) ||
                toStr(j.jobId) === toStr(batch.orderRef) ||
                toStr(j.id) === toStr(batch.orderRef)
            ) || null;
        };
        const paymentStatusForBatch = (() => {
            const jobOrder = resolveBillingJobOrder();
            if (jobOrder && typeof getBillingPaymentStatus === 'function') {
                return getBillingPaymentStatus(jobOrder);
            }
            const deliveryOrderRef = batch.orderRef || batch.jobOrderRef || '';
            const relatedOrder = (AppState.orders || []).find(o =>
                String(o.orderId || '') === String(deliveryOrderRef) ||
                String(o.jobOrderRef || '') === String(deliveryOrderRef) ||
                String(o.jobOrderId || '') === String(deliveryOrderRef)
            ) || null;
            if (typeof getDeliveryPaymentStatus === 'function') {
                const fallbackStatus = getDeliveryPaymentStatus(deliveryOrderRef, relatedOrder);
                if (fallbackStatus !== 'unknown') return fallbackStatus;
            }
            if (!jobOrder) return 'unknown';
            const billings = AppState.billings || [];
            const invs = billings.filter(b => b.type !== 'production_receipt' && (
                String(b.jobOrderRef || '') === String(jobOrder.id || '') ||
                String(b.jobOrderRef || '') === String(jobOrder.jobId || '') ||
                String(b.orderRef || '') === String(jobOrder.id || '') ||
                String(b.orderRef || '') === String(jobOrder.jobId || '')
            ));
            if (!invs.length) return 'unpaid';
            const total = parseFloat(jobOrder.totalSellingPrice || jobOrder.quotedAmount || jobOrder.amount || 0) || 0;
            const paid = invs.reduce((sum, inv) => sum + (parseFloat(inv.amountPaid) || 0), 0);
            if (paid <= 0) return 'unpaid';
            if (total > 0 && paid >= total) return 'paid';
            return 'partial';
        })();

        if (effectiveDeliveryType.includes('delivery') && (isDeliveryTransitStage(newStatus) || isCompletedStage(newStatus))) {
            hideLoading();
            showMessage('Use Delivery Module', 'Delivery orders move to the Delivery module after Packaging. Update dispatch and completion there.', 'info');
            return;
        }

        if (isDeliveryTransitStage(newStatus) && effectiveDeliveryType.includes('delivery') && paymentStatusForBatch !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Delivery orders can only be updated to Out for Delivery once the billing is fully paid.', 'warning');
            return;
        }

        if (isCompletedStage(newStatus) && effectiveDeliveryType.includes('pickup') && paymentStatusForBatch !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Pickup orders can only be marked as Completed once the billing is fully paid.', 'warning');
            return;
        }

        // Update batch fields
        batch.producedQuantity = totalQty > 0 ? Math.min(newProduced, totalQty) : newProduced;
        batch.deliveryType = newDelivery;
        batch.lastUpdated = new Date().toLocaleDateString();

        let selectedStageStaffName = '';
        if (selectedStageStaffId) {
            const selectedStageStaff = (AppState.employees || []).find(emp =>
                String(emp.employeeId || emp.id || '') === String(selectedStageStaffId)
            );
            if (selectedStageStaff) {
                const selectedName = selectedStageStaff.name || selectedStageStaff.fullName || selectedStageStaff.username || selectedStageStaffId;
                selectedStageStaffName = selectedName;
                batch.assignedTo = selectedStageStaffId;
                batch.assignedToName = selectedName;
                batch.assignedWorker = selectedName;
                if (newStatus === 'Quality Control' || newStatus === 'Quality Check') {
                    batch.assignedInspector = selectedName;
                }
            }
        }

        // ── Map production status to internal fields ────────────────────────────
        // Terminal stages (Ready / Completed) are the same for all service types.
        // Non-terminal stages simply set currentStage = newStatus and calculate
        // progress based on position within the service-type pipeline.
        if (isPickupReadyStage(newStatus)) {
            batch.status = 'completed';
            batch.currentStage = newStatus;
            batch.deliveryType = 'For Pickup';
            batch.progress = 100;
            batch.qcStatus = 'passed';
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        } else if (isDeliveryTransitStage(newStatus)) {
            batch.status = 'completed';
            batch.currentStage = newStatus;
            batch.deliveryType = 'For Delivery';
            batch.progress = 100;
            batch.qcStatus = 'passed';
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        } else if (isCompletedStage(newStatus)) {
            batch.status = 'completed';
            batch.currentStage = 'Completed';
            batch.isFullyCompleted = true;
            batch.progress = 100;
            if (!batch.qcStatus) batch.qcStatus = 'pending';
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        } else {
            // Non-terminal stage — progress derived from position in service pipeline
            const serviceType = batch.serviceType || 'Cutting and Sewing';
            const deliveryTypeForProgress = batch.deliveryType || 'For Pickup';
            const pipeline = getPipelineStages(serviceType, deliveryTypeForProgress);
            // Filter to non-terminal stages only for progress calculation
            const workStages = pipeline.filter(s => !['Ready for Pickup', 'Ready for Delivery', 'Completed'].includes(s.key));
            const stageIdx = workStages.findIndex(s => s.key === newStatus);
            const stageCount = workStages.length;

            // Progress: evenly distributed across work stages (capped at 95 for last work stage)
            let baseProgress = stageCount > 0 && stageIdx >= 0
                ? Math.round(((stageIdx + 1) / (stageCount + 1)) * 100)  // +1 denominator reserves room for QC/pack
                : 10;

            // QC-equivalent stages: Quality Control / Quality Check — mark qcStatus pending
            const isQcStage = newStatus === 'Quality Control' || newStatus === 'Quality Check';

            batch.status = 'in_production';
            batch.currentStage = newStatus;
            batch.progress = computeProductionStageProgress(serviceType, deliveryTypeForProgress, newStatus, batch.status, false);
            if (isQcStage) batch.qcStatus = 'pending';
        }

        // Update linked job order if present — match on either Firestore doc ID or human-readable jobId
        const toStr = v => (v === null || v === undefined) ? '' : String(v);
        const jobToUpdate = AppState.jobOrders.find(j =>
            toStr(j.id) === toStr(batch.jobOrderId) || toStr(j.jobId) === toStr(batch.jobOrderId)
        );
        if (jobToUpdate) {
            jobToUpdate.stage = batch.currentStage;
            jobToUpdate.progress = batch.progress;
            jobToUpdate.deliveryType = batch.deliveryType || jobToUpdate.deliveryType;
            if (newStatus === 'Packaging' && effectiveDeliveryType.includes('delivery')) {
                jobToUpdate.status = 'packaged';
            } else if (isPickupReadyStage(newStatus)) {
                jobToUpdate.status = 'ready_for_pickup';
            } else if (isDeliveryTransitStage(newStatus)) {
                jobToUpdate.status = 'ready_for_delivery';
            } else if (isCompletedStage(newStatus)) {
                jobToUpdate.status = 'completed';
            } else {
                jobToUpdate.status = 'in-progress';
            }
        }

        // Update linked order status
        let linkedOrder = null;
        let previousOrderStatus = null;
        if (batch.jobOrderRef || batch.orderRef) {
            linkedOrder = AppState.orders.find(o =>
                o.orderId === (batch.orderRef || '') ||
                o.orderId === (batch.jobOrderRef || '') ||
                o.jobOrderRef === (batch.jobOrderRef || '') ||
                o.jobOrderId === (batch.jobOrderId || '') ||
                o.jobOrderId === (batch.jobOrderRef || '')
            );
            if (linkedOrder) {
                previousOrderStatus = linkedOrder.status;
                if (newStatus === 'Packaging' && effectiveDeliveryType.includes('delivery')) {
                    linkedOrder.status = 'packaged';
                } else if (isPickupReadyStage(newStatus)) {
                    linkedOrder.status = 'ready_for_pickup';
                } else if (isDeliveryTransitStage(newStatus)) {
                    linkedOrder.status = 'ready_for_delivery';
                } else if (isCompletedStage(newStatus)) {
                    linkedOrder.status = 'completed';
                } else {
                    linkedOrder.status = 'in_production';
                }
            }
        }

        const stageHistoryEntry = updateBatchStageHistory(batch, previousStage, newStatus, selectedStageStaffId, selectedStageStaffName);
        if (stageHistoryEntry && stageMaterialsUsed.length > 0) {
            stageHistoryEntry.materialsUsed = stageMaterialsUsed;
            stageHistoryEntry.materialsCapturedAt = new Date().toISOString();
        }

        // Save directly to MySQL — do NOT use debounced syncNow
        await saveItem('productions', batch);
        if (jobToUpdate) await saveItem('jobOrders', jobToUpdate);
        if (linkedOrder) await saveItem('orders', linkedOrder);
        if (newStatus === 'Packaging' && effectiveDeliveryType.includes('delivery') && typeof ensureDeliveryRecordForOrder === 'function') {
            await ensureDeliveryRecordForOrder(linkedOrder, batch, { status: 'pending_release' });
        }

        const orderId = linkedOrder?.orderId || batch.orderRef || batch.jobOrderRef;
        if (orderId && typeof autoSendSMS === 'function') {
            if (newStatus === 'Packaging' && previousStage !== 'Packaging') {
                await autoSendSMS(orderId, 'packaging', { batchId: batch.batchId });
            } else if (isDeliveryTransitStage(newStatus)) {
                const movedToDelivery = !isDeliveryTransitStage(previousStage) || !linkedOrder || previousOrderStatus !== 'ready_for_delivery';
                if (movedToDelivery) {
                    await autoSendSMS(orderId, 'transit', { batchId: batch.batchId });
                }
            } else if (isPickupReadyStage(newStatus)) {
                const movedToPickup = !isPickupReadyStage(previousStage) || !linkedOrder || previousOrderStatus !== 'ready_for_pickup';
                if (movedToPickup) {
                    await autoSendSMS(orderId, 'ready_for_pickup', { batchId: batch.batchId });
                }
            } else if (isCompletedStage(newStatus)) {
                const movedToCompleted = !isCompletedStage(previousStage) || !linkedOrder || previousOrderStatus !== 'completed';
                if (movedToCompleted) {
                    await autoSendSMS(orderId, 'delivered', { batchId: batch.batchId });
                }
            }
        }

        hideLoading();
        closeModal();

        loadProductionContent();
        updateDashboardStats();
        showMessage('Success', 'Production status updated successfully!', 'success');
        // Only auto-switch to history when explicitly marked as fully Completed
        const shouldArchiveToHistory = batch.isFullyCompleted ||
            String(batch.currentStage || '').toLowerCase() === 'ready for pickup' ||
            String(batch.currentStage || '').toLowerCase() === 'ready for delivery';
        if (shouldArchiveToHistory) {
            setTimeout(() => switchProdTab('history'), 600);
        }
    } catch (error) {
        hideLoading();
        console.error('Error saving production update:', error);
        showMessage('Error', 'Failed to save update: ' + error.message, 'error');
    }
}

// =============================================
// LEGACY TAB FUNCTIONS (kept for compatibility)
// =============================================

// Legacy placeholder for old tab content bodies that may be referenced
function renderCompletedBatchesTableLegacy() { /* no-op: merged into single overview */ }
function renderQCInspectionTableLegacy() { /* no-op: merged into single overview */ }

// Production Tab Switching (kept for any legacy calls, now no-op for production)
function switchProductionTab(tabName) {
    // Data is automatically synced from Firestore via real-time listeners

    // Save selected tab
    localStorage.setItem('lastTab_production', tabName);

    // Deactivate all tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = 'none';
    });

    // Deactivate all stat cards
    document.querySelectorAll('.page-stat-card').forEach(card => {
        card.style.borderTopColor = 'transparent';
        card.style.borderColor = 'transparent';
        card.style.background = 'white';
        card.style.boxShadow = '0 2px 8px rgba(44, 54, 57, 0.06)';
    });

    // Activate selected stat card
    const statCard = document.querySelector(`.page-stat-card[onclick*="'${tabName}'"]`);
    if (statCard) {
        statCard.style.borderTopColor = '#D4AF37';
        statCard.style.borderColor = '#D4AF37';
        statCard.style.background = 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.02))';
        statCard.style.boxShadow = '0 4px 16px rgba(212, 175, 55, 0.2)';
    }

    // Activate selected tab content
    const tabContent = document.getElementById(tabName + 'Tab');
    if (tabContent) {
        tabContent.classList.add('active');
        tabContent.style.display = 'block';

        // Render scheduler when switching to scheduler tab
        if (tabName === 'job-scheduler') {
            // Sync to current month on first open (keeps calendar fresh)
            if (!window._schedulerBoardDate._initialised) {
                const now = new Date();
                window._schedulerBoardDate.month = now.getMonth();
                window._schedulerBoardDate.year = now.getFullYear();
                window._schedulerBoardDate._initialised = true;
            }
            renderSchedulerBoard();
        }
    }

    // Render specific content (rendering jobs calls renderJobsTable with prodJobsTableBody)
    if (tabName === 'active-batches') renderProductionTable();
    if (tabName === 'completed-batches') renderCompletedBatchesTable();
    if (tabName === 'qc-inspection') renderQCInspectionTable();
    if (tabName === 'production-jobs') renderJobsTable();

    // Update stats
    updateProductionStats();
    // Save tab state
    localStorage.setItem('lastTab_production', tabName);
}

// Filter production tabs by search input
function filterProductionTab(tabType) {
    if (tabType === 'active') {
        const search = (document.getElementById('activeBatchSearch')?.value || '').toLowerCase();
        const rows = document.querySelectorAll('#productionTableBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(search) ? '' : 'none';
        });
    } else if (tabType === 'completed') {
        const search = (document.getElementById('completedBatchSearch')?.value || '').toLowerCase();
        const rows = document.querySelectorAll('#completedBatchesBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(search) ? '' : 'none';
        });
    } else if (tabType === 'qc') {
        const search = (document.getElementById('qcInspectionSearch')?.value || '').toLowerCase();
        const rows = document.querySelectorAll('#qcInspectionBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(search) ? '' : 'none';
        });
    }
}

// Render Active Production Batches Table
// Render Active Production Batches Table (legacy - redirects to unified overview)
function renderProductionTable() {
    renderProductionOverview();
}

// Render Completed Batches Table (legacy - redirects to unified overview)
function renderCompletedBatchesTable() {
    renderProductionOverview();
}
// Render QC Inspection Table (legacy - redirects to unified overview)
function renderQCInspectionTable() {
    renderProductionOverview();
}

// Update Production Statistics
function updateProductionStats() {
    const inProgressEl = document.getElementById('prodInProgressCount');
    const packagingEl = document.getElementById('prodPackagingCount');
    const readyEl = document.getElementById('prodReadyCount');
    const rejectedEl = document.getElementById('prodRejectedCount');
    const completedEl = document.getElementById('prodCompletedCount');

    const inProgress = (AppState.productions || []).filter(p => p.status !== 'completed').length;
    const packaging = (AppState.productions || []).filter(p => p.currentStage === 'Packaging' && p.status !== 'completed').length;
    const ready = (AppState.productions || []).filter(p => p.status === 'completed' && p.qcStatus === 'passed' && !p.isFullyCompleted).length;
    const completed = (AppState.productions || []).filter(p => p.isFullyCompleted === 1 || p.isFullyCompleted === true).length;
    const rejected = (AppState.productions || []).reduce((sum, p) => sum + (parseInt(p.rejectedQuantity) || 0), 0);

    if (inProgressEl) inProgressEl.textContent = inProgress;
    if (packagingEl) packagingEl.textContent = packaging;
    if (readyEl) readyEl.textContent = ready;
    if (completedEl) completedEl.textContent = completed;
    if (rejectedEl) rejectedEl.textContent = rejected;
}

// Render Receipts Queue Table: completed + passed batches without a production receipt (exclude delivered orders)
function renderReceiptsQueueTable() {
    const tbody = document.getElementById('receiptsQueueBody');
    if (!tbody) return;

    // Show all passed batches without receipts, hide those linked to completed/discarded orders
    const pending = (AppState.productions || []).filter(p => {
        if (p.status !== 'completed' || p.qcStatus !== 'passed') return false;

        const hasReceipt = (AppState.billings || []).some(b => b.type === 'production_receipt' && b.batchId === p.batchId);
        if (hasReceipt) return false;

        // If batch has orderRef, check the order status
        if (p.orderRef) {
            const order = AppState.orders.find(o => o.orderId === p.orderRef);
            // Hide if order exists and is completed or discarded
            if (order && (order.status === 'completed' || order.isDiscarded)) {
                return false;
            }
        }

        // Show all other passed batches (standalone or with active orders)
        return true;
    });

    if (!pending || pending.length === 0) {
        tbody.innerHTML = '<tr class="no-data-row"><td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">No completed & passed batches awaiting receipts.</td></tr>';
        return;
    }

    const isAdmin = isAdminUser();

    tbody.innerHTML = pending.map(b => {
        const order = AppState.orders.find(o => o.orderId === b.orderRef) || {};

        // Determine Order Ref: prefer jobOrderId, fallback to orderRef, or show 'Direct Job'
        let orderRefDisplay = 'Direct Job';
        if (b.jobOrderId) {
            const jobOrder = (AppState.jobOrders || []).find(j => j.id === b.jobOrderId);
            orderRefDisplay = jobOrder ? (jobOrder.jobId || b.jobOrderId) : b.jobOrderId;
        } else if (b.orderRef) {
            orderRefDisplay = b.orderRef;
        }

        return `
            <tr>
                <td style="padding: 1rem;">${b.batchId}</td>
                <td style="padding: 1rem;">${orderRefDisplay}</td>
                <td style="padding: 1rem;">${order.customerName || b.clientName || '-'}</td>
                <td style="padding: 1rem;">${b.quantity || 0} pcs</td>
                <td style="padding: 1rem;">${b.assignedInspector || '-'}</td>
                <td style="padding: 1rem; text-align:center;">
                    <button class="gt-btn-action gt-btn-view" onclick="viewBatchDetails('${b.batchId}')" title="View batch"><i class="fas fa-eye"></i></button>
                    <button class="gt-btn-action" onclick="generateReceiptForBatch('${b.batchId}')" title="Generate Receipt" style="background:#27AE60;color:white;"><i class="fas fa-receipt"></i></button>
                    ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="confirmDeleteBatch('${b.batchId}')" title="Delete batch"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

// ===========================
// JOB SCHEDULER FUNCTIONS
// ===========================

// ─────────────────────────────────────────────────────────────────────────────
// SCHEDULER BOARD — uses the same capacity engine as the New Job Order modal
// (getDailyProductionSchedule / autoScheduleProduction / isJobOrderDoneForCalendar)
// so both views are always in sync.
// ─────────────────────────────────────────────────────────────────────────────

// Navigation state for the scheduler board calendar (separate from calendarViewDate
// used in Job Orders, so they don't interfere with each other)
window._schedulerBoardDate = window._schedulerBoardDate || {
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
};

function renderSchedulerBoard() {
    const boardEl = document.getElementById('schedulerBoard');
    if (!boardEl) return;

    const { month, year } = window._schedulerBoardDate;
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const isPastMonth = year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth());
    const cfg = PRODUCTION_CONFIG;

    // ── Capacity data from the shared engine ──────────────────────────────
    const dailyData = getDailyProductionSchedule(month, year);

    // ── Active job orders list (sidebar) ──────────────────────────────────
    const activeJobs = (AppState.jobOrders || []).filter(o => !isJobOrderDoneForCalendar(o));
    activeJobs.sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0));

    // ── Summary counts ─────────────────────────────────────────────────────
    let fullDays = 0, busyDays = 0;
    for (let d = 1; d <= daysInMonth; d++) {
        const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const u = dailyData[ds]?.utilization || 0;
        if (u >= 1.0) fullDays++;
        else if (u >= cfg.busyThreshold) busyDays++;
    }

    // ── Calendar cells ─────────────────────────────────────────────────────
    let cells = '';
    for (let i = 0; i < firstDay; i++) {
        cells += `<div style="min-height:110px;background:#F8F6F1;border-radius:8px;border:1px solid #EDEDE9;"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const data = dailyData[ds] || { utilization: 0, scheduled: 0, orders: [], status: 'available' };
        const util = data.utilization || 0;
        const capPct = Math.min(util * 100, 100);
        const isToday = ds === todayStr;
        const isPast = new Date(ds) < today;

        let bgColor = '#FFFFFF', borderColor = '#E8E4D9', barColor = '#52C41A', statusDot = '';

        if (isPast) {
            bgColor = '#F8F6F1'; borderColor = '#EDEDE9';
        } else if (util >= 1.0) {
            bgColor = '#FEF2F2'; borderColor = '#FECACA'; barColor = '#EF4444';
            statusDot = `<span style="width:7px;height:7px;border-radius:50%;background:#EF4444;display:inline-block;margin-left:4px;" title="Full"></span>`;
        } else if (util >= cfg.busyThreshold) {
            bgColor = '#FFFBEB'; borderColor = '#FDE68A'; barColor = '#F59E0B';
            statusDot = `<span style="width:7px;height:7px;border-radius:50%;background:#F59E0B;display:inline-block;margin-left:4px;" title="Busy"></span>`;
        } else if (data.orders.length > 0) {
            bgColor = '#F0FDF4'; borderColor = '#86EFAC'; barColor = '#22C55E';
            statusDot = `<span style="width:7px;height:7px;border-radius:50%;background:#22C55E;display:inline-block;margin-left:4px;" title="Available"></span>`;
        }

        if (isToday) borderColor = '#6366F1';

        // Show up to 2 client chips
        const chips = data.orders.slice(0, 2).map(o => {
            const chipColor = (o.serviceType || '') === 'Embroidery' ? '#EDE9FE'
                : (o.serviceType || '') === 'Printing' ? '#FEF9C3'
                    : (o.serviceType || '') === 'Cutting and Sewing' ? '#DBEAFE'
                        : '#F3F4F6';
            const chipText = (o.serviceType || '') === 'Printing' ? '#A16207'
                : (o.serviceType || '') === 'Embroidery' ? '#6D28D9'
                    : (o.serviceType || '') === 'Cutting and Sewing' ? '#1D4ED8'
                        : '#374151';
            const name = (o.clientName || '').split(' ')[0] || '—';
            return `<div style="background:${chipColor};color:${chipText};font-size:9px;font-weight:600;padding:2px 6px;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${name} · ${o.dailyQuantity || o.quantity || 0}pc</div>`;
        }).join('');
        const moreChip = data.orders.length > 2
            ? `<div style="font-size:9px;color:#9CA3AF;font-weight:500;">+${data.orders.length - 2} more</div>` : '';

        cells += `
        <div onclick="schedulerBoardShowDay('${ds}')"
             style="min-height:110px;background:${bgColor};border-radius:8px;border:${isToday ? '2px' : '1px'} solid ${borderColor};
                    padding:8px;cursor:pointer;transition:all 0.15s;display:flex;flex-direction:column;gap:4px;position:relative;"
             onmouseover="if(!${isPast}){this.style.transform='translateY(-1px)';this.style.boxShadow='0 4px 12px rgba(0,0,0,0.08)';}"
             onmouseout="this.style.transform='';this.style.boxShadow='';">
            <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;font-weight:700;color:${isPast ? '#9CA3AF' : '#1A2332'};">${day}</span>
                ${isToday ? `<span style="background:#6366F1;color:white;font-size:8px;font-weight:700;padding:1px 5px;border-radius:4px;">TODAY</span>` : statusDot}
            </div>
            <div style="flex:1;display:flex;flex-direction:column;gap:3px;overflow:hidden;">
                ${data.orders.length === 0 && !isPast ? `<div style="font-size:10px;color:#D1D5DB;text-align:center;margin-top:8px;">free</div>` : ''}
                ${chips}${moreChip}
            </div>
            ${!isPast && data.orders.length > 0 ? `
            <div style="margin-top:auto;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                    <span style="font-size:9px;color:#9CA3AF;">capacity</span>
                    <span style="font-size:9px;font-weight:700;color:${barColor};">${Math.round(capPct)}%</span>
                </div>
                <div style="background:#E5E7EB;border-radius:2px;height:3px;overflow:hidden;">
                    <div style="background:${barColor};height:100%;width:${capPct}%;transition:width 0.3s;"></div>
                </div>
            </div>` : ''}
        </div>`;
    }

    // ── Active jobs sidebar list ────────────────────────────────────────────
    const sidebarItems = activeJobs.map(o => {
        const sched = o.productionSchedule || autoScheduleProduction(o);
        const daysUntilDue = o.dueDate ? Math.ceil((new Date(o.dueDate) - today) / 86400000) : null;
        const isOverdue = daysUntilDue !== null && daysUntilDue < 0;
        const isUrgent = daysUntilDue !== null && daysUntilDue <= 3 && !isOverdue;
        const dotColor = isOverdue ? '#EF4444' : isUrgent ? '#F59E0B' : '#22C55E';
        const svcBadge = o.serviceType
            ? `<span style="font-size:9px;background:#F3F4F6;color:#6B7280;padding:1px 5px;border-radius:4px;">${o.serviceType.split(' ')[0]}</span>`
            : '';
        const schedNote = sched
            ? `<div style="font-size:9px;color:#9CA3AF;margin-top:2px;">Prod: ${sched.productionStartDate} → ${sched.productionEndDate}</div>`
            : '';
        const dueText = isOverdue
            ? `<span style="color:#EF4444;font-weight:700;">⚠ ${Math.abs(daysUntilDue)}d overdue</span>`
            : daysUntilDue !== null
                ? `<span style="color:${isUrgent ? '#F59E0B' : '#6B7280'};">${daysUntilDue}d left</span>`
                : '<span style="color:#9CA3AF;">no due date</span>';

        return `
        <div style="padding:10px 12px;border-radius:8px;border:1px solid #F0F0F0;background:white;transition:all 0.15s;cursor:pointer;"
             onmouseover="this.style.borderColor='#D4AF37';this.style.background='#FFFBF0';"
             onmouseout="this.style.borderColor='#F0F0F0';this.style.background='white';"
             onclick="viewJobOrder('${o.id}')">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:5px;margin-bottom:2px;">
                        <span style="width:7px;height:7px;border-radius:50%;background:${dotColor};flex-shrink:0;"></span>
                        <span style="font-size:11px;font-weight:700;color:#1A2332;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${o.clientName || '—'}</span>
                    </div>
                    <div style="font-size:10px;color:#9CA3AF;margin-left:12px;">${o.jobId || o.jobOrderId || o.id}</div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                    <div style="font-size:10px;font-weight:600;">${dueText}</div>
                    <div style="font-size:10px;color:#9CA3AF;">${o.quantity || 0} pcs</div>
                </div>
            </div>
            <div style="margin-top:6px;display:flex;align-items:center;gap:5px;margin-left:12px;">
                ${svcBadge}
                ${schedNote}
            </div>
        </div>`;
    }).join('') || `<div style="text-align:center;padding:24px;color:#9CA3AF;font-size:12px;">No active job orders</div>`;

    // ── Legend + capacity summary bar ──────────────────────────────────────
    const legend = [
        ['#22C55E', 'Available (< ' + Math.round(cfg.busyThreshold * 100) + '%)'],
        ['#F59E0B', 'Busy (≥ ' + Math.round(cfg.busyThreshold * 100) + '%)'],
        ['#EF4444', 'Full (≥ 100%)'],
        ['#E5E7EB', 'Past / no orders'],
    ].map(([c, l]) => `
        <span style="display:flex;align-items:center;gap:5px;font-size:11px;color:#576F72;">
            <span style="width:11px;height:11px;border-radius:3px;background:${c};display:inline-block;flex-shrink:0;"></span>${l}
        </span>`).join('');

    const capRows = Object.entries(cfg.capacityByServiceType).map(([type, cap]) =>
        `<span style="background:#F3F4F6;border-radius:6px;padding:3px 8px;font-size:11px;color:#374151;">
            <strong>${type.split(' ')[0]}:</strong> ${cap} pcs/day
        </span>`
    ).join('');

    boardEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px;">

        <!-- Header row: month nav + filters -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div style="display:flex;align-items:center;gap:10px;">
                <button onclick="schedulerBoardNav(-1)"
                    ${isPastMonth ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ''}
                    style="width:32px;height:32px;border-radius:8px;border:1px solid #E5E7EB;background:white;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;transition:all 0.15s;"
                    onmouseover="if(!${isPastMonth})this.style.background='#F3F4F6';" onmouseout="this.style.background='white';">‹</button>
                <h2 style="margin:0;font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:#1A2332;min-width:180px;text-align:center;">${monthNames[month]} ${year}</h2>
                <button onclick="schedulerBoardNav(1)"
                    style="width:32px;height:32px;border-radius:8px;border:1px solid #E5E7EB;background:white;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;transition:all 0.15s;"
                    onmouseover="this.style.background='#F3F4F6';" onmouseout="this.style.background='white';">›</button>
                <button onclick="schedulerBoardGoToday()"
                    style="padding:6px 14px;border-radius:8px;border:1px solid #E5E7EB;background:white;cursor:pointer;font-size:12px;font-weight:600;color:#576F72;transition:all 0.15s;"
                    onmouseover="this.style.background='#F3F4F6';" onmouseout="this.style.background='white';">Today</button>
            </div>
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                <!-- Month summary chips -->
                <span style="background:#FEF2F2;color:#EF4444;font-size:11px;font-weight:700;padding:4px 10px;border-radius:10px;">🔴 ${fullDays} full day${fullDays !== 1 ? 's' : ''}</span>
                <span style="background:#FFFBEB;color:#F59E0B;font-size:11px;font-weight:700;padding:4px 10px;border-radius:10px;">🟡 ${busyDays} busy day${busyDays !== 1 ? 's' : ''}</span>
                <span style="background:#F0FDF4;color:#22C55E;font-size:11px;font-weight:700;padding:4px 10px;border-radius:10px;">🟢 ${activeJobs.length} active order${activeJobs.length !== 1 ? 's' : ''}</span>
            </div>
        </div>

        <!-- Capacity + legend strip -->
        <div style="background:#F8F6F1;border-radius:10px;padding:12px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border:1px solid #E8E4D9;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${capRows}</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">${legend}</div>
        </div>

        <!-- Main area: calendar + sidebar -->
        <div style="display:grid;grid-template-columns:1fr 260px;gap:16px;align-items:start;">

            <!-- Calendar grid -->
            <div>
                <!-- Day-of-week headers -->
                <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:6px;">
                    ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d =>
        `<div style="text-align:center;font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;padding:4px 0;">${d}</div>`
    ).join('')}
                </div>
                <!-- Day cells -->
                <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;">
                    ${cells}
                </div>
            </div>

            <!-- Sidebar: active job orders -->
            <div style="background:white;border-radius:12px;border:1px solid #F0F0F0;overflow:hidden;">
                <div style="padding:14px 14px 10px;border-bottom:1px solid #F0F0F0;display:flex;justify-content:space-between;align-items:center;">
                    <div>
                        <div style="font-size:12px;font-weight:700;color:#1A2332;">Active Job Orders</div>
                        <div style="font-size:10px;color:#9CA3AF;margin-top:1px;">${activeJobs.length} in production</div>
                    </div>
                    <button onclick="openCreateJobOrderModal()"
                        style="padding:5px 10px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">
                        + New
                    </button>
                </div>
                <div style="padding:10px;display:flex;flex-direction:column;gap:6px;max-height:540px;overflow-y:auto;">
                    ${sidebarItems}
                </div>
            </div>

        </div>
    </div>`;
}

// Navigate the scheduler board calendar
function schedulerBoardNav(direction) {
    const s = window._schedulerBoardDate;
    s.month += direction;
    if (s.month < 0) { s.month = 11; s.year -= 1; }
    if (s.month > 11) { s.month = 0; s.year += 1; }
    renderSchedulerBoard();
}

function schedulerBoardGoToday() {
    const today = new Date();
    window._schedulerBoardDate.month = today.getMonth();
    window._schedulerBoardDate.year = today.getFullYear();
    renderSchedulerBoard();
}

// Show a day detail modal (reuses the existing showDayJobOrders engine)
function schedulerBoardShowDay(dateStr) {
    // Delegate to the shared showDayJobOrders function, always in production-schedule view
    if (typeof showDayJobOrders === 'function') {
        showDayJobOrders(dateStr, 'production');
    }
}

// Schedule a specific job (create batch)
async function scheduleJob(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) return showMessage('Not Found', 'Order not found', 'error');

    // Check capacity before scheduling
    const capacityCheck = canAcceptNewOrder(order.dueDate);
    if (capacityCheck.severity === 'critical') {
        showMessage('Capacity Alert', `⛔ Cannot schedule: ${capacityCheck.reason}`, 'warning');
        return;
    }

    if (capacityCheck.severity === 'warning') {
        const confirm = window.confirm(`⚠️ Warning: ${capacityCheck.reason}\n\nProceed anyway?`);
        if (!confirm) return;
    }

    // Open batch creation modal with pre-selected order
    // Support both legacy and current selector IDs ('job_order_select' and 'batchJobSelect')
    const selector = document.getElementById('batchJobSelect') || document.getElementById('job_order_select');
    if (selector) {
        selector.value = orderId;
        if (typeof onBatchJobSelected === 'function') onBatchJobSelected();
        openCreateBatchModal();
        return;
    }

    // If selector isn't yet present (modal not rendered), open modal then set selection shortly after
    openCreateBatchModal();
    setTimeout(() => {
        const sel = document.getElementById('batchJobSelect') || document.getElementById('job_order_select');
        if (sel) {
            sel.value = orderId;
            if (typeof onBatchJobSelected === 'function') onBatchJobSelected();
        }
    }, 250);
}

// Schedule the next optimal job based on capacity and due dates
function scheduleNextOptimal() {
    // Use jobOrders (same source as the scheduler calendar) instead of legacy AppState.orders
    const activeJobs = (AppState.jobOrders || []).filter(o => !isJobOrderDoneForCalendar(o) && o.dueDate);

    if (activeJobs.length === 0) {
        showMessage('No Jobs', 'All job orders are completed or have no due date set.', 'info');
        return;
    }

    // Sort by due date ascending — most urgent first
    const sorted = [...activeJobs].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    const nextJob = sorted[0];

    if (nextJob) {
        const daysLeft = Math.ceil((new Date(nextJob.dueDate) - new Date()) / 86400000);
        const label = daysLeft < 0 ? '⚠️ OVERDUE' : `${daysLeft}d left`;
        showMessage(
            'Most Urgent Job Order',
            `${nextJob.jobId || nextJob.id} — ${nextJob.clientName || 'Unknown'} (${nextJob.quantity || 0} pcs) · Due: ${nextJob.dueDate} · ${label}`,
            'info'
        );
    }
}

// Helper function: Get employee options filtered by role
function getEmployeeOptionsByRole(role) {
    const employees = (AppState.employees || []).filter(emp => emp.role === role && emp.status === 'active');
    return employees.map(emp => `<option value="${emp.name}">${emp.name}</option>`).join('');
}

// Open Create Batch Modal
function openCreateBatchModal() {
    // Data is automatically kept in sync via Firestore real-time listeners

    // OPTION A: Get orders that don't have batches yet (draft or approved status, not yet in production)
    // Job Order will be created when batch is created
    const availableOrders = AppState.orders.filter(o =>
        !o.isDiscarded &&
        o.status !== 'completed' &&
        (o.status === 'draft' || o.status === 'approved' || o.status === 'quoted' || !o.status)
    );

    if (availableOrders.length === 0) {
        showMessage('No Available Orders', 'Submit a quotation first, then create a batch here to start production', 'warning');
        return;
    }

    const modalContent = `
        <div class="quotation-form-section">
            <div class="q-section-header">
                <h2>Create Production Batch</h2>
                <p>Select an order and create a batch to start production</p>
                <div style="margin-top: 0.75rem; padding: 0.75rem; background: #E3F2FD; border-radius: 4px; border-left: 4px solid #2196F3;">
                    <p style="margin: 0; font-size: 0.9rem; color: #1976D2;"><strong>Available:</strong> ${availableOrders.length} order(s) ready for batch creation</p>
                </div>
            </div>

            <div class="q-form-group">
                <label>Select Order <span class="q-required">*</span></label>
                <select id="batchJobSelect" class="q-input" onchange="onBatchJobSelected()">
                    <option value="">-- Select an Order --</option>
                    ${availableOrders.map(order => {
        const statusBadge = order.status === 'draft' ? '📝 ' : '✓ ';
        return `<option value="${order.orderId}">${statusBadge}${order.orderId} - ${order.customerName} (${order.quantity} pcs)</option>`;
    }).join('')}
                </select>
            </div>

            <div class="q-form-group">
                <label>Batch Quantity (pcs) <span class="q-required">*</span></label>
                <input type="number" id="batchQty" class="q-input" min="1" placeholder="Enter quantity">
            </div>

            <div class="q-form-group">
                <label>Starting Stage <span class="q-required">*</span></label>
                <input type="text" class="q-input" value="Pending" readonly style="background-color: #f5f5f5; cursor: not-allowed;">
                <input type="hidden" id="batchStage" value="Pending">
            </div>
            <div class="q-form-group">
                <label>Assigned Worker <span class="q-required">*</span></label>
                <select id="batchWorker" class="q-input">
                    <option value="">-- Select Worker --</option>
                </select>
            </div>

                <div class="q-form-actions">
                <button class="q-btn q-btn-secondary" onclick="closeModal()">Cancel</button>
                <button id="createBatchBtn" class="q-btn q-btn-primary" onclick="createProductionBatch()" disabled>Create Batch</button>
            </div>
        </div>
    `;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <div style="display:flex;align-items:baseline;gap:12px;">
                    <h2 style="margin:0;">New Production Batch</h2>
                    <div style="font-size:0.9rem;color:var(--text-muted);"> <span class="q-required">*</span> required fields</div>
                </div>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${modalContent}
            </div>
        </div>
    `;

    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = '';
    modalContainer.appendChild(modal);

    // Populate employee dropdowns after modal is added to DOM
    populateEmployeeDropdown('batchWorker', 'Staff');

    // Disable create button until required fields are selected
    try {
        const createBtn = document.getElementById('createBatchBtn');
        const workerSelect = document.getElementById('batchWorker');
        const orderSelect = document.getElementById('batchJobSelect');
        const qtyInput = document.getElementById('batchQty');
        const updateCreateBtn = () => {
            if (!createBtn) return;
            createBtn.disabled = !(workerSelect && workerSelect.value && orderSelect && orderSelect.value && qtyInput && qtyInput.value);
        };
        if (workerSelect) workerSelect.addEventListener('change', updateCreateBtn);
        if (orderSelect) orderSelect.addEventListener('change', updateCreateBtn);
        if (qtyInput) qtyInput.addEventListener('input', updateCreateBtn);
        // Initial state
        updateCreateBtn();
    } catch (e) {
        /* ignore */
    }
}

// Helper: Populate employee dropdowns dynamically
function populateEmployeeDropdown(selectId, role) {
    const selectElement = document.getElementById(selectId);
    if (!selectElement) return;

    const employees = (AppState.employees || []).filter(emp => emp.role === role && emp.status === 'active');

    // Clear existing options (keep the placeholder)
    const placeholder = selectElement.querySelector('option');
    selectElement.innerHTML = '';
    selectElement.appendChild(placeholder);

    // Add employee options
    employees.forEach(emp => {
        const option = document.createElement('option');
        option.value = emp.name;
        option.textContent = emp.name;
        selectElement.appendChild(option);
    });
}

// Auto-populate batch quantity when order is selected
function onBatchJobSelected() {
    const orderSelect = document.getElementById('batchJobSelect');
    const qtyInput = document.getElementById('batchQty');

    if (!orderSelect?.value || !qtyInput) return;

    // OPTION A: User selected an Order, populate quantity from order
    const selectedOrder = AppState.orders.find(o => o.orderId === orderSelect.value);
    if (selectedOrder && selectedOrder.quantity) {
        qtyInput.value = selectedOrder.quantity;
    }
}

// Create Production Batch
async function createProductionBatch() {
    showLoading('Creating production batch...');
    try {
        const orderSelect = document.getElementById('batchJobSelect');
        const qtyInput = document.getElementById('batchQty');
        const stageSelect = document.getElementById('batchStage');
        const workerInput = document.getElementById('batchWorker');

        if (!orderSelect?.value || !qtyInput?.value) {
            hideLoading();
            showMessage('Required Fields', 'Please select an order and enter quantity', 'warning');
            return;
        }

        // Require assigned worker
        if (!workerInput?.value) {
            hideLoading();
            showMessage('Required Field', 'Please assign a worker before creating the batch', 'warning');
            return;
        }

        // OPTION A: User selected an Order, not a Job Order
        const selectedOrder = AppState.orders.find(o => o.orderId === orderSelect.value);
        if (!selectedOrder) {
            hideLoading();
            showMessage('Error', 'Order not found', 'error');
            return;
        }

        // Validate that the order is NOT completed
        if (selectedOrder.status === 'completed') {
            hideLoading();
            showMessage('Invalid Order', `Order ${selectedOrder.orderId} is already completed/delivered. Cannot create batches for delivered orders.`, 'warning');
            return;
        }

        // OPTION A: Create Job Order if it doesn't exist (moved from quotation submission)
        let jobOrder = AppState.jobOrders.find(j => j.orderRef === selectedOrder.orderId);
        if (!jobOrder) {
            jobOrder = {
                jobId: `JOB-${Date.now()}`,
                orderRef: selectedOrder.orderId,
                garmentType: selectedOrder.garmentType,
                quantity: selectedOrder.quantity,
                colors: selectedOrder.colors || selectedOrder.color || 'As per design',
                stage: stageSelect.value,
                progress: 0,
                assignedTo: workerInput.value,
                status: 'in-progress',
                createdDate: new Date().toLocaleDateString(),
                dueDate: selectedOrder.deliveryDate,
                notes: selectedOrder.specialInstructions || ''
            };
            AppState.jobOrders.push(jobOrder);
        } else {
            // If job order already exists, just update it
            jobOrder.status = 'in-progress';
            jobOrder.stage = stageSelect.value;
            jobOrder.assignedTo = workerInput.value;
        }

        const newBatch = {
            batchId: `BAT-${Date.now()}`,
            orderRef: selectedOrder.orderId,
            jobId: jobOrder.jobId,
            garmentType: selectedOrder.garmentType || 'Custom',
            quantity: parseInt(qtyInput.value),
            currentStage: stageSelect.value,
            progress: 0,
            assignedWorker: workerInput.value,
            status: 'pending',
            createdDate: new Date().toLocaleDateString(),
            createdBy: AppState.currentUser?.username || 'system',
            qcStatus: 'pending',
            notes: ''
        };

        AppState.productions.push(newBatch);

        // Update related order status to in_production (if not already in deeper stage)
        if (selectedOrder.status !== 'in_production' && selectedOrder.status !== 'ready_for_delivery' && selectedOrder.status !== 'completed') {
            selectedOrder.status = 'in_production';
        }

        // ==========================================
        // INVENTORY DEDUCTION: Deduct fabrics and accessories from inventory
        // ==========================================
        const deductedItems = [];
        const deductionRecord = {
            timestamp: new Date().toLocaleString(),
            batchId: newBatch.batchId,
            orderId: selectedOrder.orderId,
            customerName: selectedOrder.customerName,
            garmentType: selectedOrder.garmentType,
            quantity: newBatch.quantity,
            deductedItems: []
        };

        // Deduct fabrics (from colors array)
        if (selectedOrder.colors && selectedOrder.colors.length > 0) {
            selectedOrder.colors.forEach(color => {
                if (color.fabricSku) {
                    const fabricItem = AppState.inventoryManagementItems.find(i => i.sku === color.fabricSku);
                    if (fabricItem) {
                        // Deduct based on the number of yards needed for the batch
                        const yardsToDeduct = color.yards * (newBatch.quantity / selectedOrder.quantity);
                        if (fabricItem.quantity >= yardsToDeduct) {
                            fabricItem.quantity -= yardsToDeduct;
                            deductedItems.push(`${color.name} Fabric: ${yardsToDeduct.toFixed(2)} yards`);
                            const fabricUnitPrice = parseFloat(fabricItem.unitPrice || 0);
                            const fabricTotal = parseFloat((fabricUnitPrice * yardsToDeduct).toFixed(2));
                            deductionRecord.deductedItems.push({
                                itemName: `${color.name} Fabric`,
                                quantity: parseFloat(yardsToDeduct.toFixed(2)),
                                unit: 'yards',
                                unitPrice: fabricUnitPrice,
                                totalPrice: fabricTotal
                            });
                        } else {
                            // Low stock warning but still allow
                            deductedItems.push(`⚠️ ${color.name} Fabric: Low stock! Deducted ${yardsToDeduct.toFixed(2)} yards (only ${fabricItem.quantity.toFixed(2)} available after)`);
                            fabricItem.quantity = Math.max(0, fabricItem.quantity - yardsToDeduct);
                            const fabricUnitPrice2 = parseFloat(fabricItem.unitPrice || 0);
                            const fabricTotal2 = parseFloat((fabricUnitPrice2 * yardsToDeduct).toFixed(2));
                            deductionRecord.deductedItems.push({
                                itemName: `${color.name} Fabric`,
                                quantity: parseFloat(yardsToDeduct.toFixed(2)),
                                unit: 'yards',
                                unitPrice: fabricUnitPrice2,
                                totalPrice: fabricTotal2,
                                lowStock: true
                            });
                        }
                    }
                }
            });
        }

        // Deduct accessories
        if (selectedOrder.accessories && selectedOrder.accessories.length > 0) {
            selectedOrder.accessories.forEach(acc => {
                const accessoryItem = AppState.inventoryManagementItems.find(i => i.sku === acc.sku);
                if (accessoryItem) {
                    // Deduct based on the number of units needed for the batch
                    const qtyToDeduct = acc.quantity * (newBatch.quantity / selectedOrder.quantity);
                    if (accessoryItem.quantity >= qtyToDeduct) {
                        accessoryItem.quantity -= qtyToDeduct;
                        deductedItems.push(`${acc.name}: ${qtyToDeduct.toFixed(0)} units`);
                        const accUnitPrice = parseFloat(accessoryItem.unitPrice || 0);
                        const accTotal = parseFloat((accUnitPrice * qtyToDeduct).toFixed(2));
                        deductionRecord.deductedItems.push({
                            itemName: acc.name,
                            quantity: parseFloat(qtyToDeduct.toFixed(2)),
                            unit: 'units',
                            unitPrice: accUnitPrice,
                            totalPrice: accTotal
                        });
                    } else {
                        // Low stock warning but still allow
                        deductedItems.push(`⚠️ ${acc.name}: Low stock! Deducted ${qtyToDeduct.toFixed(0)} units (only ${accessoryItem.quantity.toFixed(0)} available after)`);
                        accessoryItem.quantity = Math.max(0, accessoryItem.quantity - qtyToDeduct);
                        const accUnitPrice2 = parseFloat(accessoryItem.unitPrice || 0);
                        const accTotal2 = parseFloat((accUnitPrice2 * qtyToDeduct).toFixed(2));
                        deductionRecord.deductedItems.push({
                            itemName: acc.name,
                            quantity: parseFloat(qtyToDeduct.toFixed(2)),
                            unit: 'units',
                            unitPrice: accUnitPrice2,
                            totalPrice: accTotal2,
                            lowStock: true
                        });
                    }
                }
            });
        }

        // Add deduction record to history
        if (deductionRecord.deductedItems.length > 0) {
            AppState.inventoryDeductionHistory.push(deductionRecord);
        }

        await syncNow();
        hideLoading();
        closeModal();

        // Parallelize independent UI updates after sync
        Promise.all([
            Promise.resolve(loadProductionContent()),
            Promise.resolve(updateDashboardStats())
        ]);

        // Show success message with inventory deduction details
        let message = 'Production batch ' + newBatch.batchId + ' created!';
        if (deductedItems.length > 0) {
            message += '\n\nInventory Deducted:\n' + deductedItems.join('\n');
        }
        showMessage('Success', message, 'success');
    } catch (error) {
        hideLoading();
        console.error('Error creating production batch:', error);
        showMessage('Error', 'Failed to create batch: ' + error.message, 'error');
    }
}

// Open New Batch Modal - Enhanced with material selection and client details input
function openNewBatchModal() {
    // Get all job orders
    const allJobOrders = AppState.jobOrders || [];

    if (allJobOrders.length === 0) {
        showNotification('No job orders available. Please create a job order first.', 'warning');
        return;
    }

    // Filter out job orders that already have a batch
    const usedJobOrderIds = new Set(
        (AppState.productions || [])
            .filter(batch => batch.jobOrderId)
            .map(batch => batch.jobOrderId)
    );

    const availableJobOrders = allJobOrders.filter(order => !usedJobOrderIds.has(order.id));

    if (availableJobOrders.length === 0) {
        showNotification('All job orders already have batches created. Please create a new job order first.', 'warning');
        return;
    }

    const html = `
        <div style="max-width: 600px; width: 100%;">
            <div style="text-align: center; margin-bottom: 24px;">
                <div style="font-size: 48px; margin-bottom: 16px;">📋</div>
                <h2 style="margin: 0 0 8px 0; font-size: 24px; font-weight: 700; color: #1A2332;">Select Job Order</h2>
                <p style="margin: 0; font-size: 14px; color: #576F72;">Choose a job order to create a production batch from</p>
            </div>
            
            <div style="background: #F8F6F1; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 12px; font-size: 14px;">Job Order *</label>
                <select id="selectedJobOrder" style="width: 100%; padding: 12px; border: 2px solid #E8E4D9; border-radius: 8px; font-size: 14px; background: white; cursor: pointer;">
                    <option value="">-- Select a Job Order --</option>
                    ${availableJobOrders.map((order, idx) => {
        const sizes = order.sizeBreakdown || {};
        const totalQty = Object.values(sizes).reduce((sum, val) => sum + (parseInt(val) || 0), 0);
        const jobNum = order.jobId || order.id;
        return `
                            <option value="${order.id}" data-order='${JSON.stringify(order).replace(/'/g, "&apos;")}'>
                                ${jobNum} - ${order.clientName} - ${order.description} (${totalQty} pcs)
                            </option>
                        `;
    }).join('')}
                </select>
                ${usedJobOrderIds.size > 0 ? `
                <p style="margin: 12px 0 0 0; font-size: 12px; color: #888;">
                    ℹ️ ${usedJobOrderIds.size} job order${usedJobOrderIds.size > 1 ? 's' : ''} already ${usedJobOrderIds.size > 1 ? 'have' : 'has'} batches created
                </p>
                ` : ''}
            </div>
            
            <div style="display: flex; gap: 12px;">
                <button onclick="proceedWithJobOrder()" style="flex: 1; padding: 14px 20px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: all 0.2s;">
                    Continue →
                </button>
                <button onclick="createBatchWithoutOrder()" style="flex: 1; padding: 14px 20px; background: white; color: #666; border: 2px solid #DDD; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">
                    Create Without Order
                </button>
            </div>
            
            <div style="text-align: center; margin-top: 16px;">
                <button onclick="closeModal()" style="background: none; border: none; color: #999; font-size: 13px; cursor: pointer; text-decoration: underline;">
                    Cancel
                </button>
            </div>
        </div>
    `;

    showModal(html, '');
}

// Proceed with selected job order
function proceedWithJobOrder() {
    const select = document.getElementById('selectedJobOrder');
    const orderId = select.value;

    if (!orderId) {
        showNotification('Please select a job order', 'warning');
        return;
    }

    const jobOrder = (AppState.jobOrders || []).find(o => o.id === orderId);
    if (!jobOrder) {
        showNotification('Job order not found', 'error');
        return;
    }

    closeModal();
    setTimeout(() => {
        openNewBatchModalWithOrder(jobOrder);
    }, 300);
}

// Create batch without job order (original flow)
function createBatchWithoutOrder() {
    closeModal();
    setTimeout(() => {
        openNewBatchModalOriginal();
    }, 300);
}

// Original new batch modal without job order
function openNewBatchModalOriginal() {
    // Get available fabrics and accessories from inventory
    const availableFabrics = (AppState.inventoryManagementItems || []).filter(i =>
        i.category === 'Fabric' || i.type === 'fabric'
    );

    const accessoryCategories = ['Accessory', 'Accessories', 'Button', 'Zipper', 'Fastener'];
    const availableAccessories = (AppState.inventoryManagementItems || []).filter(i =>
        accessoryCategories.includes(i.category) || i.type === 'accessory'
    );

    // Get available employees (only Staff role)
    const availableEmployees = (AppState.employees || []).filter(emp =>
        emp.status !== 'Inactive' && emp.status !== 'Terminated' &&
        (emp.role === 'Staff' || emp.role === 'staff')
    );

    const html = `
        <div style="max-width: 800px; width: 100%;">
            <form id="newBatchForm" style="display: flex; flex-direction: column; gap: 20px;">
                
                <!-- Client/Order Details Section -->
                <div style="background: #F8F6F1; padding: 20px; border-radius: 8px;">
                    <h3 style="margin: 0 0 16px 0; color: #1A2332; font-size: 16px; font-weight: 700;">Client & Order Details</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Client Name *</label>
                            <input type="text" id="newBatch_clientName" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px;" placeholder="Enter client name">
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Garment Type *</label>
                            <input type="text" id="newBatch_garmentType" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px;" placeholder="e.g., T-Shirt, Hoodie">
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Quantity (pcs) *</label>
                            <input type="number" id="newBatch_quantity" required min="1" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px;" placeholder="0">
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Initial Status</label>
                            <div style="background: #FEF3C7; border: 2px solid #F59E0B; padding: 10px 12px; border-radius: 6px; font-size: 14px; color: #92400E; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                                <span>⏳</span> Pending (0%)
                            </div>
                            <p style="margin: 6px 0 0 0; font-size: 11px; color: #6B7280;">Batch will start at Pending. Update stage later in Production.</p>
                        </div>
                        
                        <div style="grid-column: span 2;">
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">
                                👤 Assign to Employee
                                ${availableEmployees.length === 0 ? '<span style="color: #F59E0B; font-size: 11px; margin-left: 8px;">(No employees available)</span>' : ''}
                            </label>
                            <select id="newBatch_assignedTo" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; ${availableEmployees.length === 0 ? 'background: #F9F9F9; cursor: not-allowed;' : ''}">
                                <option value="">-- Not Assigned --</option>
                                ${availableEmployees.map(emp => `
                                    <option value="${emp.id}">
                                        ${emp.name} - ${emp.role || 'Staff'} ${emp.department ? `(${emp.department})` : ''}
                                    </option>
                                `).join('')}
                            </select>
                            ${availableEmployees.length === 0 ?
            '<p style="margin: 6px 0 0 0; font-size: 12px; color: #6B7280;">💡 Add employees in the Employee module to assign batches</p>' :
            '<p style="margin: 6px 0 0 0; font-size: 12px; color: #6B7280;">Optional: Leave unassigned to assign later</p>'
        }
                        </div>
                    </div>
                </div>

                <!-- Notes -->
                <div>
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 14px;">Production Notes (Optional)</label>
                    <textarea id="newBatch_notes" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 8px; font-size: 14px; font-family: 'DM Sans', sans-serif; resize: vertical; min-height: 80px;" placeholder="Any special instructions..."></textarea>
                </div>

                <!-- Action Buttons -->
                <div style="display: flex; gap: 10px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                    <button type="submit" style="flex: 1; padding: 14px 16px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: all 0.2s;">
                        ✓ Create Batch
                    </button>
                    <button type="button" onclick="closeModal()" style="flex: 0 0 120px; padding: 14px 16px; background: white; color: #666; border: 2px solid #DDD; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    `;

    showModal(html, 'Create New Production Batch');

    // Handle form submission
    const form = document.getElementById('newBatchForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await createBatchWithMaterials();
        });
    }
}

// Add a fabric row to the materials selection
function addFabricRow() {
    const fabricsList = document.getElementById('fabricsList');
    if (!fabricsList) return;

    const fabrics = window._batchModalData?.fabrics || [];
    const rowId = 'fabric_' + Date.now();

    const row = document.createElement('div');
    row.id = rowId;
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 1fr 40px; gap: 12px; align-items: center;';

    let fabricOptions = '<option value="">-- Select Fabric --</option>';
    fabrics.forEach(f => {
        fabricOptions += `<option value="${f.sku}" data-color="${f.color || ''}" data-stock="${f.quantity || 0}">${f.name}${f.color ? ' - ' + f.color : ''} (Stock: ${f.quantity || 0} ${f.unit || 'yds'})</option>`;
    });

    row.innerHTML = `
        <select class="fabric-select" style="padding: 8px; border: 1px solid #E8E4D9; border-radius: 4px; font-size: 13px;">
            ${fabricOptions}
        </select>
        <input type="number" class="fabric-quantity" placeholder="Yards" min="0" step="0.1" style="padding: 8px; border: 1px solid #E8E4D9; border-radius: 4px; font-size: 13px;">
        <div class="fabric-stock" style="font-size: 12px; color: #666; padding: 8px;">-</div>
        <button type="button" onclick="document.getElementById('${rowId}').remove()" style="padding: 6px; background: #FADBD8; color: #E74C3C; border: none; border-radius: 4px; cursor: pointer; font-size: 16px;">×</button>
    `;

    fabricsList.appendChild(row);

    // Add change listener to update stock display and suggest yards
    const select = row.querySelector('.fabric-select');
    const quantityInput = row.querySelector('.fabric-quantity');

    select.addEventListener('change', function () {
        const stockDiv = row.querySelector('.fabric-stock');
        const selected = this.options[this.selectedIndex];
        const stock = selected.getAttribute('data-stock') || 0;
        stockDiv.textContent = stock > 0 ? `${stock} available` : 'Out of stock';
        stockDiv.style.color = stock > 0 ? '#27AE60' : '#E74C3C';

        // Calculate suggested yards based on batch quantity
        updateSuggestedYards();
    });

    // Update suggested yards when batch quantity changes
    function updateSuggestedYards() {
        const batchQuantity = parseInt(document.getElementById('newBatch_quantity')?.value) || 0;
        if (batchQuantity > 0 && select.value) {
            // Suggested formula: 2 yards per garment (adjustable based on garment type)
            const suggestedYards = (batchQuantity * 2).toFixed(1);

            // Pre-fill the value if input is empty, otherwise just update placeholder
            if (!quantityInput.value) {
                quantityInput.value = suggestedYards;
                quantityInput.style.background = '#FFFBEB';
                quantityInput.style.borderColor = '#F59E0B';
            }
            quantityInput.placeholder = `Recommended: ${suggestedYards} yds (editable)`;

            // Add a hint below the input
            let hintDiv = row.querySelector('.yards-hint');
            if (!hintDiv) {
                hintDiv = document.createElement('div');
                hintDiv.className = 'yards-hint';
                hintDiv.style.cssText = 'grid-column: 2; font-size: 11px; color: #F59E0B; margin-top: -8px;';
                row.appendChild(hintDiv);
            }
            hintDiv.textContent = `💡 Auto-filled based on ${batchQuantity} pcs × 2 yards/pc`;
        }
    }

    // Listen to quantity changes in the main form
    const batchQuantityInput = document.getElementById('newBatch_quantity');
    if (batchQuantityInput) {
        batchQuantityInput.addEventListener('input', updateSuggestedYards);
    }
}

// Add an accessory row to the materials selection
function addAccessoryRow() {
    const accessoriesList = document.getElementById('accessoriesList');
    if (!accessoriesList) return;

    const accessories = window._batchModalData?.accessories || [];
    const rowId = 'accessory_' + Date.now();

    const row = document.createElement('div');
    row.id = rowId;
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 1fr 40px; gap: 12px; align-items: center;';

    let accessoryOptions = '<option value="">-- Select Accessory --</option>';
    accessories.forEach(a => {
        accessoryOptions += `<option value="${a.sku}" data-stock="${a.quantity || 0}">${a.name} (Stock: ${a.quantity || 0} ${a.unit || 'units'})</option>`;
    });

    row.innerHTML = `
        <select class="accessory-select" style="padding: 8px; border: 1px solid #E8E4D9; border-radius: 4px; font-size: 13px;">
            ${accessoryOptions}
        </select>
        <input type="number" class="accessory-quantity" placeholder="Quantity" min="0" step="1" style="padding: 8px; border: 1px solid #E8E4D9; border-radius: 4px; font-size: 13px;">
        <div class="accessory-stock" style="font-size: 12px; color: #666; padding: 8px;">-</div>
        <button type="button" onclick="document.getElementById('${rowId}').remove()" style="padding: 6px; background: #FADBD8; color: #E74C3C; border: none; border-radius: 4px; cursor: pointer; font-size: 16px;">×</button>
    `;

    accessoriesList.appendChild(row);

    // Add change listener to update stock display
    const select = row.querySelector('.accessory-select');
    select.addEventListener('change', function () {
        const stockDiv = row.querySelector('.accessory-stock');
        const selected = this.options[this.selectedIndex];
        const stock = selected.getAttribute('data-stock') || 0;
        stockDiv.textContent = stock > 0 ? `${stock} available` : 'Out of stock';
        stockDiv.style.color = stock > 0 ? '#27AE60' : '#E74C3C';
    });
}

// Create batch from job order
// Create batch with materials selection and auto-deduction
async function createBatchWithMaterials() {
    try {
        // Get form values
        const clientName = document.getElementById('newBatch_clientName')?.value?.trim();
        const garmentType = document.getElementById('newBatch_garmentType')?.value?.trim();
        const quantity = parseInt(document.getElementById('newBatch_quantity')?.value) || 0;
        const notes = document.getElementById('newBatch_notes')?.value?.trim() || '';

        // Validation
        if (!clientName) {
            showNotification('Please enter client name', 'warning');
            return;
        }
        if (!garmentType) {
            showNotification('Please enter garment type', 'warning');
            return;
        }
        if (quantity <= 0) {
            showNotification('Please enter a valid quantity', 'warning');
            return;
        }
        // Stage validation removed - batch always starts at Pending (0%)

        showLoading();

        // Collect selected fabrics
        const selectedFabrics = [];
        document.querySelectorAll('.fabric-select').forEach((select, index) => {
            const sku = select.value;
            const quantityInput = select.closest('div').querySelector('.fabric-quantity');
            const qty = parseFloat(quantityInput?.value) || 0;

            if (sku && qty > 0) {
                const option = select.options[select.selectedIndex];
                selectedFabrics.push({
                    sku: sku,
                    name: option.text.split('(Stock:')[0].trim(),
                    quantity: qty,
                    color: option.getAttribute('data-color') || ''
                });
            }
        });

        // Collect selected accessories
        const selectedAccessories = [];
        document.querySelectorAll('.accessory-select').forEach((select, index) => {
            const sku = select.value;
            const quantityInput = select.closest('div').querySelector('.accessory-quantity');
            const qty = parseFloat(quantityInput?.value) || 0;

            if (sku && qty > 0) {
                const option = select.options[select.selectedIndex];
                selectedAccessories.push({
                    sku: sku,
                    name: option.text.split('(Stock:')[0].trim(),
                    quantity: qty
                });
            }
        });

        // Create batch ID
        const batchId = 'BATCH-' + Date.now();

        // Get job order ID if this batch is linked to a job order
        const jobOrderId = document.getElementById('newBatch_jobOrderId')?.value || null;

        // Get assigned employee ID
        const assignedToId = document.getElementById('newBatch_assignedTo')?.value || null;
        let assignedToName = null;

        if (assignedToId) {
            const employee = (AppState.employees || []).find(emp => emp.id === assignedToId);
            if (employee) {
                assignedToName = employee.name;
                console.log('✓ Batch assigned to:', assignedToName);
            }
        }

        // Create production batch object
        const newBatch = {
            batchId: batchId,
            clientName: clientName,
            garmentType: garmentType,
            quantity: quantity,
            currentStage: 'Pending',  // Always start at Pending
            status: 'pending',
            progress: 0,  // Always start at 0%
            productionNotes: notes,
            fabrics: selectedFabrics,
            accessories: selectedAccessories,
            createdAt: new Date().toISOString(),
            createdBy: AppState.currentUser?.email || 'unknown',
            orgId: AppState.currentUser?.orgId || 'default',
            serviceType: document.getElementById('newBatch_serviceType')?.value || '',
            deliveryType: document.getElementById('newBatch_deliveryType')?.value || '',
            jobOrderRef: document.getElementById('newBatch_jobOrderRef')?.value || null
        };

        // Add jobOrderId if this batch is linked to a job order
        if (jobOrderId) {
            newBatch.jobOrderId = jobOrderId;
            console.log('✓ Batch linked to job order:', jobOrderId);
        }

        // Add assigned employee if selected
        if (assignedToId && assignedToName) {
            newBatch.assignedTo = assignedToId;
            newBatch.assignedToName = assignedToName;
        }

        newBatch.materials = [
            ...selectedFabrics.map(fabric => {
                const inventoryItem = AppState.inventoryManagementItems?.find(i => i.sku === fabric.sku) || {};
                return {
                    materialId: fabric.sku,
                    sku: fabric.sku,
                    name: fabric.name,
                    category: inventoryItem.category || 'Fabric',
                    color: fabric.color || inventoryItem.color || '',
                    unit: inventoryItem.unit || 'yards',
                    supplier: inventoryItem.supplier || '',
                    qty: fabric.quantity,
                    plannedQty: fabric.quantity,
                    unitPrice: parseFloat(inventoryItem.unitPrice || 0) || 0,
                    status: inventoryItem.status || 'Available'
                };
            }),
            ...selectedAccessories.map(accessory => {
                const inventoryItem = AppState.inventoryManagementItems?.find(i => i.sku === accessory.sku) || {};
                return {
                    materialId: accessory.sku,
                    sku: accessory.sku,
                    name: accessory.name,
                    category: inventoryItem.category || 'Accessory',
                    color: inventoryItem.color || '',
                    unit: inventoryItem.unit || 'pcs',
                    supplier: inventoryItem.supplier || '',
                    qty: accessory.quantity,
                    plannedQty: accessory.quantity,
                    unitPrice: parseFloat(inventoryItem.unitPrice || 0) || 0,
                    status: inventoryItem.status || 'Available'
                };
            })
        ];

        // Initialize inventory arrays if needed
        if (!AppState.inventoryManagementItems) AppState.inventoryManagementItems = [];
        if (!AppState.inventoryDeductionHistory) AppState.inventoryDeductionHistory = [];

        // Deduct materials from inventory
        const deductedItems = [];
        const deductionRecord = {
            id: 'DED-' + Date.now(),
            batchId: batchId,
            orderId: jobOrderId || 'N/A',
            customerName: clientName,
            garmentType: garmentType,
            quantity: quantity,
            timestamp: new Date().toISOString(),
            deductionDate: new Date().toISOString(),
            deductedBy: AppState.currentUser?.email || 'unknown',
            deductedItems: [],
            reason: 'Production batch created'
        };

        if (false) {
            // Deduct fabrics
            selectedFabrics.forEach(fabric => {
                const inventoryItem = AppState.inventoryManagementItems.find(i => i.sku === fabric.sku);
                if (inventoryItem) {
                    const beforeQty = inventoryItem.quantity || 0;
                    inventoryItem.quantity = Math.max(0, beforeQty - fabric.quantity);

                    deductedItems.push(`${fabric.name}: ${fabric.quantity} yards (${beforeQty} → ${inventoryItem.quantity})`);

                    deductionRecord.deductedItems.push({
                        sku: fabric.sku,
                        itemName: fabric.name,
                        quantity: fabric.quantity,
                        unit: 'yards',
                        unitPrice: parseFloat(inventoryItem.unitPrice || 0),
                        totalPrice: parseFloat((inventoryItem.unitPrice || 0) * fabric.quantity),
                        lowStock: inventoryItem.quantity < 10
                    });
                }
            });

            // Deduct accessories
            selectedAccessories.forEach(accessory => {
                const inventoryItem = AppState.inventoryManagementItems.find(i => i.sku === accessory.sku);
                if (inventoryItem) {
                    const beforeQty = inventoryItem.quantity || 0;
                    inventoryItem.quantity = Math.max(0, beforeQty - accessory.quantity);

                    deductedItems.push(`${accessory.name}: ${accessory.quantity} units (${beforeQty} → ${inventoryItem.quantity})`);

                    deductionRecord.deductedItems.push({
                        sku: accessory.sku,
                        itemName: accessory.name,
                        quantity: accessory.quantity,
                        unit: 'units',
                        unitPrice: parseFloat(inventoryItem.unitPrice || 0),
                        totalPrice: parseFloat((inventoryItem.unitPrice || 0) * accessory.quantity),
                        lowStock: inventoryItem.quantity < 10
                    });
                }
            });

            // Add deduction record to history if any items were deducted
            if (deductionRecord.deductedItems.length > 0) {
                AppState.inventoryDeductionHistory.push(deductionRecord);
            }
        }

        // Save to Firestore
        if (!AppState.productions) {
            AppState.productions = [];
        }
        AppState.productions.push(newBatch);

        // Sync to Firestore
        await syncNow('productions');

        hideLoading();

        // Close form modal first
        closeModal();

        // Reload production page
        loadProductionContent();

        // Show success message after modal closes (already has OK button that closes)
        setTimeout(() => {
            let message = `✓ Production batch ${batchId} created successfully!`;
            if (deductedItems.length > 0) {
                message += '\n\n📦 Materials Deducted:\n' + deductedItems.join('\n');
            }
            showMessage('Success', message, 'success');
        }, 300);

    } catch (error) {
        hideLoading();
        console.error('Error creating batch with materials:', error);
        showMessage('Error', 'Failed to create batch: ' + error.message, 'error');
    }
}

// Open Update Batch Stage Modal
function openUpdateBatchStageModal(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;

    const stages = ['Designing', 'Cutting', 'Sewing', 'Completed'];
    const stageToProgress = { 'Designing': 25, 'Cutting': 50, 'Sewing': 75, 'Completed': 100 };
    const currentIndex = stages.indexOf(batch.currentStage);

    const modalContent = `
        <div class="quotation-form-section">
            <div class="q-section-header">
                <h2>Update Production Stage</h2>
                <p>Batch: ${batch.batchId}</p>
            </div>

            <div class="q-form-group">
                <label>Current Stage</label>
                <input type="text" class="q-input" value="${batch.status === 'pending' ? 'Pending' : batch.currentStage}" disabled>
            </div>

            <div class="q-form-group">
                <label>Move to Stage <span class="q-required">*</span></label>
                <select id="newStage" class="q-input" onchange="updateStagePercentageModal()">
                    ${stages.map((stage, idx) => `
                        <option value="${stage}" ${idx === currentIndex ? 'selected' : ''}>${stage}</option>
                    `).join('')}
                </select>
            </div>

            <div class="q-form-group">
                <label>Progress % <span class="q-required">*</span></label>
                <input type="text" id="progressPercent" class="q-input" value="${batch.progress}" readonly disabled style="background: #f9f9f9; font-weight: 600;">
            </div>

            <div class="q-form-group">
                <label>Notes (Optional)</label>
                <textarea id="batchNotes" class="q-textarea" placeholder="Production notes..." style="height: 80px;">${batch.notes || ''}</textarea>
            </div>

            <div class="q-form-actions">
                <button class="q-btn q-btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="q-btn q-btn-primary" onclick="updateBatchStage('${batchId}')">Update Stage</button>
            </div>
        </div>
    `;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2>Update Batch Stage</h2>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${modalContent}
            </div>
        </div>
    `;

    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = '';
    modalContainer.appendChild(modal);

    // Initialize progress percentage
    updateStagePercentageModal();
}

// Update Batch Stage
// Auto-update percentage based on selected stage
function updateStagePercentage() {
    const stageSelect = document.getElementById('newStage');
    const progressInput = document.getElementById('progressPercent');
    const stageToProgress = {
        'Designing': 25,
        'Cutting': 50,
        'Sewing': 75,
        'Completed': 100
    };
    if (stageSelect && progressInput) {
        progressInput.value = stageToProgress[stageSelect.value] || 0;
    }
}

// Auto-update percentage based on selected stage (for modal version)
function updateStagePercentageModal() {
    const stageSelect = document.getElementById('newStage');
    const progressInput = document.getElementById('progressPercent');
    const stageToProgress = {
        'Designing': 25,
        'Cutting': 50,
        'Sewing': 75,
        'Completed': 100
    };
    if (stageSelect && progressInput) {
        progressInput.value = stageToProgress[stageSelect.value] || 0;
    }
}

async function updateBatchStage(batchId) {
    showLoading('Updating batch stage...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }

        // Note: `reworkProcessed` is used to avoid duplicating leftover/deduction work
        // but should not block normal stage updates. Proceed with updating stage.

        const newStage = document.getElementById('newStage')?.value;
        const progressPercent = document.getElementById('progressPercent')?.value;
        const notes = document.getElementById('batchNotes')?.value;
        const relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef) || null;
        const relatedJobOrder = (AppState.jobOrders || []).find(j =>
            String(j.id || '') === String(batch.jobOrderId || '') ||
            String(j.jobId || '') === String(batch.jobOrderId || '') ||
            String(j.jobId || '') === String(batch.jobOrderRef || '') ||
            String(j.id || '') === String(batch.jobOrderRef || '') ||
            String(j.orderRef || '') === String(batch.orderRef || '') ||
            String(j.orderRef || '') === String(batch.jobOrderRef || '')
        ) || null;
        const paymentStatus = relatedJobOrder && typeof getBillingPaymentStatus === 'function'
            ? getBillingPaymentStatus(relatedJobOrder)
            : 'unknown';
        const effectiveDeliveryType = String(batch.deliveryType || relatedOrder?.deliveryType || '').toLowerCase();

        if (!newStage) {
            hideLoading();
            showMessage('Required Fields', 'Please select a stage', 'warning');
            return;
        }

        if (isDeliveryTransitStage(newStage) && effectiveDeliveryType.includes('delivery') && paymentStatus !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Delivery orders can only be updated to Out for Delivery once the billing is fully paid.', 'warning');
            return;
        }

        if (isCompletedStage(newStage) && effectiveDeliveryType.includes('pickup') && paymentStatus !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Pickup orders can only be marked as Completed once the billing is fully paid.', 'warning');
            return;
        }

        // Validate: Cannot mark as Completed if batch was in rework and actuals haven't been entered
        if ((newStage === 'Completed' || newStage === 'Ready for Pickup' || newStage === 'Ready for Delivery') &&
            batch.reworkProcessed && !batch.materialsActualsSaved) {
            hideLoading();
            showMessage('Actuals Required', 'Please enter actual material costs (QC Actuals) before marking this reworked batch as Completed.', 'warning');
            return;
        }

        const previousStage = typeof mapStatusToPipelineKey === 'function'
            ? mapStatusToPipelineKey(batch)
            : (batch.currentStage || null);
        batch.currentStage = newStage;
        batch.progress = computeProductionStageProgress(
            batch.serviceType || relatedJobOrder?.serviceType || 'Cutting and Sewing',
            batch.deliveryType || relatedOrder?.deliveryType || 'For Pickup',
            newStage,
            batch.status,
            newStage === 'Completed'
        );
        batch.notes = notes;
        batch.lastUpdated = new Date().toLocaleDateString();

        // Change status from pending to in_production when stage is updated
        if (batch.status === 'pending') {
            batch.status = 'in_production';
        }

        // Update related job order status and stage
        // Find job order by the jobOrderId (which may be Firestore doc ID or human-readable jobId)
        const jobToUpdate = AppState.jobOrders.find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
        if (jobToUpdate) {
            jobToUpdate.stage = newStage;
            jobToUpdate.progress = batch.progress;
            jobToUpdate.deliveryType = batch.deliveryType || jobToUpdate.deliveryType;
            if (isPickupReadyStage(newStage)) {
                jobToUpdate.status = 'ready_for_pickup';
            } else if (isDeliveryTransitStage(newStage)) {
                jobToUpdate.status = 'ready_for_delivery';
            } else if (isCompletedStage(newStage)) {
                jobToUpdate.status = 'completed';
            } else {
                jobToUpdate.status = 'in-progress';
            }
            console.log('✓ Updated job order status:', jobToUpdate.status, 'stage:', newStage, 'progress:', progressPercent);
        }

        // Update related order status based on batch stage
        if (batch.jobOrderRef || batch.orderRef) {
            const order = AppState.orders.find(o => o.orderId === batch.jobOrderRef || o.orderId === batch.orderRef);
            if (order) {
                if (isPickupReadyStage(newStage)) {
                    order.status = 'ready_for_pickup';
                } else if (isDeliveryTransitStage(newStage)) {
                    order.status = 'ready_for_delivery';
                } else if (isCompletedStage(newStage)) {
                    order.status = 'completed';
                } else {
                    order.status = 'in_production';
                }
            }
        }

        if (typeof updateBatchStageHistory === 'function') {
            updateBatchStageHistory(batch, previousStage, batch.currentStage, batch.assignedTo || '', batch.assignedToName || batch.assignedWorker || '');
        }

        // Explicitly mark collections as dirty (modified objects, not array length change)
        await syncNowImmediate('productions', 'jobOrders', 'orders');
        hideLoading();
        closeModal();

        // Refresh all relevant views
        loadProductionContent();
        renderProductionTable();

        // Refresh job orders view if it's currently displayed
        const jobOrdersContainer = document.getElementById('jobOrdersListContainer');
        if (jobOrdersContainer && jobOrdersContainer.offsetParent !== null) {
            renderJobOrdersList();
        }

        updateDashboardStats();
        showMessage('Success', 'Batch stage updated successfully!', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error updating batch:', error);
        showMessage('Error', 'Failed to update batch: ' + error.message, 'error');
    }
}

// Complete Batch Production
function confirmCompleteBatchProduction(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;
    const modal = createModal('Complete Batch Production', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark batch <strong>${batchId}</strong> as completed?</p>
            <p style="margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Garment: ${batch.garmentType}</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Quantity: ${batch.quantity} units</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="completeBatchProductionConfirmed('${batchId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Complete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function completeBatchProductionConfirmed(batchId) {
    showLoading('Completing batch...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) return;

        // Check if related order is discarded
        const relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef);
        if (relatedOrder && relatedOrder.isDiscarded) {
            hideLoading();
            showMessage('Error', 'Cannot complete batch for discarded order. Delete batch instead.', 'error');
            return;
        }

        const relatedJobOrder = (AppState.jobOrders || []).find(j =>
            String(j.id || '') === String(batch.jobOrderId || '') ||
            String(j.jobId || '') === String(batch.jobOrderId || '') ||
            String(j.jobId || '') === String(batch.jobOrderRef || '') ||
            String(j.id || '') === String(batch.jobOrderRef || '') ||
            String(j.orderRef || '') === String(batch.orderRef || '') ||
            String(j.orderRef || '') === String(batch.jobOrderRef || '')
        ) || null;
        const paymentStatus = relatedJobOrder && typeof getBillingPaymentStatus === 'function'
            ? getBillingPaymentStatus(relatedJobOrder)
            : 'unknown';
        const isPickupOrder = String(batch.deliveryType || relatedOrder?.deliveryType || '').toLowerCase().includes('pickup');
        if (isPickupOrder && paymentStatus !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Pickup orders can only be marked as Completed once the billing is fully paid.', 'warning');
            return;
        }

        // Validate: reworked batches require actuals to be entered before completing
        if (batch.reworkProcessed && !batch.materialsActualsSaved) {
            hideLoading();
            showMessage('Actuals Required', 'Please enter actual material costs via the QC Actuals button before marking this reworked batch as Completed.', 'warning');
            return;
        }

        const previousStage = typeof mapStatusToPipelineKey === 'function'
            ? mapStatusToPipelineKey(batch)
            : (batch.currentStage || null);
        batch.status = 'completed';
        batch.progress = 100;
        batch.currentStage = 'Completed';
        batch.completionDate = new Date().toLocaleDateString();
        if (typeof updateBatchStageHistory === 'function') {
            updateBatchStageHistory(batch, previousStage, 'Completed', batch.assignedTo || '', batch.assignedToName || batch.assignedWorker || '');
        }

        // Update related job order status to completed (match on either Firestore doc ID or human-readable jobId)
        const completedJob = AppState.jobOrders.find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
        if (completedJob) {
            completedJob.status = 'completed';
            completedJob.stage = 'Completed';
            completedJob.progress = 100;
            console.log('✓ Job order marked as completed:', completedJob.clientName);
        }

        // Update related order status to production_complete
        if (batch.jobOrderRef || batch.orderRef) {
            const order = AppState.orders.find(o => o.orderId === batch.jobOrderRef || o.orderId === batch.orderRef);
            if (order) {
                order.status = 'production_complete';
            }
        }

        // Explicitly mark collections as dirty (modified objects, not array length change)
        await syncNow('productions', 'jobOrders', 'orders');
        hideLoading();
        closeModal();
        loadProductionContent();

        // Refresh job orders view if it's currently displayed
        const jobOrdersContainer = document.getElementById('jobOrdersListContainer');
        if (jobOrdersContainer && jobOrdersContainer.offsetParent !== null) {
            renderJobOrdersList();
        }

        renderInventoryTabs();
        // Also refresh the Inventory Catalog so produced items appear there immediately
        if (typeof renderOrderCatalog === 'function') renderOrderCatalog();
        if (typeof updateOrderStats === 'function') updateOrderStats();
        updateDashboardStats();
        showMessage('Success', 'Batch ' + batchId + ' marked as completed. Items will be added to inventory after QC inspection.', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to complete batch: ' + error.message, 'error');
    }
}

async function completeBatchProduction(batchId) {
    confirmCompleteBatchProduction(batchId);
}

// Open QC Inspection Modal
function openQCInspectionModal(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;

    if (batch.materialsActualsSaved) {
        const overlay = document.createElement('div');
        overlay.className = 'ma-overlay';
        overlay.id = 'maActualsOverlay';
        overlay.innerHTML = `
            <div class="ma-modal">
                <div class="ma-head">
                    <div>
                        <div class="ma-badge">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
                            Quality Control
                        </div>
                        <div class="ma-title">QC Material Review — ${batchId}</div>
                        <div class="ma-sub">Materials already confirmed for this batch.</div>
                    </div>
                    <button class="ma-close" onclick="document.getElementById('maActualsOverlay').remove()">&times;</button>
                </div>
                <div class="ma-body" style="padding:22px 28px;">
                    <div class="ma-note" style="background:#ECFDF5;border-color:#A7F3D0;color:#166534;">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                        <span>QC material actuals have already been confirmed for this batch. No further action is required here.</span>
                    </div>
                </div>
                <div class="ma-foot">
                    <button class="ma-btn ma-btn-ghost" onclick="document.getElementById('maActualsOverlay').remove()">Close</button>
                </div>
            </div>
        `;
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
        document.body.appendChild(overlay);
        return;
    }

    const materials = getQCActualMaterials(batch);

    // Debug: log what we found so you can diagnose in browser console
    console.log('[QC Modal] batchId:', batchId);
    console.log('[QC Modal] batch.jobOrderId:', batch.jobOrderId, '| batch.jobOrderRef:', batch.jobOrderRef);
    console.log('[QC Modal] materials length:', materials.length);
    console.log('[QC Modal] batch.materials:', batch.materials);
    console.log('[QC Modal] jobOrder.materials:', getLinkedJobOrder(batchId)?.materials);
    console.log('[QC Modal] Final materials count:', materials.length);

    const totalQty = parseInt(batch.quantity) || 0;

    // Inject styles once
    if (!document.getElementById('matActualsStyles')) {
        const s = document.createElement('style');
        s.id = 'matActualsStyles';
        s.textContent = `
            .ma-overlay { position:fixed;top:0;right:0;bottom:0;left:0;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px; }
            .ma-modal { position:relative;z-index:2147483647;background:#fff;border-radius:16px;width:100%;max-width:1180px;max-height:93vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.18); }
            .ma-head { padding:20px 28px 16px;border-bottom:1px solid #f1f5f9;display:flex;align-items:flex-start;justify-content:space-between; }
            .ma-badge { display:inline-flex;align-items:center;gap:6px;background:#ede9fe;color:#5b21b6;border-radius:6px;padding:3px 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px; }
            .ma-title { font-size:18px;font-weight:700;color:#111827; }
            .ma-sub { font-size:13px;color:#6b7280;margin-top:3px; }
            .ma-close { background:none;border:none;cursor:pointer;color:#9ca3af;font-size:22px;line-height:1;padding:0; }
            .ma-close:hover { color:#374151; }
            .ma-body { padding:22px 28px;overflow-y:auto;flex:1; }
            .ma-note { background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:11px 14px;font-size:12px;color:#92400e;margin-bottom:16px;display:flex;gap:8px;align-items:flex-start; }
            .ma-note svg { flex-shrink:0;width:15px;height:15px;margin-top:1px; }
            .ma-summary { background:linear-gradient(135deg,#1e293b,#334155);border-radius:10px;padding:16px 22px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:16px; }
            .ma-sum-item { text-align:center; }
            .ma-sum-lbl { font-size:11px;color:rgba(255,255,255,.6);text-transform:uppercase;letter-spacing:.06em;font-weight:600;margin-bottom:4px; }
            .ma-sum-val { font-size:22px;font-weight:700;color:#fff;font-family:monospace; }
            .ma-sum-val.green { color:#34d399; }
            .ma-sum-val.red { color:#f87171; }
            .ma-table-wrap { border:1px solid #e5e9f0;border-radius:10px;overflow:auto;margin-bottom:16px; }
            .ma-table { width:100%;border-collapse:collapse;min-width:1000px; }
            .ma-table thead { background:#f9fafb;border-bottom:2px solid #e5e9f0; }
            .ma-table th { padding:10px 10px;font-size:11px;font-weight:700;color:#6b7280;text-align:left;text-transform:uppercase;letter-spacing:.05em;white-space:nowrap; }
            .ma-table th.col-act { background:#fef3c7;color:#92400e;border-left:2px solid #fde68a;border-right:2px solid #fde68a; }
            .ma-table td { padding:10px 10px;border-bottom:1px solid #f1f5f9;vertical-align:middle;font-size:13px;color:#374151; }
            .ma-table td.col-act { background:#fffdf0;border-left:2px solid #fde68a;border-right:2px solid #fde68a; }
            .ma-table tr:last-child td { border-bottom:none; }
            .ma-table tr:hover td { background:#fafbfc; }
            .ma-table tr:hover td.col-act { background:#fef9e7; }
            .ma-ro { display:block;width:100%;padding:5px 8px;border:1px solid #e5e9f0;border-radius:6px;font-size:12px;font-family:inherit;color:#374151;background:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
            .ma-actual { padding:6px 8px;border:2px solid #f59e0b;border-radius:6px;font-size:13px;font-family:inherit;width:90px;color:#111827;background:#fff;text-align:right;transition:border-color .2s; }
            .ma-actual:focus { outline:none;border-color:#d97706;box-shadow:0 0 0 3px rgba(245,158,11,.12); }
            .ma-actual.over { border-color:#ef4444;background:#fef2f2;color:#dc2626; }
            .ma-actual.ok   { border-color:#10b981;background:#f0fdf4;color:#059669; }
            .var-pill { display:inline-block;padding:3px 8px;border-radius:5px;font-size:11px;font-weight:700;white-space:nowrap; }
            .var-pos  { background:#d1fae5;color:#065f46; }
            .var-neg  { background:#fee2e2;color:#991b1b; }
            .var-zero { background:#f3f4f6;color:#6b7280; }
            .ma-info-alert { background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:11px 14px;font-size:12px;color:#1e40af;display:flex;gap:8px;align-items:flex-start; }
            .ma-info-alert svg { flex-shrink:0;width:14px;height:14px;margin-top:1px; }
            .ma-foot { padding:14px 28px;border-top:1px solid #f1f5f9;display:flex;gap:10px;justify-content:space-between;align-items:center; }
            .ma-btn { padding:7px 16px;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;border:none;display:inline-flex;align-items:center;gap:6px;transition:all .2s; }
            .ma-btn-ghost { background:transparent;border:1px solid #e5e9f0;color:#374151; }
            .ma-btn-ghost:hover { background:#f9fafb; }
            .ma-btn-qc { background:#7c3aed;color:#fff; }
            .ma-btn-qc:hover { background:#6d28d9; }
            .st-available { background:#fef3c7;color:#92400e;border:1px solid #fde047;border-radius:5px;padding:3px 8px;font-size:11px;font-weight:700; }
            .st-purchased  { background:#fef3c7;color:#92400e;border:1px solid #fde047;border-radius:5px;padding:3px 8px;font-size:11px;font-weight:700; }
            .st-pending    { background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:5px;padding:3px 8px;font-size:11px;font-weight:700; }
        `;
        document.head.appendChild(s);
    }

    // Build material rows HTML
    const buildRows = () => {
        if (!materials.length) {
            return `<tr><td colspan="10" style="text-align:center;padding:32px;color:#9ca3af;">No materials have been added through production updates yet.</td></tr>`;
        }
        return materials.map((m, i) => {
            const qty = parseFloat(m.qty || m.quantity || 0);
            const unitPrice = parseFloat(m.unitPrice || m.unit_price || 0);
            const totalCost = (qty * unitPrice).toFixed(2);
            const actual = (m.actualUsed !== null && m.actualUsed !== undefined) ? m.actualUsed : '';
            const variance = actual !== '' ? (qty - Number(actual)) : null;
            const varHtml = variance === null
                ? `<span class="var-pill var-zero">—</span>`
                : variance > 0
                    ? `<span class="var-pill var-pos">+${variance.toFixed(2)} saved</span>`
                    : variance < 0
                        ? `<span class="var-pill var-neg">${Math.abs(variance).toFixed(2)} over</span>`
                        : `<span class="var-pill var-zero">Exact</span>`;
            const inputCls = actual === '' ? 'ma-actual' : (Number(actual) > qty ? 'ma-actual over' : 'ma-actual ok');
            const statusCls = m.status === 'Available' ? 'st-available' : m.status === 'Purchased' ? 'st-purchased' : 'st-pending';
            return `<tr id="maRow-${i}">
                <td><span class="ma-ro" style="font-weight:600;color:#111827;background:transparent;border-color:transparent;">${m.name || m.materialName || '—'}</span></td>
                <td><span class="ma-ro">${m.category || '—'}</span></td>
                <td><span class="ma-ro">${m.color || '—'}</span></td>
                <td><span class="ma-ro">${m.unit || '—'}</span></td>
                <td><span class="ma-ro">${m.supplier || m.supplierName || '—'}</span></td>
                <td><span class="ma-ro" style="text-align:right;">${qty}</span></td>
                <td><span class="ma-ro" style="text-align:right;">${unitPrice > 0 ? unitPrice.toFixed(2) : '—'}</span></td>
                <td><span class="ma-ro" style="text-align:right;">${unitPrice > 0 ? totalCost : '—'}</span></td>
                <td><span class="ma-ro">${escapeProductionHtml((m.stageDraftStages || []).join(', ') || 'Production')}</span></td>
                <td class="col-act">
                    <input type="number" class="${inputCls}" id="maActual-${i}" value="${actual}" min="0" step="0.01" placeholder="0" oninput="maOnInput(${i}, ${qty})">
                </td>
                <td class="col-act" id="maVar-${i}">${varHtml}</td>
            </tr>`;
        }).join('');
    };

    const overlay = document.createElement('div');
    overlay.className = 'ma-overlay';
    overlay.id = 'maActualsOverlay';
    overlay.innerHTML = `
        <div class="ma-modal">
            <div class="ma-head">
                <div>
                    <div class="ma-badge">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
                        Quality Control
                    </div>
                    <div class="ma-title">QC Material Review — ${batchId}</div>
                    <div class="ma-sub">${batch.clientName || '—'} · ${batch.garmentType || '—'} · ${totalQty} pcs produced</div>
                </div>
                <button class="ma-close" onclick="document.getElementById('maActualsOverlay').remove()">&times;</button>
            </div>
            <div class="ma-body">
                <div class="ma-note">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    <span>Review only the materials that were added through production updates, confirm the actual usage, and deduct inventory when you save.</span>
                </div>
                <div class="ma-summary">
                    <div class="ma-sum-item"><div class="ma-sum-lbl">Materials Listed</div><div class="ma-sum-val" id="maSumTotal">${materials.length}</div></div>
                    <div class="ma-sum-item"><div class="ma-sum-lbl">Within Estimate</div><div class="ma-sum-val green" id="maSumOk">0</div></div>
                    <div class="ma-sum-item"><div class="ma-sum-lbl">Over Estimate</div><div class="ma-sum-val red" id="maSumOver">0</div></div>
                </div>
                <div class="ma-table-wrap">
                    <table class="ma-table">
                        <thead>
                            <tr>
                                <th style="min-width:130px;">Material Name</th>
                                <th style="min-width:100px;">Category</th>
                                <th style="min-width:80px;">Color</th>
                                <th style="min-width:65px;">Unit</th>
                                <th style="min-width:120px;">Supplier</th>
                                <th style="min-width:90px;">Qty Purchased</th>
                                <th style="min-width:100px;">Unit Price (₱)</th>
                                <th style="min-width:105px;">Total Cost (₱)</th>
                                <th style="min-width:130px;">Source Stage</th>
                                <th class="col-act" style="min-width:110px;">★ Actual Used</th>
                                <th class="col-act" style="min-width:100px;">Variance</th>
                            </tr>
                        </thead>
                        <tbody id="maTableBody">${buildRows()}</tbody>
                    </table>
                </div>
                <div class="ma-info-alert">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                    <span>Saving these values will update inventory records and flag materials that exceeded planned usage for the purchasing team.</span>
                </div>
            </div>
            <div class="ma-foot">
                <button class="ma-btn ma-btn-ghost" onclick="document.getElementById('maActualsOverlay').remove()">Cancel</button>
                <div style="display:flex;gap:10px;">
                    <button class="ma-btn ma-btn-qc" onclick="maSaveActuals('${batchId}', ${materials.length})">
                        Confirm Materials
                    </button>
                </div>
            </div>
        </div>
    `;

    // Close on overlay click
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });

    document.body.appendChild(overlay);
    maUpdateSummary(materials.length);
}

// ─── Material Actuals Helpers ─────────────────────────────────────────────────
function maOnInput(i, plannedQty) {
    const inp = document.getElementById(`maActual-${i}`);
    const varCell = document.getElementById(`maVar-${i}`);
    if (!inp || !varCell) return;
    const val = inp.value;
    inp.className = 'ma-actual';
    if (val === '' || val === null) {
        varCell.innerHTML = `<span class="var-pill var-zero">—</span>`;
    } else {
        const num = Number(val);
        const variance = plannedQty - num;
        if (num > plannedQty) {
            inp.classList.add('over');
            varCell.innerHTML = `<span class="var-pill var-neg">${Math.abs(variance).toFixed(2)} over</span>`;
        } else if (num < plannedQty) {
            inp.classList.add('ok');
            varCell.innerHTML = `<span class="var-pill var-pos">+${variance.toFixed(2)} saved</span>`;
        } else {
            inp.classList.add('ok');
            varCell.innerHTML = `<span class="var-pill var-zero">Exact</span>`;
        }
    }
    // Count total rows from the table
    const total = document.querySelectorAll('[id^="maActual-"]').length;
    maUpdateSummary(total);
}

function maUpdateSummary(total) {
    let ok = 0, over = 0;
    document.querySelectorAll('[id^="maActual-"]').forEach(inp => {
        if (inp.value !== '') {
            if (inp.classList.contains('over')) over++;
            else ok++;
        }
    });
    const sumTotal = document.getElementById('maSumTotal');
    const sumOk = document.getElementById('maSumOk');
    const sumOver = document.getElementById('maSumOver');
    if (sumTotal) sumTotal.textContent = total;
    if (sumOk) sumOk.textContent = ok;
    if (sumOver) sumOver.textContent = over;
}

function maPrefillActuals(count) {
    for (let i = 0; i < count; i++) {
        const inp = document.getElementById(`maActual-${i}`);
        if (inp && inp.value === '') {
            // Read planned qty from the read-only cell (7th td in that row)
            const row = document.getElementById(`maRow-${i}`);
            if (row) {
                const cells = row.querySelectorAll('td');
                const plannedQty = parseFloat(cells[5]?.querySelector('.ma-ro')?.textContent) || 0;
                inp.value = plannedQty;
                maOnInput(i, plannedQty);
            }
        }
    }
}

async function maSaveActuals(batchId, count) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    const materials = getQCActualMaterials(batch);

    // ── 1. Collect actuals from inputs & validate client-side ─────────────────
    let allFilled = true;
    const actuals = [];
    const validationErrors = [];

    for (let i = 0; i < count; i++) {
        const inp = document.getElementById(`maActual-${i}`);
        const val = inp ? inp.value.trim() : '';
        if (val === '') { allFilled = false; continue; }

        const num = Number(val);
        const m = materials[i];
        if (!m) continue;

        const plannedQty = parseFloat(m.qty || m.quantity || 0);
        const matName = m.name || m.materialName || `Material ${i + 1}`;

        if (isNaN(num) || num < 0) {
            validationErrors.push(`${matName}: actual quantity cannot be negative.`);
            continue;
        }
        if (plannedQty > 0 && num > plannedQty * 1.5) {
            validationErrors.push(
                `${matName}: actual (${num}) exceeds 150% of planned (${plannedQty}). ` +
                `Please verify or update the job order plan.`
            );
            continue;
        }

        m.actualUsed = num;
        actuals.push({
            name: m.name || m.materialName || '',
            sku: m.sku || '',
            status: m.status || 'Available',
            unit: m.unit || 'pcs',
            unitPrice: parseFloat(m.unitPrice || m.unit_price || 0),
            actualUsed: num,
            plannedQty,
            // kept for local over-flag display only
            material: m,
            isOver: num > plannedQty,
            overBy: Math.max(0, num - plannedQty),
        });
    }

    if (validationErrors.length > 0) {
        alert('⚠️ Please fix the following before saving:\n\n' + validationErrors.join('\n'));
        return;
    }

    if (!allFilled) {
        if (!confirm('Some materials have no actual quantity entered. Save anyway?')) return;
    }

    showLoading('Saving material actuals...');

    // ── 2. Send actuals to server — server handles ALL inventory changes ───────
    //    POST /production/actuals.php
    //    • deducts actual_used from inventory
    //    • returns leftovers (planned − actual) to inventory
    //    • patches billings.material_cost with Σ(actual × unit_price)
    //    • marks productions.materials_actuals_saved = 1
    const deductionResults = [];
    const deductionErrors = [];

    try {
        const res = await apiRequest('/production/actuals.php', 'POST', {
            batchId,
            actuals: actuals.map(e => ({
                name: e.name,
                sku: e.sku,
                status: e.status,
                unit: e.unit,
                unitPrice: e.unitPrice,
                actualUsed: e.actualUsed,
                plannedQty: e.plannedQty,
            })),
        });

        if (!res || !res.success) {
            hideLoading();
            alert('❌ Failed to save actuals: ' + (res?.message || 'Unknown server error'));
            return;
        }

        // Populate result arrays from server response for use in the toast/modal below
        (res.data?.deductionLog || []).forEach(d => {
            if (d.action === 'deducted') {
                deductionResults.push({ name: d.name, deducted: d.deducted, remaining: d.remaining });
            } else if (d.action === 'skipped') {
                deductionErrors.push({ name: d.name, reason: d.reason });
            }
        });

    } catch (err) {
        hideLoading();
        alert('❌ Network error while saving actuals: ' + err.message);
        return;
    }

    // ── 3. Flag over-estimate materials ───────────────────────────────────────
    const overItems = actuals.filter(e => e.isOver);
    if (overItems.length > 0) {
        if (!AppState.overEstimateFlags) AppState.overEstimateFlags = [];
        overItems.forEach(e => {
            AppState.overEstimateFlags.push({
                id: `OVER-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                batchId,
                materialName: e.material.name || e.material.materialName,
                plannedQty: e.plannedQty,
                actualUsed: e.actualUsed,
                overBy: e.overBy,
                unit: e.material.unit || '',
                flaggedAt: new Date().toISOString(),
                flaggedBy: AppState.currentUser?.username || 'system',
                resolved: false
            });
        });
    }

    // ── 3. Patch local batch state (optimistic) then reload from DB ───────────
    if (batch) {
        batch.materialsActualsSaved = true;
        batch.materialsActualsDate = new Date().toISOString().split('T')[0];

        // Auto-advance: QC → Packaging
        if (batch.currentStage === 'Quality Control' || batch.status === 'in_production') {
            batch.currentStage = 'Packaging';
            batch.progress = Math.max(batch.progress || 0, 90);
            batch.status = 'in_production';
        }
    }

    // ── 4. Reload all data from DB so inventory & billing reflect server truth ─
    try {
        await loadAllDataFromDB();
    } catch (e) {
        console.warn('Reload after actuals save failed (non-fatal):', e);
    }

    hideLoading();
    document.getElementById('maActualsOverlay')?.remove();
    loadProductionContent();
    updateDashboardStats?.();

    // ── 6. Show over-estimate warning modal (admin only) ──────────────────────
    const isAdmin = isAdminUser();
    if (overItems.length > 0 && isAdmin) {
        const overRows = overItems.map(e => `
            <tr>
                <td style="padding:10px 14px;font-weight:600;color:#111827;">${e.material.name || e.material.materialName || '—'}</td>
                <td style="padding:10px 14px;text-align:right;color:#374151;">${e.plannedQty} ${e.material.unit || ''}</td>
                <td style="padding:10px 14px;text-align:right;color:#dc2626;font-weight:700;">${e.actualUsed} ${e.material.unit || ''}</td>
                <td style="padding:10px 14px;text-align:right;">
                    <span style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:5px;padding:3px 8px;font-size:11px;font-weight:700;">+${e.overBy.toFixed(2)} over</span>
                </td>
            </tr>`).join('');

        const warnModal = document.createElement('div');
        warnModal.style.cssText = `position:fixed;inset:0;background:rgba(15,23,42,.5);backdrop-filter:blur(4px);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;`;
        warnModal.innerHTML = `
            <div style="background:#fff;border-radius:16px;width:100%;max-width:640px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.18);">
                <div style="background:#fef2f2;padding:20px 26px 16px;border-bottom:1px solid #fecaca;display:flex;align-items:flex-start;justify-content:space-between;">
                    <div>
                        <div style="display:inline-flex;align-items:center;gap:6px;background:#fee2e2;color:#dc2626;border-radius:6px;padding:3px 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px;">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                            Over-Estimate Alert
                        </div>
                        <div style="font-size:17px;font-weight:700;color:#111827;">Materials Exceeded Planned Usage</div>
                        <div style="font-size:12px;color:#6b7280;margin-top:3px;">${batchId} · ${overItems.length} material${overItems.length > 1 ? 's' : ''} over estimate — flagged for purchasing team</div>
                    </div>
                    <button onclick="this.closest('div[style]').remove()" style="background:none;border:none;cursor:pointer;color:#9ca3af;font-size:22px;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px 26px;">
                    <div style="border:1px solid #e5e9f0;border-radius:10px;overflow:hidden;margin-bottom:18px;">
                        <table style="width:100%;border-collapse:collapse;">
                            <thead style="background:#f9fafb;">
                                <tr>
                                    <th style="padding:9px 14px;text-align:left;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;">Material</th>
                                    <th style="padding:9px 14px;text-align:right;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;">Planned</th>
                                    <th style="padding:9px 14px;text-align:right;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;">Actual Used</th>
                                    <th style="padding:9px 14px;text-align:right;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;">Variance</th>
                                </tr>
                            </thead>
                            <tbody>${overRows}</tbody>
                        </table>
                    </div>
                    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:11px 14px;font-size:12px;color:#92400e;margin-bottom:18px;">
                        These materials have been flagged. The purchasing team should review procurement quantities for future batches.
                        ${deductionErrors.length > 0 ? `<br><br><strong>Note:</strong> ${deductionErrors.length} material(s) could not be fully deducted from inventory: ${deductionErrors.map(e => e.name).join(', ')}.` : ''}
                    </div>
                    <div style="display:flex;justify-content:flex-end;gap:10px;">
                        <button onclick="this.closest('div[style]').remove()" style="padding:8px 18px;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;background:transparent;border:1px solid #e5e9f0;color:#374151;">Dismiss</button>
                        <button onclick="this.closest('div[style]').remove()" style="padding:8px 18px;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;background:#dc2626;color:#fff;border:none;">Acknowledged</button>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(warnModal);
    }

    // ── 7. Success toast ──────────────────────────────────────────────────────
    const deductedCount = deductionResults.length;
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed;bottom:28px;right:28px;z-index:9999;background:#111827;color:#fff;padding:14px 20px;border-radius:10px;font-size:13px;font-weight:600;font-family:inherit;display:flex;align-items:flex-start;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.2);max-width:340px;`;
    toast.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#34d399" stroke-width="3" style="flex-shrink:0;margin-top:1px;"><polyline points="20 6 9 17 4 12"/></svg>
        <div>
            <div>Actuals saved for ${batchId}</div>
            <div style="font-size:11px;font-weight:400;color:rgba(255,255,255,.65);margin-top:3px;">
                ${deductedCount} material${deductedCount !== 1 ? 's' : ''} deducted from inventory · Batch advanced to Packaging
                ${overItems.length > 0 ? `· <span style="color:#f87171;">${overItems.length} over-estimate flag${overItems.length > 1 ? 's' : ''}</span>` : ''}
            </div>
        </div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
}
// Submit QC Inspection Result
async function submitQCInspection(batchId) {
    showLoading('Processing QC inspection...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }

        // Check if related order is discarded
        const relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef);
        if (relatedOrder && relatedOrder.isDiscarded) {
            hideLoading();
            showMessage('Error', 'Cannot process QC for discarded order. Delete batch instead.', 'error');
            return;
        }

        const inspector = document.getElementById('qcInspector')?.value;
        const defects = document.getElementById('qcDefects')?.value;
        const result = document.querySelector('input[name="qcResult"]:checked')?.value;

        if (!inspector || !result) {
            hideLoading();
            showMessage('Required Fields', 'Please fill in inspector name and inspection result', 'warning');
            return;
        }

        batch.assignedInspector = inspector;
        batch.inspectionDate = new Date().toISOString().split('T')[0];
        batch.qcStatus = result;
        batch.qcDefects = defects;

        // Set status based on QC result so inventory tabs pick it up:
        // renderFinishedGoodsTable: status==='completed' && qcStatus==='passed'
        // renderRejectedItemsTable: qcStatus==='failed'
        if (result === 'passed') {
            batch.status = 'completed';
            batch.progress = 100;
            batch.currentStage = 'Packaging';
            batch.completedDate = new Date().toISOString().split('T')[0];
            batch.completionDate = batch.completionDate || new Date().toLocaleDateString();
        }

        // If QC passed, add produced items to inventory catalog
        if (result === 'passed') {
            try {
                const producedSku = `PROD-${batch.batchId}`;
                const existing = (AppState.inventoryCatalogItems || []).find(i => i.sku === producedSku);
                if (existing) {
                    existing.quantity = (existing.quantity || 0) + (batch.quantity || 0);
                } else {
                    // Get related order info for customer and pricing
                    let relatedOrder = null;
                    try {
                        relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef) || null;
                    } catch (e) {
                        // ignore
                    }

                    // Determine unit price: prefer batch.unitPrice, fallback to order quoted amount / quantity
                    let computedUnitPrice = batch.unitPrice;
                    try {
                        if (!computedUnitPrice && relatedOrder && typeof relatedOrder.quotedAmount === 'number' && relatedOrder.quantity) {
                            computedUnitPrice = (relatedOrder.quotedAmount || 0) / (relatedOrder.quantity || 1);
                        }
                    } catch (e) {
                        computedUnitPrice = computedUnitPrice || 0;
                    }

                    const newInv = {
                        sku: producedSku,
                        name: `${batch.garmentType} - ${batch.batchId}`,
                        category: 'Finished Goods',
                        quantity: batch.quantity || 0,
                        minStock: 0,
                        unit: 'pieces',
                        source: 'production',
                        unitPrice: computedUnitPrice || 0,
                        supplier: batch.createdBy || 'production',
                        description: `Produced from batch ${batch.batchId}`,
                        orderCustomer: relatedOrder?.customerName || null,
                        image: null,
                        addedDate: new Date().toLocaleDateString(),
                        addedBy: AppState.currentUser?.username || 'system'
                    };
                    AppState.inventoryCatalogItems.push(newInv);
                }
            } catch (e) {
                console.error('Error adding batch to inventory catalog after QC pass', e);
            }
        }
        // If QC failed, defer adding failed inventory here — creation happens when user confirms Send to Rework
        else if (result === 'failed') {
            console.log('QC failed for batch', batch.batchId, '- inventory creation deferred until rework confirmation');
        }

        // Explicitly mark collections as dirty (modified objects, not array length change)
        await syncNowImmediate('productions', 'inventoryCatalog');
        hideLoading();
        closeModal();
        loadProductionContent();
        updateDashboardStats();
        const message = result === 'passed' ? 'Batch PASSED QC inspection ✅' : 'Batch FAILED QC inspection - needs rework ❌';
        showMessage('Success', message, 'success');

        // Auto-send SMS when QC fails
        if (result === 'failed') {
            const orderId = batch.orderRef || batch.jobOrderRef;
            if (orderId) {
                await autoSendSMS(orderId, 'rework_needed', { batchId: batch.batchId });
            }
        }

        // If QC passed, it will now appear in the "Generate Receipts" section for manual generation
        if (result === 'passed') {
            try {
                showMessage('Info', 'Batch passed QC — use Generate Receipts tab to create production receipt.', 'info');
            } catch (e) {
                console.warn('Receipt notification failed', e);
            }
        }
    } catch (error) {
        hideLoading();
        console.error('Error submitting QC inspection:', error);
        showMessage('Error', 'Failed to submit inspection: ' + error.message, 'error');
    }
}

// Send a failed batch back to production for rework and notify assignees
// Confirm Send to Rework - Show confirmation modal
function confirmSendBatchToRework(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;
    const modal = createModal('Send to Rework', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Send batch <strong>${batchId}</strong> back to rework?</p>
            <p style="margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Garment: ${batch.garmentType}</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Quantity: ${batch.quantity} units</p>
            <p style="margin-bottom: 1.5rem; color: #3498DB; font-size: 0.85rem;"><strong>Note:</strong> Batch status will be reset to Pending (0%) for rework.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="sendBatchToReworkConfirmed('${batchId}')" style="padding: 0.75rem 1.5rem; background: #F39C12;">Send to Rework</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Send to Rework - Mark batch as pending for rework
async function sendBatchToReworkConfirmed(batchId) {
    showLoading('Sending batch to rework...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }

        // Move back to production
        batch.status = 'pending';
        batch.currentStage = batch.currentStage && batch.currentStage !== 'Completed' ? batch.currentStage : 'Stitching';
        batch.progress = 0;
        // Reset QC fields so it becomes pending again
        batch.qcStatus = 'pending';
        batch.assignedInspector = batch.assignedInspector || null;
        batch.inspectionDate = null;

        // Update related order status to in_production so it appears in active batches
        if (batch.jobOrderRef || batch.orderRef) {
            const order = AppState.orders.find(o => o.orderId === batch.jobOrderRef || o.orderId === batch.orderRef);
            if (order) order.status = 'in_production';
        }

        // Also add an entry to Failed Items (Leftover) so the failed batch appears in the catalog
        try {
            const leftoverSku = `LEFTOVER-${batch.batchId}-${Date.now()}`;
            // Get related order info for customer and pricing
            let relatedOrder = null;
            try {
                relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef) || null;
            } catch (e) {
                // ignore
            }

            let computedUnitPrice = batch.unitPrice;
            try {
                if (!computedUnitPrice && relatedOrder && typeof relatedOrder.quotedAmount === 'number' && relatedOrder.quantity) {
                    computedUnitPrice = (relatedOrder.quotedAmount || 0) / (relatedOrder.quantity || 1);
                }
            } catch (e) {
                computedUnitPrice = computedUnitPrice || 0;
            }

            const failedInv = {
                sku: leftoverSku,
                name: `${batch.garmentType} - ${batch.batchId} (Failed QC)`,
                category: 'Leftover',
                quantity: batch.quantity || 0,
                minStock: 0,
                unit: 'pieces',
                source: 'production',
                unitPrice: computedUnitPrice || 0,
                supplier: batch.createdBy || 'production',
                description: `Failed QC Inspection - Batch ${batch.batchId}. Defects: ${batch.qcDefects || 'N/A'}. Sent to rework. Available for sale as-is.`,
                orderCustomer: relatedOrder?.customerName || null,
                image: null,
                addedDate: new Date().toLocaleDateString(),
                addedBy: AppState.currentUser?.username || 'system',
                discount: 10
            };
            AppState.inventoryCatalogItems.push(failedInv);
        } catch (e) {
            console.error('Error adding failed batch to inventory when sending to rework', e);
        }

        // mark that we've processed rework for this batch to prevent duplicate work
        try {
            batch.reworkProcessed = true;
        } catch (e) {
            console.warn('Could not set reworkProcessed flag on batch', batch.batchId, e);
        }

        // ==========================================
        // INVENTORY DEDUCTION FOR REWORK: Deduct fabrics and accessories consumed by rework
        // ==========================================
        try {
            const relatedOrder = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef) || null;
            const deductedItems = [];
            const deductionRecord = {
                timestamp: new Date().toLocaleString(),
                batchId: batch.batchId,
                orderId: batch.orderRef || batch.jobOrderRef || null,
                customerName: relatedOrder?.customerName || null,
                garmentType: batch.garmentType,
                quantity: batch.quantity,
                deductedItems: []
            };

            // Deduct fabrics if order defines colors with fabricSku and yards
            if (relatedOrder && relatedOrder.colors && relatedOrder.colors.length > 0) {
                relatedOrder.colors.forEach(color => {
                    if (color.fabricSku) {
                        const fabricItem = AppState.inventoryManagementItems.find(i => i.sku === color.fabricSku);
                        if (fabricItem) {
                            const yardsToDeduct = (color.yards || 0) * (batch.quantity / (relatedOrder.quantity || 1));
                            if (fabricItem.quantity >= yardsToDeduct) {
                                fabricItem.quantity -= yardsToDeduct;
                                deductedItems.push(`${color.name} Fabric: ${yardsToDeduct.toFixed(2)} yards`);
                                deductionRecord.deductedItems.push({
                                    itemName: `${color.name} Fabric`,
                                    quantity: parseFloat(yardsToDeduct.toFixed(2)),
                                    unit: 'yards',
                                    unitPrice: parseFloat(fabricItem.unitPrice || 0),
                                    totalPrice: parseFloat(((fabricItem.unitPrice || 0) * yardsToDeduct).toFixed(2))
                                });
                            } else {
                                deductedItems.push(`⚠️ ${color.name} Fabric: Low stock! Deducted ${yardsToDeduct.toFixed(2)} yards`);
                                fabricItem.quantity = Math.max(0, fabricItem.quantity - yardsToDeduct);
                                deductionRecord.deductedItems.push({
                                    itemName: `${color.name} Fabric`,
                                    quantity: parseFloat(yardsToDeduct.toFixed(2)),
                                    unit: 'yards',
                                    unitPrice: parseFloat(fabricItem.unitPrice || 0),
                                    totalPrice: parseFloat(((fabricItem.unitPrice || 0) * yardsToDeduct).toFixed(2)),
                                    lowStock: true
                                });
                            }
                        }
                    }
                });
            }

            // Deduct accessories
            if (relatedOrder && relatedOrder.accessories && relatedOrder.accessories.length > 0) {
                relatedOrder.accessories.forEach(acc => {
                    const accessoryItem = AppState.inventoryManagementItems.find(i => i.sku === acc.sku);
                    if (accessoryItem) {
                        const qtyToDeduct = (acc.quantity || 0) * (batch.quantity / (relatedOrder.quantity || 1));
                        if (accessoryItem.quantity >= qtyToDeduct) {
                            accessoryItem.quantity -= qtyToDeduct;
                            deductedItems.push(`${acc.name}: ${qtyToDeduct.toFixed(0)} units`);
                            deductionRecord.deductedItems.push({
                                itemName: acc.name,
                                quantity: parseFloat(qtyToDeduct.toFixed(2)),
                                unit: 'units',
                                unitPrice: parseFloat(accessoryItem.unitPrice || 0),
                                totalPrice: parseFloat(((accessoryItem.unitPrice || 0) * qtyToDeduct).toFixed(2))
                            });
                        } else {
                            deductedItems.push(`⚠️ ${acc.name}: Low stock! Deducted ${qtyToDeduct.toFixed(0)} units`);
                            accessoryItem.quantity = Math.max(0, accessoryItem.quantity - qtyToDeduct);
                            deductionRecord.deductedItems.push({
                                itemName: acc.name,
                                quantity: parseFloat(qtyToDeduct.toFixed(2)),
                                unit: 'units',
                                unitPrice: parseFloat(accessoryItem.unitPrice || 0),
                                totalPrice: parseFloat(((accessoryItem.unitPrice || 0) * qtyToDeduct).toFixed(2)),
                                lowStock: true
                            });
                        }
                    }
                });
            }

            if (deductionRecord.deductedItems.length > 0) {
                AppState.inventoryDeductionHistory.push(deductionRecord);
            }

            if (deductedItems.length > 0) {
                // show a notification after sync
                console.log('Inventory deducted for rework:', deductedItems);
            }
        } catch (e) {
            console.error('Error deducting inventory for rework:', e);
        }

        // Explicitly mark collections as dirty (modified objects, not array length change)
        await syncNow('productions', 'orders', 'inventoryManagement', 'inventoryDeductionHistory', 'inventoryCatalog');

        // Refresh inventory/catalog UI so deductions are immediately visible
        if (typeof renderInventoryTabs === 'function') renderInventoryTabs();
        if (typeof renderInventoryTable === 'function') renderInventoryTable();
        if (typeof renderOrderCatalog === 'function') renderOrderCatalog();

        // Auto-send SMS when rework is confirmed
        const orderId = batch.orderRef || batch.jobOrderRef;
        if (orderId) {
            await autoSendSMS(orderId, 'rework_completed', { batchId: batch.batchId, reworkConfirmed: true });
        }

        hideLoading();
        closeModal();
        loadProductionContent();
        updateProductionStats();
        showMessage('Success', `Batch ${batchId} returned to Active Batches for rework`, 'success');
    } catch (error) {
        hideLoading();
        console.error('Error sending batch to rework:', error);
        showMessage('Error', 'Failed to send batch to rework: ' + error.message, 'error');
    }
}

// Confirm Discard Order - Show confirmation modal
function confirmDiscardOrder(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;
    const modal = createModal('Discard Order', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Discard order <strong>${batchId}</strong>?</p>
            <p style="margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Garment: ${batch.garmentType}</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Quantity: ${batch.quantity} units</p>
            <p style="margin-bottom: 1.5rem; color: #E74C3C; font-size: 0.85rem; font-weight: 600;">⚠️ This action cannot be undone. Items will remain in Failed Items inventory.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="discardOrderConfirmed('${batchId}')" style="padding: 0.75rem 1.5rem; background: #E74C3C;">Discard</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Discard Order - Mark batch as discarded (no further rework)
async function discardOrderConfirmed(batchId) {
    showLoading('Discarding order...');
    try {
        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }

        // Mark batch as discarded
        batch.status = 'completed';
        batch.qcStatus = 'discarded';
        batch.completionDate = new Date().toLocaleDateString();
        batch.assignedInspector = batch.assignedInspector || null;
        batch.inspectionDate = new Date().toLocaleDateString();

        // Update related order status to completed and mark as discarded
        if (batch.jobOrderRef || batch.orderRef) {
            const order = AppState.orders.find(o => o.orderId === batch.jobOrderRef || o.orderId === batch.orderRef);
            if (order) {
                order.status = 'completed';
                order.isDiscarded = true; // Mark order as discarded so it doesn't appear in packaging
            }
        }

        // Explicitly mark collections as dirty (modified objects, not array length change)
        await syncNow('productions', 'orders');

        // Auto-send SMS when order is discarded/completed
        const orderId = batch.orderRef || batch.jobOrderRef;
        if (orderId) {
            await autoSendSMS(orderId, 'order_completed', { batchId: batch.batchId, discarded: true });
        }

        hideLoading();
        closeModal();
        loadProductionContent();
        updateProductionStats();
        showMessage('Success', `Order ${batchId} has been discarded. Items remain in Failed Items inventory for potential sale.`, 'success');
    } catch (error) {
        hideLoading();
        console.error('Error discarding order:', error);
        showMessage('Error', 'Failed to discard order: ' + error.message, 'error');
    }
}

// Confirm delete batch/production
function confirmDeleteBatch(batchId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete batches', 'error');
        return;
    }
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;
    const modal = createModal('Delete Batch', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Delete batch <strong>${batchId}</strong>?</p>
            <p style="margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">Garment: ${batch.garmentType}</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Quantity: ${batch.quantity} units</p>
            <p style="margin-bottom: 1.5rem; color: #E74C3C; font-size: 0.85rem; font-weight: 600;">⚠️ This action cannot be undone.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteBatchConfirmed('${batchId}')" style="padding: 0.75rem 1.5rem; background: #E74C3C;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Execute batch deletion
async function deleteBatchConfirmed(batchId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete batches', 'error');
        return;
    }
    showLoading('Deleting batch...');
    try {
        const batchIndex = (AppState.productions || []).findIndex(p => p.batchId === batchId);
        if (batchIndex === -1) {
            hideLoading();
            showMessage('Error', 'Batch not found', 'error');
            return;
        }
        const batch = AppState.productions[batchIndex];

        // ── FIX: Actually DELETE from MySQL — previously only spliced from AppState
        // and called syncNowImmediate which POSTs remaining items, never deletes.
        await deleteItem('productions', 'batch_id', batchId);
        AppState.productions.splice(batchIndex, 1);

        // Also delete associated job order from DB + AppState
        if (batch.jobOrderRef) {
            const jobIndex = (AppState.jobOrders || []).findIndex(j =>
                j.jobId === batch.jobOrderRef || j.id === batch.jobOrderRef
            );
            if (jobIndex !== -1) {
                const job = AppState.jobOrders[jobIndex];
                try {
                    await deleteItem('jobOrders', 'job_id', job.jobId || job.id);
                } catch (jobDelErr) {
                    console.warn('Could not delete linked job order (non-fatal):', jobDelErr);
                }
                AppState.jobOrders.splice(jobIndex, 1);
            }
        }

        // Remove any delivery records linked to this order/batch so stale deliveries no longer show.
        await deleteDeliveryRecordsByOrderRef(batch.orderRef || batch.jobOrderRef);

        hideLoading();
        loadProductionContent();
        if (typeof renderDeliveryTable === 'function') renderDeliveryTable();
        updateProductionStats();

        // Clear modals and show success
        document.getElementById('modalContainer').innerHTML = '';
        setTimeout(() => {
            showMessage('Success', `Batch ${batchId} deleted successfully`, 'success');
        }, 150);
    } catch (error) {
        hideLoading();
        console.error('Error deleting batch:', error);
        showMessage('Error', 'Failed to delete batch: ' + error.message, 'error');
    }
}

// View Batch Details
function viewBatchDetails(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return;

    // Define workflow stages with fixed percentages
    const workflowStages = [
        { id: 'designing', label: 'Designing', progress: 25 },
        { id: 'cutting', label: 'Cutting', progress: 50 },
        { id: 'sewing', label: 'Sewing', progress: 75 },
        { id: 'completed', label: 'Completed', progress: 100 }
    ];

    // Create progress to stage mapping
    const stageProgressMap = {};
    workflowStages.forEach(stage => {
        stageProgressMap[stage.id] = stage.progress;
    });

    // Get current progress to determine active stage
    const currentProgress = batch.progress || 0;
    const currentStageId = batch.currentStage ? batch.currentStage.toLowerCase().replace(/\s+/g, '_') : 'designing';

    // Build workflow HTML
    let workflowHTML = '<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 2rem 0;">';

    workflowStages.forEach(stage => {
        let stageStatus = 'pending';

        if (currentProgress >= stage.progress) {
            stageStatus = 'completed';
        } else if (currentStageId.includes(stage.id) || currentProgress > (stage.progress - 25)) {
            stageStatus = 'in-progress';
        }

        const statusStyle = stageStatus === 'completed' ? 'background: #E8F8F5; border: 2px solid #27AE60; color: #27AE60;' :
            stageStatus === 'in-progress' ? 'background: #FFF4E5; border: 2px solid #F39C12; color: #F39C12;' :
                'background: #F5F5F5; border: 2px solid #ccc; color: #999;';

        const icon = stageStatus === 'completed' ? '✅' : stageStatus === 'in-progress' ? '⚙️' : '⭕';

        workflowHTML += `
            <div style="padding: 1rem; border-radius: 8px; text-align: center; ${statusStyle}">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">${icon}</div>
                <div style="font-weight: 600; font-size: 0.9rem;">${stage.label}</div>
                <div style="font-size: 0.85rem; margin-top: 0.5rem; opacity: 0.8;">${stage.progress}%</div>
            </div>
        `;
    });

    workflowHTML += '</div>';

    const details = `
        <div class="quotation-form-section">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                <div>
                    <h3 style="font-size: 1.1rem; color: var(--navy-dark); margin-bottom: 1rem;">Batch Information</h3>
                    <p><strong>Batch ID:</strong> ${batch.batchId}</p>
                    <p><strong>Order Reference:</strong> ${batch.orderRef}</p>
                    <p><strong>Garment Type:</strong> ${batch.garmentType}</p>
                    <p><strong>Quantity:</strong> ${batch.quantity} pcs</p>
                    <p><strong>Status:</strong> ${formatStatus(batch.status)}</p>
                </div>
                <div>
                    <h3 style="font-size: 1.1rem; color: var(--navy-dark); margin-bottom: 1rem;">Production Details</h3>
                    <p><strong>Current Stage:</strong> ${formatStatus(batch.currentStage)}</p>
                    <p><strong>Progress:</strong> <span style="font-weight: 700; color: #D4AF37; font-size: 1.2rem;">${batch.progress}%</span></p>
                    <p><strong>Assigned Worker:</strong> ${batch.assignedWorker}</p>
                    <p><strong>Created:</strong> ${batch.createdDate}</p>
                    <p><strong>Completed:</strong> ${batch.completionDate || 'In Progress'}</p>
                </div>
            </div>
            
            <div style="padding: 2rem; background: #FFF9F0; border-radius: 8px; border: 1px solid #F0E6D2; margin-bottom: 2rem;">
                <h3 style="font-size: 1.1rem; color: var(--navy-dark); margin-bottom: 1rem;">Production Workflow</h3>
                ${workflowHTML}
                <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid #E0D5C7;">
                    <p style="font-size: 0.9rem; color: #666; text-align: center;">
                        <span style="display: inline-block; margin: 0 0.75rem;">📊 Stages progress with production advances</span>
                    </p>
                </div>
            </div>
            
            <div style="margin-top: 2rem; padding-top: 2rem; border-top: 2px solid var(--border-light);">
                <h3 style="font-size: 1.1rem; color: var(--navy-dark); margin-bottom: 1rem;">Update Stage</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem; font-weight: 500;">Stage</label>
                        <select id="newStage" onchange="updateStagePercentage()" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px;">
                            <option value="Designing">Designing</option>
                            <option value="Cutting">Cutting</option>
                            <option value="Sewing">Sewing</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem; font-weight: 500;">Progress (%)</label>
                        <input type="text" id="progressPercent" readonly value="${batch.progress}" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; background: #f9f9f9; font-weight: 600;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem; font-weight: 500;">&nbsp;</label>
                        <button onclick="updateBatchStage('${batch.batchId}')" style="width: 100%; padding: 0.5rem; background: #D4AF37; color: var(--navy-dark); border: none; border-radius: 4px; font-weight: 600; cursor: pointer;">Update</button>
                    </div>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 0.5rem; color: #666; font-size: 0.9rem; font-weight: 500;">Notes</label>
                    <textarea id="batchNotes" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; min-height: 80px;">${batch.notes || ''}</textarea>
                </div>
            </div>
        </div>
    `;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2>Batch Details - ${batch.batchId}</h2>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${details}
            </div>
        </div>
    `;

    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = '';
    modalContainer.appendChild(modal);
}

// Generate a production receipt for a finished batch (stores in billings and opens print preview)
async function generateReceiptForBatch(batchId) {
    showLoading('Generating receipt...');
    try {
        // Check if receipt already exists for this batch
        const existingReceipt = (AppState.billings || []).find(b =>
            b.type === 'production_receipt' && b.batchId === batchId
        );

        if (existingReceipt) {
            hideLoading();
            showMessage('Receipt Already Exists',
                `A receipt (${existingReceipt.receiptId}) already exists for this batch. Please refresh the page or close and reopen the modal.`,
                'warning');
            return;
        }

        const batch = AppState.productions.find(p => p.batchId === batchId);
        if (!batch) {
            hideLoading();
            showMessage('Error', 'Batch not found for receipt generation', 'error');
            return;
        }

        // Find order - check both orderRef and jobOrderId
        let order = null;
        let jobOrder = null;
        let orderRefForReceipt = null;

        if (batch.orderRef) {
            order = AppState.orders.find(o => o.orderId === batch.orderRef);
            orderRefForReceipt = batch.orderRef;
        } else if (batch.jobOrderId) {
            jobOrder = (AppState.jobOrders || []).find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
            orderRefForReceipt = jobOrder ? (jobOrder.jobId || batch.jobOrderId) : batch.jobOrderId;
        }

        // Get customer info from order, job order, or batch
        const customerName = order?.customerName || jobOrder?.clientName || batch.clientName || '';
        const customerAddress = order?.deliveryAddress || order?.address || '';

        // Build items array
        const unitPrice = batch.unitPrice || (order?.quotedAmount && order?.quantity ? (order.quotedAmount / order.quantity) : 0);
        const qty = batch.quantity || order?.quantity || 0;
        const subtotal = (unitPrice || 0) * (qty || 0);
        const taxRate = 0; // configurable later
        const tax = subtotal * taxRate;
        const total = subtotal + tax;

        // Receipt numbering: REC - YYYY - ####
        const year = new Date().getFullYear();
        let maxRec = 0;
        (AppState.billings || []).forEach(b => {
            const m = (b.receiptId || b.invoiceId || '').match(/REC\s*-\s*\d+\s*-\s*(\d+)/);
            if (m) maxRec = Math.max(maxRec, parseInt(m[1]));
        });
        const nextRec = String((maxRec || 0) + 1).padStart(4, '0');
        const receiptId = `REC - ${year} - ${nextRec}`;

        const receipt = {
            receiptId,
            date: new Date().toLocaleDateString(),
            dateISO: new Date().toISOString(),
            batchId: batch.batchId,
            orderRef: orderRefForReceipt,
            jobOrderId: batch.jobOrderId || null,
            customerName: customerName,
            customerAddress: customerAddress,
            items: [
                {
                    description: batch.garmentType || order?.garmentType || jobOrder?.description || 'Finished Goods',
                    quantity: qty,
                    unitPrice: Number((unitPrice || 0).toFixed(2)),
                    subtotal: Number(subtotal.toFixed(2))
                }
            ],
            subtotal: Number(subtotal.toFixed(2)),
            tax: Number(tax.toFixed(2)),
            total: Number(total.toFixed(2)),
            createdBy: AppState.currentUser?.username || 'system',
            type: 'production_receipt',
            status: 'issued'
        };

        // Save to AppState.billings for record (will be synced by syncDataToFirestore)
        AppState.billings = AppState.billings || [];
        AppState.billings.push(receipt);
        await syncNow();

        // Build printable HTML
        const companyName = 'GoldenThreads IMS';
        const addr = 'Company Address';
        let itemsHtml = receipt.items.map(it => `
                <tr>
                        <td style="padding:8px;border:1px solid #ddd;">${it.description}</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">${it.quantity}</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.unitPrice.toFixed(2)}</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${it.subtotal.toFixed(2)}</td>
                </tr>`).join('');

        const html = `
        <div style="font-family: Arial, serif; max-width:800px; margin:0 auto;">
            <h2 style="margin-bottom:0;">${companyName}</h2>
            <p style="margin-top:4px;color:#666;">${addr}</p>
            <hr>
            <h3>Production Receipt</h3>
            <p><strong>Receipt ID:</strong> ${receipt.receiptId}</p>
            <p><strong>Date:</strong> ${receipt.date}</p>
            <p><strong>Batch ID:</strong> ${receipt.batchId}</p>
            <p><strong>Order Ref:</strong> ${receipt.orderRef || '-'}</p>
            <p><strong>Customer:</strong> ${receipt.customerName || '-'}</p>
            <p><strong>Delivery Address:</strong> ${receipt.customerAddress || '-'}</p>
            <table style="width:100%;border-collapse:collapse;margin-top:12px;">
                <thead>
                    <tr>
                        <th style="padding:8px;border:1px solid #ddd;text-align:left;">Description</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Qty</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Unit</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${receipt.subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;">Tax</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${receipt.tax.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;font-weight:700;">Total</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;font-weight:700;">₱${receipt.total.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <p style="margin-top:18px;color:#666;">Produced by: ${receipt.createdBy}</p>
            <p style="color:#666;">Inspector: ${batch.assignedInspector || '-'}</p>
        </div>`;

        hideLoading();
        printReceipt(html);

        // Refresh the receipts queue table to remove the batch from the list
        renderReceiptsQueueTable();

        showMessage('Success', `Production Receipt ${receipt.receiptId} generated`, 'success');
    } catch (error) {
        hideLoading();
        console.error('Error generating receipt:', error);
        showMessage('Error', 'Failed to generate receipt: ' + error.message, 'error');
    }
}

// Opens a print preview window for provided HTML and triggers print
function printReceipt(innerHtml) {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) {
        showMessage('Error', 'Unable to open print window. Check popup blocker.', 'error');
        return;
    }
    const html = `
        <html>
            <head>
                <title>Print Receipt</title>
                <style>body{font-family: Arial, sans-serif; padding:20px;} table{border-collapse:collapse;} th,td{border:1px solid #ddd;padding:8px;} th{background:#f5f5f5}</style>
            </head>
            <body>
                ${innerHtml}
            </body>
        </html>`;
    w.document.write(html);
    w.document.close();
    // Use setTimeout to ensure window is fully loaded before printing
    setTimeout(() => {
        try {
            w.print();
        } catch (e) {
            console.error('Print error:', e);
        }
    }, 500);
}

// Show a modal with receipt preview and Generate/Print actions (does NOT auto-create until user confirms)
function showGenerateReceiptModal(batchId) {
    const batch = AppState.productions.find(p => p.batchId === batchId);
    if (!batch) return showMessage('Error', 'Batch not found', 'error');
    const order = AppState.orders.find(o => o.orderId === batch.orderRef || o.orderId === batch.jobOrderRef) || {};

    const unitPrice = batch.unitPrice || (order.quotedAmount && order.quantity ? (order.quotedAmount / order.quantity) : 0);
    const qty = batch.quantity || order.quantity || 0;
    const subtotal = (unitPrice || 0) * (qty || 0);

    const itemsHtml = `
        <tr>
            <td style="padding:8px;border:1px solid #ddd;">${batch.garmentType || order.garmentType || 'Finished Goods'}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${qty}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${(unitPrice || 0).toFixed(2)}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${subtotal.toFixed(2)}</td>
        </tr>`;

    const content = `
        <div style="padding:1rem;max-height:70vh;overflow:auto;">
            <h3 style="margin-top:0;">Generate Production Receipt</h3>
            <p><strong>Batch:</strong> ${batch.batchId}</p>
            <p><strong>Order:</strong> ${order.orderId || '-'} &nbsp; <strong>Customer:</strong> ${order.customerName || '-'}</p>
            <table style="width:100%;border-collapse:collapse;margin-top:12px;">
                <thead>
                    <tr>
                        <th style="padding:8px;border:1px solid #ddd;text-align:left;">Description</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Qty</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Unit</th>
                        <th style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</td>
                        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₱${subtotal.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:12px;">
                <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" id="generateReceiptBtn" onclick="(async function(){
                    showLoading('Generating receipt...');
                    const btn = document.getElementById('generateReceiptBtn');
                    btn.disabled = true; btn.textContent = 'Generating...';
                    try { await generateReceiptForBatch('${batchId}'); hideLoading(); closeModal(); } catch (e) { hideLoading(); console.error(e); showMessage('Error', 'Failed to generate receipt: '+e.message, 'error'); }
                })()">Generate Receipt</button>
            </div>
        </div>
    `;

    const modal = createLargeModal('Generate Receipt', content);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function loadJobOrdersContent() {
    const contentArea = document.getElementById('contentArea');

    // Render main structure
    contentArea.innerHTML = `
        <div style="padding: 0;">

            <!-- Single unified card: search + filter + view toggles + table -->
            <div style="background: white; border-radius: 14px; box-shadow: 0 2px 8px rgba(44,54,57,0.06); overflow: hidden; margin-bottom: 20px;">

                <!-- Toolbar row -->
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 1.1rem 1.5rem; border-bottom: 1px solid #F0EBE3; gap: 12px; flex-wrap: wrap;">

                    <!-- Left: search + filter -->
                    <div style="display: flex; gap: 10px; align-items: center; flex:1; min-width:0;">
                        <div style="flex:1; min-width:0; position:relative;">
                            <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            <input type="text" id="joSearch" placeholder="Search jobs..." style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;" onfocus="this.style.borderColor='#D1D5DB'" onblur="this.style.borderColor='#E5E7EB'">
                        </div>
                        <select id="joStatusFilter" onchange="renderJobOrdersList(document.getElementById('joSearch')?.value || '')" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;flex-shrink:0;">
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Production</option>
                            <option value="quality control">Quality Control</option>
                            <option value="completed">Completed</option>
                        </select>
                        <button onclick="openJobOrderFilter()" style="padding:8px 14px;background:white;border:1px solid #E5E7EB;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px;color:#576F72;display:flex;align-items:center;gap:6px;white-space:nowrap;flex-shrink:0;transition:all 0.2s;" onmouseover="this.style.background='#FAFAFA';this.style.borderColor='#D1D5DB'" onmouseout="this.style.background='white';this.style.borderColor='#E5E7EB'">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg> Filter
                        </button>
                    </div>

                    <!-- Right: + New Job Order button + view toggle -->
                    <div style="display:flex;gap:10px;align-items:center;flex-shrink:0;">
                        <button onclick="openCreateJobOrderModal()" style="padding:8px 18px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border:none;border-radius:8px;font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;box-shadow:0 2px 8px rgba(212,175,55,0.3);transition:all 0.2s;" onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">
                            + New Job Order
                        </button>
                        <div style="display:flex;gap:6px;background:#F9FAFB;padding:4px;border-radius:8px;">
                            <button onclick="switchJobOrderView('list')" id="listViewBtn" class="jo-view-btn active" style="padding:7px 14px;background:white;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:13px;color:#1F2937;display:flex;align-items:center;gap:5px;box-shadow:0 1px 4px rgba(0,0,0,0.08);transition:all 0.2s;">
                                ☰ Job List
                            </button>
                            <button onclick="switchJobOrderView('calendar')" id="calendarViewBtn" style="padding:7px 14px;background:transparent;border:none;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px;color:#6B7280;display:flex;align-items:center;gap:5px;box-shadow:none;transition:all 0.2s;">
                                📅 Scheduler
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Calendar View (inside card) -->
                <div id="jobOrdersCalendarContainer" style="display: none; padding: 20px;">
                    <!-- Calendar rendered here -->
                </div>

                <!-- List View (inside card, no extra box-shadow) -->
                <div id="jobOrdersListContainer" style="padding: 0;">
                    <!-- List rendered here -->
                </div>

            </div>
        </div>
    `;

    // Initialize views
    try {
        renderJobOrdersCalendar();
        renderJobOrdersList();
    } catch (e) {
        console.error('Error rendering job orders views:', e);
        showNotification('Error loading job orders. Please try again.', 'error');
    }

    // Add search functionality with debounce
    const joSearchInput = document.getElementById('joSearch');
    let searchTimeout;
    if (joSearchInput) {
        joSearchInput.addEventListener('input', function () {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => filterJobOrders(this.value), 300);
        });
    }
}

// ==========================================
// PRODUCTION SCHEDULING SYSTEM
// ==========================================

// Production scheduling configuration
const PRODUCTION_CONFIG = {
    // Daily production capacity per service type (pieces per day).
    // This is the single source of truth — scheduling.js and the calendar
    // both derive their limits from here via getCapacityForType().
    capacityByServiceType: {
        'Cutting and Sewing': 1000, // standard garment construction
        'Embroidery': 600, // detailed stitch work, machine setup included
        'Printing': 800, // screen / digital press
        'Production Development': 200, // complex prototyping & sampling
    },
    defaultDailyCapacity: 500, // fallback if service type is unknown
    busyThreshold: 0.80,     // 80 % utilization → yellow (busy)
    bufferDays: 2,        // buffer days before due date
    maxDaysPerOrder: 30,      // max days to spread one order across
    leadTimeDays: 3,        // minimum lead time from today
};

// Returns the pieces-per-day capacity for a given service type.
function getCapacityForType(serviceType) {
    return PRODUCTION_CONFIG.capacityByServiceType[serviceType]
        || PRODUCTION_CONFIG.defaultDailyCapacity;
}

// Calculate production days needed for an order.
// Uses the service type's daily capacity so realistic rates are applied.
function calculateProductionDays(quantity, serviceType) {
    const capacity = getCapacityForType(serviceType);
    const { maxDaysPerOrder } = PRODUCTION_CONFIG;
    const idealDays = Math.ceil(quantity / capacity);
    return Math.min(idealDays, maxDaysPerOrder);
}

// Auto-schedule production dates for a job order
function autoScheduleProduction(jobOrder) {
    const { dueDate, quantity } = jobOrder;
    if (!dueDate || !quantity) return null;

    const dueDateTime = new Date(dueDate);
    const { bufferDays } = PRODUCTION_CONFIG;

    // Calculate target completion date (due date - buffer)
    const targetCompletion = new Date(dueDateTime);
    targetCompletion.setDate(targetCompletion.getDate() - bufferDays);

    // Calculate production days needed
    const daysNeeded = calculateProductionDays(quantity, jobOrder.serviceType);

    // Calculate production start date (working backwards from completion)
    const productionStart = new Date(targetCompletion);
    productionStart.setDate(productionStart.getDate() - daysNeeded + 1);

    return {
        productionStartDate: productionStart.toISOString().split('T')[0],
        productionEndDate: targetCompletion.toISOString().split('T')[0],
        daysNeeded: daysNeeded,
        dailyProduction: Math.ceil(quantity / daysNeeded)
    };
}

// Returns true if a job order should be hidden from the calendar —
// i.e. it is fully completed, cancelled, or its linked batch is ready for pickup/delivery (QC passed).
function isJobOrderDoneForCalendar(order) {
    if (!order) return true;
    const s = (order.status || '').toLowerCase();
    if (s === 'completed' || s === 'cancelled') return true;
    // Check linked batch: match on Firestore doc ID or human-readable jobId
    const batch = (AppState.productions || []).find(p =>
        p.jobOrderId === order.id || p.jobOrderId === order.jobId
    );
    if (!batch) return false;
    if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true) return true;
    // Ready for Pickup or Ready for Delivery — QC passed, production done, hide from calendar
    if (batch.status === 'completed' && batch.qcStatus === 'passed') return true;
    return false;
}

// Get daily production schedule using a utilization model (0.0 – 1.0+).
// Each order contributes (dailyProduction / typeCapacity) to the day's load,
// so mixed service types on the same day are handled correctly.
function getDailyProductionSchedule(month, year) {
    const dailySchedule = {};
    const { busyThreshold } = PRODUCTION_CONFIG;

    // Initialise all days in the month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        dailySchedule[dateStr] = {
            utilization: 0,   // 0.0 = empty, 1.0 = full
            scheduled: 0,   // raw piece count used (for display)
            capacityPcs: 0, // total capacity in pieces for the active service types on this day
            orders: [],
            status: 'available'
        };
    }

    (AppState.jobOrders || []).forEach(order => {
        if (isJobOrderDoneForCalendar(order)) return;

        const schedule = order.productionSchedule || autoScheduleProduction(order);
        if (!schedule) return;

        const typeCapacity = getCapacityForType(order.serviceType);
        const { productionStartDate, productionEndDate, dailyProduction } = schedule;
        const dailyUtil = dailyProduction / typeCapacity; // fraction of the day this order uses

        let cur = new Date(productionStartDate);
        const end = new Date(productionEndDate);

        while (cur <= end) {
            const dateStr = cur.toISOString().split('T')[0];
            if (dailySchedule[dateStr]) {
                dailySchedule[dateStr].utilization += dailyUtil;
                dailySchedule[dateStr].scheduled += dailyProduction;
                dailySchedule[dateStr].capacityPcs += typeCapacity; // accumulate denominator
                dailySchedule[dateStr].orders.push({ ...order, dailyQuantity: dailyProduction });

                const u = dailySchedule[dateStr].utilization;
                dailySchedule[dateStr].status =
                    u >= 1.0 ? 'full' :
                        u >= busyThreshold ? 'busy' : 'available';
            }
            cur.setDate(cur.getDate() + 1);
        }
    });

    return dailySchedule;
}

// Calendar navigation state
window.calendarViewDate = {
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    view: 'production' // 'production', 'dueDate', 'received'
};

// Enhanced Job Orders Calendar Render with Production Scheduling
function renderJobOrdersCalendar() {
    const container = document.getElementById('jobOrdersCalendarContainer');
    const currentMonth = window.calendarViewDate.month;
    const currentYear = window.calendarViewDate.year;
    const currentView = window.calendarViewDate.view || 'production';
    // Month header and navigation
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const monthYear = monthNames[currentMonth] + ' ' + currentYear;

    // Get first day of month and number of days
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Get daily schedule based on view
    let dailyData = {};

    if (currentView === 'production') {
        // Production schedule view
        dailyData = getDailyProductionSchedule(currentMonth, currentYear);
    } else if (currentView === 'dueDate') {
        // Due date view
        const dailyTotals = {};
        const dailyOrders = {};
        (AppState.jobOrders || []).forEach(order => {
            if (order.dueDate && !isJobOrderDoneForCalendar(order)) {
                const date = new Date(order.dueDate);
                if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                    const dateStr = order.dueDate;
                    dailyTotals[dateStr] = (dailyTotals[dateStr] || 0) + (order.quantity || 0);
                    if (!dailyOrders[dateStr]) dailyOrders[dateStr] = [];
                    dailyOrders[dateStr].push(order);
                }
            }
        });

        // Convert to dailyData format
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dailyData[dateStr] = {
                scheduled: dailyTotals[dateStr] || 0,
                orders: dailyOrders[dateStr] || [],
                status: 'available' // due-date view doesn't use utilization — colour by order count only
            };
        }
    } else if (currentView === 'received') {
        // Order received view
        const dailyTotals = {};
        const dailyOrders = {};
        (AppState.jobOrders || []).forEach(order => {
            if (order.createdAt && !isJobOrderDoneForCalendar(order)) {
                const date = new Date(order.createdAt);
                if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                    dailyTotals[dateStr] = (dailyTotals[dateStr] || 0) + (order.quantity || 0);
                    if (!dailyOrders[dateStr]) dailyOrders[dateStr] = [];
                    dailyOrders[dateStr].push(order);
                }
            }
        });

        // Convert to dailyData format
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dailyData[dateStr] = {
                scheduled: dailyTotals[dateStr] || 0,
                orders: dailyOrders[dateStr] || [],
                status: 'available'
            };
        }
    }

    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <h2 style="margin: 0; font-family: 'Playfair Display', serif; font-size: 22px; color: #1A2332; font-weight: 700;">${monthYear}</h2>
                <button onclick="previousMonth()" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #576F72; padding: 4px 8px;">←</button>
                <button onclick="nextMonth()" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #576F72; padding: 4px 8px;">→</button>
            </div>
            
            <div style="display: flex; gap: 8px; align-items: center;">
                <select onchange="changeCalendarView(this.value)" style="padding: 8px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; background: white;">
                    <option value="production" ${currentView === 'production' ? 'selected' : ''}>📅 Production Schedule</option>
                    <option value="dueDate" ${currentView === 'dueDate' ? 'selected' : ''}>🎯 Due Dates</option>
                    <option value="received" ${currentView === 'received' ? 'selected' : ''}>📥 Orders Received</option>
                </select>
                <button onclick="goToToday()" style="padding: 8px 14px; background: white; border: 1px solid #D1D5DB; color: #576F72; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; transition: all 0.3s;" onmouseover="this.style.background='#F3F4F6'" onmouseout="this.style.background='white'">Today</button>
            </div>
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 16px; background: linear-gradient(135deg, #F8F6F1 0%, #FFF 100%); border-radius: 8px; border: 1px solid #E8E4D9;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <div style="font-weight: 700; color: #1A2332; font-size: 13px;">📊 Capacity by Service Type</div>
                <div style="font-size: 11px; color: #9CA3AF; display: flex; flex-wrap: wrap; gap: 8px; margin-top: 2px;">
                    ${Object.entries(PRODUCTION_CONFIG.capacityByServiceType).map(([type, cap]) =>
        `<span style="background:#F3F4F6; padding:2px 8px; border-radius:10px;">${type}: <strong>${cap}/day</strong></span>`
    ).join('')}
                </div>
            </div>
            
            <div style="display: flex; align-items: center; gap: 16px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 12px; height: 12px; background: #52C41A; border-radius: 2px;"></div>
                    <span style="font-size: 12px; color: #576F72;">Available</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 12px; height: 12px; background: #FAAD14; border-radius: 2px;"></div>
                    <span style="font-size: 12px; color: #576F72;">Busy</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <div style="width: 12px; height: 12px; background: #F5222D; border-radius: 2px;"></div>
                    <span style="font-size: 12px; color: #576F72;">Full</span>
                </div>
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px;">
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Sun</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Mon</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Tue</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Wed</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Thu</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Fri</div>
            <div style="text-align: center; font-weight: 600; color: #576F72; font-size: 12px; text-transform: uppercase; padding: 8px 0;">Sat</div>
    `;

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
        html += `<div style="min-height: 150px; background: #F8F6F1; border-radius: 8px; padding: 12px; border: 1px solid #E8E4D9;"></div>`;
    }

    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayData = dailyData[dateStr] || { utilization: 0, scheduled: 0, orders: [], status: 'available' };

        const total = dayData.scheduled;
        const utilization = dayData.utilization || 0;
        const dayOrdersList = dayData.orders;
        const capacityPercent = Math.min(utilization * 100, 100);

        // "used / capacity pcs" display for production view.
        // capacityPcs is the sum of the per-service-type quotas for orders
        // active on this day; falls back to defaultDailyCapacity when empty.
        const dayCapPcs = dayData.capacityPcs > 0
            ? dayData.capacityPcs
            : PRODUCTION_CONFIG.defaultDailyCapacity;
        // Colour thresholds: green < 70 %, orange 70–90 %, red > 90 %
        const capTextColor = utilization >= 0.90 ? '#C0392B'
            : utilization >= 0.70 ? '#B8741A'
                : total > 0 ? '#1A7A45'
                    : '#9CA3AF';

        // Determine colors based on status
        let bgColor = '#F8F6F1';
        let borderColor = '#E8E4D9';
        let barColor = '#52C41A';

        if (dayData.status === 'full' || utilization >= 1.0) {
            // Full capacity - Red
            bgColor = '#FEE7E7';
            borderColor = '#F5222D';
            barColor = '#F5222D';
        } else if (dayData.status === 'busy' || utilization >= PRODUCTION_CONFIG.busyThreshold) {
            // Busy - Yellow
            bgColor = '#FFFBE6';
            borderColor = '#FAAD14';
            barColor = '#FAAD14';
        } else if (total > 0) {
            // Available with orders - Green
            bgColor = '#E8F5E9';
            borderColor = '#52C41A';
            barColor = '#52C41A';
        }

        // Check if today
        const today = new Date();
        const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
        if (isToday) {
            borderColor = '#4F46E5';
        }

        // Build orders list with client names
        let ordersHTML = '';
        if (dayOrdersList.length > 0) {
            const displayOrders = dayOrdersList.slice(0, 3); // Show max 3
            ordersHTML = displayOrders.map(order => {
                const dailyQty = order.dailyQuantity || order.quantity;
                return `
                    <div style="font-size: 10px; color: #576F72; margin-bottom: 3px; line-height: 1.3; display: flex; justify-content: space-between; align-items: center;">
                        <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">${order.clientName || 'N/A'}</span>
                        <span style="font-weight: 600; color: #1A2332; margin-left: 4px;">${dailyQty}</span>
                    </div>
                `;
            }).join('');

            if (dayOrdersList.length > 3) {
                ordersHTML += `<div style="font-size: 10px; color: #9CA3AF; margin-top: 4px;">+${dayOrdersList.length - 3} more</div>`;
            }
        }

        html += `
            <div style="min-height: 150px; background: ${bgColor}; border-radius: 8px; padding: 12px; border: ${isToday ? '2px' : '1px'} solid ${borderColor}; cursor: pointer; transition: all 0.3s; display: flex; flex-direction: column; position: relative;" onclick="showDayJobOrders('${dateStr}', '${currentView}')">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                    <div style="font-weight: 700; color: #1A2332; font-size: 16px;">${day}</div>
                    ${isToday ? '<div style="background: #4F46E5; color: white; font-size: 9px; padding: 2px 6px; border-radius: 10px; font-weight: 600;">TODAY</div>' : ''}
                </div>
                
                <div style="flex: 1; overflow-y: auto; font-size: 11px; color: #576F72; margin-bottom: 10px; padding-right: 4px;">
                    ${ordersHTML || '<div style="color: #B0B8C1; font-size: 11px; text-align: center; margin-top: 20px;">No orders</div>'}
                </div>
                
                <div style="margin-top: auto; border-top: 1px solid ${borderColor}; padding-top: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span style="font-size: 11px; color: #576F72;">${currentView === 'production' ? 'Scheduled' : 'Qty'}:</span>
                        <span style="font-weight: 700; color: ${capTextColor}; font-size: 12px;">${currentView === 'production' ? total + ' / ' + dayCapPcs + ' pcs' : total + ' pcs'}</span>
                    </div>
                    <div style="background: #E8E4D9; border-radius: 2px; height: 4px; overflow: hidden;">
                        <div style="background: ${barColor}; height: 100%; width: ${capacityPercent}%; transition: width 0.3s;"></div>
                    </div>
                    ${utilization > 1.0 ? `<div style="font-size: 9px; color: #F5222D; font-weight: 600; margin-top: 4px; text-align: center;">⚠️ OVER CAPACITY</div>` : ''}
                </div>
            </div>
        `;
    }

    html += `</div>`;

    container.innerHTML = html;
}

// Change calendar view
function changeCalendarView(view) {
    window.calendarViewDate.view = view;
    renderJobOrdersCalendar();
}

// Show day's job orders in a modal
function showDayJobOrders(dateStr, viewType) {
    const date = new Date(dateStr);
    const dayNumber = date.getDate();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = monthNames[date.getMonth()];
    const year = date.getFullYear();

    // Get orders for this day based on view type
    let orders = [];

    if (viewType === 'production') {
        // Get all orders scheduled for production on this day
        (AppState.jobOrders || []).forEach(order => {
            if (isJobOrderDoneForCalendar(order)) return;

            const schedule = order.productionSchedule || autoScheduleProduction(order);
            if (!schedule) return;

            const startDate = new Date(schedule.productionStartDate);
            const endDate = new Date(schedule.productionEndDate);

            if (date >= startDate && date <= endDate) {
                orders.push({
                    ...order,
                    dailyQuantity: schedule.dailyProduction
                });
            }
        });
    } else if (viewType === 'dueDate') {
        orders = (AppState.jobOrders || []).filter(order =>
            order.dueDate === dateStr && !isJobOrderDoneForCalendar(order)
        );
    } else {
        // received view
        orders = (AppState.jobOrders || []).filter(order => {
            if (!order.createdAt || isJobOrderDoneForCalendar(order)) return false;
            const createdDate = new Date(order.createdAt);
            const createdDateStr = `${createdDate.getFullYear()}-${String(createdDate.getMonth() + 1).padStart(2, '0')}-${String(createdDate.getDate()).padStart(2, '0')}`;
            return createdDateStr === dateStr;
        });
    }

    const totalQuantity = orders.reduce((sum, order) => sum + (order.dailyQuantity || order.quantity || 0), 0);

    // Utilization: sum of each order's fraction of its service-type capacity
    const totalUtilization = orders.reduce((sum, order) => {
        const cap = getCapacityForType(order.serviceType);
        const qty = order.dailyQuantity || order.quantity || 0;
        return sum + (qty / cap);
    }, 0);
    const capacityPercent = Math.min(totalUtilization * 100, 999).toFixed(1);
    const { busyThreshold } = PRODUCTION_CONFIG;

    let statusBadge = '';
    if (totalUtilization >= 1.0) {
        statusBadge = '<span style="background: #FEE7E7; color: #F5222D; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">🔴 FULL</span>';
    } else if (totalUtilization >= busyThreshold) {
        statusBadge = '<span style="background: #FFFBE6; color: #FAAD14; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">⚠️ BUSY</span>';
    } else if (totalQuantity > 0) {
        statusBadge = '<span style="background: #E8F5E9; color: #52C41A; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">✅ AVAILABLE</span>';
    } else {
        statusBadge = '<span style="background: #F3F4F6; color: #6B7280; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">NO ORDERS</span>';
    }

    let ordersHTML = '';
    if (orders.length > 0) {
        ordersHTML = orders.map(order => `
            <div style="background: white; border: 1px solid #E8E4D9; border-radius: 8px; padding: 16px; margin-bottom: 12px; transition: all 0.3s; cursor: pointer;" onmouseover="this.style.borderColor='#D4AF37'; this.style.boxShadow='0 2px 8px rgba(212,175,55,0.2)'" onmouseout="this.style.borderColor='#E8E4D9'; this.style.boxShadow='none'" onclick="viewJobOrder('${order.id}')">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                    <div>
                        <div style="font-weight: 700; color: #1A2332; font-size: 15px; margin-bottom: 4px;">${order.clientName || 'N/A'}</div>
                        <div style="font-size: 12px; color: #9CA3AF;">${order.jobOrderId || order.id}</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 13px; color: #576F72; margin-bottom: 4px;">${viewType === 'production' ? 'Daily Production' : 'Total Quantity'}</div>
                        <div style="font-weight: 700; color: #D4AF37; font-size: 18px;">${order.dailyQuantity || order.quantity || 0} pcs</div>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; font-size: 12px;">
                    <div>
                        <span style="color: #9CA3AF;">Style:</span>
                        <span style="color: #1A2332; font-weight: 600; margin-left: 4px;">${order.description || 'N/A'}</span>
                    </div>
                    <div>
                        <span style="color: #9CA3AF;">Due Date:</span>
                        <span style="color: #1A2332; font-weight: 600; margin-left: 4px;">${order.dueDate || 'N/A'}</span>
                    </div>
                    <div style="grid-column: span 2;">
                        <span style="color: #9CA3AF;">Status:</span>
                        <span style="background: #E8F5E9; color: #065F46; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; margin-left: 4px;">${order.status || 'Pending'}</span>
                    </div>
                </div>
            </div>
        `).join('');
    } else {
        ordersHTML = '<div style="text-align: center; padding: 40px; color: #9CA3AF;">No orders for this day</div>';
    }

    const viewTypeLabel = viewType === 'production' ? 'Production Schedule' : viewType === 'dueDate' ? 'Due Dates' : 'Orders Received';

    const html = `
        <div style="max-width: 700px; width: 100%;">
            <div style="margin-bottom: 24px;">
                <h2 style="margin: 0 0 8px 0; font-family: 'Playfair Display', serif; font-size: 24px; color: #1A2332; font-weight: 700;">${monthName} ${dayNumber}, ${year}</h2>
                <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                    <span style="font-size: 13px; color: #576F72;">${viewTypeLabel}</span>
                    ${statusBadge}
                </div>
            </div>
            
            <div style="background: linear-gradient(135deg, #F8F6F1 0%, #FFF 100%); border-radius: 8px; padding: 16px; margin-bottom: 20px; border: 1px solid #E8E4D9;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-size: 12px; color: #9CA3AF; margin-bottom: 4px;">Total ${viewType === 'production' ? 'Scheduled' : 'Quantity'}</div>
                        <div style="font-size: 24px; font-weight: 700; color: #1A2332;">${totalQuantity} <span style="font-size: 14px; color: #9CA3AF;">pieces</span></div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #9CA3AF; margin-bottom: 4px;">Capacity Used</div>
                        <div style="font-size: 24px; font-weight: 700; color: ${totalUtilization >= 1.0 ? '#F5222D' : '#52C41A'};">${Math.min(parseFloat(capacityPercent), 100).toFixed(1)}%</div>
                    </div>
                </div>
                <div style="background: #E8E4D9; border-radius: 4px; height: 6px; overflow: hidden; margin-top: 12px;">
                    <div style="background: ${totalUtilization >= 1.0 ? '#F5222D' : totalUtilization >= busyThreshold ? '#FAAD14' : '#52C41A'}; height: 100%; width: ${Math.min(parseFloat(capacityPercent), 100)}%; transition: width 0.3s;"></div>
                </div>
            </div>
            
            <div style="max-height: 400px; overflow-y: auto;">
                <h3 style="margin: 0 0 16px 0; font-size: 14px; color: #576F72; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Orders (${orders.length})</h3>
                ${ordersHTML}
            </div>
        </div>
    `;

    showModalFromRight(html, `${monthName} ${dayNumber} Schedule`);
}

// Navigation functions for calendar
function previousMonth() {
    window.calendarViewDate.month--;
    if (window.calendarViewDate.month < 0) {
        window.calendarViewDate.month = 11;
        window.calendarViewDate.year--;
    }
    renderJobOrdersCalendar();
}

function nextMonth() {
    window.calendarViewDate.month++;
    if (window.calendarViewDate.month > 11) {
        window.calendarViewDate.month = 0;
        window.calendarViewDate.year++;
    }
    renderJobOrdersCalendar();
}

function goToToday() {
    const today = new Date();
    window.calendarViewDate.month = today.getMonth();
    window.calendarViewDate.year = today.getFullYear();
    renderJobOrdersCalendar();
}

// Job Orders List Render
function renderJobOrdersList(searchTerm) {
    const container = document.getElementById('jobOrdersListContainer');
    const jobOrders = AppState.jobOrders || [];
    const isAdmin = isAdminUser();
    const search = (searchTerm || document.getElementById('joSearch')?.value || '').toLowerCase().trim();
    const statusFilter = (document.getElementById('joStatusFilter')?.value || '').toLowerCase().trim();

    // Build a map of jobOrderId → batch for fast lookup
    // Auto-created batches store jobOrderId as the human-readable jobId, not the Firestore doc ID
    const getLinkedBatch = (order) => {
        const refs = (...values) => values
            .map(v => (v === null || v === undefined) ? '' : String(v).trim())
            .filter(Boolean);

        const jobRefs = refs(order.id, order.jobId);
        const orderRefs = refs(order.orderRef);

        return (AppState.productions || []).find(batch => {
            const batchJobRefs = refs(batch.jobOrderId, batch.jobOrderRef, batch.jobId);
            const batchOrderRefs = refs(batch.orderRef);

            const matchesJobRef = jobRefs.some(ref => batchJobRefs.includes(ref));
            const matchesOrderRef = orderRefs.length > 0 && orderRefs.some(ref => batchOrderRefs.includes(ref));

            return matchesJobRef || matchesOrderRef;
        }) || null;
    };

    // Helper: is this order urgent? — only if explicitly flagged by the user
    const isOrderUrgent = (order) => {
        return order.isUrgent === 1 || order.isUrgent === true;
    };

    // Helper: derive live status label + colors from linked batch
    const getLiveStatus = (order) => {
        const batch = getLinkedBatch(order);
        if (batch) {
            if (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true)
                return { label: 'Completed', color: '#15803d', bg: '#f0fdf4' };
            if (batch.status === 'completed' && batch.qcStatus === 'passed' && batch.deliveryType === 'For Pickup')
                return { label: 'Ready for Pickup', color: '#16a34a', bg: '#f0fdf4' };
            if (batch.status === 'completed' && batch.qcStatus === 'passed')
                return { label: 'Ready for Delivery', color: '#0891b2', bg: '#ecfeff' };
            if (batch.status === 'completed' && batch.qcStatus === 'failed')
                return { label: 'QC Failed', color: '#dc2626', bg: '#fef2f2' };
            if (batch.currentStage === 'Quality Control')
                return { label: 'Quality Control', color: '#7c3aed', bg: '#faf5ff' };
            if (batch.currentStage === 'Packaging')
                return { label: 'Packaging', color: '#a21caf', bg: '#fdf4ff' };
            if (batch.currentStage === 'Sewing')
                return { label: 'Sewing', color: '#2563eb', bg: '#eff6ff' };
            if (batch.currentStage === 'Cutting')
                return { label: 'Cutting', color: '#d97706', bg: '#fffbeb' };
            return { label: 'In Production', color: '#2563eb', bg: '#eff6ff' };
        }
        const s = (order.status || 'pending').toLowerCase();
        return { label: order.status || 'Pending', color: getStatusColor(s), bg: getStatusBgColor(s) };
    };

    // Filter out completed orders
    let activeOrders = jobOrders.filter(order => {
        const batch = getLinkedBatch(order);
        if (batch && (batch.isFullyCompleted === 1 || batch.isFullyCompleted === true)) return false;
        if ((order.status || '').toLowerCase() === 'completed') return false;
        return true;
    });

    // Apply search filter — matches job ID (jobId or id), client name, garment type/description
    if (search) {
        activeOrders = activeOrders.filter(order =>
            (order.jobId || '').toLowerCase().includes(search) ||
            (order.id || '').toString().toLowerCase().includes(search) ||
            (order.clientName || '').toLowerCase().includes(search) ||
            (order.description || '').toLowerCase().includes(search) ||
            (order.garmentType || '').toLowerCase().includes(search)
        );
    }

    // Apply status dropdown filter
    if (statusFilter) {
        activeOrders = activeOrders.filter(order => {
            const liveLabel = getLiveStatus(order).label.toLowerCase();
            const orderStatus = (order.status || '').toLowerCase();
            return liveLabel.includes(statusFilter) || orderStatus.includes(statusFilter);
        });
    }

    // Sort: urgent first, then by due date
    const sorted = [...activeOrders].sort((a, b) => {
        const aUrgent = isOrderUrgent(a) ? 0 : 1;
        const bUrgent = isOrderUrgent(b) ? 0 : 1;
        if (aUrgent !== bUrgent) return aUrgent - bUrgent;
        return new Date(a.dueDate || 0) - new Date(b.dueDate || 0);
    });

    const totalWithBatches = jobOrders.filter(o => !!getLinkedBatch(o)).length;

    let html = `
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; background: white;">
                <thead>
                    <tr style="background: #F9FAFB; border-bottom: 1px solid #E5E7EB;">
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Job #</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Client</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Garment Type</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Quantity</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Status</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Due Date</th>
                        <th style="padding: 14px 20px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; color: #6B7280;">Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    if (sorted.length === 0) {
        html += `<tr><td colspan="8" style="padding: 2rem; text-align: center; color: #9CA3AF;">${search ? 'No job orders found matching your search.' : 'No active job orders. All orders are completed or none have been created yet.'}</td></tr>`;
    } else {
        sorted.forEach((order, idx) => {
            const liveStatus = getLiveStatus(order);
            const urgent = isOrderUrgent(order);
            const dueDate = order.dueDate ? new Date(order.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';
            const hasBatch = !!getLinkedBatch(order);
            const daysLeft = order.dueDate ? Math.ceil((new Date(order.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
            const isOverdue = daysLeft !== null && daysLeft < 0;
            const dueDateDisplay = isOverdue
                ? `<span style="color:#dc2626;font-weight:700;">${dueDate} ⚠️ Overdue</span>`
                : daysLeft !== null && daysLeft <= 3
                    ? `<span style="color:#d97706;font-weight:700;">${dueDate} (${daysLeft}d left)</span>`
                    : dueDate;
            const rowBorder = urgent ? 'border-left: 3px solid #ef4444;' : '';

            html += `
                <tr style="border-bottom: 1px solid #E5E7EB; ${rowBorder} transition: background 0.2s;" onmouseover="this.style.background='#F9FAFB'" onmouseout="this.style.background=''">
                    <td style="padding: 14px 20px; color: #1F2937; font-weight: 600; font-size: 13px;">
                        ${order.jobId || order.id}
                        ${hasBatch ? '<span style="margin-left: 6px; background: #10B981; color: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; font-weight: 700;">BATCH</span>' : ''}
                        ${urgent ? '<span style="margin-left: 4px; background: #ef4444; color: white; padding: 2px 7px; border-radius: 3px; font-size: 10px; font-weight: 700; letter-spacing: 0.3px;">🚨 RUSH</span>' : ''}
                    </td>
                    <td style="padding: 14px 20px; color: #4B5563; font-size: 13px;">${order.clientName || 'N/A'}</td>
                    <td style="padding: 14px 20px; color: #4B5563; font-size: 13px; max-width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${order.description || 'N/A'}</td>
                    <td style="padding: 14px 20px; color: #1F2937; font-weight: 600; font-size: 13px;">${order.quantity || 0}</td>
                    <td style="padding: 14px 20px;"><span style="background: ${liveStatus.bg}; color: ${liveStatus.color}; padding: 5px 11px; border-radius: 4px; font-size: 11px; font-weight: 600;">${liveStatus.label}</span></td>
                    <td style="padding: 14px 20px; color: #4B5563; font-size: 13px;">${dueDateDisplay}</td>
                    <td style="padding: 14px 20px;">
                        <div class="gt-btn-group"><button onclick="viewJobOrder('${order.id}')" class="gt-btn-action gt-btn-view" title="View details">
                                <i class="fas fa-eye"></i>
                            </button>
                            ${isAdmin ? `
                            <button onclick="editJob('${order.id}')" class="gt-btn-action gt-btn-edit" title="Edit job order">
                                <i class="fas fa-pen-to-square"></i>
                            </button>
                            <button onclick="confirmDeleteJobOrder('${order.id}')" class="gt-btn-action gt-btn-delete" title="Delete job order">
                                <i class="fas fa-trash"></i>
                            </button>` : ''}
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    html += `
                </tbody>
            </table>
        </div>
        <div style="padding: 16px 0; color: #9CA3AF; font-size: 12px;">
            Showing ${sorted.length}${search ? ` result${sorted.length !== 1 ? 's' : ''} for "${searchTerm}"` : ` active job order${sorted.length !== 1 ? 's' : ''}`} ${totalWithBatches > 0 && !search ? `• ${totalWithBatches} with batches` : ''}
        </div>
    `;

    container.innerHTML = html;
}

// Switch between calendar and list views
function switchJobOrderView(view) {
    const calendarContainer = document.getElementById('jobOrdersCalendarContainer');
    const listContainer = document.getElementById('jobOrdersListContainer');
    const calendarBtn = document.getElementById('calendarViewBtn');
    const listBtn = document.getElementById('listViewBtn');

    const setActive = (btn) => {
        btn.style.background = 'white';
        btn.style.color = '#1F2937';
        btn.style.fontWeight = '700';
        btn.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)';
        btn.classList.add('active');
    };
    const setInactive = (btn) => {
        btn.style.background = 'transparent';
        btn.style.color = '#6B7280';
        btn.style.fontWeight = '600';
        btn.style.boxShadow = 'none';
        btn.classList.remove('active');
    };

    if (view === 'calendar') {
        if (calendarContainer) calendarContainer.style.display = 'block';
        if (listContainer) listContainer.style.display = 'none';
        if (calendarBtn) setActive(calendarBtn);
        if (listBtn) setInactive(listBtn);
    } else {
        if (calendarContainer) calendarContainer.style.display = 'none';
        if (listContainer) listContainer.style.display = 'block';
        if (listBtn) setActive(listBtn);
        if (calendarBtn) setInactive(calendarBtn);
    }
}

// Filter job orders
function filterJobOrders(searchTerm) {
    renderJobOrdersList(searchTerm);
}

// Show day's job orders modal
// Get status color
function getStatusColor(status) {
    const colors = {
        'pending': '#FAAD14',
        'scheduled': '#1890FF',
        'in-progress': '#13C2C2',
        'completed': '#52C41A',
        'cancelled': '#F5222D'
    };
    return colors[status?.toLowerCase()] || '#576F72';
}

// Get status background color
function getStatusBgColor(status) {
    const colors = {
        'pending': '#FFFBE6',
        'scheduled': '#E6F7FF',
        'in-progress': '#E6FFFB',
        'completed': '#F6FFED',
        'cancelled': '#FFF1F0'
    };
    return colors[status?.toLowerCase()] || '#F8F6F1';
}

// Open create job order modal
function openEditJobOrderModal(jobOrderId) {
    const job = (AppState.jobOrders || []).find(j => j.id === jobOrderId || j.jobId === jobOrderId);
    if (!job) {
        showNotification('Job order not found.', 'error');
        return;
    }

    // Open the create modal first, then pre-fill fields after it renders
    openCreateJobOrderModal();

    setTimeout(() => {
        // Store the ID being edited so the submit handler can update instead of create
        window._editingJobOrderId = job.id || jobOrderId;
        window._joHasSavedMaterials = Array.isArray(job.materials) && job.materials.length > 0;

        // Pre-fill Step 1 fields
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
        set('jo_clientName', job.clientName || '');
        set('jo_contactNumber', job.contactNumber || '');
        set('jo_description', job.description || '');
        set('jo_serviceType', job.serviceType || '');
        set('jo_deliveryType', job.deliveryType || '');
        set('jo_deliveryAddress', job.deliveryAddress || job.clientAddress || '');
        set('jo_dueDate', job.dueDate || '');
        set('jo_specialNotes', job.specialNotes || '');
        set('jo_downPaymentAmt', job.downPayment || job.costingSummary?.downPayment || 0);
        set('joFabricYardagePerPiece', job.costingSummary?.fabricYardsPerPiece || 1);
        if (typeof joUpdateFabricYardage === 'function') {
            joUpdateFabricYardage(job.costingSummary?.fabricYardsPerPiece || 1);
        }

        const deliveryTypeEl = document.getElementById('jo_deliveryType');
        if (deliveryTypeEl) {
            deliveryTypeEl.dispatchEvent(new Event('change'));
        }

        // Urgent checkbox
        const urgentEl = document.getElementById('jo_isUrgent');
        if (urgentEl) urgentEl.checked = job.isUrgent === 1 || job.isUrgent === true;

        // Size breakdown — IDs must match form element IDs (jo_size_*)
        const sb = job.sizeBreakdown || {};
        set('jo_size_xs', sb.xs || sb.XS || 0);
        set('jo_size_s', sb.s || sb.S || 0);
        set('jo_size_m', sb.m || sb.M || 0);
        set('jo_size_l', sb.l || sb.L || 0);
        set('jo_size_xl', sb.xl || sb.XL || 0);
        set('jo_size_xxl', sb.xxl || sb.XXL || 0);
        // Trigger total recalculation after pre-filling sizes
        if (typeof updateJobOrderTotal === 'function') updateJobOrderTotal();
        if (typeof joUpdateCosting === 'function') joUpdateCosting();

        // Update modal title to indicate editing
        const modalTitle = document.querySelector('.modal.active h2, .modal.active h3');
        if (modalTitle && modalTitle.textContent.toLowerCase().includes('job order')) {
            modalTitle.textContent = 'Edit Job Order';
        }

        // Update submit button label
        const submitBtn = document.querySelector('#newJobOrderForm button[type="submit"]');
        if (submitBtn) submitBtn.textContent = 'Save Changes';

        // ── Date picker sync ─────────────────────────────────────────────────
        // jo_dueDate is a hidden input written by the custom picker.  We set the
        // value above via set(), but the picker's visual state also needs updating
        // so the calendar highlights the existing due date and the hint banner shows.
        if (job.dueDate && typeof refreshJoDatePicker === 'function') {
            const dueD = new Date(job.dueDate);
            window._joPicker = window._joPicker || {};
            window._joPicker.selected = job.dueDate;
            window._joPicker.month = dueD.getMonth();
            window._joPicker.year = dueD.getFullYear();
            setTimeout(refreshJoDatePicker, 80); // after date picker container renders
        }

        // ── Tech pack preview ─────────────────────────────────────────────────
        // If the saved record has a tech pack image, inject a preview into the
        // drop zone so the editor can see the existing attachment.
        // The file input is intentionally left empty — the save handler preserves
        // the existing image unless the user picks a new file.
        const existingImage = job.techPackImage
            || job.costingSummary?.techPackImage
            || null;

        const dropZone = document.getElementById('fileDropZone');
        const fileNameDisplay = document.getElementById('fileNameDisplay');

        if (existingImage && dropZone) {
            // Remove any stale preview from a previous open
            const stalePreview = dropZone.querySelector('img#techPackEditPreview');
            if (stalePreview) stalePreview.remove();

            const img = document.createElement('img');
            img.id = 'techPackEditPreview';
            img.src = existingImage;
            img.alt = 'Current tech pack';
            img.style.cssText = [
                'max-width:100%', 'max-height:160px',
                'margin-top:10px', 'border-radius:6px',
                'border:2px solid #E8E4D9', 'object-fit:contain',
                'display:block', 'margin-left:auto', 'margin-right:auto',
            ].join(';');
            dropZone.appendChild(img);

            if (fileNameDisplay) {
                fileNameDisplay.textContent = '📎 Existing tech pack — upload a new image to replace it';
                fileNameDisplay.style.display = 'block';
            }
        }
        // ── End tech pack preview ─────────────────────────────────────────────

        // ── Populate saved materials into the materials list ─────────────────
        // Wait a little longer so the modal step renders fully
        setTimeout(() => {
            const savedMaterials = job.materials || [];
            if (!Array.isArray(savedMaterials) || savedMaterials.length === 0) return;

            const list = document.getElementById('joMaterialsList');
            if (!list) return;

            // Clear any blank default rows
            list.innerHTML = '';

            savedMaterials.forEach(mat => {
                const rowId = 'joMat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
                const opts = window._joMaterialOptions || '<option value="">-- Select Material --</option>';

                const row = document.createElement('div');
                row.id = rowId;
                row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 0.9fr 0.65fr 1.1fr 0.8fr 0.9fr 0.9fr 1fr 36px; gap: 8px; align-items: center; padding: 8px 12px; background: white; border: 1px solid #E5E7EB; border-radius: 6px;';

                // Determine if this was a custom (non-inventory) material
                const isCustom = !mat.sku || mat.sku === '' || mat.sku === '__custom__';

                row.innerHTML = `
                    <div style="position:relative; width:100%;">
                        <select class="joMat-select" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;" onchange="joMaterialSelected(this, '${rowId}')">
                            ${opts}
                        </select>
                        <input type="text" class="joMat-customname" placeholder="Type material name..." value="${isCustom ? (mat.name || '') : ''}" style="display:${isCustom ? 'block' : 'none'}; padding: 7px 8px; border: 2px solid #D4AF37; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box; margin-top: 4px; background: #FFFBE6;">
                    </div>
                    <input type="text" class="joMat-category" placeholder="Category" ${isCustom ? '' : 'readonly'} style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; ${isCustom ? '' : 'background: #F9FAFB;'} width: 100%; box-sizing: border-box;" value="${mat.category || ''}">
                    <input type="text" class="joMat-color" placeholder="Color" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" value="${mat.color || ''}">
                    <select class="joMat-unit" style="padding: 6px 4px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;">
                        <option value="yds"${mat.unit === 'yds' ? ' selected' : ''}>yds</option>
                        <option value="pcs"${mat.unit === 'pcs' ? ' selected' : ''}>pcs</option>
                        <option value="m"${mat.unit === 'm' ? ' selected' : ''}>m</option>
                        <option value="kg"${mat.unit === 'kg' ? ' selected' : ''}>kg</option>
                        <option value="g"${mat.unit === 'g' ? ' selected' : ''}>g</option>
                        <option value="L"${mat.unit === 'L' ? ' selected' : ''}>L</option>
                    </select>
                    <input type="text" class="joMat-supplier" placeholder="Supplier name" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" value="${mat.supplier || ''}">
                    <input type="number" class="joMat-qty" placeholder="0" min="0" step="0.01" value="${mat.qty || mat.quantity || 0}" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
                    <input type="number" class="joMat-unitprice" placeholder="0.00" min="0" step="0.01" value="${mat.unitPrice || mat.unit_price || 0}" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
                    <input type="text" class="joMat-totalcost" readonly placeholder="0.00" value="${mat.totalCost || 0}" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; background: #F9FAFB; width: 100%; box-sizing: border-box;">
                    <input type="text" class="joMat-remarks" placeholder="Notes" value="${mat.remarks || ''}" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;">
                    <button type="button" onclick="document.getElementById('${rowId}').remove(); joUpdateMaterialsSummary();" style="padding: 5px 7px; background: #FEE2E2; color: #EF4444; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 700; line-height: 1;">×</button>
                `;

                if (isCustom) row.dataset.isCustom = 'true';

                // Pre-select the inventory item in dropdown if not custom
                if (!isCustom && mat.sku) {
                    const sel = row.querySelector('.joMat-select');
                    if (sel) {
                        for (let i = 0; i < sel.options.length; i++) {
                            if (sel.options[i].value === mat.sku) {
                                sel.selectedIndex = i;
                                break;
                            }
                        }
                    }
                }

                list.appendChild(row);

            });

            if (typeof joUpdateMaterialsSummary === 'function') joUpdateMaterialsSummary();

        }, 500); // slightly after the main prefill block

        showNotification('Editing job order — make your changes and click Save Changes.', 'info');
    }, 350);
}

function openCreateJobOrderModal() {
    window._editingJobOrderId = null;
    window._joHasSavedMaterials = false;
    window._joLastTemplateServiceType = '';

    // Build inventory options for materials dropdown (all categories combined)
    const allInventoryItems = AppState.inventoryManagementItems || [];
    const accessoryCategories = ['Accessory', 'Accessories', 'Button', 'Zipper', 'Fastener'];
    let materialOptions = '<option value="">-- Select Material --</option><option value="__custom__">✏️ Custom Material (Manual Entry)</option>';
    const fabrics = allInventoryItems.filter(i => i.category === 'Fabric' || i.type === 'fabric');
    if (fabrics.length > 0) {
        materialOptions += '<optgroup label="\u2500\u2500 Fabrics \u2500\u2500">';
        fabrics.forEach(f => {
            materialOptions += `<option value="${f.sku}" data-name="${f.name}" data-category="Fabric" data-unit="${f.unit || 'yds'}" data-stock="${f.quantity || 0}" data-price="${f.unitPrice || 0}" data-supplier="${f.supplier || ''}" data-color="${f.color || ''}">${f.name}${f.color ? ' - ' + f.color : ''} (Stock: ${f.quantity || 0} ${f.unit || 'yds'})</option>`;
        });
        materialOptions += '</optgroup>';
    }
    const accessories = allInventoryItems.filter(i => accessoryCategories.includes(i.category) || i.type === 'accessory');
    if (accessories.length > 0) {
        materialOptions += '<optgroup label="\u2500\u2500 Accessories \u2500\u2500">';
        accessories.forEach(a => {
            materialOptions += `<option value="${a.sku}" data-name="${a.name}" data-category="Accessory" data-unit="${a.unit || 'pcs'}" data-stock="${a.quantity || 0}" data-price="${a.unitPrice || 0}" data-supplier="${a.supplier || ''}" data-color="${a.color || ''}">${a.name} (Stock: ${a.quantity || 0} ${a.unit || 'pcs'})</option>`;
        });
        materialOptions += '</optgroup>';
    }
    const otherItems = allInventoryItems.filter(i => i.category && !['Fabric'].concat(accessoryCategories).includes(i.category) && i.type !== 'fabric' && i.type !== 'accessory');
    if (otherItems.length > 0) {
        materialOptions += '<optgroup label="\u2500\u2500 Other Materials \u2500\u2500">';
        otherItems.forEach(o => {
            materialOptions += `<option value="${o.sku}" data-name="${o.name}" data-category="${o.category}" data-unit="${o.unit || 'pcs'}" data-stock="${o.quantity || 0}" data-price="${o.unitPrice || 0}" data-supplier="${o.supplier || ''}" data-color="${o.color || ''}">${o.name} (Stock: ${o.quantity || 0} ${o.unit || 'pcs'})</option>`;
        });
        materialOptions += '</optgroup>';
    }
    window._joMaterialOptions = materialOptions;

    const html = `
        <div style="max-width: 1100px; width: 95vw;">
            <form id="newJobOrderForm" style="display: flex; flex-direction: column;">

                <!-- ===== STEP 1: Client Info + Sizes + Dates ===== -->
                <div id="joStep1" class="jo-step" style="display: flex; flex-direction: column; gap: 20px;">

                    <div>
                        <h3 style="margin: 0 0 4px 0; font-family: 'Playfair Display', serif; font-size: 15px; color: #888; font-weight: 600;">1. Client Information</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px;">
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Client Name *</label>
                                <input type="text" id="jo_clientName" placeholder="Enter client name" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Contact Number *</label>
                                <input type="tel" id="jo_contactNumber" placeholder="e.g., 09123456789" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Style/Description *</label>
                                <input type="text" id="jo_description" placeholder="e.g., Polo Shirts, Jackets" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Service Type *</label>
                                <select id="jo_serviceType" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; cursor: pointer; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'" onchange="if(typeof refreshJoDatePicker==='function') refreshJoDatePicker();">
                                    <option value="">Select service type</option>
                                    <option value="Production Development">Production Development</option>
                                    <option value="Embroidery">Embroidery</option>
                                    <option value="Printing">Printing</option>
                                    <option value="Cutting and Sewing">Cutting and Sewing</option>
                                </select>
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Delivery Type *</label>
                                <select id="jo_deliveryType" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; cursor: pointer; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                                    <option value="">Select delivery type</option>
                                    <option value="For Pickup">For Pickup</option>
                                    <option value="For Delivery">For Delivery</option>
                                </select>
                            </div>
                            <div id="jo_deliveryAddressWrap" style="display:none; grid-column: 1 / -1;">
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Delivery Address *</label>
                                <textarea id="jo_deliveryAddress" placeholder="Enter the full delivery address" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; font-family: inherit; min-height: 72px; resize: vertical; transition: all 0.3s; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'"></textarea>
                                <div style="margin-top:6px; font-size:12px; color:#6B7280;">This address will be used in the Delivery module for dispatch and tracking.</div>
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Assigned Staff</label>
                                <select id="jo_assignedStaff" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; transition: all 0.3s; font-family: inherit; cursor: pointer; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'">
                                    <option value="">-- Select Staff --</option>
                                    ${(AppState.employees || []).filter(e => e.role === 'Staff' && e.status !== 'Terminated' && e.status !== 'Inactive').map(e => `<option value="${e.employeeId || e.id}">${e.name || e.fullName || (e.firstName + ' ' + e.lastName)}</option>`).join('')}
                                </select>
                            </div>
                            <label for="jo_isUrgent" style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; background: #FFFBE6; cursor: pointer; transition: all 0.2s;">
                                <input type="checkbox" id="jo_isUrgent" style="width: 18px; height: 18px; accent-color: #E74C3C; cursor: pointer; flex-shrink: 0;">
                                <div>
                                    <span style="font-weight: 700; color: #E74C3C; font-size: 13px; display: block;">🚨 Mark as Urgent / Rush</span>
                                    <span style="font-size: 11px; color: #92400E;">Prioritize this order for immediate production</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div>
                        <h3 style="margin: 0 0 4px 0; font-family: 'Playfair Display', serif; font-size: 15px; color: #888; font-weight: 600;">2. Size Breakdown</h3>
                        <p style="margin: 8px 0 12px 0; font-size: 13px; color: #576F72;">Enter quantity per size</p>
                        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 12px;">
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">XS</label><input type="number" id="jo_size_xs" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">S</label><input type="number" id="jo_size_s" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">M</label><input type="number" id="jo_size_m" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">L</label><input type="number" id="jo_size_l" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">XL</label><input type="number" id="jo_size_xl" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                            <div><label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 4px; font-size: 12px; text-transform: uppercase;">XXL</label><input type="number" id="jo_size_xxl" value="0" min="0" style="width: 100%; padding: 8px 10px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; text-align: center; box-sizing: border-box;" onchange="updateJobOrderTotal()" oninput="updateJobOrderTotal()"></div>
                        </div>
                        <div style="background: #F8F6F1; padding: 12px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-weight: 600; color: #1A2332;">Total Quantity:</span>
                            <span id="joTotalQty" style="font-size: 20px; font-weight: 700; color: #D4AF37;">0</span>
                        </div>
                    </div>

                    <div>
                        <div style="display: flex; align-items: center; justify-content: space-between;">
                            <h3 style="margin: 0 0 4px 0; font-family: 'Playfair Display', serif; font-size: 15px; color: #888; font-weight: 600;">3. Dates & Additional Details</h3>
                            <button type="button" id="joHelpBtn" title="Help — how to fill in this form" onclick="showJoSchedulingHelp()" style="width:22px; height:22px; border-radius:50%; background:#1A2332; color:white; border:none; font-size:12px; font-weight:700; cursor:pointer; line-height:1; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; transition:background 0.2s; margin-bottom:4px;" onmouseover="this.style.background='#D4AF37'" onmouseout="this.style.background='#1A2332'">?</button>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px;">
                            <div style="grid-column: 1 / -1;">
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Due Date *</label>
                                <input type="hidden" id="jo_dueDate">
                                <div id="jo_picker_hint" style="display:none; align-items:center; gap:10px; background:#EAFAF1; border:1.5px solid #A9DFBF; border-radius:8px; padding:9px 14px; font-size:12px; font-weight:500; color:#1A7A45; margin-bottom:10px; font-family:'DM Sans',sans-serif;"></div>
                                <div id="jo_datepicker_container"></div>
                            </div>
                            <div>
                                <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 6px; font-size: 13px;">Special Notes (Optional)</label>
                                <textarea id="jo_specialNotes" placeholder="Any special requirements..." style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; font-family: inherit; min-height: 60px; resize: vertical; transition: all 0.3s; box-sizing: border-box;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#E8E4D9'"></textarea>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 style="margin: 0 0 10px 0; font-family: 'Playfair Display', serif; font-size: 15px; color: #888; font-weight: 600;">Tech Pack / Design Files</h3>
                        <div style="border: 2px dashed #E8E4D9; border-radius: 8px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.3s;" id="fileDropZone" onmouseover="this.style.borderColor='#D4AF37'; this.style.background='#FFFBE6'" onmouseout="this.style.borderColor='#E8E4D9'; this.style.background=''">
                            <input type="file" id="jo_techPack" style="display: none;" accept="image/*">
                            <div style="font-size: 14px; color: #576F72; font-weight: 500;">
                                <div style="margin-bottom: 6px;">📄 Click to upload or drag and drop</div>
                                <div style="font-size: 12px; color: #95A5A6;">Images only (JPG, PNG, GIF, WebP) - max 5MB</div>
                            </div>
                            <div id="fileNameDisplay" style="margin-top: 8px; font-size: 12px; color: #D4AF37; font-weight: 600; display: none;"></div>
                        </div>
                    </div>

                    <div id="joStepActions1" class="jo-step-actions" style="display: flex; justify-content: flex-end; border-top: 1px solid #E8E4D9; padding-top: 20px; margin-top: 4px;">
                        <button type="button" onclick="joGoToStep(2)" style="padding: 11px 28px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 14px; display: flex; align-items: center; gap: 8px;">Continue to Materials &#8594;</button>
                    </div>
                </div>

                <!-- ===== STEP 2: Materials Management ===== -->
                <div id="joStep2" class="jo-step" style="display: none; flex-direction: column; gap: 20px;">

                    <div>
                        <h3 style="margin: 0 0 4px 0; font-family: 'Playfair Display', serif; font-size: 18px; color: #1A2332; font-weight: 700;">4. Materials Management</h3>
                        <p style="margin: 4px 0 0 0; font-size: 13px; color: #576F72;">Track all materials purchased specifically for this job order</p>
                    </div>

                    <div style="background: #FFFBE6; border: 1px solid #F59E0B; border-radius: 8px; padding: 14px 16px; display: flex; gap: 10px; align-items: flex-start;">
                        <span style="color: #D4AF37; font-size: 16px; flex-shrink: 0; margin-top: 1px;">&#10003;</span>
                        <p style="margin: 0; font-size: 13px; color: #92400E;"><strong>Inventory Integration:</strong> Track material status as "Purchased" (newly bought for this order) or "Available" (already in inventory and ready to use). Each material is linked to this Job Order ID for complete traceability</p>
                    </div>

                    <div>
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h4 style="margin: 0; font-size: 15px; font-weight: 700; color: #1A2332;">Materials List</h4>
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 6px; padding: 6px 12px; font-size: 12px; color: #166534; display: flex; align-items: center; gap: 6px;">
                                    <span>✨</span>
                                    <span><strong>Auto-Qty ON</strong> — Fabrics: <span id="joFabricYppDisplay">1</span> yds/pc &nbsp;·&nbsp; Accessories: 1 pc/garment</span>
                                    <span style="color: #86EFAC;">|</span>
                                    <label style="color: #166534; font-weight: 600; white-space: nowrap;">Yds/pc:
                                        <input type="number" id="joFabricYardagePerPiece" value="1" min="0.1" step="0.1" style="width: 48px; padding: 2px 4px; border: 1px solid #86EFAC; border-radius: 4px; font-size: 12px; background: white; color: #166534; font-weight: 700;" oninput="joUpdateFabricYardage(this.value)" title="Yards of fabric needed per garment piece">
                                    </label>
                                </div>
                                <button type="button" onclick="joAddMaterialRow()" style="padding: 8px 16px; background: white; color: #1A2332; border: 1px solid #E5E7EB; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 13px; transition: all 0.2s;" onmouseover="this.style.background='#F9FAFB'" onmouseout="this.style.background='white'">+ Add Material</button>
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 2fr 1fr 0.9fr 0.65fr 1.1fr 0.8fr 0.9fr 0.9fr 1fr 36px; gap: 8px; padding: 10px 12px; background: #F8F9FA; border-radius: 6px; margin-bottom: 6px; border: 1px solid #E5E7EB;">
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Material Name</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Category</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Color</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Unit</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Supplier</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Qty</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Unit Price (&#8369;)</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Total Cost (&#8369;)</div>
                            <div style="font-size: 10px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.4px;">Remarks</div>
                            <div></div>
                        </div>

                        <div id="joMaterialsList" style="display: flex; flex-direction: column; gap: 5px;"></div>
                    </div>

                    <div style="background: #1A2332; border-radius: 10px; padding: 20px;">
                        <h4 style="margin: 0 0 14px 0; color: white; font-size: 14px; font-weight: 700;">Materials Summary</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
                            <div style="background: rgba(255,255,255,0.08); border-radius: 8px; padding: 14px; text-align: center;">
                                <div style="font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Total Materials</div>
                                <div id="joMatTotalCount" style="font-size: 26px; font-weight: 700; color: white;">0</div>
                            </div>
                            <div style="background: rgba(255,255,255,0.08); border-radius: 8px; padding: 14px; text-align: center;">
                                <div style="font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Materials Available</div>
                                <div id="joMatAvailableCount" style="font-size: 26px; font-weight: 700; color: white;">0</div>
                            </div>
                            <div style="background: rgba(255,255,255,0.08); border-radius: 8px; padding: 14px; text-align: center;">
                                <div style="font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Total Cost</div>
                                <div id="joMatTotalCost" style="font-size: 26px; font-weight: 700; color: #D4AF37;">&#8369;0.00</div>
                            </div>
                        </div>
                    </div>

                    <div style="background: linear-gradient(135deg, #FFF9E6, #FFFDF5); border: 1px solid #E8E4D9; border-radius: 10px; padding: 20px;">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:14px;">
                            <div>
                                <h4 style="margin:0 0 4px 0;color:#1A2332;font-size:14px;font-weight:700;">Ordering Estimate</h4>
                                <p style="margin:0;font-size:12px;color:#6B7280;">Temporary estimate only: fabric needed is based on the size breakdown, and the order total updates from the planned material quantities and prices.</p>
                            </div>
                            <div style="font-size:12px;color:#92400E;background:#FEF3C7;padding:6px 10px;border-radius:999px;font-weight:700;">
                                Real material cost comes from Production updates
                            </div>
                        </div>

                        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;">
                            <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Estimated Fabric Cost</div>
                                <div id="joEstFabricCost" style="font-size:20px;font-weight:700;color:#D4AF37;">₱0.00</div>
                            </div>
                            <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Estimated Fabric Needed</div>
                                <div id="joEstFabricYards" style="font-size:20px;font-weight:700;color:#1A2332;">0.00 yds</div>
                            </div>
                            <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Estimated Materials Cost</div>
                                <div id="joPricingMatCost" style="font-size:20px;font-weight:700;color:#1A2332;">₱0.00</div>
                            </div>
                            <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Estimated Order Total</div>
                                <div id="joPricingTotal" style="font-size:20px;font-weight:700;color:#166534;">₱0.00</div>
                            </div>
                        </div>

                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:end;">
                            <div>
                                <label style="display:block;font-weight:600;color:#1A2332;margin-bottom:6px;font-size:13px;">Customer Downpayment</label>
                                <input type="number" id="jo_downPaymentAmt" value="0" min="0" step="0.01" style="width:100%;padding:10px 12px;border:2px solid #E8E4D9;border-radius:6px;font-size:14px;box-sizing:border-box;" oninput="joUpdateCosting()">
                                <div style="margin-top:6px;font-size:11px;color:#6B7280;">This exact amount will be copied into Billing as the order downpayment.</div>
                            </div>
                            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;">
                                <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                    <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Downpayment</div>
                                    <div id="joPayDownAmt" style="font-size:18px;font-weight:700;color:#B45309;">₱0.00</div>
                                </div>
                                <div style="background:white;border:1px solid #F0EBE3;border-radius:8px;padding:12px;">
                                    <div style="font-size:10px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;">Remaining Balance</div>
                                    <div id="joPayBalance" style="font-size:18px;font-weight:700;color:#DC2626;">₱0.00</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="joStepActions2" class="jo-step-actions" style="display: flex; justify-content: space-between; border-top: 1px solid #E8E4D9; padding-top: 20px;">
                        <button type="button" onclick="joGoToStep(1)" style="padding: 11px 22px; background: white; color: #576F72; border: 1px solid #E5E7EB; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&#8592; Previous</button>
                        <button type="submit" id="submitJobOrderBtn" style="padding: 11px 28px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 14px; display: flex; align-items: center; gap: 8px;">&#10003; Submit Job Order</button>
                    </div>
                </div>

            </form>
        </div>
    `;

    showModal(html, 'New Job Order');

    setTimeout(() => {
        setupJobOrderFormHandlers();
        joGoToStep(1);

        const hideSection = (id, selector = 'div') => {
            const el = document.getElementById(id);
            const section = el?.closest(selector);
            if (section) section.style.display = 'none';
        };

        hideSection('joPricingMatCost', 'div[style*="background:white"]');
        hideSection('joPayDownAmt', 'div[style*="repeat(2"]');
    }, 100);
}

// NEW FUNCTION: Setup all form handlers after modal is rendered
function setupJobOrderFormHandlers() {
    function toggleDeliveryAddressField() {
        const deliveryTypeEl = document.getElementById('jo_deliveryType');
        const addressWrap = document.getElementById('jo_deliveryAddressWrap');
        const addressInput = document.getElementById('jo_deliveryAddress');
        if (!deliveryTypeEl || !addressWrap || !addressInput) return;

        const isDelivery = String(deliveryTypeEl.value || '').toLowerCase().trim().includes('delivery');
        addressWrap.style.display = isDelivery ? 'block' : 'none';
        addressInput.required = isDelivery;
        if (!isDelivery) addressInput.value = '';
    }

    // Initialise the custom date picker (scheduling.js)
    if (typeof refreshJoDatePicker === 'function') {
        window._joPicker = { month: new Date().getMonth(), year: new Date().getFullYear(), selected: null, earliestGreen: null };
        setTimeout(refreshJoDatePicker, 50);
    }

    const deliveryTypeEl = document.getElementById('jo_deliveryType');
    if (deliveryTypeEl) {
        deliveryTypeEl.addEventListener('change', toggleDeliveryAddressField);
        toggleDeliveryAddressField();
    }

    const serviceTypeEl = document.getElementById('jo_serviceType');
    if (serviceTypeEl) {
        serviceTypeEl.addEventListener('change', () => {
            window._joLastTemplateServiceType = '';
            document.getElementById('joTemplateBanner')?.remove();
            const materialsStep = document.getElementById('joStep2');
            if (materialsStep && materialsStep.style.display !== 'none') {
                joLoadServiceMaterialTemplates(serviceTypeEl.value);
            }
        });
    }

    // File upload handler
    const fileDropZone = document.getElementById('fileDropZone');
    const fileInput = document.getElementById('jo_techPack');
    const fileNameDisplay = document.getElementById('fileNameDisplay');

    if (fileDropZone && fileInput && fileNameDisplay) {
        fileDropZone.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', function () {
            if (this.files[0]) {
                const file = this.files[0];

                // Validate file type (images only)
                if (!file.type.startsWith('image/')) {
                    showNotification('Please upload an image file only', 'warning');
                    this.value = '';
                    fileNameDisplay.style.display = 'none';
                    // Remove old preview if exists
                    const oldPreview = fileDropZone.querySelector('img');
                    if (oldPreview) oldPreview.remove();
                    return;
                }

                fileNameDisplay.textContent = '✓ ' + file.name;
                fileNameDisplay.style.display = 'block';

                const reader = new FileReader();
                reader.onload = function (e) {
                    const preview = document.createElement('img');
                    preview.src = e.target.result;
                    preview.style.cssText = 'max-width: 200px; max-height: 200px; margin-top: 12px; border-radius: 6px; border: 2px solid #E8E4D9;';

                    const oldPreview = fileDropZone.querySelector('img');
                    if (oldPreview) oldPreview.remove();

                    fileDropZone.appendChild(preview);
                    console.log('Image preview added to form');
                };
                reader.readAsDataURL(file);
            }
        });

        fileDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileDropZone.style.borderColor = '#D4AF37';
            fileDropZone.style.background = '#FFFBE6';
        });
        fileDropZone.addEventListener('dragleave', () => {
            fileDropZone.style.borderColor = '#E8E4D9';
            fileDropZone.style.background = '';
        });
        fileDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            fileDropZone.style.borderColor = '#E8E4D9';
            fileDropZone.style.background = '';
            if (e.dataTransfer.files[0]) {
                const file = e.dataTransfer.files[0];

                if (!file.type.startsWith('image/')) {
                    showNotification('Please upload an image file only', 'warning');
                    return;
                }

                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                fileInput.files = dataTransfer.files;

                fileNameDisplay.textContent = '✓ ' + file.name;
                fileNameDisplay.style.display = 'block';
            }
        });
    } else {
        console.warn('Tech pack upload controls were not found; continuing without upload bindings.');
    }

    syncJobOrderModalFooter(1);
    if (typeof joUpdateFabricYardage === 'function') {
        joUpdateFabricYardage(document.getElementById('joFabricYardagePerPiece')?.value || 1);
    }

    // Form submission
    const newJobOrderForm = document.getElementById('newJobOrderForm');
    if (newJobOrderForm) {
        newJobOrderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitButtons = Array.from(document.querySelectorAll('button[type="submit"][form="newJobOrderForm"], #newJobOrderForm button[type="submit"]'));
            const originalButtonLabels = submitButtons.map(btn => btn.textContent);
            const resetSubmitButtons = () => {
                submitButtons.forEach((btn, index) => {
                    btn.textContent = originalButtonLabels[index] || 'Submit Job Order';
                    btn.disabled = false;
                });
            };

            // Get form values
            const clientName = document.getElementById('jo_clientName')?.value?.trim();
            const contactNumber = document.getElementById('jo_contactNumber')?.value?.trim();
            const description = document.getElementById('jo_description')?.value?.trim();
            const serviceType = document.getElementById('jo_serviceType')?.value?.trim();
            const deliveryType = document.getElementById('jo_deliveryType')?.value?.trim();
            const deliveryAddress = document.getElementById('jo_deliveryAddress')?.value?.trim();
            const dueDate = document.getElementById('jo_dueDate')?.value?.trim();
            const specialNotes = document.getElementById('jo_specialNotes')?.value?.trim();
            const isUrgent = document.getElementById('jo_isUrgent')?.checked || false;
            const assignedStaffId = document.getElementById('jo_assignedStaff')?.value || '';
            const enteredDownPayment = parseFloat(document.getElementById('jo_downPaymentAmt')?.value) || 0;
            const assignedStaffName = (() => {
                const sel = document.getElementById('jo_assignedStaff');
                return sel && sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text : '';
            })();

            // Get size breakdown
            const xs = parseInt(document.getElementById('jo_size_xs')?.value) || 0;
            const s = parseInt(document.getElementById('jo_size_s')?.value) || 0;
            const m = parseInt(document.getElementById('jo_size_m')?.value) || 0;
            const l = parseInt(document.getElementById('jo_size_l')?.value) || 0;
            const xl = parseInt(document.getElementById('jo_size_xl')?.value) || 0;
            const xxl = parseInt(document.getElementById('jo_size_xxl')?.value) || 0;

            const totalQuantity = xs + s + m + l + xl + xxl;

            // Validate required fields
            if (!clientName) {
                showNotification('Please enter a client name', 'warning');
                return;
            }
            if (!contactNumber) {
                showNotification('Please enter a contact number', 'warning');
                return;
            }
            if (!description) {
                showNotification('Please enter a description', 'warning');
                return;
            }
            if (!serviceType) {
                showNotification('Please select a service type', 'warning');
                return;
            }
            if (!deliveryType) {
                showNotification('Please select a delivery type', 'warning');
                return;
            }
            if (String(deliveryType || '').toLowerCase().includes('delivery') && !deliveryAddress) {
                showNotification('Please enter the delivery address for this order', 'warning');
                return;
            }
            if (totalQuantity < 1) {
                showNotification('Please enter at least one piece in size breakdown', 'warning');
                return;
            }
            if (!dueDate) {
                showNotification('Please select a due date', 'warning');
                return;
            }

            let techPackImageURL = null;
            let editingId = window._editingJobOrderId || null;
            let jobOrder = null;

            try {
                console.log('✓ Preparing job order payload...');

                // Handle tech pack image upload
                const fileInput = document.getElementById('jo_techPack');
                console.log('File input element:', fileInput);
                console.log('Files selected:', fileInput?.files?.length);

                if (fileInput?.files?.[0]) {
                    const file = fileInput.files[0];
                    console.log('File details:', {
                        name: file.name,
                        type: file.type,
                        size: file.size
                    });

                    if (file.size > 5 * 1024 * 1024) {
                        showNotification('Tech pack file size must be less than 5MB', 'warning');
                        return;
                    }

                    console.log('Converting image to base64...');
                    techPackImageURL = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                            try {
                                const result = typeof reader.result === 'string' ? reader.result : '';
                                console.log('✓ Image converted successfully, size:', result.length);
                                console.log('✓ Data URL starts with:', result.substring(0, 50));

                                if (!result.startsWith('data:image/')) {
                                    console.error('✗ Invalid image data! Data starts with:', result.substring(0, 100));
                                    reject(new Error('File does not contain valid image data'));
                                    return;
                                }

                                console.log('✓ Tech pack image ready');
                                resolve(result);
                            } catch (onloadError) {
                                console.error('✗ Error finalizing tech pack image:', onloadError);
                                reject(new Error('Failed to process image data'));
                            }
                        };
                        reader.onerror = (error) => {
                            console.error('✗ FileReader error:', error);
                            reject(new Error('Failed to read file'));
                        };
                        reader.readAsDataURL(file);
                    });
                } else {
                    console.log('No file selected for tech pack');
                }

                const existingJob = editingId
                    ? (AppState.jobOrders || []).find(j => j.id === editingId || j.jobId === editingId)
                    : null;

                // Collect materials from step 2. When the materials step is hidden,
                // preserve any existing linked materials instead of wiping them out.
                const joMaterials = [];
                document.querySelectorAll('#joMaterialsList > div[id^="joMat_"]').forEach(row => {
                    const matSel = row.querySelector('.joMat-select');
                    const customNameInput = row.querySelector('.joMat-customname');
                    const isCustom = row.dataset.isCustom === 'true';
                    const matName = isCustom
                        ? (customNameInput?.value?.trim() || '')
                        : (matSel ? (matSel.options[matSel.selectedIndex]?.getAttribute('data-name') || matSel.value) : '');
                    if (!matName || matName === '-- Select Material --' || matName === '__custom__') return;
                    joMaterials.push({
                        sku: matSel?.value || '',
                        name: matName,
                        category: row.querySelector('.joMat-category')?.value || '',
                        color: row.querySelector('.joMat-color')?.value || '',
                        unit: row.querySelector('.joMat-unit')?.value || '',
                        supplier: row.querySelector('.joMat-supplier')?.value || '',
                        qty: parseFloat(row.querySelector('.joMat-qty')?.value) || 0,
                        unitPrice: parseFloat(row.querySelector('.joMat-unitprice')?.value) || 0,
                        totalCost: parseFloat(row.querySelector('.joMat-totalcost')?.value) || 0,
                        remarks: row.querySelector('.joMat-remarks')?.value || ''
                    });
                });
                if (!joMaterials.length && Array.isArray(existingJob?.materials)) {
                    joMaterials.push(...existingJob.materials);
                }
                const existingCostingSummary = existingJob?.costingSummary || {};
                const materialTotalCost = joMaterials.reduce((sum, m) => sum + m.totalCost, 0);
                const estimatedFabricCost = joMaterials.reduce((sum, material) => {
                    const category = String(material.category || material.type || '').toLowerCase();
                    const unit = String(material.unit || '').toLowerCase();
                    return (category === 'fabric' || unit.includes('yard') || unit === 'yds')
                        ? sum + (parseFloat(material.totalCost) || 0)
                        : sum;
                }, 0);
                const estimatedFabricYards = joMaterials.reduce((sum, material) => {
                    const category = String(material.category || material.type || '').toLowerCase();
                    const unit = String(material.unit || '').toLowerCase();
                    return (category === 'fabric' || unit.includes('yard') || unit === 'yds')
                        ? sum + (parseFloat(material.qty) || parseFloat(material.quantity) || 0)
                        : sum;
                }, 0);
                const fabricYardsPerPiece = parseFloat(document.getElementById('joFabricYardagePerPiece')?.value) || 1;
                const actualLaborAmt = parseFloat(existingJob?.actualLaborAmt ?? existingCostingSummary.actualLaborAmt) || 0;
                const actualOverheadAmt = parseFloat(existingJob?.actualOverheadAmt ?? existingCostingSummary.actualOverheadAmt) || 0;
                const estimatedSellingTotal = materialTotalCost + actualLaborAmt + actualOverheadAmt;
                const downPaymentAmt = enteredDownPayment;
                const downPayPct = estimatedSellingTotal > 0
                    ? parseFloat(((downPaymentAmt / estimatedSellingTotal) * 100).toFixed(2))
                    : 0;
                const techPackImage = techPackImageURL || existingJob?.techPackImage || existingCostingSummary.techPackImage || null;

                jobOrder = {
                    jobId: editingId
                        ? (existingJob?.jobId || ('J' + Date.now()))
                        : ('J' + Date.now()),
                    clientName: clientName,
                    contactNumber: contactNumber,
                    description: description,
                    type: '',
                    serviceType: serviceType,
                    deliveryType: deliveryType,
                    deliveryAddress: String(deliveryType || '').toLowerCase().includes('delivery') ? deliveryAddress : '',
                    clientAddress: String(deliveryType || '').toLowerCase().includes('delivery') ? deliveryAddress : '',
                    quantity: totalQuantity,
                    sizeBreakdown: { xs, s, m, l, xl, xxl },
                    specialNotes: specialNotes || '',
                    dueDate: dueDate,
                    materials: joMaterials,
                    actualLaborAmt: actualLaborAmt,
                    actualOverheadAmt: actualOverheadAmt,
                    downPayment: downPaymentAmt,
                    downPaymentPct: downPayPct,
                    costingSummary: {
                        ...existingCostingSummary,
                        materialCost: materialTotalCost,
                        estimatedFabricCost,
                        estimatedFabricYards,
                        fabricYardsPerPiece,
                        actualLaborAmt,
                        actualOverheadAmt,
                        downPayment: downPaymentAmt,
                        downPaymentPct: downPayPct,
                    },
                    ...(techPackImage && { techPackImage }),
                    status: 'pending',
                    stage: 'Not Started',
                    progress: 0,
                    assignedTo: '',
                    isUrgent: isUrgent ? 1 : 0,
                    assignedStaffId: assignedStaffId,
                    assignedStaffName: assignedStaffName,
                    createdAt: new Date().toISOString(),
                    createdBy: AppState.currentUser?.username || AppState.currentUser?.email || 'unknown',
                };

                const productionSchedule = autoScheduleProduction(jobOrder);
                if (productionSchedule) {
                    jobOrder.productionSchedule = productionSchedule;
                    console.log('✓ Auto-scheduled production:', productionSchedule);
                }

                console.log('📋 Delivery Type:', jobOrder.deliveryType);
                console.log('📍 Delivery Address from form:', deliveryAddress);
                console.log('📍 Delivery Address in job order:', jobOrder.deliveryAddress);
                console.log('📍 Client Address in job order:', jobOrder.clientAddress);
                console.log('📋 Full job order:', jobOrder);
            } catch (prepError) {
                console.error('Error preparing job order:', prepError);
                showNotification('Error preparing job order: ' + (prepError.message || 'Unknown error'), 'error');
                resetSubmitButtons();
                return;
            }

            try {
                // Show loading state
                submitButtons.forEach(btn => {
                    btn.textContent = editingId ? 'Saving...' : 'Creating...';
                    btn.disabled = true;
                });

                if (editingId) {
                    // UPDATE existing job order
                    jobOrder.id = editingId;
                    await saveItem('jobOrders', jobOrder);
                    const idx = (AppState.jobOrders || []).findIndex(j => j.id === editingId);
                    if (idx !== -1) AppState.jobOrders[idx] = { ...AppState.jobOrders[idx], ...jobOrder };
                    window._editingJobOrderId = null;

                    // ── FIX: Sync linked production batch when job order is edited ──
                    // Fields like clientName, quantity, dueDate, isUrgent must stay in
                    // sync between the job order and its linked production batch.
                    try {
                        const linkedBatch = (AppState.productions || []).find(p =>
                            p.jobOrderId === editingId || p.jobOrderId === jobOrder.jobId ||
                            p.jobOrderRef === editingId || p.jobOrderRef === jobOrder.jobId
                        );
                        if (linkedBatch) {
                            linkedBatch.clientName = jobOrder.clientName || linkedBatch.clientName;
                            linkedBatch.quantity = jobOrder.quantity || linkedBatch.quantity;
                            linkedBatch.dueDate = jobOrder.dueDate || linkedBatch.dueDate;
                            linkedBatch.isUrgent = jobOrder.isUrgent ?? linkedBatch.isUrgent;
                            linkedBatch.serviceType = jobOrder.serviceType || linkedBatch.serviceType;
                            linkedBatch.deliveryType = jobOrder.deliveryType || linkedBatch.deliveryType;
                            linkedBatch.garmentType = jobOrder.type || jobOrder.description || linkedBatch.garmentType;
                            linkedBatch.notes = jobOrder.specialNotes || linkedBatch.notes;
                            await saveItem('productions', linkedBatch);
                            console.log('✓ Linked batch synced with updated job order:', linkedBatch.batchId);
                        }
                    } catch (syncErr) {
                        console.warn('Batch sync on edit failed (non-fatal):', syncErr);
                    }

                    showNotification('✅ Job order updated successfully!', 'success');
                } else {
                    // CREATE: Save to MySQL via PHP API
                    console.log('✓ Calling saveItem for jobOrders...');
                    await saveItem('jobOrders', jobOrder);

                    // Update AppState
                    if (!AppState.jobOrders) AppState.jobOrders = [];
                    AppState.jobOrders.push(jobOrder);

                    // Log job order materials to inventory history
                    if (typeof logInventoryActivity === 'function' && Array.isArray(jobOrder.materials)) {
                        jobOrder.materials.forEach(mat => {
                            if (mat.qty > 0) {
                                logInventoryActivity({
                                    action: 'Initial Stock',
                                    material: mat.name || '—',
                                    type: 'Added',
                                    quantity: mat.qty,
                                    unit: mat.unit || 'pcs',
                                    notes: 'Purchased for ' + jobOrder.jobId,
                                    jobOrderId: jobOrder.jobId,
                                    user: jobOrder.createdBy || AppState.currentUser?.username || 'Admin'
                                });
                            }
                        });
                    }

                    // ── Add "Purchased" materials to inventory ────────────────
                    // Any material marked as "Purchased" (custom or existing) gets
                    // added to inventoryManagementItems so it can be deducted later
                    // when actuals are entered in QC.
                    try {
                        if (Array.isArray(jobOrder.materials)) {
                            if (!AppState.inventoryManagementItems) AppState.inventoryManagementItems = [];
                            const purchasedMats = jobOrder.materials.filter(m => m.status === 'Purchased' && m.qty > 0);
                            for (const mat of purchasedMats) {
                                const matNameLower = (mat.name || '').toLowerCase().trim();
                                const matSkuLower = (mat.sku || '').toLowerCase().trim();

                                // Check if item already exists in inventory (by SKU or name)
                                const existing = AppState.inventoryManagementItems.find(i =>
                                    (matSkuLower && (i.sku || '').toLowerCase().trim() === matSkuLower) ||
                                    (i.name || '').toLowerCase().trim() === matNameLower
                                );

                                if (existing) {
                                    // ── Existing item: add purchased qty on top of current stock ──
                                    existing.quantity = parseFloat(((parseFloat(existing.quantity) || 0) + mat.qty).toFixed(4));
                                    existing.status = existing.quantity > (existing.reorderLevel || 0) ? 'available' : 'low';
                                    await saveItem('inventoryManagement', existing);
                                    // Log the stock addition
                                    if (typeof logInventoryActivity === 'function') {
                                        const logEntry = logInventoryActivity({
                                            action: 'Purchased',
                                            material: existing.name,
                                            sku: existing.sku || '',
                                            type: 'Added',
                                            quantity: mat.qty,
                                            unit: mat.unit || existing.unit || 'pcs',
                                            notes: `Purchased for Job Order ${jobOrder.jobId}`,
                                            jobOrderId: jobOrder.jobId,
                                            user: jobOrder.createdBy || AppState.currentUser?.username || 'Admin'
                                        });
                                        if (logEntry) { try { await saveItem('inventoryDeductionHistory', logEntry); } catch (_) { } }
                                    }
                                } else {
                                    // ── New item: create it in inventory ──
                                    const sku = mat.sku ||
                                        ('MAT-' + (mat.name || 'ITEM').toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').substring(0, 12) + '-' + Date.now().toString().slice(-4));
                                    const newItemId = 'inv-' + Date.now() + '-' + Math.random().toString(36).substring(7);
                                    const reorderLevel = 10;
                                    const newInvItem = {
                                        id: newItemId,
                                        itemId: newItemId,
                                        sku: sku,
                                        name: mat.name || 'Unnamed Material',
                                        category: mat.category || 'Material',
                                        color: mat.color || '',
                                        unit: mat.unit || 'pcs',
                                        quantity: mat.qty,
                                        reorderLevel: reorderLevel,
                                        minStock: reorderLevel,
                                        unitPrice: mat.unitPrice || 0,
                                        supplier: mat.supplier || '',
                                        notes: `Auto-added via Job Order ${jobOrder.jobId} (Purchased)`,
                                        addedDate: new Date().toISOString().split('T')[0],
                                        addedBy: jobOrder.createdBy || AppState.currentUser?.username || 'Admin',
                                        status: mat.qty > reorderLevel ? 'available' : mat.qty > 0 ? 'low' : 'out',
                                    };
                                    await saveItem('inventoryManagement', newInvItem);
                                    AppState.inventoryManagementItems.push(newInvItem);
                                    // Log the new stock entry
                                    if (typeof logInventoryActivity === 'function') {
                                        const logEntry = logInventoryActivity({
                                            action: 'Purchased',
                                            material: newInvItem.name,
                                            sku: newInvItem.sku,
                                            type: 'Added',
                                            quantity: mat.qty,
                                            unit: mat.unit || 'pcs',
                                            notes: `Purchased for Job Order ${jobOrder.jobId}`,
                                            jobOrderId: jobOrder.jobId,
                                            user: jobOrder.createdBy || AppState.currentUser?.username || 'Admin'
                                        });
                                        if (logEntry) { try { await saveItem('inventoryDeductionHistory', logEntry); } catch (_) { } }
                                    }
                                }
                            }
                            // Sync inventory changes
                            if (purchasedMats.length > 0) {
                                try { await syncNowImmediate('inventoryManagement', 'inventoryDeductionHistory'); } catch (_) { }
                            }
                        }
                    } catch (invErr) {
                        console.warn('Auto-inventory add for purchased materials failed (non-fatal):', invErr);
                    }
                    // ── End purchased materials → inventory ───────────────────

                    // ── Auto-create linked production batch ──────────────────
                    try {
                        const batchId = 'BAT-' + Date.now();

                        // ── Resolve first stage from DB pipeline ────────────
                        // await loadPipelineStages first — this is mandatory.
                        // getFirstStageForService reads only from the cache.
                        const autoBatchDelivery = jobOrder.deliveryType || 'For Pickup';
                        const autoBatchService = jobOrder.serviceType || 'Cutting and Sewing';

                        await loadPipelineStages(autoBatchService, autoBatchDelivery);
                        const autoBatchFirstStage = getFirstStageForService(autoBatchService, autoBatchDelivery);

                        if (!autoBatchFirstStage) {
                            throw new Error(
                                `Production pipeline missing for service type "${autoBatchService}" / "${autoBatchDelivery}". ` +
                                'Ensure production_stage_templates is seeded in the database.'
                            );
                        }
                        // ── End first stage resolution ────────────────────

                        const autoBatch = {
                            id: batchId,
                            batchId: batchId,
                            jobOrderId: jobOrder.jobId || jobOrder.jobOrderId || jobOrder.id || '',
                            jobOrderRef: jobOrder.jobId || jobOrder.jobOrderId || jobOrder.id || '',
                            clientName: jobOrder.clientName || '',
                            garmentType: jobOrder.type || jobOrder.description || jobOrder.garmentType || '',
                            serviceType: autoBatchService,
                            quantity: jobOrder.quantity || 0,
                            producedQuantity: 0,
                            rejectedQuantity: 0,
                            status: 'pending',
                            currentStage: autoBatchFirstStage,
                            progress: 0,
                            deliveryType: autoBatchDelivery,
                            assignedTo: jobOrder.assignedStaffName || jobOrder.assignedTo || '',
                            assignedToName: jobOrder.assignedStaffName || '',
                            isUrgent: jobOrder.isUrgent ? 1 : 0,
                            dueDate: jobOrder.dueDate || '',
                            materials: jobOrder.materials || [],
                            notes: jobOrder.specialNotes || '',
                            qcStatus: 'pending',
                            materialsActualsSaved: 0,
                            createdAt: new Date().toISOString(),
                            createdBy: AppState.currentUser?.username || 'system',
                        };
                        await saveItem('productions', autoBatch);
                        if (!AppState.productions) AppState.productions = [];
                        AppState.productions.push(autoBatch);
                        console.log('✓ Auto-batch created:', autoBatch.batchId, '→ linked to', autoBatch.jobOrderId, '| first stage:', autoBatchFirstStage);

                        // Reload all data so productions page is fresh on next navigation
                        try {
                            if (typeof loadAllDataFromDB === 'function') await loadAllDataFromDB();
                        } catch (_) { }
                    } catch (batchErr) {
                        console.error('❌ Auto-batch creation failed:', batchErr.message || batchErr);
                        if (typeof showNotification === 'function') {
                            showNotification('Warning: Job order saved but production batch failed: ' + (batchErr.message || batchErr), 'warning');
                        }
                    }
                    // ── End auto-create batch ─────────────────────────────────

                } // end else (create)

                // Refresh views
                renderJobOrdersCalendar();
                renderJobOrdersList();
                // Also refresh the Orders-page job orders table if in the DOM
                if (typeof renderJobsTable === 'function') {
                    try { renderJobsTable(); } catch (_) { }
                }
                // Refresh production table — full reload if on production page,
                // otherwise update in-memory render for when user navigates there
                if (typeof loadProductionContent === 'function' && AppState.currentPage === 'production') {
                    loadProductionContent();
                } else if (typeof renderProductionOverview === 'function') {
                    try { renderProductionOverview(); } catch (_) { }
                }

                // Clear all modals
                document.getElementById('modalContainer').innerHTML = '';

                // Show success modal after brief delay
                setTimeout(() => {
                    showMessage('Success', editingId ? '✓ Job order updated successfully!' : '✓ Job order created successfully!', 'success');
                }, 150);

            } catch (error) {
                console.error('Error creating job order:', error);
                showNotification('Error creating job order: ' + (error.message || 'Unknown error'), 'error');
                resetSubmitButtons();
            }
        });
    }

    // Add event listener for cancel button
    // (Handled inline with onclick on button element)
}

// ==========================================
// JOB ORDER MODAL STEP NAVIGATION & HELPERS
// ==========================================

// Navigate between job order modal steps
// ─────────────────────────────────────────────────────────────────────────────
// SERVICE-TYPE MATERIAL TEMPLATE SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

async function joLoadServiceMaterialTemplates(serviceType) {
    const normalizedService = String(serviceType || '').trim();
    const list = document.getElementById('joMaterialsList');
    if (!list) return;

    const existingRows = Array.from(list.querySelectorAll('div[id^="joMat_"]'));
    const hasNonTemplateRows = existingRows.some(row => row.dataset.templateInjected !== 'true');
    const onlyTemplateRows = existingRows.length > 0 && existingRows.every(row => row.dataset.templateInjected === 'true');

    if (window._joHasSavedMaterials && hasNonTemplateRows) {
        joUpdateMaterialsSummary();
        return;
    }

    if (!normalizedService) {
        if (onlyTemplateRows) list.innerHTML = '';
        document.getElementById('joTemplateBanner')?.remove();
        window._joLastTemplateServiceType = '';
        joUpdateMaterialsSummary();
        return;
    }

    if (window._joLastTemplateServiceType === normalizedService && existingRows.length > 0) {
        existingRows.forEach(row => {
            joAutoFillMaterialQty(row, row.querySelector('.joMat-category')?.value || '');
        });
        joUpdateMaterialsSummary();
        return;
    }

    if (hasNonTemplateRows && !window._joHasSavedMaterials) {
        joUpdateMaterialsSummary();
        return;
    }

    try {
        const res = await apiRequest(`/material-templates/index.php?service_type=${encodeURIComponent(normalizedService)}`);
        const templates = Array.isArray(res?.data) ? res.data : [];

        document.getElementById('joTemplateBanner')?.remove();
        list.querySelectorAll('div[id^="joMat_"][data-template-injected="true"]').forEach(row => row.remove());

        if (!templates.length) {
            window._joLastTemplateServiceType = normalizedService;
            joUpdateMaterialsSummary();
            return;
        }

        templates.forEach(tpl => joAddMaterialRowFromTemplate(tpl));
        joShowTemplateBanner(normalizedService, templates.length, templates);
        window._joLastTemplateServiceType = normalizedService;
        joUpdateMaterialsSummary();
    } catch (err) {
        console.warn('Could not load service material templates:', err);
    }
}

function syncJobOrderModalFooter(step) {
    const modal = document.getElementById('modalOverlay') || document.querySelector('.modal.active');
    const footer = modal?.querySelector('.modal-footer');
    const actions = document.getElementById('joStepActions' + step);
    const allActionRows = Array.from(document.querySelectorAll('.jo-step-actions'));

    allActionRows.forEach(row => {
        row.style.display = footer ? 'none' : 'flex';
    });

    if (!footer || !actions) return;

    footer.innerHTML = '';
    const actionClone = document.createElement('div');
    actionClone.className = 'modal-action-group';
    actionClone.innerHTML = actions.innerHTML;

    actionClone.querySelectorAll('button[type="submit"]').forEach(btn => {
        btn.setAttribute('form', 'newJobOrderForm');
    });

    footer.appendChild(actionClone);
    footer.classList.add('has-actions');
}

/**
 * Adds a pre-filled material row using data from a service_material_templates
 * record (enriched with inventory data by the API).
 *
 * @param {Object} tpl  Template object from /api/material-templates/index.php
 */
function joAddMaterialRowFromTemplate(tpl) {
    const list = document.getElementById('joMaterialsList');
    if (!list) return;

    const rowId = 'joMat_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const opts = window._joMaterialOptions || '<option value="">-- Select Material --</option>';

    // Map template unit to the dropdown option values used in joAddMaterialRow
    const unitMap = {
        yards: 'yds', yds: 'yds', meters: 'm', m: 'm',
        kg: 'kg', g: 'g', liters: 'L', l: 'L',
        spools: 'pcs', cones: 'pcs', sheets: 'pcs', pcs: 'pcs',
    };
    const mappedUnit = unitMap[(tpl.unit || 'pcs').toLowerCase()] || 'pcs';

    // Determine status: if material is in inventory and available → "Available"
    const matStatus = (tpl.stockBadge === 'available' || tpl.stockBadge === 'low_stock')
        ? 'Available'
        : 'Purchased';

    // Stock info tooltip
    const stockInfo = tpl.currentStock !== null
        ? `${tpl.currentStock} ${tpl.unit || ''} in stock`
        : 'Not yet in inventory';

    const stockColor = {
        available: '#16A34A',
        low_stock: '#D97706',
        out_of_stock: '#DC2626',
        not_in_inventory: '#6B7280',
    }[tpl.stockBadge] || '#6B7280';

    const row = document.createElement('div');
    row.id = rowId;
    row.dataset.templateInjected = 'true';
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 0.9fr 0.65fr 1.1fr 0.8fr 0.9fr 0.9fr 1fr 36px; gap: 8px; align-items: center; padding: 8px 12px; background: #FAFFF5; border: 1px solid #86EFAC; border-radius: 6px;';
    row.dataset.yardagePerPiece = parseFloat(document.getElementById('joFabricYardagePerPiece')?.value) || 1;

    row.innerHTML = `
        <div style="position:relative; width:100%;">
            <select class="joMat-select" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;" onchange="joMaterialSelected(this, '${rowId}')">
                ${opts}
            </select>
            <input type="text" class="joMat-customname" placeholder="Type material name..." style="display:none; padding: 7px 8px; border: 2px solid #D4AF37; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box; margin-top: 4px; background: #FFFBE6;" value="${tpl.materialName || ''}">
            <div style="font-size:10px; color:${stockColor}; margin-top:3px; font-weight:600;">
                📦 ${stockInfo}
            </div>
        </div>
        <input type="text" class="joMat-category" placeholder="Category" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; background: #F9FAFB; width: 100%; box-sizing: border-box;" value="${tpl.category || ''}">
        <input type="text" class="joMat-color" placeholder="Color" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" value="${tpl.color || ''}">
        <select class="joMat-unit" style="padding: 6px 4px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;">
            <option value="yds"   ${mappedUnit === 'yds' ? 'selected' : ''}>yds</option>
            <option value="pcs"   ${mappedUnit === 'pcs' ? 'selected' : ''}>pcs</option>
            <option value="m"     ${mappedUnit === 'm' ? 'selected' : ''}>m</option>
            <option value="kg"    ${mappedUnit === 'kg' ? 'selected' : ''}>kg</option>
            <option value="g"     ${mappedUnit === 'g' ? 'selected' : ''}>g</option>
            <option value="L"     ${mappedUnit === 'L' ? 'selected' : ''}>L</option>
        </select>
        <input type="text" class="joMat-supplier" placeholder="Supplier name" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" value="${tpl.supplier || ''}">
        <input type="number" class="joMat-qty" placeholder="0" min="0" step="0.01" value="0" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
        <input type="number" class="joMat-unitprice" placeholder="0.00" min="0" step="0.01" value="${(tpl.unitPrice || 0).toFixed(2)}" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
        <input type="text" class="joMat-totalcost" readonly placeholder="0.00" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; background: #F9FAFB; width: 100%; box-sizing: border-box;">
        <input type="text" class="joMat-remarks" placeholder="Notes" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" value="Auto-loaded from template">
        <button type="button" onclick="document.getElementById('${rowId}').remove(); joUpdateMaterialsSummary();" style="padding: 5px 7px; background: #FEE2E2; color: #EF4444; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 700; line-height: 1;">×</button>
    `;

    // Try to select the matching material from the inventory dropdown
    const selectEl = row.querySelector('.joMat-select');
    if (selectEl) {
        const matchingOpt = Array.from(selectEl.options).find(
            o => String(o.getAttribute('data-name') || o.textContent || '').toLowerCase().trim() === String(tpl.materialName || '').toLowerCase().trim()
        );
        if (matchingOpt) {
            selectEl.value = matchingOpt.value;
            joMaterialSelected(selectEl, rowId);
        } else {
            // Fall back to custom entry mode
            selectEl.value = '__custom__';
            const customInput = row.querySelector('.joMat-customname');
            if (customInput) customInput.style.display = 'block';
        }
    }

    list.appendChild(row);

    // Auto-fill quantity based on total order quantity
    if (tpl.category) joAutoFillMaterialQty(row, tpl.category);

    joUpdateMaterialsSummary();
}

function joGetCurrentOrderTotalQty() {
    const displayedTotal = parseInt(document.getElementById('joTotalQty')?.textContent) || 0;
    if (displayedTotal > 0) return displayedTotal;

    return ['jo_size_xs', 'jo_size_s', 'jo_size_m', 'jo_size_l', 'jo_size_xl', 'jo_size_xxl']
        .reduce((sum, id) => sum + (parseInt(document.getElementById(id)?.value) || 0), 0);
}

function joIsFabricRow(row, category = '') {
    const normalizedCategory = String(category || row?.querySelector('.joMat-category')?.value || '').toLowerCase();
    const normalizedUnit = String(row?.querySelector('.joMat-unit')?.value || '').toLowerCase();
    const normalizedName = String(
        row?.querySelector('.joMat-customname')?.value ||
        row?.querySelector('.joMat-select')?.selectedOptions?.[0]?.getAttribute('data-name') ||
        row?.querySelector('.joMat-select')?.selectedOptions?.[0]?.textContent ||
        ''
    ).toLowerCase();

    return normalizedCategory === 'fabric'
        || normalizedUnit.includes('yard')
        || normalizedUnit === 'yds'
        || normalizedName.includes('fabric');
}

/**
 * Shows a dismissable notification banner confirming templates were loaded.
 */
function joShowTemplateBanner(serviceType, count, templates) {
    // Remove any existing banner
    const existing = document.getElementById('joTemplateBanner');
    if (existing) existing.remove();

    const list = document.getElementById('joMaterialsList');
    if (!list || !list.parentNode) return;

    const banner = document.createElement('div');
    banner.id = 'joTemplateBanner';
    banner.style.cssText = [
        'background: linear-gradient(135deg, #ECFDF5, #F0FDF4)',
        'border: 1px solid #86EFAC',
        'border-radius: 8px',
        'padding: 12px 16px',
        'margin-bottom: 10px',
        'display: flex',
        'align-items: center',
        'justify-content: space-between',
        'gap: 12px',
    ].join(';');

    // Build stock summary pills
    const outOfStock = templates.filter(t => t.stockBadge === 'out_of_stock').map(t => t.materialName);
    const lowStock = templates.filter(t => t.stockBadge === 'low_stock').map(t => t.materialName);

    let stockWarning = '';
    if (outOfStock.length) {
        stockWarning += `<span style="color:#DC2626; font-size:11px; font-weight:600;">⚠️ Out of stock: ${outOfStock.join(', ')}</span>  `;
    }
    if (lowStock.length) {
        stockWarning += `<span style="color:#D97706; font-size:11px; font-weight:600;">⚡ Low stock: ${lowStock.join(', ')}</span>`;
    }

    banner.innerHTML = `
        <div>
            <div style="font-size:13px; font-weight:700; color:#166534;">
                ✅ ${count} recommended material(s) loaded for <em>${serviceType}</em>
            </div>
            <div style="font-size:12px; color:#4B5563; margin-top:3px;">
                Review quantities below. You can edit, remove, or add more materials before saving.
            </div>
            ${stockWarning ? `<div style="margin-top:6px;">${stockWarning}</div>` : ''}
        </div>
        <button onclick="this.parentElement.remove();" style="background:none; border:none; color:#6B7280; cursor:pointer; font-size:18px; line-height:1; padding:0 4px;" title="Dismiss">×</button>
    `;

    list.parentNode.insertBefore(banner, list);
}

// ─────────────────────────────────────────────────────────────────────────────

function joGoToStep(step) {
    [1, 2].forEach(s => {
        const el = document.getElementById('joStep' + s);
        if (el) el.style.display = 'none';
    });
    const target = document.getElementById('joStep' + step);
    if (target) target.style.display = 'flex';
    syncJobOrderModalFooter(step);
    if (step === 2) {
        const serviceType = document.getElementById('jo_serviceType')?.value?.trim() || '';
        joLoadServiceMaterialTemplates(serviceType);
        joUpdateMaterialsSummary();
    }
}

// Add a material row to the job order materials list
function joAddMaterialRow() {
    const list = document.getElementById('joMaterialsList');
    if (!list) return;

    const rowId = 'joMat_' + Date.now();
    const opts = window._joMaterialOptions || '<option value="">-- Select Material --</option>';

    const row = document.createElement('div');
    row.id = rowId;
    row.style.cssText = 'display: grid; grid-template-columns: 2fr 1fr 0.9fr 0.65fr 1.1fr 0.8fr 0.9fr 0.9fr 1fr 36px; gap: 8px; align-items: center; padding: 8px 12px; background: white; border: 1px solid #E5E7EB; border-radius: 6px;';
    // Stamp current global yardage-per-piece so fabric auto-qty uses it
    row.dataset.yardagePerPiece = parseFloat(document.getElementById('joFabricYardagePerPiece')?.value) || 1;

    row.innerHTML = `
        <div style="position:relative; width:100%;">
            <select class="joMat-select" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;" onchange="joMaterialSelected(this, '${rowId}')">
                ${opts}
            </select>
            <input type="text" class="joMat-customname" placeholder="Type material name..." style="display:none; padding: 7px 8px; border: 2px solid #D4AF37; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box; margin-top: 4px; background: #FFFBE6;">
        </div>
        <input type="text" class="joMat-category" placeholder="Category" readonly style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; background: #F9FAFB; width: 100%; box-sizing: border-box;">
        <input type="text" class="joMat-color" placeholder="Color" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;">
        <select class="joMat-unit" style="padding: 6px 4px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%;">
            <option value="yds">yds</option>
            <option value="pcs">pcs</option>
            <option value="m">m</option>
            <option value="kg">kg</option>
            <option value="g">g</option>
            <option value="L">L</option>
        </select>
        <input type="text" class="joMat-supplier" placeholder="Supplier name" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;">
        <input type="number" class="joMat-qty" placeholder="0" min="0" step="0.01" value="0" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
        <input type="number" class="joMat-unitprice" placeholder="0.00" min="0" step="0.01" value="0.00" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;" oninput="joCalcRowTotal(this)">
        <input type="text" class="joMat-totalcost" readonly placeholder="0.00" style="padding: 6px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; background: #F9FAFB; width: 100%; box-sizing: border-box;">
        <input type="text" class="joMat-remarks" placeholder="Notes" style="padding: 7px 8px; border: 1px solid #E5E7EB; border-radius: 4px; font-size: 12px; width: 100%; box-sizing: border-box;">
        <button type="button" onclick="document.getElementById('${rowId}').remove(); joUpdateMaterialsSummary();" style="padding: 5px 7px; background: #FEE2E2; color: #EF4444; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 700; line-height: 1;">×</button>
    `;

    list.appendChild(row);
    joUpdateMaterialsSummary();
}

// Auto-fill category/unit when material is selected from dropdown
function joMaterialSelected(selectEl, rowId) {
    const row = document.getElementById(rowId);
    if (!row) return;
    const opt = selectEl.options[selectEl.selectedIndex];
    const val = selectEl.value;

    // Handle custom material mode
    if (val === '__custom__') {
        // Show the custom name input below the select
        const customNameInput = row.querySelector('.joMat-customname');
        if (customNameInput) {
            customNameInput.style.display = 'block';
            customNameInput.focus();
        }
        // Unlock category field for manual entry
        row.querySelector('.joMat-category').removeAttribute('readonly');
        row.querySelector('.joMat-category').style.background = '';
        row.querySelector('.joMat-category').placeholder = 'e.g. Fabric';
        row.dataset.isCustom = 'true';
        // Show a helper note
        let note = row.querySelector('.joMat-custom-note');
        if (!note) {
            note = document.createElement('div');
            note.className = 'joMat-custom-note';
            note.style.cssText = 'grid-column: 1 / -1; font-size: 11px; color: #D4AF37; background: #FFFBE6; border: 1px solid #FDE68A; border-radius: 4px; padding: 5px 10px; margin-top: -4px;';
            note.textContent = '✏️ Custom material — type the name above, then fill in all fields manually.';
            row.appendChild(note);
        }
        return;
    }

    // Remove custom note and hide custom name input if switching back to inventory item
    const oldNote = row.querySelector('.joMat-custom-note');
    if (oldNote) oldNote.remove();
    const customNameInput = row.querySelector('.joMat-customname');
    if (customNameInput) { customNameInput.style.display = 'none'; customNameInput.value = ''; }
    row.querySelector('.joMat-category').setAttribute('readonly', '');
    row.querySelector('.joMat-category').style.background = '#F9FAFB';
    delete row.dataset.isCustom;

    const category = opt.getAttribute('data-category') || '';
    const unit = opt.getAttribute('data-unit') || 'pcs';
    const price = parseFloat(opt.getAttribute('data-price') || '0');
    const supplier = opt.getAttribute('data-supplier') || '';
    const color = opt.getAttribute('data-color') || '';
    row.dataset.yardagePerPiece = parseFloat(document.getElementById('joFabricYardagePerPiece')?.value) || 1;

    // Fill read-only category
    row.querySelector('.joMat-category').value = category;

    // Fill unit dropdown
    const unitSel = row.querySelector('.joMat-unit');
    for (let i = 0; i < unitSel.options.length; i++) {
        if (unitSel.options[i].value === unit) { unitSel.selectedIndex = i; break; }
    }

    // Auto-fill supplier if blank
    const supplierInput = row.querySelector('.joMat-supplier');
    if (supplierInput && !supplierInput.value) supplierInput.value = supplier;

    // Auto-fill color if blank
    const colorInput = row.querySelector('.joMat-color');
    if (colorInput && !colorInput.value) colorInput.value = color;

    // Auto-fill unit price from inventory — always overwrite with inventory price
    const priceInput = row.querySelector('.joMat-unitprice');
    if (priceInput) {
        priceInput.value = price > 0 ? price.toFixed(2) : '';
        // Highlight so user knows it was auto-filled, clears on manual edit
        if (price > 0) {
            priceInput.style.background = '#FFFBE6';
            priceInput.style.borderColor = '#D4AF37';
            priceInput.title = `Auto-filled from inventory: ₱${price.toFixed(2)}`;
            const clearPriceAuto = () => {
                priceInput.style.background = '';
                priceInput.style.borderColor = '#E5E7EB';
                priceInput.title = '';
                priceInput.removeEventListener('input', clearPriceAuto);
            };
            priceInput.addEventListener('input', clearPriceAuto);
        }
        joCalcRowTotal(priceInput);
    }

    // Auto-generate quantity based on total order qty and material category
    joAutoFillMaterialQty(row, category);

    joUpdateMaterialsSummary();
}

/**
 * Auto-fill a material row's quantity based on total order qty and category.
 * - Fabric: totalQty × yardagePerPiece (default 1 yd, stored in data-ypp attribute)
 * - Accessories / Other: totalQty × 1 pc
 */
function joAutoFillMaterialQty(row, category) {
    const totalQty = joGetCurrentOrderTotalQty();

    const qtyInput = row.querySelector('.joMat-qty');
    if (!qtyInput) return;

    const isFabric = joIsFabricRow(row, category);

    let autoQty;
    if (isFabric) {
        // Use per-piece yardage stored on the row (default 1 yd per piece)
        const ypp = parseFloat(row.dataset.yardagePerPiece) || 1;
        autoQty = parseFloat((totalQty * ypp).toFixed(2));
    } else {
        // Accessories & other items: 1 piece per garment
        autoQty = totalQty;
    }

    qtyInput.value = autoQty;
    row.dataset.autoQty = 'true';
    qtyInput.dataset.autoQty = 'true';

    // Subtle green — auto-filled but fully editable, clears immediately on any edit
    qtyInput.style.background = '#f0fdf4';
    qtyInput.style.borderColor = '#86efac';
    qtyInput.title = isFabric
        ? `Auto-calculated: ${totalQty} pcs × ${row.dataset.yardagePerPiece || 1} yds/pc = ${autoQty} yds — edit freely`
        : `Auto-calculated: ${totalQty} pcs — edit freely`;

    // Remove highlight when user manually edits the qty
    const clearAuto = () => {
        delete row.dataset.autoQty;
        delete qtyInput.dataset.autoQty;
        qtyInput.style.background = '';
        qtyInput.style.borderColor = '#E5E7EB';
        qtyInput.title = '';
        qtyInput.removeEventListener('input', clearAuto);
    };
    qtyInput.addEventListener('input', clearAuto);

    joCalcRowTotal(qtyInput);
}

/**
 * Update the global yardage-per-piece setting and re-apply to all fabric rows
 * that are still in auto-mode (gold highlight).
 */
function joUpdateFabricYardage(val) {
    const ypp = parseFloat(val) || 1;
    // Update display label
    const display = document.getElementById('joFabricYppDisplay');
    if (display) display.textContent = ypp;

    // Re-apply to all fabric rows still in auto-mode
    const matRows = document.querySelectorAll('#joMaterialsList > div[id^="joMat_"]');
    matRows.forEach(row => {
        const qtyInput = row.querySelector('.joMat-qty');
        const category = row.querySelector('.joMat-category')?.value || '';
        if (qtyInput && qtyInput.dataset.autoQty === 'true' && category.toLowerCase() === 'fabric') {
            row.dataset.yardagePerPiece = ypp;
            joAutoFillMaterialQty(row, category);
        }
    });
    joUpdateCosting();
}

// Recalculate a row's total cost
function joCalcRowTotal(inputEl) {
    const row = inputEl.closest('div[id^="joMat_"]');
    if (!row) return;
    const qty = parseFloat(row.querySelector('.joMat-qty')?.value) || 0;
    const price = parseFloat(row.querySelector('.joMat-unitprice')?.value) || 0;
    const total = qty * price;
    const totalEl = row.querySelector('.joMat-totalcost');
    if (totalEl) totalEl.value = total.toFixed(2);
    joUpdateMaterialsSummary();
}

// Style the status select with colour
function joStyleStatusSelect(sel) {
    if (!sel) return;
    const colors = {
        'Available': { bg: '#D1FAE5', color: '#065F46', border: '#6EE7B7' },
        'Purchased': { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
        'Pending': { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5' }
    };
    const c = colors[sel.value] || { bg: '#F3F4F6', color: '#374151', border: '#D1D5DB' };
    sel.style.background = c.bg;
    sel.style.color = c.color;
    sel.style.borderColor = c.border;
    sel.style.fontWeight = '600';
}

// Recalculate materials summary totals
function joUpdateMaterialsSummary() {
    const rows = document.querySelectorAll('#joMaterialsList > div[id^="joMat_"]');
    let total = 0;
    rows.forEach(row => {
        const cost = parseFloat(row.querySelector('.joMat-totalcost')?.value) || 0;
        total += cost;
    });
    const countEl = document.getElementById('joMatTotalCount');
    const availEl = document.getElementById('joMatAvailableCount');
    const costEl = document.getElementById('joMatTotalCost');
    if (countEl) countEl.textContent = rows.length;
    if (availEl) availEl.textContent = rows.length;
    if (costEl) costEl.textContent = '\u20B1' + total.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    // Also push material cost to pricing summary
    const pricingMat = document.getElementById('joPricingMatCost');
    if (pricingMat) pricingMat.textContent = '\u20B1' + total.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    joUpdateCosting();
}

// Update costing summary & payment terms
function joUpdateCosting() {
    // Gather material cost from summary
    const matCostEl = document.getElementById('joMatTotalCost');
    let matCost = 0;
    if (matCostEl) {
        matCost = parseFloat(matCostEl.textContent.replace('\u20B1', '').replace(/,/g, '')) || 0;
    }

    const labor = parseFloat(document.getElementById('jo_actualLaborAmt')?.value) || 0;
    const overhead = parseFloat(document.getElementById('jo_actualOverheadAmt')?.value) || 0;

    // Mirror actual amounts to total fields
    const laborTotalEl = document.getElementById('jo_actualLaborTotal');
    if (laborTotalEl) laborTotalEl.value = '\u20B1' + labor.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const overheadTotalEl = document.getElementById('jo_actualOverheadTotal');
    if (overheadTotalEl) overheadTotalEl.value = '\u20B1' + overhead.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const totalCost = matCost + labor + overhead;
    const profitPct = totalCost > 0 ? 0 : 0; // target profit left at 0 for now
    const profit = totalCost * (profitPct / 100);
    const selling = totalCost + profit;

    // Update pricing summary
    const fmt = v => '\u20B1' + v.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl('joPricingMatCost', fmt(matCost));
    setEl('joPricingEstLabor', fmt(labor));
    setEl('joPricingEstOverhead', fmt(overhead));
    setEl('joPricingProfit', fmt(profit));
    setEl('joPricingTotal', fmt(selling));
    const profitLabelEl = document.getElementById('joPricingProfitLabel');
    if (profitLabelEl) profitLabelEl.textContent = 'Target Profit (' + profitPct.toFixed(1) + '%)';

    // Update actual profit
    const actualTotal = matCost + labor + overhead;
    const actualProfit = selling - actualTotal;
    const profitEl = document.getElementById('jo_actualProfit');
    if (profitEl) profitEl.value = fmt(actualProfit);

    // Update estimate tiles and payment terms
    const rows = document.querySelectorAll('#joMaterialsList > div[id^="joMat_"]');
    let estimatedFabricCost = 0;
    let estimatedFabricYards = 0;
    rows.forEach(row => {
        const qty = parseFloat(row.querySelector('.joMat-qty')?.value) || 0;
        const totalCost = parseFloat(row.querySelector('.joMat-totalcost')?.value) || 0;
        if (joIsFabricRow(row)) {
            estimatedFabricCost += totalCost;
            estimatedFabricYards += qty;
        }
    });
    setEl('joEstFabricCost', fmt(estimatedFabricCost));
    const estFabricYardsEl = document.getElementById('joEstFabricYards');
    if (estFabricYardsEl) estFabricYardsEl.textContent = `${estimatedFabricYards.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} yds`;

    const downAmt = parseFloat(document.getElementById('jo_downPaymentAmt')?.value) || 0;
    const balance = selling - downAmt;
    setEl('joPayDownAmt', fmt(downAmt));
    setEl('joPayBalance', fmt(Math.max(0, balance)));
}


// Update total job order quantity and re-auto-fill material quantities
function updateJobOrderTotal() {
    const xs = parseInt(document.getElementById('jo_size_xs')?.value) || 0;
    const s = parseInt(document.getElementById('jo_size_s')?.value) || 0;
    const m = parseInt(document.getElementById('jo_size_m')?.value) || 0;
    const l = parseInt(document.getElementById('jo_size_l')?.value) || 0;
    const xl = parseInt(document.getElementById('jo_size_xl')?.value) || 0;
    const xxl = parseInt(document.getElementById('jo_size_xxl')?.value) || 0;

    const total = xs + s + m + l + xl + xxl;
    const totalDisplay = document.getElementById('joTotalQty');
    if (totalDisplay) {
        totalDisplay.textContent = total;
    }

    // Re-auto-fill quantities on all material rows that still have their auto highlight
    // (i.e., user has not manually overridden them yet)
    const matRows = document.querySelectorAll('#joMaterialsList > div[id^="joMat_"]');
    matRows.forEach(row => {
        const qtyInput = row.querySelector('.joMat-qty');
        // Only update rows that are still marked as auto-generated
        if (qtyInput && qtyInput.dataset.autoQty === 'true') {
            const category = row.querySelector('.joMat-category')?.value || '';
            joAutoFillMaterialQty(row, category);
        }
    });

    joUpdateCosting();

    // Refresh the custom date picker so day colors update for the new quantity
    if (typeof refreshJoDatePicker === 'function') {
        setTimeout(refreshJoDatePicker, 0);
    }
}

// View job order details
function viewJobOrder(jobOrderId) {
    const order = (AppState.jobOrders || []).find(o => o.id === jobOrderId);
    if (!order) {
        showNotification('Job order not found', 'error');
        return;
    }

    console.log('=== JOB ORDER VIEW DEBUG ===');
    console.log('Job Order ID:', jobOrderId);
    console.log('Full Order Object:', order);
    console.log('Delivery Address:', order.deliveryAddress);
    console.log('Client Address:', order.clientAddress);
    console.log('Delivery Type:', order.deliveryType);
    console.log('Tech Pack Image exists:', !!(order.techPackImage || order.costingSummary?.techPackImage));
    if ((order.techPackImage || order.costingSummary?.techPackImage)) {
        console.log('Tech Pack Image length:', (order.techPackImage || order.costingSummary?.techPackImage).length);
        console.log('Tech Pack Image preview (first 100 chars):', (order.techPackImage || order.costingSummary?.techPackImage).substring(0, 100));
        console.log('Is valid data URL:', (order.techPackImage || order.costingSummary?.techPackImage).startsWith('data:'));
        console.log('Starts with data:image:', (order.techPackImage || order.costingSummary?.techPackImage).startsWith('data:image/'));

        // Try to decode the first part to see what it is
        if ((order.techPackImage || order.costingSummary?.techPackImage).startsWith('data:')) {
            const dataUrlParts = (order.techPackImage || order.costingSummary?.techPackImage).split(',');
            if (dataUrlParts.length > 1) {
                try {
                    const base64Part = dataUrlParts[1].substring(0, 100);
                    const decoded = atob(base64Part);
                    console.log('Decoded first 50 chars:', decoded.substring(0, 50));
                } catch (e) {
                    console.log('Could not decode base64:', e);
                }
            }
        }
    } else {
        console.log('Tech pack image is:', (order.techPackImage || order.costingSummary?.techPackImage));
    }
    console.log('=========================');

    const dueDate = order.dueDate ? new Date(order.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';
    const createdDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A';
    const techPackImage = order.techPackImage || order.costingSummary?.techPackImage || null;

    // Parse sizeBreakdown if it exists
    const sizes = order.sizeBreakdown || { xs: 0, s: 0, m: 0, l: 0, xl: 0, xxl: 0 };
    const totalFromSizes = Object.values(sizes).reduce((a, b) => parseInt(a) + parseInt(b), 0);

    const html = `
        <div style="width: 100%; max-width: 1160px; font-family: 'Inter', -apple-system, sans-serif; box-sizing: border-box;">
            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #E8E8E8;">
                <div>
                    <h2 style="margin: 0; font-size: 28px; font-weight: 700; color: #1A1A1A;">Job Order #${order.jobId || order.id}</h2>
                    <p style="margin: 6px 0 0 0; font-size: 14px; color: #888;">Created on ${createdDate}</p>
                </div>
                <div>
                    ${isAdminUser() ? `<button onclick="confirmDeleteJobOrder('${order.id}')" style="padding: 10px 20px; background: #DC2626; color: white; border: none; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);" onmouseover="this.style.background='#B91C1C'; this.style.boxShadow='0 4px 12px rgba(220, 38, 38, 0.4)'" onmouseout="this.style.background='#DC2626'; this.style.boxShadow='0 2px 8px rgba(220, 38, 38, 0.3)'">
                        <span style="font-size: 16px;">🗑️</span> Delete Order
                    </button>` : ''}
                </div>
            </div>

            <!-- Main Content Grid -->
            <div style="display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 24px; align-items: start;">
                <!-- Left Column: All Details -->
                <div style="display: flex; flex-direction: column; gap: 20px;">
                    <!-- Client Information -->
                    <div style="background: #FAFAFA; border: 1px solid #E0E0E0; border-radius: 10px; padding: 20px;">
                        <h3 style="margin: 0 0 16px 0; font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 1px;">Client Information</h3>
                        
                        <div style="display: flex; flex-direction: column; gap: 14px;">
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Client Name</div>
                                <div style="color: #1A1A1A; font-weight: 600; font-size: 15px;">${order.clientName || 'N/A'}</div>
                            </div>
                            
                            ${order.contactNumber ? `
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Contact Number</div>
                                <div style="color: #1A1A1A; font-size: 14px;">${order.contactNumber}</div>
                            </div>
                            ` : ''}
                            
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Style</div>
                                <div style="color: #1A1A1A; font-size: 14px;">${order.description || 'N/A'}</div>
                            </div>
                            
                            ${order.type ? `
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Garment Type</div>
                                <div style="color: #1A1A1A; font-size: 14px;">${order.type}</div>
                            </div>
                            ` : ''}
                            
                            ${order.serviceType ? `
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Service Type</div>
                                <div style="display: inline-block; background: #E8F5E9; color: #2E7D32; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">${order.serviceType}</div>
                            </div>
                            ` : ''}
                            
                            ${order.deliveryType ? `
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Delivery Type</div>
                                <div style="display: inline-block; background: #E3F2FD; color: #1565C0; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">${order.deliveryType}</div>
                            </div>
                            ` : ''}
                            
                            ${(order.deliveryAddress || order.clientAddress) && String(order.deliveryType || '').toLowerCase().includes('delivery') ? `
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">📍 Delivery Address</div>
                                <div style="color: #1A1A1A; font-size: 13px; line-height: 1.5; background: #FFF9E6; padding: 12px; border-radius: 6px; border-left: 3px solid #D4AF37;">${order.deliveryAddress || order.clientAddress}</div>
                            </div>
                            ` : ''}
                            
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Total Quantity</div>
                                <div style="color: #1A1A1A; font-weight: 700; font-size: 24px;">${totalFromSizes} <span style="font-size: 14px; font-weight: 500; color: #888;">pcs</span></div>
                            </div>
                        </div>
                    </div>

                    <!-- Status & Timeline -->
                    <div style="background: #FAFAFA; border: 1px solid #E0E0E0; border-radius: 10px; padding: 20px;">
                        <h3 style="margin: 0 0 16px 0; font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 1px;">Status & Payment</h3>
                        
                        <div style="display: flex; flex-direction: column; gap: 14px;">
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">Status</div>
                                <span style="display: inline-block; background: ${getStatusBgColor(order.status)}; color: ${getStatusColor(order.status)}; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">${order.status || 'Pending'}</span>
                            </div>
                            
                            <div>
                                <div style="color: #999; font-size: 11px; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Due Date</div>
                                <div style="color: #1A1A1A; font-weight: 600; font-size: 15px;">${dueDate}</div>
                            </div>
                            
                            ${order.downPayment && order.downPayment > 0 ? `
                            <div style="background: #E8F5E9; border: 1px solid #27AE60; border-radius: 8px; padding: 12px; margin-top: 8px;">
                                <div style="color: #1B5E20; font-size: 11px; font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">💰 Down Payment</div>
                                <div style="color: #27AE60; font-weight: 700; font-size: 20px;">₱${order.downPayment.toLocaleString()}</div>
                                ${order.downPaymentPaid ? '<div style="color: #1B5E20; font-size: 10px; margin-top: 4px;">✓ Paid</div>' : '<div style="color: #F57C00; font-size: 10px; margin-top: 4px;">⏳ Pending</div>'}
                            </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Size Breakdown -->
                    <div style="background: #FAFAFA; border: 1px solid #E0E0E0; border-radius: 10px; padding: 20px;">
                        <h3 style="margin: 0 0 16px 0; font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 1px;">Size Breakdown</h3>
                        
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 16px;">
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">XS</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.xs || 0}</div>
                            </div>
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">S</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.s || 0}</div>
                            </div>
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">M</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.m || 0}</div>
                            </div>
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">L</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.l || 0}</div>
                            </div>
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">XL</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.xl || 0}</div>
                            </div>
                            <div style="background: white; border: 1px solid #E0E0E0; border-radius: 8px; padding: 12px; text-align: center;">
                                <div style="font-size: 11px; color: #999; font-weight: 600; margin-bottom: 6px; text-transform: uppercase;">XXL</div>
                                <div style="font-size: 20px; font-weight: 700; color: #1A1A1A;">${sizes.xxl || 0}</div>
                            </div>
                        </div>
                        
                        <div style="padding-top: 16px; border-top: 2px solid #E0E0E0; display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 12px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 0.5px;">Total</span>
                            <span style="font-size: 28px; font-weight: 700; color: #5B5BFF;">${totalFromSizes}</span>
                        </div>
                    </div>
                    
                    ${order.specialNotes ? `
                    <div style="background: #FFFBEA; border: 1px solid #FFC107; border-radius: 10px; padding: 20px;">
                        <h3 style="margin: 0 0 12px 0; font-size: 12px; font-weight: 700; color: #F57C00; text-transform: uppercase; letter-spacing: 1px;">📝 Special Notes</h3>
                        <div style="color: #666; font-size: 14px; line-height: 1.7;">${order.specialNotes}</div>
                    </div>
                    ` : ''}
                </div>

                <!-- Right Column: Perfect Square Tech Pack -->
                <div style="display: flex; flex-direction: column; gap: 16px; min-width: 0;">
                    ${techPackImage ? `
                        <button id="openTechPackBtn" onclick="window.open('${techPackImage}', '_blank')" style="align-self: flex-start; max-width: 100%; padding: 10px 20px; background: #5B5BFF; color: white; border: none; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; text-transform: uppercase; letter-spacing: 0.8px; transition: all 0.2s; box-shadow: 0 2px 8px rgba(91, 91, 255, 0.3); white-space: normal; line-height: 1.4;" onmouseover="this.style.background='#4A4AEE'; this.style.boxShadow='0 4px 12px rgba(91, 91, 255, 0.4)'" onmouseout="this.style.background='#5B5BFF'; this.style.boxShadow='0 2px 8px rgba(91, 91, 255, 0.3)';">
                            📎 Open Tech Pack in New Tab
                        </button>
                    ` : ''}
                    
                    <!-- Perfect Square Container -->
                    <div id="techPackImageContainer" style="background: #FAFAFA; border: 2px dashed ${techPackImage ? '#5B5BFF' : '#D0D0D0'}; border-radius: 12px; aspect-ratio: 1 / 1; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;">
                        ${techPackImage ? `
                            <img id="techPackViewImage" src="${techPackImage}" alt="Tech Pack" style="max-width: 100%; max-height: 100%; object-fit: contain; cursor: pointer; transition: transform 0.2s;" onclick="window.open('${techPackImage}', '_blank')" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'" />
                        ` : `
                            <div style="text-align: center; color: #AAAAAA; padding: 40px;">
                                <div style="font-size: 72px; margin-bottom: 16px; opacity: 0.5;">📄</div>
                                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">No Tech Pack Uploaded</div>
                                <div style="font-size: 13px; opacity: 0.7;">Upload a tech pack image when creating the job order</div>
                            </div>
                        `}
                    </div>
                </div>
            </div>
        </div>
    `;

    showModal(html, '');
}


// Confirm and delete job order
function confirmDeleteJobOrder(jobOrderId) {
    // Find job order details for display
    const job = AppState.jobOrders.find(j => String(j.id) === String(jobOrderId) || String(j.jobId) === String(jobOrderId));
    const displayId = job?.jobId || jobOrderId;
    const clientName = job?.clientName || 'N/A';
    const garmentType = job?.description || job?.garmentType || 'N/A';

    // Close any open view modal first, then show the custom confirm modal
    closeModal();

    setTimeout(() => {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'deleteJobConfirmModal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 420px; width: 90%; border-radius: 14px; overflow: hidden; padding: 0; box-shadow: 0 20px 60px rgba(0,0,0,0.25);">

                <!-- Red header -->
                <div style="background: linear-gradient(135deg, #e53935 0%, #b71c1c 100%); padding: 2rem 1.5rem 1.5rem; text-align: center;">
                    <div style="width: 68px; height: 68px; background: rgba(255,255,255,0.18); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.85rem; font-size: 2rem;">
                        🗑️
                    </div>
                    <h3 style="color: #fff; margin: 0 0 0.3rem; font-size: 1.2rem; font-weight: 700;">Delete Job Order?</h3>
                    <p style="color: rgba(255,255,255,0.8); margin: 0; font-size: 0.82rem;">This action cannot be undone.</p>
                </div>

                <!-- Detail cards -->
                <div style="padding: 1.25rem; background: #fafafa;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin-bottom: 0.85rem;">
                        <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                            <div style="font-size: 0.68rem; color: #aaa; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Job ID</div>
                            <div style="font-size: 0.88rem; font-weight: 700; color: #222;">${displayId}</div>
                        </div>
                        <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem;">
                            <div style="font-size: 0.68rem; color: #aaa; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Client</div>
                            <div style="font-size: 0.88rem; font-weight: 700; color: #222;">${clientName}</div>
                        </div>
                        <div style="background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 0.65rem 0.85rem; grid-column: span 2;">
                            <div style="font-size: 0.68rem; color: #aaa; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem;">Order / Garment</div>
                            <div style="font-size: 0.88rem; font-weight: 700; color: #222;">${garmentType}</div>
                        </div>
                    </div>

                    <!-- Warning note -->
                    <div style="background: #fff8e1; border: 1px solid #ffe082; border-radius: 8px; padding: 0.65rem 0.85rem; display: flex; align-items: flex-start; gap: 0.5rem; margin-bottom: 1.1rem;">
                        <span style="font-size: 0.95rem; line-height: 1.5;">⚠️</span>
                        <span style="font-size: 0.78rem; color: #795548; line-height: 1.5;">This will also permanently remove the linked batch and invoice.</span>
                    </div>

                    <!-- Buttons -->
                    <div style="display: flex; gap: 0.75rem;">
                        <button onclick="document.getElementById('deleteJobConfirmModal').remove();"
                            style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 600; font-size: 0.9rem; background: #fff; color: #555; border: 1.5px solid #ddd; cursor: pointer;">
                            Cancel
                        </button>
                        <button onclick="
                                document.getElementById('deleteJobConfirmModal').remove();
                                setTimeout(async () => {
                                    try {
                                        console.log('🗑️ confirmDeleteJobOrder firing for:', '${jobOrderId}');
                                        await deleteJobOrder('${jobOrderId}');
                                    } catch (err) {
                                        console.error('Delete failed:', err);
                                        showNotification('Error deleting job order: ' + err.message, 'error');
                                    }
                                }, 100);"
                            style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 700; font-size: 0.9rem; background: linear-gradient(135deg, #e53935, #b71c1c); color: #fff; border: none; cursor: pointer;">
                            🗑️ Yes, Delete
                        </button>
                    </div>
                </div>

            </div>
        `;
        document.getElementById('modalContainer').appendChild(modal);
    }, 150);
}

// Open new batch modal with job order data pre-populated
function openNewBatchModalWithOrder(jobOrder) {
    // Get available fabrics and accessories from inventory
    const availableFabrics = (AppState.inventoryManagementItems || []).filter(i =>
        i.category === 'Fabric' || i.type === 'fabric'
    );

    const accessoryCategories = ['Accessory', 'Accessories', 'Button', 'Zipper', 'Fastener'];
    const availableAccessories = (AppState.inventoryManagementItems || []).filter(i =>
        accessoryCategories.includes(i.category) || i.type === 'accessory'
    );

    // Get available employees (only Staff role)
    const availableEmployees = (AppState.employees || []).filter(emp =>
        emp.status !== 'Inactive' && emp.status !== 'Terminated' &&
        (emp.role === 'Staff' || emp.role === 'staff')
    );

    // Calculate total quantity from size breakdown
    const sizes = jobOrder.sizeBreakdown || {};
    const totalQty = Object.values(sizes).reduce((sum, val) => sum + (parseInt(val) || 0), 0);

    const html = `
        <div style="max-width: 800px; width: 100%;">
            <form id="newBatchForm" style="display: flex; flex-direction: column; gap: 20px;">
                
                <!-- Job Order Reference -->
                <div style="background: #F0F7FF; border: 2px solid #5B5BFF; padding: 16px; border-radius: 8px;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                        <span style="font-size: 20px;">📋</span>
                        <h3 style="margin: 0; color: #1A2332; font-size: 15px; font-weight: 700;">Creating batch from Job Order</h3>
                    </div>
                    <div style="font-size: 13px; color: #576F72;">
                        <strong>${jobOrder.clientName}</strong> - ${jobOrder.description} (${totalQty} pcs)
                    </div>
                </div>
                
                <!-- Service Type & Delivery Type Info Cards -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                    <div style="background: linear-gradient(135deg, #FFF9E6 0%, #FEF3C7 100%); border: 2px solid #F59E0B; padding: 16px; border-radius: 8px;">
                        <div style="font-size: 11px; color: #92400E; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Service Type</div>
                        <div style="font-size: 18px; font-weight: 700; color: #1A2332; display: flex; align-items: center; gap: 8px;">
                            ${getServiceTypeBadge(jobOrder.serviceType)}
                        </div>
                        <div style="font-size: 11px; color: #6B7280; margin-top: 6px;">Production will perform: <strong>${jobOrder.serviceType || 'Not specified'}</strong></div>
                    </div>
                    
                    <div style="background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%); border: 2px solid #3B82F6; padding: 16px; border-radius: 8px;">
                        <div style="font-size: 11px; color: #1E40AF; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">Delivery Method</div>
                        <div style="font-size: 18px; font-weight: 700; color: #1A2332; display: flex; align-items: center; gap: 8px;">
                            ${getDeliveryTypeBadge(jobOrder.deliveryType)}
                        </div>
                        <div style="font-size: 11px; color: #6B7280; margin-top: 6px;">${jobOrder.deliveryType === 'For Delivery' ? 'Delivery fee will be added to billing' : 'No delivery fee required'}</div>
                    </div>
                </div>
                
                <!-- Client/Order Details Section (Pre-filled) -->
                <div style="background: #F8F6F1; padding: 20px; border-radius: 8px;">
                    <h3 style="margin: 0 0 16px 0; color: #1A2332; font-size: 16px; font-weight: 700;">Batch Details</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Client Name *</label>
                            <input type="text" id="newBatch_clientName" value="${jobOrder.clientName || ''}" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; background: #F9F9F9;" readonly>
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Garment Type *</label>
                            <input type="text" id="newBatch_garmentType" value="${jobOrder.description || ''}" required style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px;">
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Quantity (pcs) *</label>
                            <input type="number" id="newBatch_quantity" value="${totalQty}" required min="1" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px;">
                        </div>
                        
                        <div>
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">Initial Status</label>
                            <div style="background: #FEF3C7; border: 2px solid #F59E0B; padding: 10px 12px; border-radius: 6px; font-size: 14px; color: #92400E; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                                <span>⏳</span> Pending (0%)
                            </div>
                            <p style="margin: 6px 0 0 0; font-size: 11px; color: #6B7280;">Batch will start at Pending. Update stage later in Production.</p>
                        </div>
                        
                        <div style="grid-column: span 2;">
                            <label style="display: block; font-weight: 600; color: #576F72; margin-bottom: 6px; font-size: 13px;">
                                👤 Assign to Employee
                                ${availableEmployees.length === 0 ? '<span style="color: #F59E0B; font-size: 11px; margin-left: 8px;">(No employees available)</span>' : ''}
                            </label>
                            <select id="newBatch_assignedTo" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 6px; font-size: 14px; ${availableEmployees.length === 0 ? 'background: #F9F9F9; cursor: not-allowed;' : ''}">
                                <option value="">-- Not Assigned --</option>
                                ${availableEmployees.map(emp => `
                                    <option value="${emp.id}">
                                        ${emp.name} - ${emp.role || 'Staff'} ${emp.department ? `(${emp.department})` : ''}
                                    </option>
                                `).join('')}
                            </select>
                            ${availableEmployees.length === 0 ?
            '<p style="margin: 6px 0 0 0; font-size: 12px; color: #6B7280;">💡 Add employees in the Employee module to assign batches</p>' :
            '<p style="margin: 6px 0 0 0; font-size: 12px; color: #6B7280;">Optional: Leave unassigned to assign later</p>'
        }
                        </div>
                    </div>
                    
                    <input type="hidden" id="newBatch_jobOrderId" value="${jobOrder.id}">
                    <input type="hidden" id="newBatch_serviceType" value="${jobOrder.serviceType || ''}">
                    <input type="hidden" id="newBatch_deliveryType" value="${jobOrder.deliveryType || ''}">
                    <input type="hidden" id="newBatch_jobOrderRef" value="${jobOrder.jobOrderId || ''}">
                </div>

                <!-- Notes -->
                <div>
                    <label style="display: block; font-weight: 600; color: #1A2332; margin-bottom: 8px; font-size: 14px;">Production Notes (Optional)</label>
                    <textarea id="newBatch_notes" style="width: 100%; padding: 10px 12px; border: 2px solid #E8E4D9; border-radius: 8px; font-size: 14px; font-family: 'DM Sans', sans-serif; resize: vertical; min-height: 80px;" placeholder="Any special instructions...">${jobOrder.specialNotes || ''}</textarea>
                </div>

                <!-- Action Buttons -->
                <div style="display: flex; gap: 10px; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                    <button type="submit" style="flex: 1; padding: 14px 16px; background: linear-gradient(135deg, #D4AF37, #B8941E); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: all 0.2s;">
                        ✓ Create Batch
                    </button>
                    <button type="button" onclick="closeModal()" style="flex: 0 0 120px; padding: 14px 16px; background: white; color: #666; border: 2px solid #DDD; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    `;

    showModal(html, 'Create Production Batch');

    // Handle form submission
    const form = document.getElementById('newBatchForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await createBatchWithMaterials();
        });
    }
}
