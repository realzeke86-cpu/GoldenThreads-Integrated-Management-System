// ==========================================================
// inventory.js
// GoldenThreads IMS – Inventory management – materials, finished garments, catalog, failed items
// ==========================================================

// ==========================================
// INVENTORY MANAGEMENT MODULE
// ==========================================
function loadInventoryContent() {
    showSkeletonInventoryPage();
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="padding:0;">

            <!-- Unified tab card: tabs on left, action buttons on right -->
            <div style="background:white;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;margin-bottom:20px;overflow:hidden;">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0 1.5rem;border-bottom:2px solid #F0EBE3;">
                    <!-- Tabs (underline style) -->
                    <div style="display:flex;gap:0;">
                        <button id="invMainTab-materials" onclick="switchInvMainTab('materials')" style="padding:0.75rem 1.4rem;font-size:13.5px;font-weight:700;font-family:inherit;border:none;background:none;cursor:pointer;border-bottom:3px solid #D4AF37;color:#D4AF37;margin-bottom:-2px;transition:all 0.2s;">Materials Inventory</button>
                        <button id="invMainTab-finished"  onclick="switchInvMainTab('finished')"  style="padding:0.75rem 1.4rem;font-size:13.5px;font-weight:700;font-family:inherit;border:none;background:none;cursor:pointer;border-bottom:3px solid transparent;color:#9CA3AF;margin-bottom:-2px;transition:all 0.2s;">Finished Goods</button>
                    </div>
                    <!-- Action buttons -->
                    <div style="display:flex;gap:8px;align-items:center;padding:0.6rem 0;">
                        <button onclick="openInventoryHistoryModal()" style="padding:8px 16px;background:white;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;color:#374151;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all 0.2s;" onmouseover="this.style.background='#F9FAFB';this.style.borderColor='#D1D5DB'" onmouseout="this.style.background='white';this.style.borderColor='#E5E7EB'">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> History
                        </button>
                        <button onclick="openAddMaterialModal()" style="padding:8px 18px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border:none;border-radius:8px;font-size:13px;font-weight:700;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(212,175,55,0.3);transition:all 0.2s;" onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">
                            + Add Material
                        </button>
                    </div>
                </div>
            </div>

            <!-- Materials Panel -->\
            <div id="invPanel-materials">
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px;">
                    <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#FFF8E1;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2M8 7V5a2 2 0 0 0-4 0v2"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Items</span></div>
                        <div style="font-size:28px;font-weight:700;color:#1A2332;" id="invStat-totalItems">0</div>
                        <div style="font-size:12px;color:#9CA3AF;margin-top:4px;">All material types</div>
                    </div>
                    <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#E8F5E9;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">In Stock</span></div>
                        <div style="font-size:28px;font-weight:700;color:#1A2332;" id="invStat-inStock">0</div>
                        <div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Available materials</div>
                    </div>
                    <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#FFF3E0;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F39C12" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Low Stock</span></div>
                        <div style="font-size:28px;font-weight:700;color:#1A2332;" id="invStat-lowStock">0</div>
                        <div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Need reorder</div>
                    </div>
                    <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#E3F2FD;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2196F3" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Value</span></div>
                        <div style="font-size:20px;font-weight:700;color:#1A2332;" id="invStat-totalValue">&#x20B1;0.00</div>
                        <div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Current inventory</div>
                    </div>
                </div>
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                        <h3 style="margin:0;font-size:16px;font-weight:700;color:#1A2332;">Materials Inventory</h3>
                    </div>
                    <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:200px;position:relative;"><svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" id="matSearchInput" placeholder="Search materials..." oninput="renderMaterialsTable()" style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;"></div>
                        <select id="matCategoryFilter" onchange="renderMaterialsTable()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;"><option value="">All Categories</option><option value="Fabric">Fabric</option><option value="Thread">Thread</option><option value="Button">Button</option><option value="Zipper">Zipper</option><option value="Fastener">Fastener</option><option value="Accessory">Accessory</option><option value="Embellishment">Embellishment</option><option value="Yarn">Yarn</option></select>
                        <select id="matStatusFilter" onchange="renderMaterialsTable()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;"><option value="">All Status</option><option value="available">Available</option><option value="low">Low Stock</option><option value="out">Out of Stock</option></select>
                    </div>
                    <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;font-size:13px;">
                            <thead><tr style="border-bottom:2px solid #F0F0F0;">
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Material Name</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Category</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Color</th>
                                <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Current Stock</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Unit</th>
                                <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Reorder Lvl</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Status</th>
                                <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Unit Price</th>
                                <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Total Value</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Supplier</th>
                                <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Actions</th>
                            </tr></thead>
                            <tbody id="materialsTableBody"><tr><td colspan="11" style="padding:2.5rem;text-align:center;color:#9CA3AF;"><div style="display:flex;flex-direction:column;align-items:center;gap:8px;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2M8 7V5a2 2 0 0 0-4 0v2"/></svg>Loading...</div></td></tr></tbody>
                        </table>
                    </div>
                </div>
            </div>
            <!-- Finished Goods Panel -->
            <div id="invPanel-finished" style="display:none;">
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px;" id="finishedStatsRow"></div>
                <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                        <h3 style="margin:0;font-size:16px;font-weight:700;color:#1A2332;">Finished Goods Inventory</h3>
                    </div>
                    <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:flex-start;gap:10px;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" style="flex-shrink:0;margin-top:1px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                        <div><div style="font-weight:700;color:#1D4ED8;font-size:13px;">Automatic Inventory</div><div style="color:#3B82F6;font-size:12px;margin-top:2px;">Finished goods are automatically added here when production batches pass QC.</div></div>
                    </div>
                    <div style="display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:200px;position:relative;"><svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" id="finishedSearchInput" placeholder="Search job orders..." oninput="renderFinishedGoodsTable()" style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;"></div>
                        <select id="finishedStatusFilter" onchange="renderFinishedGoodsTable()" style="padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;background:white;cursor:pointer;font-family:inherit;color:#576F72;"><option value="">All Status</option><option value="Ready to Ship">Ready to Ship</option><option value="Shipped">Shipped</option></select>
                    </div>
                    <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed;">
                            <colgroup>
                                <col style="width:15%;">
                                <col style="width:15%;">
                                <col style="width:15%;">
                                <col style="width:10%;">
                                <col style="width:12%;">
                                <col style="width:15%;">
                                <col style="width:18%;">
                            </colgroup>
                            <thead><tr style="border-bottom:2px solid #F0F0F0;">
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Job Order ID</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Client Name</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Garment Type</th>
                                <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Total Qty</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Status</th>
                                <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;white-space:nowrap;">Completion Date</th>
                                <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Actions</th>
                            </tr></thead>
                            <tbody id="finishedGoodsTableBody"><tr><td colspan="7" style="padding:2rem;text-align:center;color:#9CA3AF;">Loading...</td></tr></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;
    renderMaterialsTable();
    renderFinishedGoodsStats();
    renderFinishedGoodsTable();
}

function switchInvMainTab(tab) {
    ['materials', 'finished'].forEach(t => {
        const panel = document.getElementById('invPanel-' + t);
        const btn   = document.getElementById('invMainTab-' + t);
        if (panel) panel.style.display = t === tab ? 'block' : 'none';
        if (btn) {
            btn.style.borderBottom = t === tab ? '3px solid #D4AF37' : '3px solid transparent';
            btn.style.color        = t === tab ? '#D4AF37' : '#9CA3AF';
            btn.style.fontWeight   = t === tab ? '700' : '600';
        }
    });
}

function _getMatStatus(qty, reorder) {
    if (qty === 0) return { label: 'Out of Stock', bg: '#FEE2E2', color: '#DC2626' };
    if (qty <= reorder) return { label: 'Low Stock', bg: '#FFF3E0', color: '#F39C12' };
    return { label: 'Available', bg: '#DCFCE7', color: '#16A34A' };
}

function renderMaterialsTable() {
    const tbody = document.getElementById('materialsTableBody');
    if (!tbody) return;
    const items = AppState.inventoryManagementItems || [];
    const q = (document.getElementById('matSearchInput')?.value || '').toLowerCase();
    const catF = document.getElementById('matCategoryFilter')?.value || '';
    const statusF = document.getElementById('matStatusFilter')?.value || '';

    let filtered = items.filter(item => {
        if (q && !(item.name || '').toLowerCase().includes(q) && !(item.sku || '').toLowerCase().includes(q) && !(item.color || '').toLowerCase().includes(q) && !(item.supplier || '').toLowerCase().includes(q)) return false;
        if (catF && item.category !== catF) return false;
        if (statusF) {
            const qty = item.quantity || 0;
            const r = item.reorderLevel || item.minStock || 10;
            if (statusF === 'available' && !(qty > r)) return false;
            if (statusF === 'low' && !(qty > 0 && qty <= r)) return false;
            if (statusF === 'out' && qty !== 0) return false;
        }
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" style="padding:3rem;text-align:center;color:#9CA3AF;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2M8 7V5a2 2 0 0 0-4 0v2"/></svg>
                <span style="font-size:14px;font-weight:600;">No materials found</span>
                <span style="font-size:12px;">Try adjusting your search or filters</span>
            </div></td></tr>`;
        updateMaterialsStats();
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const qty = item.quantity || 0;
        const reorder = item.reorderLevel || item.minStock || 10;
        const unitPrice = item.unitPrice || 0;
        const totalVal = (qty * unitPrice);
        const st = _getMatStatus(qty, reorder);
        const safeId = (item.id || item.sku || '').replace(/'/g, "\\'");
        const safeSku = (item.sku || '').replace(/'/g, "\\'");
        const safeName = (item.name || '').replace(/'/g, "\\'");
        return `<tr style="border-bottom:1px solid #F9F9F9;transition:background 0.12s;" onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
            <td style="padding:12px 12px;font-weight:600;color:#1A2332;">
                <div>${item.name || '&mdash;'}</div>
                ${item.sku ? `<div style="font-size:11px;color:#9CA3AF;margin-top:2px;">${item.sku}</div>` : ''}
            </td>
            <td style="padding:12px;color:#576F72;">${item.category || '&mdash;'}</td>
            <td style="padding:12px;color:#576F72;">
                ${item.color ? `<div style="display:flex;align-items:center;gap:6px;"><div style="width:12px;height:12px;border-radius:50%;background:${item.color.toLowerCase()};border:1px solid #E5E7EB;flex-shrink:0;"></div>${item.color}</div>` : '&mdash;'}
            </td>
            <td style="padding:12px;font-weight:700;color:#1A2332;text-align:right;">${qty.toLocaleString()}</td>
            <td style="padding:12px;color:#576F72;">${item.unit || '&mdash;'}</td>
            <td style="padding:12px;color:#576F72;text-align:right;">${reorder.toLocaleString()}</td>
            <td style="padding:12px;"><span style="background:${st.bg};color:${st.color};padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap;">${st.label}</span></td>
            <td style="padding:12px;color:#1A2332;text-align:right;">&#x20B1;${unitPrice.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td style="padding:12px;color:#1A2332;font-weight:600;text-align:right;">&#x20B1;${totalVal.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td style="padding:12px;color:#576F72;font-size:12px;">${item.supplier || '&mdash;'}</td>
            <td style="padding:12px;">
                <div class="gt-btn-group"><button title="View History" onclick="viewMaterialHistory('${safeSku}','${safeName}')" class="gt-btn-action gt-btn-view"><i class="fas fa-clock-rotate-left"></i></button>
                    ${isAdminUser() ? `<button title="Edit" onclick="editInventoryItem('${safeId}','${safeSku}')" class="gt-btn-action gt-btn-edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                    ${isAdminUser() ? `<button title="Delete" onclick="deleteInventoryItem('${safeId}','${safeSku}','${safeName}')" class="gt-btn-action gt-btn-delete"><i class="fas fa-trash"></i></button>` : ''}
                </div>
            </td>
        </tr>`;
    }).join('');
    updateMaterialsStats();
}

function updateMaterialsStats() {
    const items = AppState.inventoryManagementItems || [];
    const total = items.length;
    const inStock = items.filter(i => (i.quantity || 0) > (i.reorderLevel || i.minStock || 10)).length;
    const low = items.filter(i => (i.quantity || 0) > 0 && (i.quantity || 0) <= (i.reorderLevel || i.minStock || 10)).length;
    const value = items.reduce((s, i) => s + ((i.quantity || 0) * (i.unitPrice || 0)), 0);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };
    set('invStat-totalItems', total);
    set('invStat-inStock', inStock);
    set('invStat-lowStock', low);
    set('invStat-totalValue', '&#x20B1;' + value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
}

// ── EDIT MATERIAL ─────────────────────────────────────────────────────────
function editInventoryItem(itemId, sku) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can edit inventory items.', 'error'); return; }
    const item = (AppState.inventoryManagementItems || []).find(i => i.id === itemId || i.sku === sku);
    if (!item) { showMessage('Error', 'Material not found.', 'error'); return; }
    const modal = createModal('Edit Material', `<div style="padding:1rem;min-width:440px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Material Name</label>
                <input type="text" id="editMat-name" value="${(item.name || '').replace(/"/g, '&quot;')}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Category</label>
                <select id="editMat-category" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;">
                    <option value="Fabric" ${item.category === 'Fabric' ? 'selected' : ''}>Fabric</option>
                    <option value="Thread" ${item.category === 'Thread' ? 'selected' : ''}>Thread</option>
                    <option value="Button" ${item.category === 'Button' ? 'selected' : ''}>Button</option>
                    <option value="Zipper" ${item.category === 'Zipper' ? 'selected' : ''}>Zipper</option>
                    <option value="Fastener" ${item.category === 'Fastener' ? 'selected' : ''}>Fastener</option>
                    <option value="Accessory" ${item.category === 'Accessory' ? 'selected' : ''}>Accessory</option>
                    <option value="Embellishment" ${item.category === 'Embellishment' ? 'selected' : ''}>Embellishment</option>
                    <option value="Yarn" ${item.category === 'Yarn' ? 'selected' : ''}>Yarn</option>
                </select>
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Color</label>
                <input type="text" id="editMat-color" value="${(item.color || '').replace(/"/g, '&quot;')}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Unit</label>
                <select id="editMat-unit" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;">
                    <option value="meters" ${item.unit === 'meters' ? 'selected' : ''}>Meters</option>
                    <option value="yards" ${item.unit === 'yards' ? 'selected' : ''}>Yards</option>
                    <option value="pcs" ${item.unit === 'pcs' ? 'selected' : ''}>Pcs</option>
                    <option value="rolls" ${item.unit === 'rolls' ? 'selected' : ''}>Rolls</option>
                    <option value="skeins" ${item.unit === 'skeins' ? 'selected' : ''}>Skeins</option>
                    <option value="kg" ${item.unit === 'kg' ? 'selected' : ''}>Kg</option>
                </select>
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Current Quantity</label>
                <input type="number" id="editMat-qty" min="0" value="${item.quantity || 0}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Reorder Level</label>
                <input type="number" id="editMat-reorder" min="0" value="${item.reorderLevel || item.minStock || 10}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Unit Price (&#x20B1;)</label>
                <input type="number" id="editMat-price" min="0" step="0.01" value="${item.unitPrice || 0}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
            <div>
                <label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Supplier</label>
                <input type="text" id="editMat-supplier" value="${(item.supplier || '').replace(/"/g, '&quot;')}" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;">
            </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:4px;">
            <button onclick="closeModal()" style="flex:1;padding:10px;background:white;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;color:#576F72;">Cancel</button>
            <button onclick="saveEditInventoryItem('${(item.id || '').replace(/'/g, "\\'")}','${(item.sku || '').replace(/'/g, "\\'")}')" style="flex:2;padding:10px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">Save Changes</button>
        </div>
    </div>`);
    document.getElementById('modalContainer').appendChild(modal);
    const invFooter = modal.querySelector('.modal-footer');
    const invActions = modal.querySelector('.modal-action-group');
    if (invFooter && invActions && invActions.closest('.modal-footer') !== invFooter) {
        invFooter.innerHTML = '';
        invFooter.appendChild(invActions);
        invFooter.classList.add('has-actions');
    }
    modal.classList.add('active');
}

async function saveEditInventoryItem(itemId, sku) {
    const item = (AppState.inventoryManagementItems || []).find(i => i.id === itemId || i.sku === sku);
    if (!item) return;
    item.name = document.getElementById('editMat-name')?.value?.trim() || item.name;
    item.category = document.getElementById('editMat-category')?.value || item.category;
    item.color = document.getElementById('editMat-color')?.value?.trim() || item.color;
    item.unit = document.getElementById('editMat-unit')?.value || item.unit;
    item.quantity = parseFloat(document.getElementById('editMat-qty')?.value) || 0;
    item.reorderLevel = parseFloat(document.getElementById('editMat-reorder')?.value) || 10;
    item.minStock = item.reorderLevel;
    item.unitPrice = parseFloat(document.getElementById('editMat-price')?.value) || 0;
    item.supplier = document.getElementById('editMat-supplier')?.value?.trim() || item.supplier;
    const reorder = item.reorderLevel;
    item.status = item.quantity === 0 ? 'out' : item.quantity <= reorder ? 'low' : 'available';
    try {
        await saveItem('inventoryManagement', { ...item, setQuantity: true });
        closeModal();
        renderMaterialsTable();
        showMessage('Success', `Material "${item.name}" updated.`, 'success');
    } catch (e) {
        showMessage('Error', 'Failed to save: ' + e.message, 'error');
    }
}

// ── DELETE MATERIAL ───────────────────────────────────────────────────────
function deleteInventoryItem(itemId, sku, name) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can delete inventory items.', 'error'); return; }
    const modal = createModal('Delete Material', `<div style="padding:1.5rem;text-align:center;min-width:320px;">
        <div style="width:52px;height:52px;background:#FEE2E2;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </div>
        <div style="font-size:16px;font-weight:700;color:#1A2332;margin-bottom:8px;">Delete Material?</div>
        <div style="font-size:13px;color:#576F72;margin-bottom:20px;">This will permanently delete <strong>${name || sku}</strong> and cannot be undone.</div>
        <div style="display:flex;gap:10px;">
            <button onclick="closeModal()" style="flex:1;padding:10px;background:white;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;color:#576F72;">Cancel</button>
            <button onclick="confirmDeleteInventoryItem('${(itemId || '').replace(/'/g, "\\'")}','${(sku || '').replace(/'/g, "\\'")}')" style="flex:1;padding:10px;background:#DC2626;color:white;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">Delete</button>
        </div>
    </div>`);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function confirmDeleteInventoryItem(itemId, sku) {
    try {
        // Use real DB delete — syncNow only POSTs (upsert) and never removes DB rows
        await deleteItem('inventoryManagement', 'item_id', itemId || sku);
        AppState.inventoryManagementItems = (AppState.inventoryManagementItems || []).filter(i => i.id !== itemId && i.sku !== sku);
        closeModal();
        renderMaterialsTable();
        showMessage('Success', 'Material deleted.', 'success');
    } catch (e) {
        showMessage('Error', 'Failed to delete: ' + e.message, 'error');
    }
}

// ── FINISHED GOODS ────────────────────────────────────────────────────────
function renderFinishedGoodsStats() {
    const container = document.getElementById('finishedStatsRow');
    if (!container) return;
    const prods = AppState.productions || [];
    const finishedProds = prods.filter(p => p.status === 'completed' && p.qcStatus === 'passed');
    const totalBatches = finishedProds.length;
    const totalUnits = finishedProds.reduce((s, p) => s + (p.quantity || 0), 0);
    const readyCount = finishedProds.filter(p => !p.shipped).length;
    const shippedCount = finishedProds.filter(p => p.shipped).length;
    container.innerHTML = `
        <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#FFF8E1;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Batches</span></div>
            <div style="font-size:28px;font-weight:700;color:#1A2332;">${totalBatches}</div><div style="font-size:12px;color:#9CA3AF;margin-top:4px;">QC-passed batches</div>
        </div>
        <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#E8F5E9;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Total Units</span></div>
            <div style="font-size:28px;font-weight:700;color:#1A2332;">${totalUnits.toLocaleString()}</div><div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Completed garments</div>
        </div>
        <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#DBEAFE;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Ready to Ship</span></div>
            <div style="font-size:28px;font-weight:700;color:#1A2332;">${readyCount}</div><div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Awaiting shipment</div>
        </div>
        <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;"><div style="width:36px;height:36px;background:#DCFCE7;border-radius:8px;display:flex;align-items:center;justify-content:center;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8l5 3-5 3V8z"/></svg></div><span style="font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;">Shipped</span></div>
            <div style="font-size:28px;font-weight:700;color:#1A2332;">${shippedCount}</div><div style="font-size:12px;color:#9CA3AF;margin-top:4px;">Delivered to clients</div>
        </div>`;
}

function renderFinishedGoodsTable() {
    const tbody = document.getElementById('finishedGoodsTableBody');
    if (!tbody) return;
    const prods = AppState.productions || [];
    const jobOrders = AppState.jobOrders || [];
    const q = (document.getElementById('finishedSearchInput')?.value || '').toLowerCase();
    const statusF = document.getElementById('finishedStatusFilter')?.value || '';
    let finished = prods.filter(p => p.status === 'completed' && p.qcStatus === 'passed');
    if (q) finished = finished.filter(p =>
        (p.batchId || '').toLowerCase().includes(q) ||
        (p.clientName || p.customer || '').toLowerCase().includes(q) ||
        (p.garmentType || '').toLowerCase().includes(q) ||
        (p.jobOrderId || p.orderRef || '').toLowerCase().includes(q));
    if (statusF) finished = finished.filter(p => (p.shipped ? 'Shipped' : 'Ready to Ship') === statusF);
    if (finished.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="padding:3rem;text-align:center;color:#9CA3AF;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                <span style="font-size:14px;font-weight:600;">No finished goods yet</span>
                <span style="font-size:12px;">Batches that pass QC will appear here automatically</span>
            </div></td></tr>`;
        return;
    }
    tbody.innerHTML = finished.map(p => {
        const jobOrderId = p.jobOrderId || p.orderRef || p.jobOrderRef || '';
        const jo = jobOrders.find(j => j.id === p.jobOrderId || j.jobId === p.jobOrderId || j.id === jobOrderId);
        const clientName = p.clientName || p.customer || jo?.clientName || '&mdash;';
        const garmentType = p.garmentType || jo?.type || '&mdash;';
        const qty = p.quantity || 0;
        const completionDate = p.completionDate || p.completedDate || p.endDate || p.inspectionDate || '&mdash;';
        const isShipped = !!p.shipped;
        const statusBg = isShipped ? '#DCFCE7' : '#DBEAFE';
        const statusColor = isShipped ? '#16A34A' : '#2563EB';
        const statusLabel = isShipped ? 'Shipped' : 'Ready to Ship';
        return `<tr style="border-bottom:1px solid #F9F9F9;transition:background 0.12s;" onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
            <td style="padding:12px;font-weight:700;color:#1A2332;font-size:13px;vertical-align:middle;word-break:break-word;">${jobOrderId || '&mdash;'}</td>
            <td style="padding:12px;color:#576F72;vertical-align:middle;word-break:break-word;">${clientName}</td>
            <td style="padding:12px;color:#576F72;vertical-align:middle;word-break:break-word;">${garmentType}</td>
            <td style="padding:12px;font-weight:700;color:#1A2332;text-align:right;">${qty.toLocaleString()}</td>
            <td style="padding:12px;text-align:left;vertical-align:middle;"><span style="display:inline-flex;align-items:center;justify-content:center;min-width:74px;background:${statusBg};color:${statusColor};padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap;">${statusLabel}</span></td>
            <td style="padding:12px;color:#576F72;font-size:12px;vertical-align:middle;white-space:nowrap;">${completionDate}</td>
            <td style="padding:12px;text-align:center;vertical-align:middle;">
                <div class="gt-btn-group" style="justify-content:center;"><button title="View Details" onclick="viewFinishedGoodDetails('${(p.batchId || '').replace(/'/g, "\\'")}')" class="gt-btn-action gt-btn-view"><i class="fas fa-eye"></i></button>
                    ${!isShipped ? `<button title="Mark Shipped" onclick="markBatchShipped('${(p.batchId || '').replace(/'/g, "\\'")}','${(jobOrderId || '').replace(/'/g, "\\'")}')" class="gt-btn-action gt-btn-save" style="width:auto;padding:0 10px;font-size:11px;font-weight:700;gap:4px;"><i class="fas fa-check"></i> Ship</button>` : ''}
                </div>
            </td>
        </tr>`;
    }).join('');
}

function viewFinishedGoodDetails(batchId) {
    const batch = (AppState.productions || []).find(p => p.batchId === batchId);
    if (!batch) return;
    const jobOrderId = batch.jobOrderId || batch.orderRef || '&mdash;';
    const jo = (AppState.jobOrders || []).find(j => j.id === batch.jobOrderId || j.jobId === batch.jobOrderId);
    const rows = [
        ['Batch ID', batch.batchId || '&mdash;'],
        ['Job Order ID', jobOrderId],
        ['Client', batch.clientName || jo?.clientName || '&mdash;'],
        ['Garment Type', batch.garmentType || '&mdash;'],
        ['Quantity', `<strong>${batch.quantity || 0}</strong> pcs`],
        ['QC Status', `<span style="background:#DCFCE7;color:#16A34A;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:700;">Passed</span>`],
        ['Inspector', batch.assignedInspector || '&mdash;'],
        ['Completion Date', batch.completionDate || batch.completedDate || batch.inspectionDate || '&mdash;'],
        ['Shipped', batch.shipped ? `<span style="color:#16A34A;font-weight:700;">Yes</span> <span style="color:#9CA3AF;font-size:12px;">${batch.shippedDate || ''}</span>` : '<span style="color:#2563EB;font-weight:700;">No — Ready to Ship</span>']
    ].map(([k, v]) => `<tr><td style="padding:9px 12px;color:#9CA3AF;font-size:13px;width:40%;">${k}</td><td style="padding:9px 12px;font-size:13px;">${v}</td></tr>`).join('');
    const modal = createModal('Finished Goods Details', `<div style="padding:1rem;min-width:360px;"><table style="width:100%;border-collapse:collapse;">${rows}</table><div style="margin-top:1.2rem;text-align:right;"><button onclick="closeModal()" style="padding:8px 24px;background:#1A2332;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-family:inherit;font-size:13px;">Close</button></div></div>`);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function markBatchShipped(batchId, jobOrderId) {
    const batch = (AppState.productions || []).find(p => p.batchId === batchId);
    if (!batch) return;
    if (batch.shipped) { showMessage('Info', 'This batch is already marked as shipped.', 'info'); return; }
    batch.shipped = true;
    batch.shippedDate = new Date().toISOString().split('T')[0];
    syncNow('productions').then(() => {
        renderFinishedGoodsTable();
        renderFinishedGoodsStats();
        showMessage('Success', `Batch ${batchId} marked as shipped.`, 'success');
    });
}

// ── REJECTED ITEMS ────────────────────────────────────────────────────────
function renderRejectedStats() {}

function renderRejectedItemsTable() {}

function viewRejectionDetails() {
    showMessage('Unavailable', 'Rejected item tracking has been removed from inventory.', 'info');
}

function markRejectionReworked() {
    showMessage('Unavailable', 'Rejected item tracking has been removed from inventory.', 'info');
}

function openReportRejectionModal() {
    showMessage('Unavailable', 'Rejected item tracking has been removed from inventory.', 'info');
}

function rejAutoFillFromOrder() {}

async function submitRejectionReport() {
    showMessage('Unavailable', 'Rejected item tracking has been removed from inventory.', 'info');
}

// ── ADD MATERIAL ──────────────────────────────────────────────────────────
function openAddMaterialModal() {
    const modal = createModal('Add Material to Inventory', `<div style="padding:1rem;width:min(100%,720px);max-width:100%;box-sizing:border-box;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Material Name <span style="color:#DC2626;">*</span></label><input type="text" id="newMat-name" placeholder="e.g. Cotton Fabric - Navy" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Category <span style="color:#DC2626;">*</span></label><select id="newMat-category" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;"><option value="">Select category</option><option value="Fabric">Fabric</option><option value="Thread">Thread</option><option value="Button">Button</option><option value="Zipper">Zipper</option><option value="Fastener">Fastener</option><option value="Accessory">Accessory</option><option value="Embellishment">Embellishment</option><option value="Yarn">Yarn</option></select></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Color</label><input type="text" id="newMat-color" placeholder="e.g. Navy Blue" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Unit <span style="color:#DC2626;">*</span></label><select id="newMat-unit" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;"><option value="meters">Meters</option><option value="yards">Yards</option><option value="pcs">Pcs</option><option value="rolls">Rolls</option><option value="skeins">Skeins</option><option value="kg">Kg</option></select></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Initial Quantity <span style="color:#DC2626;">*</span></label><input type="number" id="newMat-qty" min="0" placeholder="0" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Reorder Level <span style="color:#DC2626;">*</span></label><input type="number" id="newMat-reorder" min="0" placeholder="10" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Unit Price (&#x20B1;) <span style="color:#DC2626;">*</span></label><input type="number" id="newMat-price" min="0" step="0.01" placeholder="0.00" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
            <div><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Supplier</label><input type="text" id="newMat-supplier" placeholder="Supplier name" style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box;"></div>
        </div>
        <div style="margin-top:14px;"><label style="display:block;font-size:12px;font-weight:700;color:#576F72;margin-bottom:6px;">Notes</label><textarea id="newMat-notes" rows="3" placeholder="Additional notes..." style="width:100%;padding:9px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-family:inherit;resize:vertical;box-sizing:border-box;min-height:92px;"></textarea></div>
    </div>`);
    const modalContent = modal.querySelector('.modal-content');
    const modalBody = modal.querySelector('.modal-body');
    const modalFooter = modal.querySelector('.modal-footer');
    if (modalContent) {
        modalContent.style.maxWidth = '760px';
        modalContent.style.width = 'min(760px, calc(100vw - 48px))';
    }
    if (modalBody) {
        modalBody.style.paddingBottom = '1rem';
    }
    if (modalFooter) {
        modalFooter.innerHTML = `
            <div class="modal-action-group">
                <button onclick="closeModal()" style="padding:10px 22px;background:white;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;color:#576F72;">Cancel</button>
                <button onclick="submitAddMaterial()" style="padding:10px 28px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;">Add Material</button>
            </div>
        `;
        modalFooter.classList.add('has-actions');
    }
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function submitAddMaterial() {
    const name = document.getElementById('newMat-name')?.value?.trim();
    const category = document.getElementById('newMat-category')?.value;
    const color = document.getElementById('newMat-color')?.value?.trim() || '';
    const unit = document.getElementById('newMat-unit')?.value || 'pcs';
    const qty = parseFloat(document.getElementById('newMat-qty')?.value) || 0;
    const reorder = parseFloat(document.getElementById('newMat-reorder')?.value) || 10;
    const price = parseFloat(document.getElementById('newMat-price')?.value) || 0;
    const supplier = document.getElementById('newMat-supplier')?.value?.trim() || '';
    const notes = document.getElementById('newMat-notes')?.value?.trim() || '';
    if (!name || !category) { showMessage('Required', 'Please fill in Material Name and Category.', 'warning'); return; }
    if (!AppState.inventoryManagementItems) AppState.inventoryManagementItems = [];
    const sku = 'MAT-' + name.toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '').substring(0, 12) + '-' + Date.now().toString().slice(-4);
    const newItemId = 'inv-' + Date.now();
    const newItem = {
        id: newItemId, itemId: newItemId, sku, name, category, color, unit,
        quantity: qty, reorderLevel: reorder, minStock: reorder,
        unitPrice: price, supplier, notes,
        addedDate: new Date().toISOString().split('T')[0],  // YYYY-MM-DD for MySQL
        addedBy: AppState.currentUser?.username || AppState.currentUser?.email || 'Admin',
        status: qty > reorder ? 'available' : qty > 0 ? 'low' : 'out',
    };
    try {
        await saveItem('inventoryManagement', newItem);
        AppState.inventoryManagementItems.push(newItem);
        const logEntry = logInventoryActivity({ action: 'Initial Stock', material: name, sku, type: 'Added', quantity: qty, unit, notes: notes || 'Initial stock entry', jobOrderId: '', user: newItem.addedBy });
        if (logEntry) { try { await saveItem('inventoryDeductionHistory', logEntry); } catch (_) {} }
        closeModal();
        renderMaterialsTable();
        showMessage('Success', `Material "${name}" added to inventory.`, 'success');
    } catch (e) {
        showMessage('Error', 'Failed to save: ' + e.message, 'error');
    }
}

// ── HISTORY & LOGGING ─────────────────────────────────────────────────────
function logInventoryActivity(entry) {
    if (!AppState.inventoryDeductionHistory) AppState.inventoryDeductionHistory = [];
    const logId = 'LOG-' + Date.now();
    const newEntry = {
        id:        logId,
        logId:     logId,
        timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
        action: entry.action || 'Unknown',
        material: entry.material || '&mdash;',
        sku: entry.sku || '',
        type: entry.type || '&mdash;',
        quantity: entry.quantity || 0,
        unit: entry.unit || 'pcs',
        notes: entry.notes || '',
        jobOrderId: entry.jobOrderId || '',
        user: entry.user || AppState.currentUser?.username || 'System'
    };
    AppState.inventoryDeductionHistory.push(newEntry);
    return newEntry;
}

function viewMaterialHistory(sku, name) {
    const history = (AppState.inventoryDeductionHistory || [])
        .filter(h => (h.material || '') === name || (h.sku || '') === sku)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const rows = history.length === 0
        ? `<tr><td colspan="5" style="padding:2rem;text-align:center;color:#9CA3AF;">No history recorded for this material yet.</td></tr>`
        : history.map(h => {
            const typeBg = h.type === 'Added' ? '#DCFCE7' : h.type === 'Rejected' ? '#FEE2E2' : h.type === 'Production Use' ? '#ede9fe' : '#FEF9C3';
            const typeColor = h.type === 'Added' ? '#16A34A' : h.type === 'Rejected' ? '#DC2626' : h.type === 'Production Use' ? '#5b21b6' : '#854D0E';
            return `<tr onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
                <td>${h.dateTime || (h.timestamp ? (() => { try { return new Date(h.timestamp).toLocaleString('en-PH', {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}); } catch(e) { return h.timestamp; } })() : '&mdash;')}</td>
                <td style="color:#1A2332;">${h.action || '&mdash;'}</td>
                <td><span class="inv-hist-type-badge" style="background:${typeBg};color:${typeColor};">${h.type || '&mdash;'}</span></td>
                <td style="font-weight:600;text-align:right;">${h.quantity} ${h.unit || ''}</td>
                <td style="white-space:normal;word-break:break-word;">${h.notes || '&mdash;'}</td>
            </tr>`;
        }).join('');
    const modal = createModal(`History: ${name}`, `<div class="inv-history-modal-inner"><div class="inv-history-table-wrap" style="max-height:420px;"><table><colgroup><col style="width:20%"/><col style="width:20%"/><col style="width:13%"/><col style="width:13%"/><col/></colgroup><thead><tr><th>Date & Time</th><th>Action</th><th>Type</th><th style="text-align:right;">Quantity</th><th>Notes</th></tr></thead><tbody>${rows}</tbody></table></div><div style="margin-top:1rem;text-align:right;"><button onclick="closeModal()" style="padding:8px 24px;background:#1A2332;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-family:inherit;font-size:13px;">Close</button></div></div>`);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function openInventoryHistoryModal() {
    const materialNames = [...new Set((AppState.inventoryManagementItems || []).map(i => i.name).filter(Boolean))];
    const matOptions = materialNames.map(n => `<option value="${n}">${n}</option>`).join('');
    const modal = createModal('Overall Inventory History', `<div class="inv-history-modal-inner">
        <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:9px 13px;margin-bottom:12px;display:flex;align-items:center;gap:8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <span style="color:#1D4ED8;font-size:12px;font-weight:600;">All material additions, deductions, and activity across your inventory.</span>
        </div>
        <div class="inv-history-filters">
            <select id="histModal-mat" onchange="renderHistoryModalTable()"><option value="">All Materials</option>${matOptions}</select>
            <select id="histModal-action" onchange="renderHistoryModalTable()"><option value="">All Actions</option><option value="Added">Added</option><option value="Used">Used</option><option value="Production Use">Production Use</option><option value="Rejected">Rejected</option><option value="Initial Stock">Initial Stock</option><option value="Rework">Rework</option><option value="Damaged / Waste">Damaged / Waste</option><option value="Sample / Testing">Sample / Testing</option></select>
            <input type="date" id="histModal-dateFrom" onchange="renderHistoryModalTable()" placeholder="From">
            <input type="date" id="histModal-dateTo" onchange="renderHistoryModalTable()" placeholder="To">
        </div>
        <div class="inv-history-table-wrap">
            <table>
                <colgroup>
                    <col/><col/><col/><col/><col/><col/><col/>
                </colgroup>
                <thead><tr>
                    <th>Date & Time</th>
                    <th>Material</th>
                    <th>Action</th>
                    <th>Type</th>
                    <th style="text-align:right;">Qty</th>
                    <th>Notes</th>
                    <th>User</th>
                </tr></thead>
                <tbody id="histModalBody"></tbody>
            </table>
        </div>
        <div style="margin-top:1rem;text-align:right;"><button onclick="closeModal()" style="padding:8px 24px;background:#1A2332;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-family:inherit;font-size:13px;">Close</button></div>
    </div>`);
    // Widen the modal-content so the table fits without scrolling
    const modalContent = modal.querySelector('.modal-content');
    if (modalContent) modalContent.classList.add('modal-history');
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
    setTimeout(() => renderHistoryModalTable(), 50);
}

function renderHistoryModalTable() {
    const tbody = document.getElementById('histModalBody');
    if (!tbody) return;
    const matF = document.getElementById('histModal-mat')?.value || '';
    const actionF = document.getElementById('histModal-action')?.value || '';
    const dateFrom = document.getElementById('histModal-dateFrom')?.value || '';
    const dateTo = document.getElementById('histModal-dateTo')?.value || '';
    let history = [...(AppState.inventoryDeductionHistory || [])];
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    if (matF) history = history.filter(h => h.material === matF);
    if (actionF) history = history.filter(h => (h.action || '').toLowerCase().includes(actionF.toLowerCase()) || (h.type || '') === actionF);
    if (dateFrom) history = history.filter(h => new Date(h.timestamp) >= new Date(dateFrom));
    if (dateTo) history = history.filter(h => new Date(h.timestamp) <= new Date(dateTo + 'T23:59:59'));
    if (history.length === 0) { tbody.innerHTML = '<tr><td colspan="7" style="padding:2rem;text-align:center;color:#9CA3AF;">No history records found.</td></tr>'; return; }
    const typeBgMap = { 'Added': '#DCFCE7', 'Rejected': '#FEE2E2', 'Used': '#FEF9C3', 'Production Use': '#ede9fe' };
    const typeColorMap = { 'Added': '#16A34A', 'Rejected': '#DC2626', 'Used': '#854D0E', 'Production Use': '#5b21b6' };
    tbody.innerHTML = history.map(h => {
        const typeBg = typeBgMap[h.type] || '#F3F4F6';
        const typeColor = typeColorMap[h.type] || '#374151';
        // Format date more compactly: "MM/DD/YY HH:MM" style
        let dateStr = h.dateTime || (h.timestamp ? new Date(h.timestamp).toLocaleString('en-PH', { month: '2-digit', day: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '&mdash;');
        return `<tr onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
            <td>${dateStr}</td>
            <td style="font-weight:600;color:#1A2332;">${h.material || '&mdash;'}</td>
            <td>${h.action || '&mdash;'}</td>
            <td><span class="inv-hist-type-badge" style="background:${typeBg};color:${typeColor};">${h.type || '&mdash;'}</span></td>
            <td style="font-weight:600;text-align:right;">${h.quantity} ${h.unit || ''}</td>
            <td>${h.notes || '&mdash;'}</td>
            <td>${h.user || '&mdash;'}</td>
        </tr>`;
    }).join('');
}

function exportInventoryCSV() {
    const items = AppState.inventoryManagementItems || [];
    if (items.length === 0) { showMessage('Export', 'No materials to export.', 'info'); return; }
    const headers = ['Material Name', 'Category', 'Color', 'Current Stock', 'Unit', 'Reorder Level', 'Status', 'Unit Price', 'Total Value', 'Supplier', 'Added Date'];
    const rows = items.map(i => {
        const qty = i.quantity || 0;
        const reorder = i.reorderLevel || i.minStock || 10;
        const status = qty === 0 ? 'Out of Stock' : qty <= reorder ? 'Low Stock' : 'Available';
        return [i.name, i.category, i.color, qty, i.unit, reorder, status, i.unitPrice || 0, (qty * (i.unitPrice || 0)).toFixed(2), i.supplier || '', i.addedDate || ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'inventory_export_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click(); URL.revokeObjectURL(url);
    showMessage('Success', `Exported ${items.length} materials to CSV.`, 'success');
}



function getStandardPrice(materialName) {
    const priceMap = {
        'Fabric - Cotton': 250,
        'Fabric - Silk': 400,
        'Fabric - Wool': 350,
        'Fabric - Blend': 280,
        'Lining Fabric': 150,
        'Lace Fabric': 320,
        'Interfacing': 120,
        'Thread': 50,
        'Embroidery Thread': 60,
        'Buttons': 25,
        'Zipper': 40,
        'Snaps': 30,
        'Hook & Eye': 35,
        'Rivets': 20,
        'Elastic': 100,
        'Collar Stay': 45,
        'Label/Tag': 15,
        'Bias Tape': 80,
        'Ribbing': 130,
        'Piping': 110,
        'Shoulder Pads': 60,
        'Padding/Filling': 90,
        'Yarn - Acrylic': 85,
        'Yarn - Wool': 150,
        'Embroidery Materials': 40,
        'Screen Print Materials': 70,
        'Beads/Sequins': 55,
        'Rhinestones': 75
    };
    return priceMap[materialName] || 100;
}

function openAddInventoryModal(categoryFilter) {
    // Material types map with their categories and units
    const materialTypes = [
        // Fabric Types
        { name: 'Fabric - Cotton', category: 'Fabric', unit: 'yards' },
        { name: 'Fabric - Silk', category: 'Fabric', unit: 'yards' },
        { name: 'Fabric - Wool', category: 'Fabric', unit: 'yards' },
        { name: 'Fabric - Blend', category: 'Fabric', unit: 'yards' },
        { name: 'Lining Fabric', category: 'Fabric', unit: 'yards' },
        { name: 'Lace Fabric', category: 'Fabric', unit: 'yards' },
        { name: 'Interfacing', category: 'Fabric', unit: 'yards' },

        // Thread & Fasteners
        { name: 'Thread', category: 'Thread', unit: 'pieces' },
        { name: 'Embroidery Thread', category: 'Thread', unit: 'pieces' },
        { name: 'Buttons', category: 'Button', unit: 'pieces' },
        { name: 'Zipper', category: 'Zipper', unit: 'pieces' },
        { name: 'Snaps', category: 'Fastener', unit: 'pieces' },
        { name: 'Hook & Eye', category: 'Fastener', unit: 'pieces' },
        { name: 'Rivets', category: 'Fastener', unit: 'pieces' },

        // Accessories & Trim
        { name: 'Elastic', category: 'Accessory', unit: 'yards' },
        { name: 'Collar Stay', category: 'Accessory', unit: 'pieces' },
        { name: 'Label/Tag', category: 'Accessory', unit: 'pieces' },
        { name: 'Bias Tape', category: 'Accessory', unit: 'yards' },
        { name: 'Ribbing', category: 'Accessory', unit: 'yards' },
        { name: 'Piping', category: 'Accessory', unit: 'yards' },
        { name: 'Shoulder Pads', category: 'Accessory', unit: 'pieces' },
        { name: 'Padding/Filling', category: 'Accessory', unit: 'pieces' },

        // Knit / Sweater supplies
        { name: 'Yarn - Acrylic', category: 'Yarn', unit: 'skeins' },
        { name: 'Yarn - Wool', category: 'Yarn', unit: 'skeins' },

        // Embellishments
        { name: 'Embroidery Materials', category: 'Embellishment', unit: 'pieces' },
        { name: 'Screen Print Materials', category: 'Embellishment', unit: 'pieces' },
        { name: 'Beads/Sequins', category: 'Embellishment', unit: 'pieces' },
        { name: 'Rhinestones', category: 'Embellishment', unit: 'pieces' }
    ];
    // categorize for filtering - accessories should be the obvious accessory/fastener categories;
    // other categories like Thread, Yarn, Embellishment will be treated as 'Other'
    const accessoriesCats = ['Accessory', 'Button', 'Zipper', 'Fastener'];
    let filteredMaterials = materialTypes;
    let modalTitle = 'Add Inventory Item';
    if (categoryFilter === 'fabric') {
        filteredMaterials = materialTypes.filter(m => m.category === 'Fabric');
        modalTitle = 'Add Fabric';
    } else if (categoryFilter === 'accessory') {
        filteredMaterials = materialTypes.filter(m => accessoriesCats.includes(m.category));
        modalTitle = 'Add Accessory';
    } else if (categoryFilter === 'other') {
        filteredMaterials = materialTypes.filter(m => m.category !== 'Fabric' && !accessoriesCats.includes(m.category));
        modalTitle = 'Add Other Item';
    }

    // Always provide a custom option specific to the category so user can enter free-form items
    const customMat = { name: '__CUSTOM__', category: (categoryFilter === 'fabric' ? 'Fabric' : categoryFilter === 'accessory' ? 'Accessory' : 'Other'), unit: (categoryFilter === 'fabric' ? 'yards' : 'pieces') };
    // append as last option
    filteredMaterials = filteredMaterials.concat([customMat]);

    const modal = createModal(modalTitle, `
        <form id="addInventoryForm" class="order-form">
            <div class="form-row">
                <div class="form-group">
                    <label>Material Type *</label>
                    <select id="materialType" required onchange="updateUnitAndQuantityLabel()">
                        <option value="">-- Select Material Type --</option>
                        ${filteredMaterials.map(mat => `<option value='${JSON.stringify(mat)}'>${mat.name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                    <div class="form-group">
                        <label>SKU *</label>
                        <input type="text" id="sku" placeholder="e.g., FAB-001" required>
                    </div>
                    <div class="form-group">
                        <label>Item Name *</label>
                        <input type="text" id="itemName" placeholder="e.g., Cotton Fabric - White" required>
                </div>
                <div id="colorContainer" class="form-group">
                    <label>Color (optional)</label>
                    <div style="display:flex;gap:0.5rem;align-items:center;">
                        <select id="colorSelect" onchange="updateColorPreview()" style="flex:1;">
                            <option value="">-- None --</option>
                            <option value="#FFFFFF">White</option>
                            <option value="#000000">Black</option>
                            <option value="#1A1A1A">Charcoal</option>
                            <option value="#2C3E50">Navy</option>
                            <option value="#34495E">Dark Gray</option>
                            <option value="#7F8C8D">Gray</option>
                            <option value="#D3D3D3">Light Gray</option>
                            <option value="#8B7355">Tan/Beige</option>
                            <option value="#DAA520">Khaki</option>
                            <option value="#A0826D">Brown</option>
                            <option value="#922B3E">Burgundy</option>
                            <option value="#C41E3A">Red</option>
                            <option value="#FF69B4">Hot Pink</option>
                            <option value="#FFB6C1">Light Pink</option>
                            <option value="#4B0082">Indigo</option>
                            <option value="#1E90FF">Royal Blue</option>
                            <option value="#4169E1">Cornflower Blue</option>
                            <option value="#00BFFF">Sky Blue</option>
                            <option value="#20B2AA">Teal</option>
                            <option value="#228B22">Forest Green</option>
                            <option value="#008000">Green</option>
                            <option value="#7CFC00">Lime Green</option>
                            <option value="#FFFF00">Yellow</option>
                            <option value="#FFA500">Orange</option>
                            <option value="#8B4513">Saddle Brown</option>
                            <option value="#808000">Olive</option>
                            <option value="#800080">Purple</option>
                            <option value="#DDA0DD">Plum</option>
                        </select>
                        <div id="colorPreview" style="width:34px;height:24px;border:1px solid #E0E0E0;border-radius:4px;background:transparent;"></div>
                    </div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Category *</label>
                    <input type="text" id="category" readonly style="background:#f5f5f5;cursor:not-allowed;">
                </div>
                <div class="form-group">
                    <label id="unitLabel">Unit *</label>
                    <input type="text" id="unit" readonly style="background:#f5f5f5;cursor:not-allowed;">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label id="quantityLabel">Quantity *</label>
                    <input type="number" id="itemQuantity" min="0" step="0.01" required placeholder="Enter quantity">
                </div>
                <div class="form-group">
                    <label id="unitPriceLabel">Unit Price (₱) *</label>
                    <input type="number" id="unitPrice" min="0" step="0.01" placeholder="Enter unit price" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Add Item</button>
            </div>
        </form>
    `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    document.getElementById('addInventoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Adding item...');
        try {
            // Parse material and color, generate deterministic sku and name
            const materialValue = document.getElementById('materialType')?.value || '';
            let parsedMaterial = null;
            try { parsedMaterial = JSON.parse(materialValue); } catch (e) { parsedMaterial = { name: 'Material' }; }
            const colorVal = document.getElementById('colorSelect')?.value || '';
            const colorText = document.getElementById('colorSelect')?.selectedOptions?.[0]?.textContent || '';
            let generatedSku = generateSkuForMaterial(parsedMaterial, colorVal);
            let generatedName = generateItemName(parsedMaterial, colorText);

            // If custom material chosen, use user-provided SKU/Name instead (allow fallback to generated if left blank)
            if (parsedMaterial && parsedMaterial.name === '__CUSTOM__') {
                const userSku = (document.getElementById('sku')?.value || '').trim();
                const userName = (document.getElementById('itemName')?.value || '').trim();
                if (userSku) generatedSku = userSku;
                if (userName) generatedName = userName;
            }

            const newItem = {
                sku: generatedSku,
                name: generatedName,
                category: document.getElementById('category').value,
                quantity: parseFloat(document.getElementById('itemQuantity').value),
                unit: document.getElementById('unit').value,
                unitPrice: parseFloat(document.getElementById('unitPrice').value) || getStandardPrice(parsedMaterial.name),
                source: 'manual',
                color: colorVal || null,
                materialType: document.getElementById('materialType').value,
                addedDate: new Date().toISOString().split('T')[0],
                addedBy: AppState.currentUser.username
            };

            // If an item with same SKU exists, merge quantities instead of creating duplicate
            const existing = (AppState.inventoryManagementItems || []).find(i => i.sku === newItem.sku);
            if (existing) {
                existing.quantity = (existing.quantity || 0) + (newItem.quantity || 0);
                existing.unitPrice = newItem.unitPrice;
                await saveItem('inventoryManagement', existing);
                hideLoading();
                renderInventoryTabs();

                // Clear modals and show success
                document.getElementById('modalContainer').innerHTML = '';
                setTimeout(() => {
                    showMessage('Updated', 'Existing item ' + existing.sku + ' updated with new quantity', 'success');
                }, 150);
            } else {
                AppState.inventoryManagementItems.push(newItem);
                await saveItem('inventoryManagement', newItem);
                hideLoading();
                renderInventoryTabs();

                // Clear modals and show success
                document.getElementById('modalContainer').innerHTML = '';
                setTimeout(() => {
                    showMessage('Success', 'Item ' + newItem.sku + ' added successfully!', 'success');
                }, 150);
            }
        } catch (err) {
            hideLoading();
            showMessage('Error', 'Failed to add item: ' + (err.message || err), 'error');
        }
    });
}

// Update unit field and quantity label based on selected material
function updateUnitAndQuantityLabel() {
    const materialValue = document.getElementById('materialType').value;

    if (!materialValue) {
        document.getElementById('category').value = '';
        document.getElementById('unit').value = '';
        document.getElementById('unitPrice').value = '';
        document.getElementById('unitPriceLabel').textContent = 'Unit Price *';
        document.getElementById('quantityLabel').textContent = 'Quantity *';
        return;
    }

    try {
        const material = JSON.parse(materialValue);
        document.getElementById('category').value = material.category;
        document.getElementById('unit').value = material.unit;

        const skuInput = document.getElementById('sku');
        const nameInput = document.getElementById('itemName');
        const colorContainer = document.getElementById('colorContainer');

        // If user selected the Custom option (name === '__CUSTOM__'), allow editing SKU and Name
        if (material.name === '__CUSTOM__') {
            if (skuInput) {
                skuInput.removeAttribute('readonly');
                skuInput.style.background = '#fff';
            }
            if (nameInput) {
                nameInput.removeAttribute('readonly');
                nameInput.style.background = '#fff';
            }

            // Show color picker (available for fabrics, accessories, and other items)
            if (colorContainer) colorContainer.style.display = 'block';

            // Clear unit price default so user can enter custom price
            document.getElementById('unitPrice').value = '';
            document.getElementById('unitPriceLabel').textContent = `Unit Price (₱ per ${material.unit}) *`;

            // Adjust quantity label
            if (material.unit === 'yards' || material.unit === 'meters') {
                document.getElementById('quantityLabel').textContent = `${material.unit.charAt(0).toUpperCase() + material.unit.slice(1)} Needed *`;
            } else {
                document.getElementById('quantityLabel').textContent = 'Quantity (pieces) *';
            }
        } else {
            // Non-custom selection: make SKU/Name read-only and auto-generate if empty
            if (skuInput) {
                skuInput.setAttribute('readonly', 'readonly');
                skuInput.style.background = '#f5f5f5';
            }
            if (nameInput) {
                nameInput.setAttribute('readonly', 'readonly');
                nameInput.style.background = '#f5f5f5';
            }

            // Format the unit price display with the unit and set numeric value so user can edit
            const price = getStandardPrice(material.name);
            document.getElementById('unitPrice').value = price.toFixed(2);
            document.getElementById('unitPriceLabel').textContent = `Unit Price (₱ per ${material.unit}) *`;

            // Update label based on unit
            if (material.unit === 'yards' || material.unit === 'meters') {
                document.getElementById('quantityLabel').textContent = `${material.unit.charAt(0).toUpperCase() + material.unit.slice(1)} Needed *`;
            } else {
                document.getElementById('quantityLabel').textContent = 'Quantity (pieces) *';
            }

            // Auto-generate SKU and Item Name if empty
            try {
                const colorVal = document.getElementById('colorSelect')?.value || '';
                const colorText = document.getElementById('colorSelect')?.selectedOptions?.[0]?.textContent || '';
                if (skuInput && !skuInput.value) skuInput.value = generateSkuForMaterial(material, colorVal);
                if (nameInput && !nameInput.value) nameInput.value = generateItemName(material, colorText);
            } catch (e) {
                console.warn('Auto-generate sku/name failed', e);
            }

            // Show color picker (available for fabrics, accessories, and other items)
            if (colorContainer) colorContainer.style.display = 'block';
        }
    } catch (e) {
        console.error('Error parsing material:', e);
    }
}

// Generate a compact SKU for a material: BASE-<6digits>
function generateSkuForMaterial(material, colorHex) {
    const namePart = (material && material.name ? material.name : 'MAT').toString().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const base = namePart.slice(0, 6) || 'MAT';
    const seed = `${namePart}|${(colorHex || '').toString().toUpperCase()}`;
    // djb2 hash
    let h = 5381;
    for (let i = 0; i < seed.length; i++) {
        h = ((h << 5) + h) + seed.charCodeAt(i);
        h = h & 0xFFFFFFFF;
    }
    const hex = (h >>> 0).toString(16).toUpperCase().slice(-4);
    return `${base}-${hex}`;
}

function generateItemName(material, colorText) {
    let nm = material && material.name ? material.name : 'Material';
    if (colorText && colorText !== '-- None --') nm += ' - ' + colorText;
    return nm;
}

// Update the small color preview box when user selects a color
function updateColorPreview() {
    const val = document.getElementById('colorSelect')?.value || '';
    const prev = document.getElementById('colorPreview');
    if (!prev) return;
    if (!val) {
        prev.style.background = 'transparent';
        prev.style.border = '1px solid #E0E0E0';
    } else {
        prev.style.background = val;
        prev.style.border = '1px solid #ccc';
    }
}

function renderInventoryTabs() {
    // Get all items
    const items = AppState.inventoryManagementItems || [];
    const accessoriesCats = ['Accessory', 'Button', 'Zipper', 'Fastener', 'Yarn'];

    // Categorize items
    const fabrics = items.filter(i => i.category === 'Fabric');
    const accessories = items.filter(i => accessoriesCats.includes(i.category));
    const otherItems = items.filter(i => i.category && !['Fabric'].concat(accessoriesCats).includes(i.category));
    const lowStockItems = items.filter(item => item.quantity <= (item.minStock || 10) && item.quantity > 0);
    const outOfStockItems = items.filter(item => item.quantity === 0);

    // Render Fabrics Tab
    const fabricsBody = document.getElementById('fabricsTabBody');
    if (fabricsBody) {
        if (fabrics.length === 0) {
            fabricsBody.innerHTML = '<tr><td colspan="7" style="padding:1.5rem;text-align:center;color:var(--text-muted);">No fabrics found</td></tr>';
        } else {
            fabricsBody.innerHTML = fabrics.map(item => renderInventoryRow(item, 'fabric')).join('');
        }
    }

    // Render Accessories Tab
    const accessoriesBody = document.getElementById('accessoriesTabBody');
    if (accessoriesBody) {
        if (accessories.length === 0) {
            accessoriesBody.innerHTML = '<tr><td colspan="8" style="padding:1.5rem;text-align:center;color:var(--text-muted);">No accessories found</td></tr>';
        } else {
            accessoriesBody.innerHTML = accessories.map(item => renderInventoryRow(item, 'accessory')).join('');
        }
    }

    // Render Other Items Tab
    const otherBody = document.getElementById('otherTabBody');
    if (otherBody) {
        if (otherItems.length === 0) {
            otherBody.innerHTML = '<tr><td colspan="8" style="padding:1.5rem;text-align:center;color:var(--text-muted);">No other materials found</td></tr>';
        } else {
            otherBody.innerHTML = otherItems.map(item => renderInventoryRow(item, 'other')).join('');
        }
    }

    // Render Low Stock Tab
    const lowstockBody = document.getElementById('lowstockTabBody');
    if (lowstockBody) {
        const allLowStockItems = [...lowStockItems, ...outOfStockItems];
        if (allLowStockItems.length === 0) {
            lowstockBody.innerHTML = '<tr><td colspan="6" style="padding:1.5rem;text-align:center;color:var(--text-success);font-weight:600;">✓ All items in stock</td></tr>';
        } else {
            lowstockBody.innerHTML = allLowStockItems.map(item => {
                const status = item.quantity === 0 ? '🔴 Out of Stock' : '🟡 Low Stock';
                return `
                    <tr style="background:${item.quantity === 0 ? '#FFE8E8' : '#FFF9E6'};">
                        <td style="padding:0.75rem;">${item.sku}</td>
                        <td style="padding:0.75rem;">${item.name}</td>
                        <td style="padding:0.75rem;">${item.category}</td>
                        <td style="padding:0.75rem;text-align:right;font-weight:600;">${item.quantity} ${item.unit || ''}</td>
                        <td style="padding:0.75rem;text-align:center;">${status}</td>
                        <td style="padding:0.75rem;text-align:center;">
                            ${isAdminUser() ? `<button class="gt-btn-action gt-btn-edit" onclick="editItem('${item.sku}')" title="Restock"><i class="fas fa-pen-to-square"></i></button>` : '—'}
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }

    // Render Usage History Tab
    renderHistoryTab();

    // Render Finished Garments Tab
    renderFinishedGarmentsTab();

    // Render Leftover Items Tab
    renderLeftoverItemsTab();

    // Update statistics in one pass (optimized batching)
    updateInventoryStatistics();
}

function renderInventoryRow(item, type) {
    const totalValue = ((item.quantity || 0) * (item.unitPrice || 0)).toFixed(2);
    const status = getInventoryStatus(item);
    const statusColor = status.includes('Out') ? '#FFE8E8' : status.includes('Low') ? '#FFF9E6' : 'transparent';

    if (type === 'fabric') {
        return `
            <tr style="background:${statusColor};">
                <td style="padding:0.75rem;">${item.sku}</td>
                <td style="padding:0.75rem;">${item.name}</td>
                <td style="padding:0.75rem;text-align:right;">${(item.quantity || 0).toFixed(2)}</td>
                <td style="padding:0.75rem;">${item.unit || 'yards'}</td>
                <td style="padding:0.75rem;text-align:right;">₱${(item.unitPrice || 0).toFixed(2)}</td>
                <td style="padding:0.75rem;text-align:right;">₱${totalValue}</td>
                <td style="padding:0.75rem;text-align:center;font-size:0.8rem;font-weight:600;">${status}</td>
                <td style="padding:0.75rem;text-align:center;">
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-edit" onclick="editItem('${item.sku}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteInventoryItem('${item.sku}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
    } else if (type === 'accessory') {
        return `
            <tr style="background:${statusColor};">
                <td style="padding:0.75rem;">${item.sku}</td>
                <td style="padding:0.75rem;">${item.name}</td>
                <td style="padding:0.75rem;text-align:right;">${item.quantity || 0}</td>
                <td style="padding:0.75rem;">${item.category}</td>
                <td style="padding:0.75rem;text-align:right;">₱${(item.unitPrice || 0).toFixed(2)}</td>
                <td style="padding:0.75rem;text-align:right;">₱${totalValue}</td>
                <td style="padding:0.75rem;text-align:center;font-size:0.8rem;font-weight:600;">${status}</td>
                <td style="padding:0.75rem;text-align:center;">
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-edit" onclick="editItem('${item.sku}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteInventoryItem('${item.sku}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
    } else {
        return `
            <tr style="background:${statusColor};">
                <td style="padding:0.75rem;">${item.sku}</td>
                <td style="padding:0.75rem;">${item.name}</td>
                <td style="padding:0.75rem;text-align:right;">${item.quantity || 0}</td>
                <td style="padding:0.75rem;">${item.category}</td>
                <td style="padding:0.75rem;text-align:right;">₱${(item.unitPrice || 0).toFixed(2)}</td>
                <td style="padding:0.75rem;text-align:right;">₱${totalValue}</td>
                <td style="padding:0.75rem;text-align:center;font-size:0.8rem;font-weight:600;">${status}</td>
                <td style="padding:0.75rem;text-align:center;">
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-edit" onclick="editItem('${item.sku}')" title="Edit"><i class="fas fa-pen-to-square"></i></button>` : ''}
                    ${isAdminUser() ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteInventoryItem('${item.sku}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
    }
}

function switchInventoryTab(tabName) {
    // Hide all tabs and remove active class
    document.querySelectorAll('.inventory-tab-content').forEach(tab => {
        tab.classList.remove('active');
        tab.style.display = 'none';
    });

    // Update button styles
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.getAttribute('data-tab') === tabName) {
            btn.style.background = 'linear-gradient(135deg, #D4AF37, #B8941E)';
            btn.style.color = 'white';
            btn.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
        } else {
            btn.style.background = '#F0EBE3';
            btn.style.color = '#2C3639';
            btn.style.boxShadow = '0 2px 8px rgba(44, 54, 57, 0.06)';
        }
    });

    // Show selected tab with animation
    const tabElement = document.getElementById(tabName + 'Tab');
    if (tabElement) {
        tabElement.classList.add('active');
        tabElement.style.display = 'block';
    }

    // Render tab content based on selected tab
    if (tabName === 'failed') {
        renderFailedTab();
    } else if (tabName === 'finished') {
        renderFinishedGarmentsTab();
    } else if (tabName === 'leftover') {
        renderLeftoverItemsTab();
    }

    // Save tab state
    localStorage.setItem('lastTab_inventory', tabName);
}

function filterInventoryTab(tabName) {
    // Map known inventory tab names to their search input IDs (handles irregular plurals)
    const inventorySearchIds = {
        fabrics: 'fabricSearch',
        accessories: 'accessorySearch',
        other: 'otherSearch',
        lowstock: 'lowstockSearch'
    };

    let searchValue = '';
    const mappedId = inventorySearchIds[tabName];
    if (mappedId && document.getElementById(mappedId)) {
        searchValue = (document.getElementById(mappedId).value || '').toLowerCase();
    } else {
        // Fallbacks: try plural form, then naive singular form
        const tryIds = [tabName + 'Search'];
        if (tabName.endsWith('s')) tryIds.push(tabName.slice(0, -1) + 'Search');
        for (const id of tryIds) {
            const el = document.getElementById(id);
            if (el) { searchValue = (el.value || '').toLowerCase(); break; }
        }
    }
    const bodyId = tabName + 'TabBody';
    const bodyElement = document.getElementById(bodyId);

    if (!bodyElement) return;

    // Get all rows
    const rows = bodyElement.querySelectorAll('tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchValue) ? '' : 'none';
    });
}

function getInventoryStatus(item) {
    if (item.quantity === 0) return '🔴 Out of Stock';
    if (item.quantity <= (item.minStock || 10)) return '🟡 Low Stock';
    return '✓ In Stock';
}

function renderHistoryTab() {
    const historyContainer = document.getElementById('historyContainer');
    if (!historyContainer) return;

    const history = AppState.inventoryDeductionHistory || [];

    if (history.length === 0) {
        historyContainer.innerHTML = `
            <div style="padding:2rem;text-align:center;color:var(--text-muted);">
                <p style="font-size:1.1rem;margin-bottom:0.5rem;">📭 No deduction history yet</p>
                <p>Inventory deductions will appear here when production batches are created.</p>
            </div>
        `;
        return;
    }

    // Read search query and normalize
    const q = (document.getElementById('historySearch')?.value || '').trim().toLowerCase();

    // Sort by timestamp (newest first)
    let sortedHistory = [...history].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // If there's a search query, filter records by batchId, orderId, customerName, garmentType, timestamp or any deducted item name
    if (q) {
        sortedHistory = sortedHistory.filter(record => {
            const fields = [record.batchId, record.orderId, record.customerName, record.garmentType, record.timestamp].filter(Boolean).map(x => String(x).toLowerCase()).join(' ');
            if (fields.includes(q)) return true;
            const items = (record.deductedItems || []).map(i => (i.itemName || '') + ' ' + (i.sku || '')).join(' ').toLowerCase();
            if (items.includes(q)) return true;
            return false;
        });
    }

    historyContainer.innerHTML = sortedHistory.map((record, idx) => {
        const items = record.deductedItems || [];
        const _rawTs = record.timestamp || record.createdAt || record.deductionDate || '';
        const timestamp = _rawTs ? (() => { try { return new Date(_rawTs).toLocaleString('en-PH', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }); } catch(e) { return _rawTs; } })() : 'Unknown Date';
        const timestampForDelete = (record.timestamp || record.deductionDate || record.id || '').replace(/'/g, "\\'");

        return `
            <div style="border:1px solid var(--border);border-radius:6px;padding:1rem;margin-bottom:1rem;background:white;">
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:0.75rem;">
                    <div>
                        <h4 style="margin:0;color:var(--navy-dark);">Batch: ${record.batchId || 'N/A'}</h4>
                        <p style="margin:0.25rem 0;color:var(--text-muted);font-size:0.85rem;">
                            <strong>Order:</strong> ${record.orderId || 'N/A'} | <strong>Customer:</strong> ${record.customerName || 'N/A'}
                        </p>
                        <p style="margin:0.25rem 0;color:var(--text-muted);font-size:0.85rem;">
                            <strong>Date:</strong> ${timestamp}
                        </p>
                    </div>
                    <div style="text-align:right;">
                        <span style="background:var(--gold-primary);color:white;padding:0.3rem 0.8rem;border-radius:4px;font-size:0.85rem;font-weight:600;">${record.garmentType || 'N/A'} × ${record.quantity || 0} pcs</span>
                        <div style="margin-top:0.5rem;">
                            <button class="btn btn-danger" style="padding:0.35rem 0.6rem;font-size:0.8rem;" onclick="confirmDeleteDeduction('${timestampForDelete}')">Delete</button>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border);">
                    <h5 style="margin:0 0 0.5rem 0;color:var(--navy-dark);font-size:0.9rem;">Deducted Items:</h5>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0.75rem;">
                        ${items.map(item => `
                            <div style="background:#f9f9f9;padding:0.75rem;border-radius:4px;border-left:3px solid ${item.lowStock ? '#F39C12' : 'var(--gold-primary)'};">
                                <p style="margin:0;font-weight:600;color:var(--navy-dark);">📦 ${item.itemName || 'Unknown Item'}</p>
                                <p style="margin:0.25rem 0;color:var(--text-muted);font-size:0.85rem;">
                                    <strong>${(typeof item.quantity === 'number') ? item.quantity.toFixed(2) : item.quantity} ${item.unit || 'units'}</strong>
                                    ${item.lowStock ? ' <span style="color:#F39C12;font-weight:600;">(Low Stock Alert)</span>' : ''}
                                </p>
                                <p style="margin:0;color:var(--text-muted);font-size:0.85rem;">
                                    <small>Unit Price: ₱${(item.unitPrice || 0).toFixed(2)} &nbsp;|&nbsp; Total: <strong>₱${(item.totalPrice || 0).toFixed(2)}</strong></small>
                                </p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function confirmDeleteDeduction(identifier) {
    // Try to find record by timestamp, deductionDate, or id
    const record = (AppState.inventoryDeductionHistory || []).find(r =>
        r.timestamp === identifier ||
        r.deductionDate === identifier ||
        r.id === identifier
    );

    if (!record) {
        showMessage('Error', 'Deduction record not found', 'error');
        return;
    }

    const modal = createModal('Delete Deduction Record', `
        <div style="padding:1rem;text-align:center;">
            <p style="font-size:1rem;color:#c62828;margin-bottom:0.5rem;">🗑️ Delete deduction record?</p>
            <p style="color:var(--text-muted);margin-bottom:1rem;">Batch: <strong>${record.batchId || 'N/A'}</strong><br/>Order: <strong>${record.orderId || 'N/A'}</strong></p>
            <div style="display:flex;gap:0.5rem;justify-content:center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding:0.6rem 1rem;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteDeductionConfirmed('${(identifier || '').replace(/'/g, "\\'")}', '${(record.id || '').replace(/'/g, "\\'")}', '${(record.timestamp || '').replace(/'/g, "\\'")}', '${(record.deductionDate || '').replace(/'/g, "\\'")}' )" style="padding:0.6rem 1rem;background:#c62828;color:white;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteDeductionConfirmed(identifier, recordId, timestamp, deductionDate) {
    showLoading('Deleting deduction record...');
    try {
        // Filter out the record by any of its identifiers
        AppState.inventoryDeductionHistory = (AppState.inventoryDeductionHistory || []).filter(r =>
            r.timestamp !== identifier &&
            r.deductionDate !== identifier &&
            r.id !== identifier &&
            r.id !== recordId &&
            r.timestamp !== timestamp &&
            r.deductionDate !== deductionDate
        );

        await syncNow('inventoryDeductionHistory');
        hideLoading();
        closeModal();
        renderHistoryTab();
        renderInventoryTabs();
        showMessage('Success', 'Deduction record deleted', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete record: ' + (err.message || err), 'error');
    }
}

// ==========================================
// FINISHED GARMENTS & LEFTOVER INVENTORY MANAGEMENT
// ==========================================
function renderFinishedGarmentsTab() {
    const finishedBody = document.getElementById('finishedTabBody');
    if (!finishedBody) return;

    const finished = AppState.finishedGarments || [];
    const q = (document.getElementById('finishedSearch')?.value || '').toLowerCase();

    if (finished.length === 0) {
        finishedBody.innerHTML = '<tr><td colspan="6" style="padding:2rem;text-align:center;color:var(--text-muted);">No finished garments recorded</td></tr>';
        return;
    }

    const filtered = q ? finished.filter(item => item.itemName.toLowerCase().includes(q)) : finished;

    finishedBody.innerHTML = filtered.map(item => `
        <tr style="background:#E8F8F5;border-bottom:1px solid #D5F4E6;">
            <td style="padding:0.75rem;">${item.itemName}</td>
            <td style="padding:0.75rem;text-align:center;font-weight:600;">${item.quantity}</td>
            <td style="padding:0.75rem;">${new Date(item.completionDate).toLocaleDateString()}</td>
            <td style="padding:0.75rem;"><span style="background:#D5F4E6;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;">✓ ${item.qualityCheck ? 'Passed' : 'Pending'}</span></td>
            <td style="padding:0.75rem;text-align:center;"><span style="color:#27AE60;font-weight:600;">✅ READY</span></td>
            <td style="padding:0.75rem;text-align:center;">
                <button onclick="moveGarmentToLeftover('${item.id}')" style="padding:0.3rem 0.6rem;background:#F39C12;color:white;border:none;border-radius:4px;font-size:0.75rem;cursor:pointer;">Move to Leftover</button>
            </td>
        </tr>
    `).join('');
}

function renderLeftoverItemsTab() {
    const leftoverBody = document.getElementById('leftoverTabBody');
    if (!leftoverBody) return;

    const leftover = AppState.leftoverItems || [];
    const q = (document.getElementById('leftoverSearch')?.value || '').toLowerCase();

    if (leftover.length === 0) {
        leftoverBody.innerHTML = '<tr><td colspan="6" style="padding:2rem;text-align:center;color:var(--text-muted);">No leftover items recorded</td></tr>';
        return;
    }

    const filtered = q ? leftover.filter(item => item.itemName.toLowerCase().includes(q)) : leftover;

    leftoverBody.innerHTML = filtered.map(item => `
        <tr style="background:#FEF5E7;border-bottom:1px solid #F9E79F;">
            <td style="padding:0.75rem;">${item.itemName}</td>
            <td style="padding:0.75rem;text-align:center;font-weight:600;">${item.quantity} ${item.unit || ''}</td>
            <td style="padding:0.75rem;"><span style="background:#F9E79F;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;">${item.reason || 'Unspecified'}</span></td>
            <td style="padding:0.75rem;"><span style="background:#FCE4D6;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;font-weight:600;">${item.disposition || 'Pending'}</span></td>
            <td style="padding:0.75rem;text-align:center;"><span style="background:#FEF5E7;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;">${item.status || 'Active'}</span></td>
            <td style="padding:0.75rem;text-align:center;">
                <button onclick="viewLeftoverItem('${item.id}')" class="gt-btn-action gt-btn-view" title="View"><i class="fas fa-eye"></i></button>
                <button onclick="deleteLeftoverItem('${item.id}')" class="gt-btn-action gt-btn-delete" title="Delete"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function openFinishedGarmentModal() {
    const modal = document.createElement('div');
    modal.id = 'finishedGarmentModal';
    modal.className = 'modal active';
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;">
            <div style="background:white;border-radius:12px;padding:2rem;max-width:600px;width:90%;max-height:90vh;overflow-y:auto;">
                <h2 style="margin-top:0;color:#2C3639;">Record Finished Garment</h2>
                <form id="finishedForm" onsubmit="saveFinishedGarment(event)">
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Product Name *</label>
                        <input type="text" id="fin_productName" placeholder="e.g., Polo Shirt - XL" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Quantity *</label>
                        <input type="number" id="fin_quantity" placeholder="Number of garments" min="1" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Completion Date *</label>
                        <input type="date" id="fin_completionDate" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:flex;align-items:center;gap:0.75rem;cursor:pointer;">
                            <input type="checkbox" id="fin_qualityCheck" style="width:20px;height:20px;cursor:pointer;"/>
                            <span style="font-weight:600;">Quality Check Passed</span>
                        </label>
                    </div>
                    <div style="margin-bottom:1.5rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Notes</label>
                        <textarea id="fin_notes" placeholder="Any additional notes..." style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;min-height:80px;"></textarea>
                    </div>
                    <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                        <button type="button" onclick="closeModal()" style="padding:0.6rem 1.2rem;background:#95A5A6;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Cancel</button>
                        <button type="submit" style="padding:0.6rem 1.2rem;background:#27AE60;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Save Finished</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('fin_completionDate').valueAsDate = new Date();
}

function openLeftoverItemModal() {
    const modal = document.createElement('div');
    modal.id = 'leftoverItemModal';
    modal.className = 'modal active';
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;">
            <div style="background:white;border-radius:12px;padding:2rem;max-width:600px;width:90%;max-height:90vh;overflow-y:auto;">
                <h2 style="margin-top:0;color:#2C3639;">Record Leftover Inventory</h2>
                <form id="leftoverForm" onsubmit="saveLeftoverItem(event)">
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Item Name *</label>
                        <input type="text" id="left_itemName" placeholder="e.g., Fabric Remnant - Cotton Blue" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="display:flex;gap:1rem;margin-bottom:1rem;">
                        <div style="flex:1;">
                            <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Quantity *</label>
                            <input type="number" id="left_quantity" placeholder="Number" min="1" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                        </div>
                        <div style="flex:1;">
                            <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Unit *</label>
                            <input type="text" id="left_unit" placeholder="e.g., yards, pcs" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                        </div>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Reason *</label>
                        <select id="left_reason" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;">
                            <option value="">Select reason...</option>
                            <option value="Overstock">Overstock</option>
                            <option value="Cancelled Order">Cancelled Order</option>
                            <option value="Remnant">Remnant</option>
                            <option value="Discontinued">Discontinued</option>
                            <option value="Excess">Excess</option>
                            <option value="Unused">Unused</option>
                            <option value="Sample">Sample</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Disposition *</label>
                        <select id="left_disposition" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;">
                            <option value="">Select disposition...</option>
                            <option value="Clearance Sale">Clearance Sale</option>
                            <option value="Secondary Products">Secondary Products</option>
                            <option value="Donate">Donate</option>
                            <option value="Recycle">Recycle</option>
                            <option value="Archive">Archive</option>
                            <option value="Pending Decision">Pending Decision</option>
                        </select>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Storage Location</label>
                        <input type="text" id="left_location" placeholder="e.g., Warehouse A - Shelf 3" style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1.5rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Notes</label>
                        <textarea id="left_notes" placeholder="Additional notes..." style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;min-height:80px;"></textarea>
                    </div>
                    <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                        <button type="button" onclick="closeModal()" style="padding:0.6rem 1.2rem;background:#95A5A6;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Cancel</button>
                        <button type="submit" style="padding:0.6rem 1.2rem;background:#F39C12;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Save Leftover Item</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

async function saveFinishedGarment(e) {
    e.preventDefault();
    showLoading('Saving finished garment...');
    try {
        const finished = {
            id: 'FG_' + Date.now(),
            itemName: document.getElementById('fin_productName').value,
            quantity: parseInt(document.getElementById('fin_quantity').value),
            completionDate: document.getElementById('fin_completionDate').value,
            qualityCheck: document.getElementById('fin_qualityCheck').checked,
            notes: document.getElementById('fin_notes').value,
            recordedDate: new Date().toISOString(),
            status: 'finished',
            category: 'finished'
        };
        AppState.inventoryCatalogItems = AppState.inventoryCatalogItems || [];
        AppState.inventoryCatalogItems.push(finished);
        // Update filtered view
        AppState.finishedGarments = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'finished');
        await saveItem('inventoryCatalog', finished);
        hideLoading();
        closeModal();
        renderFinishedGarmentsTab();
        showMessage('Success', 'Finished garment recorded successfully', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to save: ' + (err.message || err), 'error');
    }
}

async function saveLeftoverItem(e) {
    e.preventDefault();
    showLoading('Saving leftover item...');
    try {
        const leftover = {
            id: 'LEFT_' + Date.now(),
            itemName: document.getElementById('left_itemName').value,
            quantity: parseInt(document.getElementById('left_quantity').value),
            unit: document.getElementById('left_unit').value,
            reason: document.getElementById('left_reason').value,
            disposition: document.getElementById('left_disposition').value,
            location: document.getElementById('left_location').value,
            notes: document.getElementById('left_notes').value,
            recordedDate: new Date().toISOString(),
            status: 'leftover',
            category: 'leftover'
        };
        AppState.inventoryCatalogItems = AppState.inventoryCatalogItems || [];
        AppState.inventoryCatalogItems.push(leftover);
        // Update filtered view
        AppState.leftoverItems = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'leftover');
        await saveItem('inventoryCatalog', leftover);
        hideLoading();
        closeModal();
        renderLeftoverItemsTab();
        showMessage('Success', 'Leftover item recorded successfully', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to save: ' + (err.message || err), 'error');
    }
}

async function moveGarmentToLeftover(id) {
    if (!confirm('Move this finished garment to leftover inventory?')) return;
    showLoading('Moving garment...');
    try {
        const itemIndex = AppState.inventoryCatalogItems.findIndex(g => g.id === id);
        if (itemIndex >= 0) {
            // Update status from finished to leftover
            AppState.inventoryCatalogItems[itemIndex].status = 'leftover';
            AppState.inventoryCatalogItems[itemIndex].category = 'leftover';
            AppState.inventoryCatalogItems[itemIndex].reason = 'Moved from finished inventory';
            AppState.inventoryCatalogItems[itemIndex].disposition = 'Pending Decision';

            // Update filtered views
            AppState.finishedGarments = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'finished');
            AppState.leftoverItems = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'leftover');

            await saveItem('inventoryCatalog', AppState.inventoryCatalogItems[itemIndex]);
        }
        hideLoading();
        renderFinishedGarmentsTab();
        renderLeftoverItemsTab();
        showMessage('Success', 'Garment moved to leftover inventory', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to move garment: ' + (err.message || err), 'error');
    }
}

async function deleteLeftoverItem(id) {
    if (!confirm('Delete this leftover item record?')) return;
    showLoading('Deleting...');
    try {
        AppState.inventoryCatalogItems = (AppState.inventoryCatalogItems || []).filter(g => g.id !== id);
        // Update filtered view
        AppState.leftoverItems = (AppState.inventoryCatalogItems || []).filter(item => item.status === 'leftover');
        await syncNow('inventoryCatalog');
        hideLoading();
        renderLeftoverItemsTab();
        showMessage('Success', 'Leftover item deleted', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete: ' + (err.message || err), 'error');
    }
}

function viewLeftoverItem(id) {
    const item = (AppState.leftoverItems || []).find(g => g.id === id);
    if (!item) return;
    showMessage('Leftover Item Details', `
        <strong>Item Name:</strong> ${item.itemName}<br/>
        <strong>Quantity:</strong> ${item.quantity} ${item.unit}<br/>
        <strong>Reason:</strong> ${item.reason || '-'}<br/>
        <strong>Disposition:</strong> ${item.disposition || '-'}<br/>
        <strong>Location:</strong> ${item.location || '-'}<br/>
        <strong>Status:</strong> ${item.status}<br/>
        <strong>Notes:</strong> ${item.notes || '-'}
    `, 'info');
}

function updateInventoryStatistics() {
    const totalItemsCountEl = document.getElementById('totalItemsCount');
    const lowStockCountEl = document.getElementById('lowStockCount');
    const outOfStockCountEl = document.getElementById('outOfStockCount');
    const totalValueEl = document.getElementById('totalValue');

    if (totalItemsCountEl) totalItemsCountEl.textContent = (AppState.inventoryManagementItems || []).length;

    const lowStock = (AppState.inventoryManagementItems || []).filter(item =>
        item.quantity > 0 && item.quantity <= (item.minStock || 10)
    ).length;
    if (lowStockCountEl) lowStockCountEl.textContent = lowStock;

    const outOfStock = (AppState.inventoryManagementItems || []).filter(item => item.quantity === 0).length;
    if (outOfStockCountEl) outOfStockCountEl.textContent = outOfStock;

    const total = (AppState.inventoryManagementItems || []).reduce((sum, item) =>
        sum + (item.quantity * item.unitPrice), 0
    );
    if (totalValueEl) totalValueEl.textContent = '₱' + total.toFixed(2);
}

// FAILED ITEMS MANAGEMENT (for Inventory Management module)
function openFailedItemModal() {
    const modal = document.createElement('div');
    modal.id = 'failedItemModal';
    modal.className = 'modal active';
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;">
            <div style="background:white;border-radius:12px;padding:2rem;max-width:600px;width:90%;max-height:90vh;overflow-y:auto;">
                <h2 style="margin-top:0;color:#2C3639;">Record Failed Item</h2>
                <form id="failedForm" onsubmit="saveFailedItem(event)">
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Item Name *</label>
                        <input type="text" id="failed_itemName" placeholder="e.g., Polo Shirt - XL" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Quantity *</label>
                        <input type="number" id="failed_quantity" placeholder="Number of items" min="1" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;"/>
                    </div>
                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Defect Type *</label>
                        <select id="failed_defectType" required style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;">
                            <option value="">Select defect type...</option>
                            <option value="Rework Required">Rework Required</option>
                            <option value="Scrap">Scrap</option>
                            <option value="Stain/Damage">Stain/Damage</option>
                            <option value="Sizing Issue">Sizing Issue</option>
                            <option value="Seam Problem">Seam Problem</option>
                            <option value="Color Issue">Color Issue</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div style="margin-bottom:1.5rem;">
                        <label style="display:block;font-weight:600;margin-bottom:0.5rem;">Reason</label>
                        <textarea id="failed_reason" placeholder="Describe the defect..." style="width:100%;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;min-height:80px;"></textarea>
                    </div>
                    <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                        <button type="button" onclick="closeModal()" style="padding:0.6rem 1.2rem;background:#95A5A6;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Cancel</button>
                        <button type="submit" style="padding:0.6rem 1.2rem;background:#E74C3C;color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Save Failed Item</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

async function saveFailedItem(e) {
    e.preventDefault();
    showLoading('Saving failed item...');
    try {
        const failed = {
            id: 'FAIL_' + Date.now(),
            name: document.getElementById('failed_itemName').value,
            itemName: document.getElementById('failed_itemName').value,
            quantity: parseInt(document.getElementById('failed_quantity').value),
            defectType: document.getElementById('failed_defectType').value,
            reason: document.getElementById('failed_reason').value,
            recordedDate: new Date().toISOString(),
            status: 'failed',
            category: 'failed'
        };
        AppState.inventoryManagementItems = AppState.inventoryManagementItems || [];
        AppState.inventoryManagementItems.push(failed);
        await saveItem('inventoryManagement', failed);
        hideLoading();
        closeModal();
        renderFailedTab();
        showMessage('Success', 'Failed item recorded successfully', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to save: ' + (err.message || err), 'error');
    }
}

function renderFailedTab() {
    const failedBody = document.getElementById('failedTabBody');
    if (!failedBody) return;

    const failed = (AppState.inventoryManagementItems || []).filter(item => item.status === 'failed');
    const q = (document.getElementById('failedSearch')?.value || '').toLowerCase();

    if (failed.length === 0) {
        failedBody.innerHTML = '<tr><td colspan="6" style="padding:2rem;text-align:center;color:var(--text-muted);">No failed items recorded</td></tr>';
        return;
    }

    const filtered = q ? failed.filter(item => (item.itemName || item.name || '').toLowerCase().includes(q)) : failed;

    failedBody.innerHTML = filtered.map(item => `
        <tr style="background:#FFE8E8;border-bottom:1px solid #FFCCCC;">
            <td style="padding:0.75rem;">${item.itemName || item.name}</td>
            <td style="padding:0.75rem;text-align:center;font-weight:600;">${item.quantity}</td>
            <td style="padding:0.75rem;"><span style="background:#FFE0E0;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;font-weight:600;">${item.defectType || 'Unspecified'}</span></td>
            <td style="padding:0.75rem;"><span style="background:#FFC9C9;padding:0.25rem 0.5rem;border-radius:4px;font-size:0.8rem;">${item.reason || '-'}</span></td>
            <td style="padding:0.75rem;text-align:center;"><span style="color:#E74C3C;font-weight:600;">❌ FAILED</span></td>
            <td style="padding:0.75rem;text-align:center;">
                <button onclick="viewFailedItem('${item.id}')" class="gt-btn-action gt-btn-view" title="View"><i class="fas fa-eye"></i></button>
                <button onclick="deleteFailedItem('${item.id}')" class="gt-btn-action gt-btn-delete" title="Delete"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

async function deleteFailedItem(id) {
    if (!confirm('Delete this failed item record?')) return;
    showLoading('Deleting...');
    try {
        AppState.inventoryManagementItems = (AppState.inventoryManagementItems || []).filter(g => g.id !== id);
        await syncNow('inventoryManagement');
        hideLoading();
        renderFailedTab();
        showMessage('Success', 'Failed item deleted', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete: ' + (err.message || err), 'error');
    }
}

function viewFailedItem(id) {
    const item = (AppState.inventoryManagementItems || []).find(g => g.id === id);
    if (!item) return;
    showMessage('Failed Item Details', `
        <strong>Item Name:</strong> ${item.itemName || item.name}<br/>
        <strong>Quantity:</strong> ${item.quantity}<br/>
        <strong>Defect Type:</strong> ${item.defectType || '-'}<br/>
        <strong>Reason:</strong> ${item.reason || '-'}<br/>
        <strong>Status:</strong> <span style="color:#E74C3C;font-weight:600;">FAILED</span>
    `, 'info');
}

function applyInventoryFilters() {
    renderInventoryTabs();
}

function viewItem(sku) {
    const item = (AppState.inventoryManagementItems || []).find(i => i.sku === sku);
    if (!item) return;

    const content = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
            <div>
                <p><strong>SKU:</strong> ${item.sku}</p>
                <p><strong>Name:</strong> ${item.name}</p>
                <p><strong>Category:</strong> ${item.category}</p>
                <p><strong>Quantity:</strong> <span id="view_qty">${item.quantity}</span> ${item.unit}</p>
                <p><strong>Unit Price:</strong> ₱${(item.unitPrice || 0).toFixed(2)}</p>
            </div>
            <div>
                <p><strong>Description</strong></p>
                <p style="color:var(--text-muted);">${item.description || '-'}</p>
                ${item.imageUrl ? `<div style="margin-top:0.5rem;"><img src="${item.imageUrl}" alt="${item.name}" style="max-width:180px;border:1px solid #E0E0E0;padding:6px;border-radius:6px;"/></div>` : ''}
                <div style="margin-top:1rem; display:flex; gap:0.5rem;">
                    <input id="adjQty" type="number" placeholder="Qty +/-" style="flex:1;padding:0.5rem;border:1px solid #E0E0E0;border-radius:6px;">
                    <button class="btn btn-primary" onclick="(function(){ const v=parseFloat(document.getElementById('adjQty').value)||0; adjustInventoryQuantity('${item.sku}', v); })()">Apply</button>
                </div>
                <div style="margin-top:1rem; display:flex; gap:0.5rem;">
                    ${isAdminUser() ? `<button class="btn btn-outline" onclick="editItem('${item.sku}')">Edit</button>` : ''}
                    ${isAdminUser() ? `<button class="btn btn-danger" onclick="deleteInventoryItem('${item.sku}')">Delete</button>` : ''}
                </div>
            </div>
        </div>
    `;

    const modal = createModal('Item Details - ' + item.sku, content);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function viewCatalogItem(sku) {
    const item = (AppState.inventoryCatalogItems || []).find(i => i.sku === sku);
    if (!item) return;

    // Prepare temporary upload storage
    AppState.catalogImageTemp = AppState.catalogImageTemp || {};

    const previewImage = AppState.catalogImageTemp[sku] || item.image || null;

    const content = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
            <div>
                <p><strong>SKU:</strong> ${item.sku}</p>
                <p><strong>Name:</strong> ${item.name}</p>
                <p><strong>Category:</strong> ${item.category || '-'}</p>
                <p><strong>Quantity:</strong> ${item.quantity || 0} ${item.unit || 'pcs'}</p>
                <p><strong>Unit Price:</strong> ₱${(item.unitPrice || 0).toFixed(2)}</p>
                ${item.source ? `<p><strong>Source:</strong> ${item.source}</p>` : ''}
            </div>
            <div>
                <p><strong>Product Image</strong></p>
                <div id="catalogImagePreviewArea" style="margin-bottom:1rem;border:2px dashed #D4AF37;border-radius:6px;padding:1rem;text-align:center;min-height:180px;display:flex;flex-direction:column;justify-content:center;align-items:center;">
                    ${previewImage ? `<img id="catalogPreviewImg" src="${previewImage}" alt="${item.name}" style="max-width:100%;max-height:160px;border-radius:4px;margin-bottom:0.5rem;"/>` : `<div id="catalogPreviewPlaceholder" style="font-size:3rem;opacity:0.5;">📦</div>`}
                </div>
                <input type="file" id="catalogImageUpload" accept="image/*" style="display:none;">
                <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;">
                    <button class="btn btn-primary" onclick="document.getElementById('catalogImageUpload').click()" style="flex:1;">Choose Image</button>
                    <button id="catalogSaveBtn" class="btn btn-primary" onclick="saveCatalogImage('${sku}')" style="flex:1;display:${AppState.catalogImageTemp && AppState.catalogImageTemp[sku] ? 'inline-block' : 'none'};">Save</button>
                    <button id="catalogCancelBtn" class="btn btn-outline" onclick="cancelCatalogImageUpload('${sku}')" style="flex:1;display:${AppState.catalogImageTemp && AppState.catalogImageTemp[sku] ? 'inline-block' : 'none'};">Cancel</button>
                </div>
                <p><strong>Description</strong></p>
                <p style="color:var(--text-muted);">${item.description || '-'}</p>
                ${item.orderCustomer ? `<div style="margin-top:1rem;"><p><strong>Customer:</strong> ${item.orderCustomer}</p></div>` : ''}
                <div style="margin-top:1rem; display:flex; gap:0.5rem;">
                    <button class="btn btn-outline" onclick="closeModal()">Close</button>
                    <button class="btn btn-danger" onclick="closeModal(); deleteCatalogItemConfirm('${item.sku}')">Delete</button>
                </div>
            </div>
        </div>
    `;

    const modal = createModal('Catalog Item - ' + item.sku, content);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    // Add image upload handler (preview only)
    const fileInput = document.getElementById('catalogImageUpload');
    if (fileInput) {
        fileInput.value = null;
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const imageData = event.target.result;
                    AppState.catalogImageTemp = AppState.catalogImageTemp || {};
                    AppState.catalogImageTemp[sku] = imageData;
                    // Refresh modal to show Save/Cancel buttons and preview
                    closeModal();
                    viewCatalogItem(sku);
                };
                reader.readAsDataURL(file);
            }
        });
    }
}

// Save the uploaded catalog image (commits temp preview to item.image)
async function saveCatalogImage(sku) {
    try {
        const item = (AppState.inventoryCatalogItems || []).find(i => i.sku === sku);
        if (!item) return;
        const temp = (AppState.catalogImageTemp || {})[sku];
        if (!temp) return showMessage('No Image', 'Please choose an image first before saving.', 'warning');

        // Set loading state on Save/Cancel buttons if present
        try {
            const saveBtn = document.getElementById('catalogSaveBtn');
            const cancelBtn = document.getElementById('catalogCancelBtn');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.dataset.origText = saveBtn.innerText;
                saveBtn.innerText = 'Saving...';
            }
            if (cancelBtn) cancelBtn.disabled = true;
        } catch (e) {
            // ignore DOM errors
        }

        item.image = temp;
        // Remove temp
        delete AppState.catalogImageTemp[sku];
        await saveItem('inventoryCatalog', item);
        showMessage('Success', 'Product image saved to catalog.', 'success');
        closeModal();
        viewCatalogItem(sku);
        // Refresh catalog list so the new image shows in the grid immediately
        if (typeof renderOrderCatalog === 'function') renderOrderCatalog();
    } catch (e) {
        console.error('Error saving catalog image:', e);
        showMessage('Error', 'Failed to save image: ' + (e.message || ''), 'error');
        // Restore buttons if modal still open
        try {
            const saveBtn = document.getElementById('catalogSaveBtn');
            const cancelBtn = document.getElementById('catalogCancelBtn');
            if (saveBtn) {
                saveBtn.disabled = false;
                if (saveBtn.dataset && saveBtn.dataset.origText) saveBtn.innerText = saveBtn.dataset.origText;
                else saveBtn.innerText = 'Save';
            }
            if (cancelBtn) cancelBtn.disabled = false;
        } catch (er) {
            // ignore
        }
    }
}

// Cancel the temporary upload (discard preview)
function cancelCatalogImageUpload(sku) {
    if (AppState.catalogImageTemp) delete AppState.catalogImageTemp[sku];
    closeModal();
    viewCatalogItem(sku);
    if (typeof renderOrderCatalog === 'function') renderOrderCatalog();
}

function editItem(sku) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can edit inventory items.', 'error'); return; }
    const item = (AppState.inventoryManagementItems || []).find(i => i.sku === sku);
    if (!item) return;

    const unitDisplay = item.unit === 'yards' ? '/yard' : item.unit === 'skeins' ? '/skein' : '/piece';

    const modalContent = `
        <form id="editInventoryForm">
            <div class="form-row">
                <div class="form-group">
                    <label>SKU</label>
                    <input type="text" id="edit_sku" value="${item.sku}" disabled>
                </div>
                <div class="form-group">
                    <label>Item Name</label>
                    <input type="text" id="edit_name" value="${item.name}" disabled>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="edit_category" value="${item.category}" disabled>
                </div>
                <div class="form-group">
                    <label>Unit</label>
                    <input type="text" id="edit_unit" value="${item.unit}" disabled>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" id="edit_quantity" value="${item.quantity}">
                </div>
                <div class="form-group">
                    <label>Unit Price (${item.unit})</label>
                    <input type="number" id="edit_unitprice" value="${item.unitPrice.toFixed(2)}" step="0.01" min="0">
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Save Changes</button>
            </div>
        </form>
    `;

    const modal = createModal('Edit Inventory - ' + item.sku, modalContent);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    document.getElementById('editInventoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Saving item...');
        try {
            item.quantity = parseFloat(document.getElementById('edit_quantity').value) || 0;
            item.unitPrice = parseFloat(document.getElementById('edit_unitprice').value) || item.unitPrice;

            await saveItem('inventoryManagement', { ...item, setQuantity: true });
            hideLoading();
            closeModal();
            renderInventoryTabs();
            showMessage('Success', 'Item updated successfully!', 'success');
        } catch (err) {
            hideLoading();
            showMessage('Error', 'Failed to save changes: ' + (err.message || err), 'error');
        }
    });
}

// Adjust inventory quantity by delta (positive or negative)
async function adjustInventoryQuantity(sku, delta) {
    const item = (AppState.inventoryManagementItems || []).find(i => i.sku === sku);
    if (!item) return;

    showLoading('Updating inventory...');
    try {
        item.quantity = (item.quantity || 0) + (parseFloat(delta) || 0);
        if (item.quantity < 0) item.quantity = 0;
        const qtyEl = document.getElementById('view_qty');
        if (qtyEl) qtyEl.textContent = item.quantity;

        await saveItem('inventoryManagement', item);
        renderInventoryTabs();
        showMessage('Success', 'Inventory updated', 'success');
    } catch (err) {
        console.error('Error updating inventory quantity:', err);
        showMessage('Error', 'Failed to update inventory: ' + (err.message || err), 'error');
    } finally {
        hideLoading();
    }

}

// NOTE: deleteInventoryItem(itemId, sku, name) is defined above (line ~340).
// This duplicate single-arg version has been removed to avoid shadowing
// the global deleteItem(collectionName, idField, idValue) from db.js.

async function deleteItemConfirmed(sku) {
    closeModal();
    showLoading('Deleting item...');
    try {
        const item = (AppState.inventoryManagementItems || []).find(i => i.sku === sku);
        const idValue = item?.id || item?.itemId || sku;
        // Use real DB delete — syncNow only POSTs (upsert), it never removes DB rows
        await deleteItem('inventoryManagement', 'item_id', idValue);
        AppState.inventoryManagementItems = (AppState.inventoryManagementItems || []).filter(i => i.sku !== sku);
        renderInventoryTabs();
        hideLoading();
        showMessage('Success', 'Item deleted successfully!', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to delete item: ' + error.message, 'error');
    }
}

function deleteCatalogItemConfirm(sku) {
    const item = (AppState.inventoryCatalogItems || []).find(i => i.sku === sku);
    if (!item) return;

    const modal = createModal('Delete Item', `
        <div style="padding: 1rem; text-align: center;">
            <div style="margin-bottom: 1rem; font-size: 1.2rem; color: #e74c3c;">⚠️ Delete Item from Catalog?</div>
            <p style="margin-bottom: 0.5rem; color: #333; font-weight: 600;">SKU: ${sku}</p>
            <p style="margin-bottom: 0.5rem; color: #333; font-weight: 600;">Name: ${item.name || item.sku}</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">This action cannot be undone.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6; flex: 1;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteCatalogItemConfirmed('${sku}')" style="padding: 0.75rem 1.5rem; background: #e74c3c; color: white; flex: 1;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteCatalogItemConfirmed(sku) {
    closeModal();
    showLoading('Deleting item from catalog...');
    try {
        const item = (AppState.inventoryCatalogItems || []).find(i => i.sku === sku);
        const idValue = item?.id || item?.itemId || sku;
        // Use real DB delete — syncNow only POSTs (upsert) and never removes DB rows
        await deleteItem('inventoryCatalog', 'item_id', idValue);
        AppState.inventoryCatalogItems = (AppState.inventoryCatalogItems || []).filter(i => i.sku !== sku);
        renderOrderCatalog();
        updateOrderStats();
        hideLoading();
        showMessage('Success', 'Item deleted from catalog successfully!', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to delete item: ' + error.message, 'error');
    }
}

// ==========================================
// GLOBAL POPULATE SPEC DROPDOWNS
// ==========================================
function populateSpecDropdowns(retryCount = 0) {
    // Garment categories (garment types users can select from)
    const garmentTypes = ['T-Shirt', 'Polo Shirt', 'Dress Shirt', 'Pants', 'Skirt', 'Dress', 'Shorts', 'Jacket', 'Blazer', 'Sweater', 'Cardigan', 'Uniform', 'Custom'];

    // Fabrics and colors should come from the inventory management (fabric tab)
    const invItems = AppState.inventoryManagementItems || [];

    // Be flexible: match category containing 'fabric' or a type/tag that includes 'fabric'
    const fabricItems = (invItems.filter(i => {
        const cat = (i.category || '').toString().toLowerCase();
        const type = (i.type || '').toString().toLowerCase();
        const tags = Array.isArray(i.tags) ? i.tags.map(t => (t || '').toString().toLowerCase()) : [];
        return cat.includes('fabric') || type.includes('fabric') || tags.includes('fabric');
    })) || [];

    // Derive fabric names (prefer explicit name/material fields)
    const fabrics = fabricItems.map(i => (i.name || i.material || i.sku || '').toString().trim()).filter(Boolean);
    const fabricNames = Array.from(new Set(fabrics)).sort();

    // Derive global colors from inventory items as a fallback
    const colorSet = new Set();
    invItems.forEach(i => {
        if (i.color) colorSet.add(i.color.toString().trim());
        if (i.colorName) colorSet.add(i.colorName.toString().trim());
        if (i.hex) colorSet.add(i.hex.toString().trim());
        if (i.name && i.name.includes('-')) {
            const maybe = i.name.split('-').pop().trim();
            if (maybe) colorSet.add(maybe);
        }
    });
    if (colorSet.size === 0 && typeof getAvailableColors === 'function') {
        (getAvailableColors() || []).forEach(c => {
            if (c.name) colorSet.add(c.name.toString().trim());
            else if (c.hex) colorSet.add(c.hex.toString().trim());
        });
    }
    const colorNames = Array.from(colorSet).filter(Boolean).sort();

    const catEl = document.getElementById('spec_category');
    const matEl = document.getElementById('spec_material');
    const colEl = document.getElementById('spec_color');
    const d = AppState.newQuotation.data || {};

    // Populate category dropdown with garment types
    if (catEl) {
        let opts = '<option value="">Select category</option>';
        garmentTypes.forEach(function (v) {
            opts += '<option value="' + v + '"' + (d.category === v ? ' selected' : '') + '>' + v + '</option>';
        });
        catEl.innerHTML = opts;

        // Add change listener to update sizes when category changes
        catEl.addEventListener('change', function (e) {
            const selectedCategory = e.target.value || '';
            AppState.newQuotation = AppState.newQuotation || {};
            AppState.newQuotation.data = AppState.newQuotation.data || {};
            AppState.newQuotation.data.category = selectedCategory;
            populateSizesForCategory(selectedCategory);
        });
    }

    // Function to populate size dropdown based on category
    const populateSizesForCategory = (category) => {
        const sizeEl = document.getElementById('spec_size');
        if (!sizeEl) return;

        const sizes = getSizeOptionsForGarment(category);
        let opts = '<option value="">Select size</option>';
        sizes.forEach(function (size) {
            opts += '<option value="' + size + '"' + (d.size === size ? ' selected' : '') + '>' + size + '</option>';
        });
        sizeEl.innerHTML = opts;
        // Recreate custom dropdown after updating options
        sizeEl.dataset.customized = '';
        createCustomDropdowns();
    };

    // Populate sizes for the currently selected category on page load
    if (d.category) {
        populateSizesForCategory(d.category);
    }

    // If inventory isn't loaded yet, retry a few times
    if (fabricItems.length === 0 && retryCount < 6) {
        // If we have any fabric items, use them; otherwise use fallback colors
        if (fabricNames.length === 0 && colorNames.length === 0) {
            if (matEl) {
                let opts = '<option value="">Select fabric</option>';
                matEl.innerHTML = opts;
            }
        }
        // schedule retry
        setTimeout(() => populateSpecDropdowns(retryCount + 1), 250);
        return;
    }

    if (matEl) {
        // Prefer the older helper logic when available: use getAvailableColors()
        if (typeof getAvailableColors === 'function') {
            const available = getAvailableColors() || [];
            // Build fabric types set from available colors
            const fabricTypesSet = new Set();
            const fabricMap = {}; // fabricType => [colorObj,...]

            available.forEach(c => {
                (c.fabricTypes || []).forEach(ft => {
                    fabricTypesSet.add(ft);
                    fabricMap[ft] = fabricMap[ft] || [];
                    fabricMap[ft].push(c);
                });
            });

            let fabricArray = Array.from(fabricTypesSet).sort();
            // Fallback: if no fabric types found from getAvailableColors(), try parsing inventory materialType/name
            if (fabricArray.length === 0) {
                (invItems || []).forEach(item => {
                    try {
                        if ((item.category || '').toString().toLowerCase().includes('fabric')) {
                            // materialType may be a JSON string like '{"name":"Fabric - Cotton",...}'
                            let mt = item.materialType || '';
                            let candidate = '';
                            if (mt) {
                                try {
                                    const p = JSON.parse(mt);
                                    candidate = p.name || '';
                                } catch (err) {
                                    candidate = mt || '';
                                }
                            }
                            if (!candidate && item.name) candidate = item.name;
                            if (candidate && candidate.includes(' - ')) {
                                const part = candidate.split(' - ')[1].trim();
                                if (part) fabricTypesSet.add(part);
                            } else if (candidate) {
                                fabricTypesSet.add(candidate.trim());
                            }
                        }
                    } catch (e) { /* ignore */ }
                });
                fabricArray = Array.from(fabricTypesSet).sort();
            }
            let opts = '<option value="">Select material</option>';
            fabricArray.forEach(function (key) {
                opts += '<option value="' + key + '"' + (d.material === key || d.fabric === key ? ' selected' : '') + '>' + key + '</option>';
            });
            matEl.innerHTML = opts;

            const populateColorsForMaterial = (materialKey) => {
                let colorsForMaterial = [];
                if (materialKey && fabricMap[materialKey]) {
                    colorsForMaterial = fabricMap[materialKey];
                } else {
                    // fallback: all available colors
                    colorsForMaterial = available.slice();
                }

                if (colEl) {
                    let opts = '<option value="">Select color</option>';
                    colorsForMaterial.forEach(function (c) {
                        const label = c.name || c.hex || c;
                        const val = c.hex || c.name || c;
                        opts += '<option value="' + val + '"' + (d.color === val ? ' selected' : '') + '>' + label + '</option>';
                    });
                    colEl.innerHTML = opts;
                    // Recreate custom dropdown after updating options
                    colEl.dataset.customized = '';
                    createCustomDropdowns();
                }
            };

            matEl.addEventListener('change', function (e) {
                const val = e.target.value || '';
                AppState.newQuotation = AppState.newQuotation || {};
                AppState.newQuotation.data = AppState.newQuotation.data || {};
                AppState.newQuotation.data.material = val;
                populateColorsForMaterial(val);
            });

            if (d.material) populateColorsForMaterial(d.material);
            else if (fabricArray.length > 0) populateColorsForMaterial(fabricArray[0]);
        } else {
            // Fallback to previous inventory-derived mapping
            const fabricMap = {};
            (fabricItems.length ? fabricItems : invItems).forEach(item => {
                const key = (item.name || item.material || item.sku || '').toString().trim();
                if (!key) return;
                fabricMap[key] = fabricMap[key] || [];
                fabricMap[key].push(item);
            });

            let opts = '<option value="">Select material</option>';
            Object.keys(fabricMap).sort().forEach(function (key) {
                opts += '<option value="' + key + '"' + (d.material === key || d.fabric === key ? ' selected' : '') + '>' + key + '</option>';
            });
            matEl.innerHTML = opts;

            const populateColorsForMaterial = (materialKey) => {
                const colorsForMaterial = new Set();
                const items = fabricMap[materialKey] || [];
                items.forEach(i => {
                    if (i.color) colorsForMaterial.add(i.color.toString().trim());
                    if (i.colorName) colorsForMaterial.add(i.colorName.toString().trim());
                    if (i.hex) colorsForMaterial.add(i.hex.toString().trim());
                    if (!i.color && i.name && i.name.includes('-')) {
                        const maybe = i.name.split('-').pop().trim();
                        if (maybe) colorsForMaterial.add(maybe);
                    }
                });
                if (colorsForMaterial.size === 0) {
                    colorNames.forEach(c => colorsForMaterial.add(c));
                }
                const colorArr = Array.from(colorsForMaterial).filter(Boolean).sort();
                if (colEl) {
                    let opts = '<option value="">Select color</option>';
                    colorArr.forEach(function (c) { opts += '<option value="' + c + '"' + (d.color === c ? ' selected' : '') + '>' + c + '</option>'; });
                    colEl.innerHTML = opts;
                    // Recreate custom dropdown after updating options
                    colEl.dataset.customized = '';
                    createCustomDropdowns();
                }
            };

            matEl.addEventListener('change', function (e) {
                const val = e.target.value || '';
                AppState.newQuotation = AppState.newQuotation || {};
                AppState.newQuotation.data = AppState.newQuotation.data || {};
                AppState.newQuotation.data.material = val;
                populateColorsForMaterial(val);
            });

            if (d.material) populateColorsForMaterial(d.material);
            else if (Object.keys(fabricMap).length > 0) populateColorsForMaterial(Object.keys(fabricMap)[0]);
        }
    }

    // Only populate color dropdown if no material selected yet - just show empty option
    if (colEl && (!d.material)) {
        colEl.innerHTML = '<option value="">Select color</option>';
    }

    // Convert spec selects to custom dropdowns that open downward
    setTimeout(() => createCustomDropdowns(), 150);
}

function createCustomDropdowns() {
    const specSelects = ['spec_category', 'spec_material', 'spec_color', 'spec_size'];

    specSelects.forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;

        // Remove existing wrapper if already customized
        const existingWrapper = select.parentNode.querySelector('.custom-dropdown-wrapper');
        if (existingWrapper && select.dataset.customized) {
            return; // Already has custom dropdown
        }
        if (existingWrapper) {
            existingWrapper.remove();
        }

        // Create wrapper
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'position:relative;width:100%;';
        wrapper.className = 'custom-dropdown-wrapper';

        // Create custom select button
        const btn = document.createElement('button');
        btn.style.cssText = `
            width: 100%;
            padding: 1rem 1.25rem;
            border: 2px solid var(--border-light);
            border-radius: 8px;
            background: white;
            cursor: pointer;
            font-family: 'Cormorant Garamond', serif;
            font-size: 0.95rem;
            color: var(--text-dark);
            text-align: left;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: all 0.3s;
        `;
        btn.type = 'button';
        btn.innerHTML = select.options[select.selectedIndex]?.text || select.options[0]?.text;

        // Create dropdown list
        const list = document.createElement('div');
        list.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 2px solid var(--border-light);
            border-top: none;
            border-radius: 0 0 8px 8px;
            max-height: 400px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
            margin-top: -2px;
        `;

        // Add options to dropdown
        Array.from(select.options).forEach((option, idx) => {
            const item = document.createElement('div');
            item.style.cssText = `
                padding: 1rem 1.25rem;
                cursor: pointer;
                border-bottom: 1px solid var(--border-light);
                transition: background 0.2s;
            `;
            item.textContent = option.text;
            item.onclick = (e) => {
                e.stopPropagation();
                select.value = option.value;
                btn.textContent = option.text;
                list.style.display = 'none';
                select.dispatchEvent(new Event('change', { bubbles: true }));
            };
            item.onmouseover = () => item.style.background = '#f5f0e8';
            item.onmouseout = () => item.style.background = 'white';
            list.appendChild(item);
        });

        // Toggle dropdown
        btn.onclick = (e) => {
            e.preventDefault();
            list.style.display = list.style.display === 'none' ? 'block' : 'none';
        };

        // Close on outside click
        const closeDropdown = (e) => {
            if (!wrapper.contains(e.target)) {
                list.style.display = 'none';
            }
        };
        document.addEventListener('click', closeDropdown);

        // Build wrapper
        select.style.display = 'none';
        wrapper.appendChild(btn);
        wrapper.appendChild(list);
        select.parentNode.insertBefore(wrapper, select);

        select.dataset.customized = 'true';
    });
}

// Generate a unique batch ID
function generateBatchId() {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `BTH-${year}${month}${day}-${random}`;
}

