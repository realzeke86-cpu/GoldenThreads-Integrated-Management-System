// ==========================================================
// ui-utils.js
// GoldenThreads IMS – Modal utilities, loading/skeleton screens, packaging module
// ==========================================================

// ==========================================
// MODAL UTILITIES
// ==========================================
// Add show/hide toggle to password inputs within a root element (or document)
function enablePasswordToggles(root = document) {
    try {
        const container = root instanceof Element ? root : document;
        const inputs = container.querySelectorAll('input[type="password"]:not([data-pw-toggle])');
        inputs.forEach(inp => {
            inp.setAttribute('data-pw-toggle', '1');
            const parent = inp.parentNode;
            // Create wrapper only if needed
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';
            wrapper.style.display = 'block';
            // Keep the input's width
            wrapper.style.width = inp.style.width || '100%';
            parent.insertBefore(wrapper, inp);
            wrapper.appendChild(inp);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('aria-label', 'Toggle password visibility');
            btn.style.position = 'absolute';
            btn.style.right = '8px';
            btn.style.top = '50%';
            btn.style.transform = 'translateY(-50%)';
            btn.style.border = 'none';
            btn.style.background = 'transparent';
            btn.style.cursor = 'pointer';
            btn.style.padding = '4px';
            btn.style.fontSize = '1rem';
            // Inline SVGs for eye (show) and eye-slash (hide)
            const eyeSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
            const eyeSlashSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.86 21.86 0 0 1 5.06-6.94"></path><path d="M1 1l22 22"></path><path d="M9.53 9.53a3 3 0 0 0 4.94 4.94"></path></svg>';
            btn.innerHTML = eyeSvg;

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (inp.type === 'password') {
                    inp.type = 'text';
                    btn.innerHTML = eyeSlashSvg;
                    btn.title = 'Hide password';
                } else {
                    inp.type = 'password';
                    btn.innerHTML = eyeSvg;
                    btn.title = 'Show password';
                }
            });

            wrapper.appendChild(btn);
        });
    } catch (e) {
        console.error('enablePasswordToggles error', e);
    }
}

function createModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer"></div>
        </div>
    `;
    try { normalizeModalLayout(modal); } catch (e) { console.error(e); }
    try { enablePasswordToggles(modal); } catch (e) { console.error(e); }
    return modal;
}

function createLargeModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer"></div>
        </div>
    `;
    try { normalizeModalLayout(modal); } catch (e) { console.error(e); }
    try { enablePasswordToggles(modal); } catch (e) { console.error(e); }
    return modal;
}

function normalizeModalLayout(modal) {
    const body = modal.querySelector('.modal-body');
    const footer = modal.querySelector('.modal-footer');
    if (!body || !footer) return;

    const actionKeywords = ['save', 'cancel', 'close', 'confirm', 'delete', 'update', 'create', 'generate', 'print', 'submit', 'finalize', 'continue', 'mark'];
    const buttons = Array.from(body.querySelectorAll('button, .btn, .btn-primary, .btn-secondary, .btn-danger'));
    const footerButtons = buttons.filter(btn => {
        if (btn.classList.contains('close-btn')) return false;
        const label = String(btn.textContent || '').trim().toLowerCase();
        return actionKeywords.some(keyword => label.includes(keyword));
    });

    if (!footerButtons.length) return;

    function findActionContainerForButton(button) {
        let node = button.parentElement;
        while (node && node !== body) {
            if (!(node instanceof HTMLElement)) break;
            const nodeButtons = footerButtons.filter(btn => node.contains(btn));
            const hasNestedFields = !!node.querySelector('input, select, textarea, table, .form-group, .form-row');
            const inlineStyle = (node.getAttribute('style') || '').toLowerCase();
            const looksLikeActions =
                inlineStyle.includes('justify-content:flex-end')
                || inlineStyle.includes('justify-content: flex-end')
                || inlineStyle.includes('text-align:right')
                || inlineStyle.includes('text-align: right')
                || inlineStyle.includes('gap:')
                || node.classList.contains('modal-action-group');

            if (nodeButtons.length >= 2 && (!hasNestedFields || looksLikeActions)) {
                return node;
            }

            node = node.parentElement;
        }
        return null;
    }

    let actionContainer = null;

    for (let i = footerButtons.length - 1; i >= 0; i -= 1) {
        actionContainer = findActionContainerForButton(footerButtons[i]);
        if (actionContainer) break;
    }

    if (!actionContainer) {
        const bodyDirectChildren = Array.from(body.children);
        for (let i = bodyDirectChildren.length - 1; i >= 0; i -= 1) {
            const child = bodyDirectChildren[i];
            if (!(child instanceof HTMLElement)) continue;
            const childButtons = footerButtons.filter(btn => child.contains(btn));
            if (!childButtons.length) continue;

            const hasFields = child.querySelector('input, select, textarea, table, .form-group, .form-row');
            if (hasFields) continue;

            actionContainer = child;
            break;
        }
    }

    if (!actionContainer) return;

    if (actionContainer.closest('.modal-footer') === footer) {
        footer.classList.add('has-actions');
        return;
    }

    const directButtonChildren = Array.from(actionContainer.children || []).filter(child =>
        child instanceof HTMLElement && footerButtons.some(btn => child === btn || child.contains(btn))
    );
    const hasMixedContent = Array.from(actionContainer.children || []).some(child =>
        child instanceof HTMLElement && !directButtonChildren.includes(child)
    );

    if (hasMixedContent && directButtonChildren.length) {
        const isolatedActions = document.createElement('div');
        isolatedActions.className = 'modal-action-group';
        directButtonChildren.forEach(child => isolatedActions.appendChild(child));
        footer.appendChild(isolatedActions);
    } else {
        actionContainer.classList.add('modal-action-group');
        footer.appendChild(actionContainer);
    }

    footer.classList.add('has-actions');
}

function closeModal() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.remove('active');
        modal.style.display = 'none';
        setTimeout(() => { try { modal.remove(); } catch (e) { } }, 300);
    });
    // Also nuke the container directly as a fallback
    const mc = document.getElementById('modalContainer');
    if (mc) setTimeout(() => { mc.innerHTML = ''; }, 350);

    setTimeout(() => {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        document.body.style.paddingRight = '';
    }, 350);
}
window.closeModal = closeModal;

// Close all modals immediately - use for success/error dialogs
function closeAllModals() {
    // Clear modal container
    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.innerHTML = '';
    }

    // Remove any stray modals in DOM
    document.querySelectorAll('.modal').forEach(modal => modal.remove());

    // Remove modal overlay if exists
    const overlay = document.getElementById('modalOverlay');
    if (overlay) overlay.remove();

    // Restore body scroll
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.body.style.paddingRight = '';
}
window.closeAllModals = closeAllModals;

// Confirmation Modal for Critical Actions
function showConfirmAction(title, message, actionLabel, onConfirm, onCancel = null) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    // CRITICAL: Set higher z-index so confirmations appear above other modals
    modal.style.zIndex = '10000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body" style="text-align: center; padding: 1.5rem;">
                <div style="margin-bottom: 1.5rem; font-size: 0.95rem; color: #333; line-height: 1.6;">
                    ${message}
                </div>
                <div style="display: flex; gap: 0.5rem; justify-content: center;">
                    <button class="btn btn-secondary" onclick="closeModal();" style="padding: 0.75rem 1.5rem; background: #95a5a6;">
                        Cancel
                    </button>
                    <button class="btn btn-primary" onclick="closeModal(); (${onConfirm.toString()})()" style="padding: 0.75rem 1.5rem; background: #e74c3c;">
                        ${actionLabel}
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalContainer').appendChild(modal);
}

function showPasswordModal(email) {
    return new Promise((resolve) => {
        const modalId = 'passwordModal-' + Date.now();
        const modal = createModal('Verify Your Password', `
            <div style="padding: 1.5rem;">
                <p style="margin-bottom: 1rem; color: #666; font-size: 0.95rem;">
                    For security, please enter your password to continue.
                </p>
                
                <form id="passwordModalForm-${modalId}" style="display: flex; flex-direction: column; gap: 1rem;">
                    <div>
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333;">
                            Password
                        </label>
                        <input 
                            type="password" 
                            id="passwordModalInput-${modalId}" 
                            class="q-input" 
                            placeholder="Enter your password" 
                            style="width: 100%; padding: 0.75rem; border: 1px solid #DDD; border-radius: 4px; font-size: 1rem; box-sizing: border-box;"
                            autocomplete="current-password"
                        />
                        <p id="passwordModalError-${modalId}" style="color: #E74C3C; font-size: 0.85rem; margin-top: 0.5rem; display: none;"></p>
                    </div>

                    <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
                        <button 
                            type="button" 
                            id="passwordModalCancel-${modalId}"
                            class="btn-secondary" 
                            style="flex: 1; padding: 0.75rem; border: 1px solid #DDD; background: #F5F5F5; border-radius: 4px; cursor: pointer; font-weight: 600;"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            class="btn-primary" 
                            style="flex: 1; padding: 0.75rem; background: #2980B9; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600;"
                        >
                            Verify
                        </button>
                    </div>
                </form>
            </div>
        `);

        document.getElementById('modalContainer').appendChild(modal);
        modal.classList.add('active');

        const passwordInput = document.getElementById('passwordModalInput-' + modalId);
        const errorElement = document.getElementById('passwordModalError-' + modalId);
        const form = document.getElementById('passwordModalForm-' + modalId);
        const cancelBtn = document.getElementById('passwordModalCancel-' + modalId);

        // Focus on password input
        setTimeout(() => passwordInput.focus(), 100);

        // Handle form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = passwordInput.value;

            if (!password) {
                errorElement.textContent = 'Password is required';
                errorElement.style.display = 'block';
                return;
            }

            closeModal();
            resolve(password);
        });

        // Handle cancel button
        cancelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal();
            resolve(null);
        });
    });
}

// ==========================================
// LOADING SCREEN FUNCTIONS
// ==========================================
function showLoading(text = 'Loading...') {
    const loadingScreen = document.getElementById('loadingScreen');
    const loadingText = document.getElementById('loadingText');
    if (loadingScreen && loadingText) {
        // Remove any trailing dots from the provided text so the CSS-added
        // animated ellipsis (via ::after) is the only set of dots shown.
        const cleanText = (typeof text === 'string') ? text.replace(/\.+$/, '') : text;
        loadingText.textContent = cleanText;
        loadingScreen.classList.add('active');
    }
}

function hideLoading() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.classList.remove('active');
    }
}

// ==========================================
// SKELETON LOADING FUNCTIONS
// ==========================================
function showSkeletonStats() {
    return `
        <div class="stats-grid">
            ${Array(4).fill(`
                <div class="skeleton-stat-card">
                    <div class="skeleton-stat-header">
                        <div class="skeleton-stat-icon skeleton" style="width:40px;height:40px;"></div>
                        <div class="skeleton-stat-trend skeleton" style="width:60px;height:20px;"></div>
                    </div>
                    <div class="skeleton-stat-label skeleton" style="width:100%;height:16px;margin-bottom:10px;"></div>
                    <div class="skeleton-stat-value skeleton" style="width:80%;height:28px;margin-bottom:10px;"></div>
                    <div class="skeleton-stat-description skeleton" style="width:60%;height:14px;"></div>
                </div>
            `).join('')}
        </div>
    `;
}

function showSkeletonTable(rows = 5) {
    return `
        <div class="page-table-container">
            <table style="width:100%;">
                <thead style="display:none;"></thead>
                <tbody>
                    ${Array(rows).fill(`
                        <tr style="display:grid;grid-template-columns:repeat(8,1fr);gap:10px;padding:15px 0;border-bottom:1px solid #e0e0e0;">
                            ${Array(8).fill('<td><div class="skeleton" style="width:100%;height:20px;border-radius:4px;"></div></td>').join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function showSkeletonChart() {
    return `
        <div class="card">
            <div class="card-header">
                <div class="skeleton" style="width:200px;height:24px;border-radius:4px;margin-bottom:15px;"></div>
            </div>
            <div class="chart-container">
                <div class="skeleton" style="width:100%;height:300px;border-radius:4px;"></div>
            </div>
        </div>
    `;
}

function showSkeletonCards() {
    return `
        <div class="page-stats-grid">
            ${Array(3).fill(`
                <div class="page-stat-card" style="pointer-events:none;opacity:0.6;">
                    <div class="page-stat-header">
                        <div class="skeleton" style="width:100%;height:60px;border-radius:4px;"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function showSkeletonDashboard() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = showSkeletonStats() +
        `<div class="dashboard-grid" style="margin-top:20px;">` +
        showSkeletonChart() +
        showSkeletonChart() +
        `</div>`;
}

function showSkeletonOrdersPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = showSkeletonCards() + showSkeletonTable();
}

function showSkeletonInventoryPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = showSkeletonCards() + showSkeletonTable(8);
}

function showSkeletonBillingPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = showSkeletonStats() + showSkeletonTable(6);
}

function showSkeletonPayrollPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = showSkeletonCards() + showSkeletonTable(10);
}

function formatStatus(status) {
    // Normalize status for display: accepts space, hyphen or underscore separated values
    if (!status) return '';
    const normalized = String(status).replace(/[-\s]+/g, '_');
    return normalized.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function normalizeStatusForClass(status) {
    if (!status) return '';
    return String(status).replace(/[-\s]+/g, '_').toLowerCase();
}

function showMessage(title, message, type = 'info') {
    // Clear any existing modals first (except loading)
    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        const existingModals = modalContainer.querySelectorAll('.modal');
        existingModals.forEach(modal => {
            // Don't remove loading modals
            if (!modal.id || modal.id !== 'loadingScreen') {
                modal.remove();
            }
        });
    }

    const modal = createModal(title, `
        <div style="text-align:center;">
            <div style="margin-bottom:1.25rem;font-size:2.5rem;">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}
            </div>
            <p style="font-size:0.95rem;color:#333;line-height:1.7;margin-bottom:0;">${message}</p>
            <div style="margin-top:1.5rem;display:flex;gap:0.75rem;justify-content:center;">
                <button class="btn-primary" onclick="closeAllModals()" style="padding:0.7rem 1.75rem;background:linear-gradient(135deg, var(--gold-primary), var(--gold-dark));color:white;border:none;border-radius:6px;font-size:0.9rem;font-weight:600;cursor:pointer;transition:all 0.2s ease;font-family:'Source Sans 3',sans-serif;letter-spacing:0.05em;">OK</button>
            </div>
        </div>
    `);
    // CRITICAL: Set higher z-index so success/error messages appear above other modals
    modal.style.zIndex = '10000';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// ==========================================
// PACKAGING MODULE
// ==========================================
function loadPackagingContent() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="padding:0;">
            <div class="content-area" style="padding:24px 32px;">
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1.5rem;margin-bottom:2rem;">
                    <div style="background:white;padding:2rem;border-radius:14px;box-shadow:0 2px 8px rgba(44, 54, 57, 0.06);">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem;">
                            <div style="width:56px;height:56px;border-radius:10px;background:linear-gradient(135deg, #D4AF37, #B8941E);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(212, 175, 55, 0.25);font-size:28px;">📦</div>
                            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#576f72;">Total Orders Ready</div>
                        </div>
                        <div style="font-family:'Playfair Display',serif;font-size:44px;font-weight:700;color:#2c3639;" id="pkg_ordersReady">0</div>
                    </div>
                    <div style="background:white;padding:2rem;border-radius:14px;box-shadow:0 2px 8px rgba(44, 54, 57, 0.06);">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem;">
                            <div style="width:56px;height:56px;border-radius:10px;background:linear-gradient(135deg, #D4AF37, #B8941E);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(212, 175, 55, 0.25);font-size:28px;">⏳</div>
                            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#576f72;">Pending Packaging</div>
                        </div>
                        <div style="font-family:'Playfair Display',serif;font-size:44px;font-weight:700;color:#2c3639;" id="pkg_pending">0</div>
                    </div>
                    <div style="background:white;padding:2rem;border-radius:14px;box-shadow:0 2px 8px rgba(44, 54, 57, 0.06);">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem;">
                            <div style="width:56px;height:56px;border-radius:10px;background:linear-gradient(135deg, #D4AF37, #B8941E);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(212, 175, 55, 0.25);font-size:28px;">✅</div>
                            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#576f72;">Packaged Orders</div>
                        </div>
                        <div style="font-family:'Playfair Display',serif;font-size:44px;font-weight:700;color:#2c3639;" id="pkg_completed">0</div>
                    </div>
                    <div style="background:white;padding:2rem;border-radius:14px;box-shadow:0 2px 8px rgba(44, 54, 57, 0.06);">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:1.5rem;">
                            <div style="width:56px;height:56px;border-radius:10px;background:linear-gradient(135deg, #D4AF37, #B8941E);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(212, 175, 55, 0.25);font-size:28px;">🚚</div>
                            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#576f72;">Ready for Delivery</div>
                        </div>
                        <div style="font-family:'Playfair Display',serif;font-size:44px;font-weight:700;color:#2c3639;" id="pkg_readyDelivery">0</div>
                    </div>
                </div>

                <!-- Search moved into Orders Ready card header -->

                <div class="orders-section" style="margin-top:20px;">
                    <div class="section-header">
                        <div style="width:100%;">
                            <h2 style="margin:0 0 0.25rem 0;">Orders Ready for Packaging</h2>
                            <p style="color: #576f72; margin: 0.25rem 0 1rem 0; display:block;">Find and filter orders ready for packaging</p>
                        </div>
                    </div>
                    <div style="margin-bottom: 1.5rem;">
                        <input type="text" id="pkg_search" class="search-input" placeholder="Search by Order ID or Customer..." style="width:100%; padding:0.75rem 1rem; border:2px solid #F0EBE3; border-radius:10px; font-size:0.95rem;" onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#F0EBE3'">
                    </div>
                    <div style="display:flex;justify-content:flex-end;margin-bottom:1rem;">
                        <select id="pkg_status_filter" class="status-filter" onchange="filterPackagingOrders()" style="width:220px;padding:0.6rem 0.75rem;border-radius:8px;border:1px solid #eee;">
                            <option value="">All Status</option>
                            <option value="production complete">Ready for Packaging</option>
                            <option value="packaging in progress">Packaging in Progress</option>
                            <option value="packaged">Packaged</option>
                            <option value="ready for delivery">Ready for Delivery</option>
                            <option value="ready for pickup">Ready for Pickup</option>
                        </select>
                    </div>
                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Delivery Type</th>
                                    <th>Garment Type</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="pkg_ordersBody">
                                <tr>
                                    <td colspan="7">
                                        <div class="empty-state">
                                            <div class="empty-icon-wrapper">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                                            </div>
                                            <h3>No orders ready for packaging</h3>
                                            <p>Orders will appear here once they complete quality control</p>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
    renderPackagingOrders();
}

function renderPackagingOrders() {
    const body = document.getElementById('pkg_ordersBody');
    // If tbody is not yet parsed/available, retry a few times (handles timing/parsing races)
    if (!body) {
        window._pkgRenderRetries = (window._pkgRenderRetries || 0) + 1;
        if (window._pkgRenderRetries <= 10) {
            console.warn('pkg_ordersBody not found, retrying renderPackagingOrders()', window._pkgRenderRetries);
            setTimeout(renderPackagingOrders, 100);
            return;
        } else {
            console.error('pkg_ordersBody not found after retries');
        }
    }
    if (!body) return;

    // Get orders that are ready for packaging
    // For delivery orders: show through packaged and ready_for_delivery stages
    // For pickup orders: show through packaged and ready_for_pickup stages (mirror delivery flow)
    // Exclude orders that have been discarded
    const orders = (AppState.orders || []).filter(o => {
        if (o.isDiscarded) return false; // Exclude discarded orders
        if (o.status === 'production_complete') return true;
        if (o.deliveryType === 'for_delivery' && (o.status === 'packaged' || o.status === 'ready_for_delivery')) return true;
        if (o.deliveryType === 'for_pickup' && (o.status === 'packaged' || o.status === 'ready_for_pickup')) return true;
        return false;
    });

    if (orders.length === 0) {
        body.innerHTML = '<tr style="border-bottom:1px solid var(--border);"><td colspan="7" style="padding:0.75rem;text-align:center;color:var(--text-muted);">No orders ready for packaging</td></tr>';
        return;
    }

    body.innerHTML = orders.map(o => {
        const status = o.status || 'pending';
        const deliveryType = o.deliveryType || 'for_delivery';
        const deliveryDisplay = deliveryType === 'for_pickup' ? 'Pick Up' : 'Delivery';
        const deliveryBadge = `<span style="font-size:0.8rem;padding:0.25rem 0.5rem;background:${deliveryType === 'for_pickup' ? '#E3F2FD' : '#C8E6C9'};color:${deliveryType === 'for_pickup' ? '#1976D2' : '#2E7D32'};border-radius:3px;">${deliveryDisplay}</span>`;
        const statusBadge = `<span style="font-size:0.8rem;padding:0.25rem 0.5rem;background:#E8F5E9;color:#2E7D32;border-radius:3px;"> ${status.replace(/_/g, ' ')}</span>`;
        return `<tr style="border-bottom:1px solid var(--border);">
            <td style="padding:0.5rem;">${o.orderId || 'N/A'}</td>
            <td style="padding:0.5rem;">${o.customerName || '-'}</td>
            <td style="padding:0.5rem;">${deliveryBadge}</td>
            <td style="padding:0.5rem;">${o.garmentType || '-'}</td>
            <td style="padding:0.5rem;">${o.quantity || 0}</td>
            <td style="padding:0.5rem;">${statusBadge}</td>
            <td style="padding:0.5rem;">
                <button class="action-btn action-btn-view" onclick="openPackagingDetailsModal('${o.orderId}')" style="font-size:0.75rem;padding:0.3rem 0.6rem;margin-right:0.25rem;">View</button>
                ${(() => {
                if (o.status === 'production_complete') {
                    const batch = (AppState.productions || []).find(p => p.orderRef === o.orderId || p.jobOrderRef === o.orderId);
                    if (!batch) return '';
                    if (batch.qcStatus === 'passed') {
                        return `<button class="action-btn action-btn-edit" onclick="markPackagingComplete('${o.orderId}')" style="font-size:0.75rem;padding:0.3rem 0.6rem;margin-right:0.25rem;">Packaged</button>`;
                    } else if (batch.qcStatus === 'failed') {
                        return `<span style="font-size:0.75rem;padding:0.3rem 0.6rem;background:#FFCCBC;color:#D84315;border-radius:3px;">❌ QC Failed</span>`;
                    } else {
                        // pending
                        return `<span style="font-size:0.75rem;padding:0.3rem 0.6rem;background:#FFF4E5;color:#F39C12;border-radius:3px;">⏳ Pending QC</span>`;
                    }
                }
                return '';
            })()}
                ${(() => {
                if (o.status === 'packaged') {
                    if (o.deliveryType === 'for_delivery' || !o.deliveryType) {
                        return `<button class="action-btn action-btn-delete" onclick="markReadyForDelivery('${o.orderId}')" style="font-size:0.75rem;padding:0.3rem 0.6rem;margin-right:0.25rem;">Ready</button>`;
                    }
                    if (o.deliveryType === 'for_pickup') {
                        return `<button class="action-btn action-btn-delete" onclick="markReadyForPickup('${o.orderId}')" style="font-size:0.75rem;padding:0.3rem 0.6rem;margin-right:0.25rem;">Ready</button>`;
                    }
                }
                return '';
            })()}
            </td>
        </tr>`;
    }).join('');

    // Update stats (all orders)
    const stats = {
        // combined ready (delivery or pickup)
        readyForAny: AppState.orders.filter(o => o.status === 'ready_for_delivery' || o.status === 'ready_for_pickup').length,
        pendingPickup: AppState.orders.filter(o => o.status === 'ready_for_pickup').length,
        pendingPackaging: AppState.orders.filter(o => o.status === 'production_complete').length,
        packaged: AppState.orders.filter(o => o.status === 'packaged').length
    };

    const elTotal = document.getElementById('pkg_ordersReady');
    const elPending = document.getElementById('pkg_pending');
    const elPackaged = document.getElementById('pkg_completed');
    const elReady = document.getElementById('pkg_readyDelivery');

    // 'Total Orders Ready' should reflect orders ready for delivery or pickup
    if (elTotal) elTotal.textContent = stats.readyForAny;
    if (elPending) elPending.textContent = stats.pendingPackaging;
    if (elPackaged) elPackaged.textContent = stats.packaged;
    if (elReady) elReady.textContent = stats.readyForAny;
}

function filterPackagingOrders() {
    const search = document.getElementById('pkg_search')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('pkg_status_filter')?.value || '';

    const rows = document.querySelectorAll('#pkg_ordersBody tr');
    rows.forEach(row => {
        if (row.textContent.toLowerCase().includes(search) && (!statusFilter || row.textContent.includes(statusFilter))) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

async function markPackagingComplete(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const modal = createModal('Confirm Packaging Complete', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark order <strong>${orderId}</strong> as packaged?</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Item: <strong>${order.garmentType}</strong> (${order.quantity} pcs)</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="markPackagingCompleteConfirmed('${orderId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Confirm</button>
            </div>
        </div>
        `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function markPackagingCompleteConfirmed(orderId) {
    showLoading('Marking as packaged...');
    try {
        // Update order status
        const order = AppState.orders.find(o => o.orderId === orderId);
        if (order) {
            order.status = 'packaged';
        }

        // Update related batch if exists
        const batch = AppState.productions.find(p => p.orderRef === orderId);
        if (batch) {
            batch.stage = 'Packing';
            batch.packedDate = new Date().toLocaleDateString('en-US');
        }

        await syncNow();
        if (typeof autoSendSMS === 'function') await autoSendSMS(orderId, 'packaging');
        hideLoading();
        renderPackagingOrders();
        showMessage('Success', 'Order marked as packaged!', 'success');
        closeModal();
    } catch (error) {
        hideLoading();
        console.error('Error marking as packaged:', error);
        showMessage('Error', 'Failed to update order: ' + error.message, 'error');
    }
}

async function markReadyForDelivery(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const modal = createModal('Confirm Ready for Delivery', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark order <strong>${orderId}</strong> as ready for delivery?</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Item: <strong>${order.garmentType}</strong> (${order.quantity} pcs)</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="markReadyForDeliveryConfirmed('${orderId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Confirm</button>
            </div>
        </div>
        `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function markReadyForDeliveryConfirmed(orderId) {
    showLoading('Marking as ready for delivery and creating delivery record...');
    try {
        // Update order status
        const order = AppState.orders.find(o => o.orderId === orderId);
        if (!order) {
            hideLoading();
            showMessage('Error', 'Order not found', 'error');
            return;
        }

        // Check if order is discarded
        if (order.isDiscarded) {
            hideLoading();
            showMessage('Error', 'Cannot process discarded order', 'error');
            return;
        }

        const relatedJobOrder = (AppState.jobOrders || []).find(jo =>
            String(jo.orderRef || '') === String(orderId) ||
            String(jo.jobId || '') === String(order.jobOrderRef || '') ||
            String(jo.id || '') === String(order.jobOrderId || '') ||
            String(jo.id || '') === String(order.jobOrderRef || '')
        ) || null;
        const paymentStatus = relatedJobOrder && typeof getBillingPaymentStatus === 'function'
            ? getBillingPaymentStatus(relatedJobOrder)
            : 'unknown';
        if (paymentStatus !== 'paid') {
            hideLoading();
            showMessage('Payment Required', 'Delivery orders can only be updated to Out for Delivery once the billing is fully paid.', 'warning');
            return;
        }

        order.status = 'ready_for_delivery';

        // Update related batch if exists
        const batch = AppState.productions.find(p => p.orderRef === orderId);
        if (batch) {
            batch.stage = 'Ready for Delivery';
            batch.readyDate = new Date().toLocaleDateString('en-US');
        }

        if (typeof ensureDeliveryRecordForOrder === 'function') {
            await ensureDeliveryRecordForOrder(order, batch, { status: 'ready_for_delivery' });
        }
        // Reserve/remove items from Inventory Catalog since they're now allocated/reserved
        if (batch && batch.batchId) {
            // Use same SKU format as when QC added produced items (`PROD-{batchId}`)
            const producedSku = `PROD-${batch.batchId}`;
            const catalogIndex = (AppState.inventoryCatalogItems || []).findIndex(i => i.sku === producedSku);
            if (catalogIndex !== -1) {
                const catalogItem = AppState.inventoryCatalogItems[catalogIndex];
                catalogItem.quantity = Math.max(0, (catalogItem.quantity || 0) - (order.quantity || 0));
                if (catalogItem.quantity === 0) {
                    AppState.inventoryCatalogItems.splice(catalogIndex, 1);
                }
            }
        }

        await syncNow();
        if (typeof autoSendSMS === 'function') await autoSendSMS(orderId, 'ready_for_delivery');
        hideLoading();
        renderPackagingOrders();
        if (typeof renderOrderCatalog === 'function') renderOrderCatalog();
        if (typeof updateInventoryStatistics === 'function') updateInventoryStatistics();
        updateDashboardStats();

        closeModal();
        showMessage('Success', 'Order marked as ready for delivery. Continue tracking it from the Delivery module.', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error marking ready:', error);
        showMessage('Error', 'Failed to update order: ' + error.message, 'error');
    }
}

function openAddPackagingModal() {
    // Open modal to create a packaging entry for a production batch
    const available = (AppState.productions || []).filter(p => ['quality_passed', 'packaging_pending'].includes(p.stage));
    if (available.length === 0) {
        showMessage('No Batches', 'There are no production batches ready for packaging.', 'info');
        return;
    }

    const options = available.map(p => `<option value="${p.batchId}">${p.batchId} — ${p.garmentType} (${p.quantity} pcs)</option>`).join('');
    const modal = createModal('Add Packaging Entry', `
        <div style="padding:1rem;">
            <form id="addPackagingForm">
                <div style="margin-bottom:0.75rem;">
                    <label style="display:block;margin-bottom:0.25rem;color:#666">Select Batch</label>
                    <select id="pkg_batch" style="width:100%;padding:0.5rem;border:1px solid #DDD;border-radius:4px;">${options}</select>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:0.75rem;">
                    <div>
                        <label style="display:block;margin-bottom:0.25rem;color:#666">Packager</label>
                        <input type="text" id="pkg_packager" style="width:100%;padding:0.5rem;border:1px solid #DDD;border-radius:4px;" placeholder="Name" />
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:0.25rem;color:#666">Boxes</label>
                        <input type="number" id="pkg_boxes" min="0" value="1" style="width:100%;padding:0.5rem;border:1px solid #DDD;border-radius:4px;" />
                    </div>
                </div>
                <div style="margin-bottom:0.75rem;">
                    <label style="display:block;margin-bottom:0.25rem;color:#666">Notes</label>
                    <textarea id="pkg_notes" style="width:100%;padding:0.5rem;border:1px solid #DDD;border-radius:4px;" rows="3"></textarea>
                </div>
                <div style="text-align:right;">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="margin-left:0.5rem;">Create Packaging</button>
                </div>
            </form>
        </div>
        `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    document.getElementById('addPackagingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const batchId = document.getElementById('pkg_batch').value;
        const packager = document.getElementById('pkg_packager').value || (AppState.currentUser?.username || 'packager');
        const boxes = parseInt(document.getElementById('pkg_boxes').value) || 0;
        const notes = document.getElementById('pkg_notes').value || '';

        const batch = AppState.productions.find(b => b.batchId === batchId);
        if (!batch) {
            showMessage('Error', 'Selected batch not found', 'error');
            return;
        }

        // Create or update packaging metadata on the production batch
        batch.stage = 'packaging_pending';
        batch.packaging = batch.packaging || {};
        batch.packaging.packager = packager;
        batch.packaging.boxes = boxes;
        batch.packaging.notes = notes;
        batch.packaging.createdDate = new Date().toLocaleDateString();
        batch.packaging.createdBy = AppState.currentUser?.username || 'system';

        await syncNow();
        closeModal();
        renderPackagingOrders();
        showMessage('Success', 'Packaging entry created for ' + batchId, 'success');
    });
}

function markReadyForPickup(orderId) {
    const order = AppState.orders.find(o => o.orderId === orderId);
    if (!order) return;
    const modal = createModal('Confirm Ready for Pickup', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #333;">Mark order <strong>${orderId}</strong> as ready for pickup?</p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">Item: <strong>${order.garmentType}</strong> (${order.quantity} pcs)</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="markReadyForPickupConfirmed('${orderId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Confirm</button>
            </div>
        </div>
        `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function markReadyForPickupConfirmed(orderId) {
    showLoading('Marking as ready for pickup...');
    try {
        const order = AppState.orders.find(o => o.orderId === orderId);
        if (!order) {
            hideLoading();
            showMessage('Error', 'Order not found', 'error');
            return;
        }

        // Check if order is discarded
        if (order.isDiscarded) {
            hideLoading();
            showMessage('Error', 'Cannot process discarded order', 'error');
            return;
        }

        order.status = 'ready_for_pickup';

        // Update related batch if exists
        const batch = AppState.productions.find(p => p.orderRef === orderId);
        if (batch) {
            batch.stage = 'Ready for Pickup';
            batch.readyDate = new Date().toLocaleDateString('en-US');
        }

        await syncNow();
        if (typeof autoSendSMS === 'function') await autoSendSMS(orderId, 'ready_for_pickup');
        hideLoading();
        renderPackagingOrders();
        updateDashboardStats();
        updateBillingBadges();
        closeModal();
        showMessage('Success', 'Order marked as ready for pickup. Create an invoice when ready.', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error marking ready for pickup:', error);
        showMessage('Error', 'Failed to update order: ' + error.message, 'error');
    }
}

function openPackagingDetailsModal(orderId) {
    // Show order + production details in modal
    const order = AppState.orders.find(o => o.orderId === orderId) || {};
    const prod = AppState.productions.find(p => p.orderRef === orderId);

    if (!order || !prod) {
        return showMessage('Not Found', 'Order or production batch not found', 'error');
    }

    const deliveryType = order.deliveryType || 'for_delivery';
    const deliveryDisplay = deliveryType === 'for_pickup' ? 'Pick Up' : 'Delivery';

    const modal = createModal('Packaging Details - ' + orderId, `
        <div style="padding:1rem;max-height:520px;overflow:auto;">
            <div style="margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid #ddd;">
                <h3 style="margin:0 0 1rem 0;">Order Details</h3>
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Customer:</strong> ${order.customerName || '-'}</p>
                <p><strong>Delivery Type:</strong> <span style="display:inline-block;padding:0.25rem 0.5rem;background:${deliveryType === 'for_pickup' ? '#E3F2FD' : '#C8E6C9'};color:${deliveryType === 'for_pickup' ? '#1976D2' : '#2E7D32'};border-radius:3px;">${deliveryDisplay}</span></p>
                ${deliveryType === 'for_delivery' ? `<p><strong>Delivery Address:</strong> ${order.deliveryAddress || '-'}</p>` : '<p><strong>Pick Up Location:</strong> <em>To be confirmed at warehouse</em></p>'}
                <p><strong>Garment Type:</strong> ${order.garmentType || '-'}</p>
                <p><strong>Quantity:</strong> ${order.quantity || 0} pcs</p>
                <p><strong>Status:</strong> ${order.status.replace(/_/g, ' ')}</p>
            </div>
            <div style="margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid #ddd;">
                <h3 style="margin:0 0 1rem 0;">Production Batch</h3>
                <p><strong>Batch ID:</strong> ${prod.batchId}</p>
                <p><strong>Stage:</strong> ${prod.currentStage || '-'}</p>
                <p><strong>Progress:</strong> ${prod.progress || 0}%</p>
                <p><strong>Assigned Worker:</strong> ${prod.assignedWorker || '-'}</p>
                <p><strong>Created:</strong> ${prod.createdDate}</p>
            </div>
            <div style="margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid #ddd;">
                <h3 style="margin:0 0 1rem 0;">Design Files</h3>
                ${(() => {
            const files = order.files || [];
            if (files.length === 0) {
                return '<p style="margin: 0.5rem 0; color: #999; font-style: italic;">No design files uploaded</p>';
            }
            return '<div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.75rem;">' +
                files.map(f => {
                    const isImage = /image\/(png|jpg|jpeg|gif|webp)/i.test(f.type);
                    if (isImage) {
                        return `<div style="border: 1px solid #ddd; border-radius: 4px; overflow: hidden; max-width:100%;"><img src="${f.data}" style="max-width: 100%; max-height: 200px; display: block;"></div>`;
                    } else {
                        return `<div style="padding: 0.75rem; background: #f5f5f5; border: 1px solid #ddd; border-radius: 4px; color: #666; font-size: 0.9rem;">📄 ${f.name}</div>`;
                    }
                }).join('') +
                '</div>';
        })()}
            </div>
            <div style="margin-top:1rem;text-align:center;">
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
        `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// =====================
// Smoke test helper (MySQL mode - no-op)
// =====================
async function runSmokeTest() {
    console.log('Smoke test not available in MySQL mode.');
}


// ── initializeMainLayout ──────────────────────────────────
// Called after login or session restore to show the main app
// and populate the sidebar with the current user's info.
function initializeMainLayout() {
    // Hide login page, show main layout
    const loginPage = document.getElementById('loginPage');
    const mainLayout = document.getElementById('mainLayout');
    if (loginPage) loginPage.style.display = 'none';
    if (mainLayout) mainLayout.style.display = 'flex';

    // Populate user info in the sidebar
    const user = AppState.currentUser;
    if (!user) return;

    const nameEl = document.getElementById('userName');
    const roleEl = document.getElementById('userRole');
    const avatarEl = document.getElementById('userAvatar');

    if (nameEl) nameEl.textContent = user.fullName || user.username || 'User';
    if (roleEl) roleEl.textContent = user.role || 'Staff';
    if (avatarEl) {
        // Show initials in the avatar circle
        const initials = (user.fullName || user.username || 'U')
            .split(' ')
            .map(w => w[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
        avatarEl.textContent = initials;
    }

    console.log('✓ Main layout initialized for:', user.username);

    // Apply role-based permissions (hides admin-only elements for staff, locks restricted nav items)
    if (typeof applyRolePermissions === 'function') applyRolePermissions();
    if (typeof setupUserMenuHandlers === 'function') setupUserMenuHandlers();
}

// ── setHeaderActions ─────────────────────────────────────
// No-op shim — buttons are now injected by loadPageContent after page.fn() runs.
function setHeaderActions(buttonsHTML) {
    // Kept for backward-compat calls (e.g. billing-delivery.js clearing)
    const bar = document.getElementById('pageActionBar');
    if (bar && !buttonsHTML) { bar.innerHTML = ''; bar.style.display = 'none'; }
}

// ── loadPageContent ───────────────────────────────────────
// Central page router – maps page names to their load functions.
// Called by navigateTo() in auth.js.
function loadPageContent(pageName) {
    const contentArea = document.getElementById('contentArea');
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');

    // Clear current content and header buttons
    if (contentArea) contentArea.innerHTML = '';
    setHeaderActions('');


    const btnStyle = `style="padding:9px 18px;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;"`;
    const primaryBtn = (label, fn) => `<button ${btnStyle} style="padding:9px 18px;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;" onclick="${fn}">${label}</button>`;
    const secondaryBtn = (label, fn) => `<button ${btnStyle} style="padding:9px 18px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;background:white;color:#374151;" onclick="${fn}">${label}</button>`;

    const pages = {
        dashboard: {
            title: 'Dashboard', subtitle: 'Overview of your system',
            buttons: '',
            fn: () => { if (typeof loadDashboardContent === 'function') loadDashboardContent(); }
        },
        employees: {
            title: 'Employees', subtitle: 'Manage employee profiles and staff records',
            buttons: '',
            fn: () => {
                if (typeof loadEmployeesModule === 'function') loadEmployeesModule();
            }
        },
        attendance: {
            title: 'Attendance', subtitle: 'Track daily attendance and work hours',
            buttons: '',
            fn: () => {
                if (typeof loadAttendanceModule === 'function') loadAttendanceModule();
            }
        },
        payroll: {
            title: 'Payroll', subtitle: 'Review payroll records and payroll summaries',
            buttons: '',
            fn: () => {
                if (typeof loadPayrollModule === 'function') loadPayrollModule();
            }
        },
        joborders: {
            title: 'Job Orders', subtitle: 'Manage customer orders and job orders',
            buttons: '',
            fn: () => { if (typeof loadJobOrdersContent === 'function') loadJobOrdersContent(); }
        },
        production: {
            title: 'Production & Quality', subtitle: 'Track batches, quality control, and production status',
            buttons: '',
            fn: () => { if (typeof loadProductionContent === 'function') loadProductionContent(); }
        },
        inventory: {
            title: 'Inventory', subtitle: 'Manage materials, garments, and catalog',
            buttons: '',
            fn: () => { if (typeof loadInventoryContent === 'function') loadInventoryContent(); }
        },
        billing: {
            title: 'Billing & Notifications', subtitle: 'Invoices, payments, and SMS client alerts',
            buttons: () => [
                secondaryBtn('+ Receipt', 'openGenerateReceiptModal()'),
                primaryBtn('+ Invoice', 'openCreateInvoiceModal()')
            ].join(''),
            fn: () => { if (typeof loadBillingContent === 'function') loadBillingContent(); }
        },
        delivery: {
            title: 'Delivery Management', subtitle: 'Manage delivery handoff, status updates, and SMS notices',
            buttons: '',
            fn: () => { if (typeof loadDeliveryContent === 'function') loadDeliveryContent(); }
        },
        delivery_sms: {
            title: 'Delivery SMS Notifications', subtitle: 'Send and manage delivery-related SMS notifications',
            buttons: '',
            fn: () => { if (typeof loadDeliveryContent === 'function') loadDeliveryContent('sms'); }
        },
        reports: {
            title: 'Reports', subtitle: 'Business analytics and summaries',
            buttons: '',
            fn: () => { if (typeof loadReportsContent === 'function') loadReportsContent(); }
        },
        settings: {
            title: 'User Settings', subtitle: 'Manage your account and staff access tools',
            buttons: '',
            fn: () => { if (typeof loadUserSettingsContent === 'function') loadUserSettingsContent(); }
        },
        settings_account: {
            title: 'My Account', subtitle: 'Manage your login, password, and account profile',
            buttons: '',
            fn: () => { if (typeof loadUserSettingsContent === 'function') loadUserSettingsContent('account'); }
        },
        settings_staff: {
            title: 'Staff Accounts', subtitle: 'Create and manage staff login accounts',
            buttons: '',
            fn: () => { if (typeof loadUserSettingsContent === 'function') loadUserSettingsContent('staff'); }
        },
        notifications: {
            title: 'Billing & Notifications', subtitle: 'Invoices, payments, and SMS client alerts',
            buttons: '',
            fn: () => { if (typeof loadBillingContent === 'function') loadBillingContent('sms'); }
        },
        packaging: {
            title: 'Packaging', subtitle: 'Manage packaging and pickup',
            buttons: () => primaryBtn('+ Add Packaging', 'openAddPackagingModal()'),
            fn: () => { if (typeof loadPackagingContent === 'function') loadPackagingContent(); }
        }
    };

    const page = pages[pageName];
    if (!page) {
        console.warn('loadPageContent: unknown page:', pageName);
        if (contentArea) contentArea.innerHTML = `<div style="padding:40px;text-align:center;color:#999;">Page "${pageName}" not found.</div>`;
        return;
    }

    if (pageTitle) pageTitle.textContent = page.title;
    if (pageSubtitle) pageSubtitle.textContent = page.subtitle;

    // ── Floating ? help button (bottom-right corner, never interferes with UI) ─
    (function injectHelpButton(pn) {
        // Always remove any existing help button and overlay first
        const existingBtn = document.getElementById('pageHelpBtn');
        if (existingBtn) existingBtn.remove();
        const existingOverlay = document.getElementById('pageHelpOverlay');
        if (existingOverlay) existingOverlay.remove();

        const helpContent = {
            dashboard: {
                title: 'Dashboard',
                sections: [
                    { icon: '📊', heading: 'What is this page?', body: 'Your real-time command center. Shows a live summary of every part of the business — revenue, orders, inventory, and employees — all in one place.' },
                    { icon: '💰', heading: 'Total Revenue card', body: 'Shows total amount actually collected from clients across all invoices. This comes from your Billing page payments (amountPaid) — not invoice totals.' },
                    { icon: '📋', heading: 'Orders & Job Orders cards', body: 'Counts active customer orders and job orders currently in progress. Click them to navigate directly to those modules.' },
                    { icon: '📦', heading: 'Inventory Alert card', body: 'Highlights how many materials are low-stock or out-of-stock. A red count means immediate reordering is needed.' },
                    { icon: '👥', heading: 'Employees card', body: 'Shows active headcount. Absent employees today reduce the present count shown here.' },
                    { icon: '📈', heading: 'Revenue Chart', body: 'Bar chart of revenue by period. Use the dropdown (Daily / This Week / This Year / Last 6 Months / Last 12 Months) to change the view. Each bar = payments received in that period.' },
                    { icon: '⚡', heading: 'Quick Actions', body: 'Shortcut buttons to the most common tasks: New Order, Production, Inventory, Reports. Saves you from navigating the sidebar.' },
                    { icon: '🕐', heading: 'Recent Activity feed', body: 'Live log of the latest events: new orders, payments received, and inventory updates. Most recent is always on top.' }
                ]
            },
            joborders: {
                title: 'Job Orders',
                sections: [
                    { icon: '📋', heading: 'What is this page?', body: 'Where all customer work begins. When a client requests garments, you create a Job Order here. It tracks the client details, garment type, quantity, service type, due date, and pricing.' },
                    { icon: '➕', heading: 'Creating a Job Order', body: 'Click "+ New Job Order" to open the creation form. Fill in client name, garment type, quantity, service type (Production Development, Embroidery, Printing, or Cutting & Sewing), and delivery preference (Pickup or Delivery). The system checks capacity before accepting.' },
                    { icon: '📅', heading: 'Scheduling & Capacity', body: 'The built-in scheduler checks how many active batches are running. Orders with due dates more than 30 days away bypass capacity limits. For urgent orders, you\'ll see a warning if production is near full.' },
                    { icon: '🗓️', heading: 'Calendar view', body: 'Toggle to Calendar view to see job orders laid out by due date. Useful for spotting scheduling conflicts or busy weeks at a glance.' },
                    { icon: '📊', heading: 'Status flow', body: 'Job Orders move through: Draft → Confirmed → In Production → Quality Check → Ready for Pickup/Delivery → Completed. Each status change is logged.' },
                    { icon: '🔗', heading: 'Linked modules', body: 'Once confirmed, a Job Order automatically links to Production (for batch tracking), Inventory (for material deductions), and Billing (for invoice generation).' },
                    { icon: '🔍', heading: 'Filtering', body: 'Filter by status, service type, delivery type, or date range. Search by job order ID or client name.' }
                ]
            },
            production: {
                title: 'Production & Quality',
                sections: [
                    { icon: '⚙️', heading: 'What is this page?', body: 'Tracks every active manufacturing batch from start to finish. Each batch corresponds to a Job Order and moves through a pipeline of stages specific to its service type.' },
                    { icon: '🏭', heading: 'Active Orders tab', body: 'Shows all batches currently in production. Each row shows the batch ID, client, garment type, current pipeline stage, and delivery type. Click any row to update its status.' },
                    { icon: '📜', heading: 'Order History tab', body: 'Shows completed and delivered batches. Useful for reviewing past work, checking turnaround times, or tracing a previous order.' },
                    { icon: '🔄', heading: 'Pipeline stages', body: 'Each service type has its own stage sequence:\n• Cutting & Sewing: Cutting → Sewing → QC → Packaging\n• Embroidery: Digitizing → Embroidery → QC → Packaging\n• Printing: Pre-press → Printing → Curing → QC → Packaging\n• Production Development: Sampling → Approval → Full Production → QC → Packaging' },
                    { icon: '✅', heading: 'Updating a batch', body: 'Click the update button on any batch to open the update modal. Select the new status from the pipeline, enter actual quantities produced, and note any quality issues.' },
                    { icon: '🔍', heading: 'Search & filters', body: 'Search by job ID or client name. Filter by status or service type to narrow down the list.' },
                    { icon: '📦', heading: 'Connection to Packaging', body: 'Once a batch reaches "Production Complete," it automatically appears in the Packaging page for final packaging steps.' }
                ]
            },
            inventory: {
                title: 'Inventory',
                sections: [
                    { icon: '📦', heading: 'What is this page?', body: 'Tracks all physical materials and finished goods. It has three tabs: Materials Inventory, Finished Goods, and Rejected Items.' },
                    { icon: '🧵', heading: 'Materials Inventory tab', body: 'Lists all raw materials (fabrics, threads, buttons, zippers, etc.) with current stock quantity, unit, reorder threshold, and status (Available / Low Stock / Out of Stock).' },
                    { icon: '⚠️', heading: 'Low Stock alerts', body: 'When a material\'s quantity falls at or below its reorder point, it turns yellow (Low Stock). When it hits zero, it turns red (Out of Stock). These also appear as alerts on the Dashboard.' },
                    { icon: '✅', heading: 'Finished Goods tab', body: 'Shows completed production batches ready to ship or already shipped. Each entry links back to its Job Order. Use "Mark as Shipped" once items leave the facility.' },
                    { icon: '❌', heading: 'Rejected Items tab', body: 'Logs garments that failed quality control — defect type, quantity rejected, and disposition (Can Rework / Reworked / Discarded). Helps track quality trends.' },
                    { icon: '🔄', heading: 'Automatic deductions', body: 'When a production batch is updated, the system automatically deducts required materials from inventory based on garment type and quantity.' },
                    { icon: '🔍', heading: 'Search & filter', body: 'Each tab has its own search bar and filters. Materials by category and stock status. Finished goods by shipping status. Rejections by defect type and disposition.' }
                ]
            },
            billing: {
                title: 'Billing & Notifications',
                sections: [
                    { icon: '💳', heading: 'What is this page?', body: 'Handles all financial transactions — invoices, payment recording, and tracking what each client owes or has paid.' },
                    { icon: '🧾', heading: 'Invoices list', body: 'Shows all invoices linked to job orders. Each invoice displays client name, job order reference, total amount, amount paid, balance due, and status (Unpaid / Partial / Paid).' },
                    { icon: '💰', heading: 'Recording a payment', body: 'Click on any invoice to open its detail view, then click "Record Payment." Enter the amount received, payment method (Cash, Bank Transfer, GCash, etc.), date, and reference number. Invoice status updates automatically.' },
                    { icon: '🧮', heading: 'How invoice amounts work', body: 'Invoice totals are computed from material costs + labor + overhead + profit margin. The "Amount Paid" field only increases when you record a payment — this is what the Dashboard revenue reflects.' },
                    { icon: '📱', heading: 'SMS Notifications', body: 'From any invoice, you can send an SMS to the client notifying them their order is ready for pickup or out for delivery.' },
                    { icon: '📊', heading: 'Payment history', body: 'Each invoice keeps a full log of every payment received with timestamps. You can view the receipt for any individual payment.' },
                    { icon: '🔍', heading: 'Filtering invoices', body: 'Filter by status (All / Unpaid / Partial / Paid) using the tab buttons at the top. Search by invoice ID, client name, or job order reference.' }
                ]
            },
            packaging: {
                title: 'Packaging',
                sections: [
                    { icon: '📦', heading: 'What is this page?', body: 'The final physical step before an order goes out. Orders appear here automatically once production is marked complete in the Production module.' },
                    { icon: '📊', heading: 'Stat cards', body: '4 cards show: Orders Ready (awaiting packaging), Pending Packaging (started but not done), Packaged Orders (fully packaged), and Ready for Delivery (waiting for dispatch).' },
                    { icon: '🔄', heading: 'Status flow', body: 'Orders move through: Production Complete → Packaging in Progress → Packaged → Ready for Delivery / Ready for Pickup. Update status using the Actions button on each row.' },
                    { icon: '🚚', heading: 'Delivery vs Pickup', body: 'The Delivery Type column shows whether the client chose delivery or pickup. Delivery orders go to the driver; pickup orders wait for the client to collect.' },
                    { icon: '🔍', heading: 'Search & filter', body: 'Search by Order ID or customer name. Filter by packaging status using the dropdown.' },
                    { icon: '🔗', heading: 'Connection to Billing', body: 'Once an order is marked Ready for Delivery/Pickup, an SMS notification can be triggered from the Billing page to alert the client.' }
                ]
            },
            payroll: {
                title: 'Employee & Payroll',
                sections: [
                    { icon: '👥', heading: 'What is this page?', body: 'Manages your entire workforce — employee profiles, daily attendance, and weekly pay calculations. It has 5 tabs: All Employees, Payroll, Attendance, History, and Weekly Payroll.' },
                    { icon: '🧑‍💼', heading: 'All Employees tab', body: 'Lists all active employees with their ID, department, role, and daily rate. Click "+ Add Employee" to register someone new. Terminated employees are hidden from this list.' },
                    { icon: '💰', heading: 'Payroll tab', body: 'Monthly payroll summary per employee. Calculates base pay from days present × daily rate. Click "Pay" to mark an employee\'s payroll as paid. Once paid, it locks.' },
                    { icon: '📅', heading: 'Attendance tab', body: 'Daily attendance entry. Set Status (Present / Absent / Late / Leave / Sick Leave), Time In, Time Out, and Overtime Hours per employee. Hit "Save Changes" when done. This drives all pay calculations.' },
                    { icon: '📜', heading: 'History tab', body: 'Read-only view of attendance for any past date. Use the date picker or Prev/Next buttons to browse. Shows time in/out, hours worked (auto-calculated), OT hours, and status. Export to CSV anytime.' },
                    { icon: '📊', heading: 'Weekly Payroll tab', body: 'Set a date range and it computes each employee\'s pay per week:\nBase Pay = Daily Rate × Days Present\nOT Pay = (Daily Rate ÷ 8) × 1.25 × OT Hours\nDeduction = 5% of Gross (SSS/PhilHealth/Pag-IBIG)\nNet Pay = Gross − Deduction' }
                ]
            },
            reports: {
                title: 'Reports & Analytics',
                sections: [
                    { icon: '📊', heading: 'What is this page?', body: 'Full business analytics view across all modules: job orders, production, billing, inventory, workforce, and deliveries. Also lets you generate and download formal PDF reports.' },
                    { icon: '📈', heading: '5 Key Metric cards', body: 'At the top: Total Job Orders, Production Rate (% completed), Revenue This Month, Inventory Level (total items), and Active Employees. These update in real-time from your data.' },
                    { icon: '🍩', heading: 'Job Orders donut chart', body: 'Visual breakdown of job orders by status: Completed (green), In Production (blue), For Delivery (gold), Delayed (red). Good for spotting bottlenecks at a glance.' },
                    { icon: '📉', heading: 'Production line chart', body: 'Monthly output over the last 6 months — shows units produced, batches completed, and production rate trend.' },
                    { icon: '💰', heading: 'Revenue & Billing section', body: 'Total revenue collected, unpaid balance, and month-by-month breakdown. Sourced from billing payments (amountPaid), not invoice totals.' },
                    { icon: '📦', heading: 'Inventory alerts section', body: 'Lists all materials below reorder threshold. Helps you plan purchasing before production gets blocked.' },
                    { icon: '📄', heading: 'Generating a PDF report', body: 'Use the "Generate Report" button to create a formal PDF. Choose report type (Full Business / Production / Payroll / Delivery) and date range. Formatted for printing and sharing.' }
                ]
            },
            notifications: {
                title: 'SMS Notifications',
                sections: [
                    { icon: '📱', heading: 'What is this page?', body: 'Send text messages to clients directly using Semaphore. Use it to notify clients when their order is ready for pickup or out for delivery.' },
                    { icon: '📊', heading: 'Stat cards', body: '4 counters: Total Sent (all-time), Pending (queued but not yet delivered), Delivered (confirmed delivered), and Failed (undelivered). Updates from Semaphore delivery reports.' },
                    { icon: '✉️', heading: 'Sending a notification', body: 'Select an order from the dropdown — the client\'s phone number auto-fills. Choose a message template or type a custom message. Click "Send" to dispatch via Semaphore SMS gateway.' },
                    { icon: '📋', heading: 'Message templates', body: 'Pre-built templates: "Your order is ready for pickup," "Your delivery is on the way," and "Your order has been delivered." Templates auto-insert the order ID and client name.' },
                    { icon: '🕐', heading: 'Message history', body: 'The right panel shows all sent messages with timestamps, delivery status, and message content. Filter by order or date.' },
                    { icon: '⚠️', heading: 'If a message fails', body: 'Failed messages usually mean the phone number is incorrect or the Semaphore balance is low. Check the client\'s phone number in their job order, then retry.' }
                ]
            }
        };

        const info = helpContent[pn];
        if (!info) return;

        // Build sections HTML
        const sectionsHtml = info.sections.map(s => `
            <div style="margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid #F3F4F6;">
                <div style="display:flex;align-items:flex-start;gap:12px;">
                    <span style="font-size:20px;flex-shrink:0;line-height:1.3;">${s.icon}</span>
                    <div>
                        <div style="font-weight:700;color:#1A2332;font-size:13.5px;margin-bottom:5px;">${s.heading}</div>
                        <div style="font-size:13px;color:#4B5563;line-height:1.65;white-space:pre-line;">${s.body}</div>
                    </div>
                </div>
            </div>
        `).join('');

        // Create the floating button
        const btn = document.createElement('button');
        btn.id = 'pageHelpBtn';
        btn.title = 'How does this page work?';
        btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
        btn.style.cssText = [
            'position:fixed',
            'bottom:28px',
            'right:28px',
            'z-index:9990',
            'width:42px',
            'height:42px',
            'border-radius:50%',
            'border:none',
            'background:linear-gradient(135deg,#D4AF37,#B8941E)',
            'color:white',
            'cursor:pointer',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'box-shadow:0 4px 14px rgba(212,175,55,0.45)',
            'transition:transform 0.15s, box-shadow 0.15s',
            'font-family:inherit'
        ].join(';');
        btn.onmouseover = () => {
            btn.style.transform = 'scale(1.1)';
            btn.style.boxShadow = '0 6px 20px rgba(212,175,55,0.55)';
        };
        btn.onmouseout = () => {
            btn.style.transform = 'scale(1)';
            btn.style.boxShadow = '0 4px 14px rgba(212,175,55,0.45)';
        };
        btn.onclick = () => {
            const existing = document.getElementById('pageHelpOverlay');
            if (existing) { existing.remove(); return; }

            const overlay = document.createElement('div');
            overlay.id = 'pageHelpOverlay';
            overlay.style.cssText = [
                'position:fixed',
                'bottom:82px',
                'right:28px',
                'z-index:9991',
                'width:400px',
                'max-width:calc(100vw - 56px)',
                'max-height:calc(100vh - 110px)',
                'background:white',
                'border-radius:16px',
                'box-shadow:0 12px 40px rgba(0,0,0,0.16)',
                'display:flex',
                'flex-direction:column',
                'overflow:hidden',
                'animation:helpPopIn 0.2s ease'
            ].join(';');

            overlay.innerHTML = `
                <style>
                    @keyframes helpPopIn {
                        from { opacity:0; transform:translateY(10px) scale(0.97); }
                        to   { opacity:1; transform:translateY(0)  scale(1); }
                    }
                </style>
                <div style="padding:16px 18px 12px;border-bottom:1px solid #F3F4F6;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
                    <div>
                        <div style="font-size:14.5px;font-weight:700;color:#1A2332;">How to use: ${info.title}</div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:2px;">Page guide &amp; feature overview</div>
                    </div>
                    <button onclick="closePageHelp()" style="width:28px;height:28px;border:none;background:#F3F4F6;border-radius:8px;cursor:pointer;font-size:14px;color:#6B7280;display:flex;align-items:center;justify-content:center;flex-shrink:0;line-height:1;">✕</button>
                </div>
                <div style="padding:18px 18px 4px;overflow-y:auto;flex:1;">
                    ${sectionsHtml}
                </div>
            `;

            document.body.appendChild(overlay);

            // Close on outside click
            setTimeout(() => {
                document.addEventListener('click', function outsideClose(e) {
                    const o = document.getElementById('pageHelpOverlay');
                    const b = document.getElementById('pageHelpBtn');
                    if (o && !o.contains(e.target) && b && !b.contains(e.target)) {
                        o.remove();
                        document.removeEventListener('click', outsideClose);
                    }
                });
            }, 10);
        };

        document.body.appendChild(btn);

        // Escape key to close
        document.addEventListener('keydown', function escClose(e) {
            if (e.key === 'Escape') { closePageHelp(); document.removeEventListener('keydown', escClose); }
        });
    })(pageName);

    // 1. Run the page load function FIRST so it sets contentArea.innerHTML
    try {
        page.fn();
    } catch (err) {
        console.error(`Error loading page "${pageName}":`, err);
    }

    // 2. THEN inject action buttons — prepend into contentArea so they survive
    const buttonsHTML = typeof page.buttons === 'function' ? page.buttons() : (page.buttons || '');
    if (buttonsHTML && contentArea) {
        const bar = document.createElement('div');
        bar.id = 'pageActionBar';
        bar.style.cssText = [
            'display:flex',
            'align-items:center',
            'gap:10px',
            'flex-wrap:wrap',
            'margin-bottom:20px',
            'padding:16px 20px',
            'background:white',
            'border-radius:10px',
            'box-shadow:0 1px 4px rgba(0,0,0,0.06)',
            'border:1px solid #F0F0F0'
        ].join(';');
        bar.innerHTML = buttonsHTML;
        contentArea.prepend(bar);
    }

    // Re-enforce role permissions after every page load
    if (typeof applyRolePermissions === 'function') applyRolePermissions();

    console.log('✓ Navigated to:', pageName);
}

// ── closePageHelp ─────────────────────────────────────────────────────────────
function closePageHelp() {
    const overlay = document.getElementById('pageHelpOverlay');
    if (overlay) overlay.remove();
}

// ── toggleProductionSubmenu ───────────────────────────────
// Expands/collapses the Production submenu in the sidebar.
function toggleProductionSubmenu(e) {
    if (e) e.stopPropagation();
    const submenu = document.getElementById('productionSubmenu');
    const arrow = document.getElementById('productionArrow');
    if (!submenu) return;
    const isOpen = submenu.style.display !== 'none';
    submenu.style.display = isOpen ? 'none' : 'block';
    if (arrow) arrow.style.transform = isOpen ? '' : 'rotate(90deg)';
}
