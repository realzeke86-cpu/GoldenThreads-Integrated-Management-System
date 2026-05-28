// ==========================================================
// sms.js
// GoldenThreads IMS – SMS notifications (Semaphore), auto-send, inventory deduction system
// ==========================================================

// ==========================================
// SMS NOTIFICATIONS MODULE
// ==========================================
function renderSMSNotificationsPanel(containerId = 'contentArea') {
    const contentArea = document.getElementById(containerId);
    if (!contentArea) return;
    contentArea.innerHTML = `
        <div style="padding:0;">
            <div style="background:#FEF2F2;border:1px solid #FECACA;color:#EF4444;border-radius:12px;padding:12px 16px;margin-bottom:16px;font-size:13px;">
                <strong>Admin</strong> - Full access: view and test automatic SMS logs
            </div>
            <div style="background:white;border-radius:16px;box-shadow:0 8px 24px rgba(15,23,42,0.08);border:1px solid #E5E7EB;margin-bottom:20px;overflow:hidden;">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 24px;border-bottom:1px solid #E5E7EB;background:linear-gradient(180deg,#FFFFFF,#FAFBFD);">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span style="font-size:16px;">📱</span>
                        <h2 style="font-size:14px;margin:0;color:#1F2937;">SMS Gateway (Traccar)</h2>
                    </div>
                    <span id="sms-gateway-status-badge" style="font-size:11px;padding:4px 10px;border-radius:999px;background:#F3F4F6;color:#6B7280;font-weight:700;">Loading...</span>
                </div>
                <div style="padding:20px 24px;display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;">
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;color:#4B5563;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:8px;">Gateway URL</label>
                        <input id="gw-url" type="url" placeholder="http://192.168.1.x:8082" style="width:100%;padding:11px 14px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;background:white;color:#111827;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;color:#4B5563;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:8px;">API Key <span style="font-weight:400;color:#9CA3AF;">(Traccar device token)</span></label>
                        <input id="gw-key" type="password" placeholder="Server-configured key" style="width:100%;padding:11px 14px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;background:white;color:#111827;box-sizing:border-box;">
                        <p id="gw-key-hint" style="font-size:11px;color:#16A34A;margin-top:6px;display:none;">API key is active on the server. Leave this as is unless you update the backend config.</p>
                        <p style="font-size:11px;color:#6B7280;margin-top:6px;">Get this from the Traccar SMS Gateway app -> Menu -> Show Token</p>
                    </div>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;color:#4B5563;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:8px;">Test Phone Number</label>
                        <input id="gw-test-phone" type="tel" placeholder="+639XXXXXXXXX or 09XXXXXXXXX" style="width:100%;padding:11px 14px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;background:white;color:#111827;box-sizing:border-box;">
                    </div>
                    <div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap;">
                        <button onclick="saveGatewaySettings()" style="height:42px;padding:0 22px;background:linear-gradient(135deg,#DC2626,#EF4444);color:white;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">Save</button>
                        <button onclick="testGateway()" style="height:42px;padding:0 22px;background:#F3F4F6;color:#111827;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">Send Test SMS</button>
                    </div>
                </div>
                <div style="padding:0 24px 18px;font-size:12px;color:#6B7280;line-height:1.7;">
                    SMS notifications are sent <strong>automatically</strong> when a delivery status or payment status is updated.<br>
                    Gateway URL format: <code>http://&lt;phone-ip&gt;:8082</code> | Token: found in the Traccar SMS Gateway app under Menu -> Show Token.
                </div>
            </div>
            <div style="background:white;border-radius:16px;box-shadow:0 8px 24px rgba(15,23,42,0.08);border:1px solid #E5E7EB;overflow:hidden;">
                <div style="padding:16px 24px;border-bottom:1px solid #E5E7EB;">
                    <h2 style="font-size:14px;margin:0;color:#1F2937;">SMS Log</h2>
                </div>
                <div style="padding:14px 24px;border-bottom:1px solid #E5E7EB;display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                    <input id="sms-log-search" type="text" placeholder="Search logs..." oninput="applySmsLogFilters()" style="width:260px;max-width:100%;padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <label style="font-size:12px;font-weight:700;color:#6B7280;">Type</label>
                        <select id="sms-log-type" onchange="applySmsLogFilters()" style="padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;background:white;">
                            <option value="">All</option>
                            <option value="delivery update">Delivery Update</option>
                            <option value="payment update">Payment Update</option>
                            <option value="ready for pickup">Ready For Pickup</option>
                            <option value="ready for delivery">Ready For Delivery</option>
                            <option value="production update">Production Update</option>
                            <option value="manual">Manual</option>
                            <option value="test">Test</option>
                        </select>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <label style="font-size:12px;font-weight:700;color:#6B7280;">Status</label>
                        <select id="sms-log-status" onchange="applySmsLogFilters()" style="padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;background:white;">
                            <option value="">All</option>
                            <option value="sent">Sent</option>
                            <option value="failed">Failed</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </div>
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:13px;">
                        <thead>
                            <tr style="background:#F8FAFC;border-bottom:1px solid #E5E7EB;">
                                <th style="padding:12px 24px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Sent At</th>
                                <th style="padding:12px 24px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Recipient</th>
                                <th style="padding:12px 24px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Phone</th>
                                <th style="padding:12px 24px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Type</th>
                                <th style="padding:12px 24px;text-align:left;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Message</th>
                                <th style="padding:12px 24px;text-align:center;font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Status</th>
                            </tr>
                        </thead>
                        <tbody id="sms_historyBody">
                            <tr><td colspan="6" style="padding:3rem;text-align:center;color:#94A3B8;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    renderSMSOverview([]);
    loadSMSHistory();
    loadGatewaySettings();
}

function loadSMSNotificationsContent() {
    renderSMSNotificationsPanel('contentArea');
}

function renderSMSOverview(records = []) {
    const stats = {
        total: records.length,
        pending: records.filter(s => (s.status || '').toLowerCase() === 'pending').length,
        delivered: records.filter(s => ['delivered', 'sent'].includes((s.status || '').toLowerCase())).length,
        failed: records.filter(s => (s.status || '').toLowerCase() === 'failed').length
    };

    const badge = document.getElementById('sms-gateway-status-badge');
    if (badge && !badge.dataset.gatewayReady) {
        badge.textContent = stats.total > 0 ? 'Log Ready' : 'Awaiting Gateway';
    }
}

async function loadSMSHistory() {
    const body = document.getElementById('sms_historyBody');
    if (!body) return;
    try {
        const res = await fetch('api/sms/history.php');
        const data = await res.json();
        const records = Array.isArray(data.data) ? data.data : [];
        window.__smsHistoryRecords = records;
        renderSMSOverview(records);
        renderSmsHistoryRows(body, records);
    } catch (e) {
        console.error('Failed to load SMS history:', e);
        body.innerHTML = '<tr><td colspan="6" style="padding:3rem;text-align:center;color:#94A3B8;font-size:13px;">Failed to load SMS logs.</td></tr>';
    }
}

function renderSmsHistoryRows(body, records) {
    const statusConfig = {
        sent: { bg: '#DCFCE7', color: '#16A34A', label: 'Available' },
        delivered: { bg: '#DCFCE7', color: '#16A34A', label: 'Available' },
        pending: { bg: '#FEF3C7', color: '#D97706', label: 'Pending' },
        failed: { bg: '#FEE2E2', color: '#DC2626', label: 'Failed' }
    };
    if (!records.length) {
        body.innerHTML = '<tr><td colspan="6" style="padding:3rem;text-align:center;color:#94A3B8;font-size:13px;">No SMS logs found.</td></tr>';
        return;
    }
    body.innerHTML = records.map(r => {
        const s = statusConfig[r.status] || { bg: '#F3F4F6', color: '#6B7280', label: r.status || 'Unknown' };
        const sentAt = r.sentAt ? new Date(r.sentAt).toLocaleString('en-PH', { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '-';
        const typeLabel = formatSmsTypeLabel(r.type || '');
        const searchIndex = `${sentAt} ${r.recipientName || ''} ${r.phoneNumber || ''} ${typeLabel} ${r.message || ''}`.toLowerCase();
        return `<tr data-sms-row="1" data-type="${typeLabel.toLowerCase()}" data-status="${String(r.status || '').toLowerCase()}" data-search="${escapeHtml(searchIndex)}" style="border-bottom:1px solid #E5E7EB;" onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
            <td style="padding:14px 24px;color:#475569;white-space:nowrap;">${sentAt}</td>
            <td style="padding:14px 24px;color:#1F2937;font-weight:600;">${r.recipientName || '-'}</td>
            <td style="padding:14px 24px;color:#475569;">${r.phoneNumber || '-'}</td>
            <td style="padding:14px 24px;"><span style="font-size:11px;font-weight:700;padding:4px 10px;background:#E0F2FE;color:#0369A1;border-radius:999px;white-space:nowrap;">${typeLabel}</span></td>
            <td style="padding:14px 24px;color:#334155;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(r.message || '')}">${escapeHtml(r.message || '-')}</td>
            <td style="padding:14px 24px;text-align:center;"><span style="font-size:11px;font-weight:700;padding:4px 10px;background:${s.bg};color:${s.color};border-radius:999px;white-space:nowrap;">${s.label}</span></td>
        </tr>`;
    }).join('');
}

function renderSmsHistoryRowsFromState(body, notifications) {
    const statusConfig = {
        delivered: { bg: '#DCFCE7', color: '#16A34A', label: 'Delivered' },
        sent: { bg: '#DCFCE7', color: '#16A34A', label: 'Sent' },
        pending: { bg: '#FEF3C7', color: '#D97706', label: 'Pending' },
        sending: { bg: '#DBEAFE', color: '#2563EB', label: 'Sending' },
        failed: { bg: '#FEE2E2', color: '#DC2626', label: 'Failed' }
    };
    body.innerHTML = notifications.slice().reverse().slice(0, 50).map(sms => {
        const s = statusConfig[sms.status] || { bg: '#F3F4F6', color: '#6B7280', label: sms.status || 'Unknown' };
        return `<tr style="border-bottom:1px solid #F0F0F0;" onmouseover="this.style.background='#FAFAFA'" onmouseout="this.style.background=''">
            <td style="padding:10px 8px;text-align:center;"><input type="checkbox" class="sms-hist-cb" data-id="${sms.id||''}" onchange="updateSmsBulkBtn()"></td>
            <td style="padding:12px;color:#1A2332;font-weight:500;">${sms.recipientName || '—'}</td>
            <td style="padding:12px;color:#576F72;font-size:12px;">${sms.phone || '—'}</td>
            <td style="padding:12px;color:#576F72;">${sms.type || 'delivery_update'}</td>
            <td style="padding:12px;color:#576F72;white-space:nowrap;">${sms.sentDate || '—'}</td>
            <td style="padding:12px;text-align:center;"><span style="font-size:11px;font-weight:600;padding:3px 10px;background:${s.bg};color:${s.color};border-radius:20px;">${s.label}</span></td>
            <td style="padding:12px;text-align:center;">—</td>
        </tr>`;
    }).join('');
}

function toggleAllSmsHistoryLocal(checked) {
    document.querySelectorAll('.sms-hist-cb').forEach(cb => cb.checked = checked);
    updateSmsBulkBtn();
}

function updateSmsBulkBtn() {
    const any = document.querySelectorAll('.sms-hist-cb:checked').length > 0;
    const btn = document.getElementById('smsBulkDeleteBtn');
    if (btn) btn.style.display = any ? 'inline-flex' : 'none';
}

async function deleteSmsRecord(id) {
    if (!confirm('Delete this SMS record?')) return;
    try {
        const res = await fetch('api/sms/history.php', {
            method: 'DELETE', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) { showNotification && showNotification('Record deleted.', 'success'); loadSMSHistory(); }
        else showNotification && showNotification('Delete failed: ' + data.message, 'error');
    } catch(e) { console.error(e); }
}

async function bulkDeleteSmsHistoryLocal() {
    const ids = [...document.querySelectorAll('.sms-hist-cb:checked')].map(cb => parseInt(cb.dataset.id)).filter(Boolean);
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} record(s)?`)) return;
    try {
        const res = await fetch('api/sms/history.php', {
            method: 'DELETE', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids })
        });
        const data = await res.json();
        if (data.success) { showNotification && showNotification(`${data.data.deleted} record(s) deleted.`, 'success'); loadSMSHistory(); }
    } catch(e) { console.error(e); }
}


function updateSMSPreview() {
    const template = document.getElementById('sms_template')?.value || 'payment_received';
    const templates = {
        payment_received: 'Hello! We have received your payment for your GoldenThreads order. Thank you! Your order is now being processed.',
        invoice_ready: 'Hi! Your invoice from GoldenThreads Garments is ready. Please contact us to review or settle your balance. Thank you!',
        ready: 'Hello! Your order is ready for pickup at GoldenThreads Garments. Please visit our store at your earliest convenience. Thank you!',
        transit: 'Your order is out for delivery today. Our driver will arrive shortly. Please ensure someone is available to receive it.',
        delivered: 'Your order has been successfully delivered. Thank you for choosing GoldenThreads Garments! We appreciate your business.',
        rework_needed: 'Your order requires rework after quality inspection. We are working to fix the issues and will notify you once re-inspection is complete. Thank you for your patience!',
        rework_completed: 'Good news! Your rework has been completed successfully. The garment is now ready for final quality inspection.',
        order_completed: 'Your order is now fully paid. We will notify you once it is ready for delivery or pickup. Thank you!',
        custom: 'Enter your custom message here...'
    };

    const msg = templates[template] || '';
    const msgEl = document.getElementById('sms_message');
    if (msgEl) {
        msgEl.value = msg;
        const charCount = document.getElementById('sms_charCount');
        if (charCount) charCount.textContent = msg.length;
    }
}

async function sendSMSNotification() {
    const gatewayUrlInput = document.getElementById('gw-url');
    const testPhoneInput = document.getElementById('gw-test-phone');
    const customerPhone = testPhoneInput?.value?.trim();
    const message = 'GoldenThreads test SMS: your Traccar gateway is working.';

    if (!customerPhone) {
        showMessage('Validation Error', 'Please enter a test phone number', 'warning');
        return;
    }

    if (!isValidPhilippineNumber(customerPhone)) {
        showMessage('Invalid Phone Number',
            `"${customerPhone}" is not a valid Philippine mobile number.\n\nValid formats: 09XXXXXXXXX or +639XXXXXXXXX`,
            'error');
        return;
    }

    if (!getSmsConfig().enabled) {
        showMessage('SMS Not Enabled', 'SMS notifications are not enabled. Please configure SMS settings first.', 'warning');
        return;
    }

    const confirmSend = confirm(
        `Send test SMS?\n\nGateway: ${gatewayUrlInput?.value || 'Server-configured'}\nPhone: ${customerPhone}\nMessage: ${message}`
    );
    if (!confirmSend) return;

    showLoading('Sending SMS...');

    try {
        const result = await sendSMS(customerPhone, message, null);

        const notification = {
            id: 'SMS-' + Date.now(),
            phone: customerPhone,
            recipientName: 'Test Number',
            message,
            type: 'test',
            orderId: null,
            status: result.success ? 'sent' : 'failed',
            messageId: result.messageId || null,
            provider: getSmsConfig().provider || 'traccar',
            sentDate: new Date().toLocaleDateString(),
            sentTime: new Date().toLocaleTimeString(),
            error: result.error || null
        };

        await persistSmsNotification(notification);
        hideLoading();

        if (result.success) {
            showMessage('SMS Sent', `Test message sent successfully.\n\nMessage ID: ${result.messageId}`, 'success');
            if (testPhoneInput) testPhoneInput.value = '';
        } else {
            showMessage('SMS Failed', `Failed to send message: ${result.error}`, 'error');
        }

        await loadSMSHistory();

    } catch (error) {
        hideLoading();
        console.error('Error sending SMS:', error);
        showMessage('Error', 'Failed to send SMS: ' + error.message, 'error');
    }
}

// Populate SMS delivery dropdown with active orders
function populateSMSDeliveryDropdown() {
    const dropdown = document.getElementById('sms_delivery');
    if (!dropdown) return;

    while (dropdown.options.length > 1) dropdown.remove(1);

    // Build a combined list from both orders and jobOrders
    const entries = [];

    // From AppState.orders (customerName + customerPhone)
    (AppState.orders || []).forEach(o => {
        if (o.isDiscarded) return;
        entries.push({
            id:    o.orderId || o.id || '',
            label: `${o.orderId} — ${o.customerName || 'Unknown'} (${o.status || 'pending'})`,
            phone: o.customerPhone || '',
            name:  o.customerName  || ''
        });
    });

    // From AppState.jobOrders (clientName + contactNumber)
    (AppState.jobOrders || []).forEach(jo => {
        if (jo.status === 'completed' || jo.status === 'delivered') return;
        // Avoid duplicates if a jobOrder is already covered by an order entry
        const alreadyAdded = entries.some(e => e.id === jo.jobId);
        if (alreadyAdded) return;
        entries.push({
            id:    jo.jobId || jo.id || '',
            label: `${jo.jobId} — ${jo.clientName || 'Unknown'} (${jo.status || 'pending'})`,
            phone: jo.contactNumber || '',
            name:  jo.clientName    || ''
        });
    });

    if (entries.length === 0) {
        const empty = document.createElement('option');
        empty.disabled = true;
        empty.textContent = 'No orders found';
        dropdown.appendChild(empty);
        return;
    }

    entries.forEach(e => {
        const option = document.createElement('option');
        option.value = e.id;
        option.textContent = e.label;
        option.dataset.orderId      = e.id;
        option.dataset.customerPhone = e.phone;
        option.dataset.customerName  = e.name;
        dropdown.appendChild(option);
    });
}

// Update phone number input when order is selected
function updateSMSPhoneNumber() {
    const dropdown = document.getElementById('sms_delivery');
    const phoneInput = document.getElementById('sms_phoneDisplay');
    if (!dropdown || !phoneInput) return;

    const selectedOption = dropdown.options[dropdown.selectedIndex];
    if (selectedOption && selectedOption.dataset.customerPhone) {
        phoneInput.value = selectedOption.dataset.customerPhone;
        validateSMSPhoneInput(phoneInput);
    } else {
        phoneInput.value = '';
        document.getElementById('sms_phoneValidIcon').style.display = 'none';
        document.getElementById('sms_phoneError').style.display = 'none';
        phoneInput.style.borderColor = '#E5E7EB';
    }
}

// Live validation feedback as user types
function validateSMSPhoneInput(input) {
    const validIcon = document.getElementById('sms_phoneValidIcon');
    const errorMsg  = document.getElementById('sms_phoneError');
    if (!input.value.trim()) {
        input.style.borderColor = '#E5E7EB';
        validIcon.style.display = 'none';
        errorMsg.style.display  = 'none';
        return;
    }
    if (isValidPhilippineNumber(input.value.trim())) {
        input.style.borderColor = '#27AE60';
        validIcon.style.display = 'block';
        errorMsg.style.display  = 'none';
    } else {
        input.style.borderColor = '#DC2626';
        validIcon.style.display = 'none';
        errorMsg.style.display  = 'block';
    }
}

// Auto-send SMS notification based on event type
async function autoSendSMS(orderId, templateType, context = {}) {
    try {
        if (!AppState.smsNotifications) AppState.smsNotifications = [];
        const recordAutoSmsFailure = async (reason, orderLike = null) => {
            try {
                const failureNotification = {
                    id: 'SMS-' + Date.now(),
                    phone: orderLike?.customerPhone || orderLike?.contactNumber || orderLike?.phone || '',
                    recipientName: orderLike?.customerName || orderLike?.clientName || 'Customer',
                    message: `Automatic SMS not sent: ${templateType}`,
                    type: mapAutoSmsType(templateType),
                    orderId: orderId,
                    status: 'failed',
                    messageId: null,
                    provider: getSmsConfig().provider || 'traccar',
                    sentDate: new Date().toLocaleDateString(),
                    sentTime: new Date().toLocaleTimeString(),
                    autoTriggered: true,
                    context: context,
                    error: reason || 'SMS auto-send failed'
                };

                await persistSmsNotification(failureNotification);

                if (document.getElementById('sms_historyBody')) {
                    await loadSMSHistory();
                }
            } catch (logError) {
                console.warn('Failed to log auto SMS failure:', logError);
            }
        };

        if (!getSmsConfig().enabled) {
            console.log('SMS auto-send skipped: Not enabled');
            await recordAutoSmsFailure('SMS notifications are not enabled');
            return;
        }

        const order = resolveSmsOrder(orderId);
        if (!order) {
            console.warn('Order not found for auto-send SMS:', orderId);
            await recordAutoSmsFailure('Order not found for SMS notification');
            return;
        }

        const customerPhone = order.customerPhone || order.contactNumber || order.phone || '';
        const customerName = order.customerName || 'Customer';

        if (!customerPhone) {
            console.warn('No phone number for customer:', order.orderId);
            await recordAutoSmsFailure('No customer phone number found', order);
            return;
        }

        if (!isValidPhilippineNumber(customerPhone)) {
            console.warn('Invalid phone number format:', customerPhone);
            await recordAutoSmsFailure(`Invalid phone number: ${customerPhone}`, {
                ...order,
                customerPhone
            });
            return;
        }

        const paymentAmount = formatSmsCurrency(context.paymentAmount);
        const totalPaid = formatSmsCurrency(context.totalPaid);
        const balanceDue = formatSmsCurrency(context.balanceDue);
        const invoiceAmount = formatSmsCurrency(context.invoiceAmount);
        const totalBill = formatSmsCurrency(context.totalBill);
        const paymentMethod = context.paymentMethod ? ` via ${context.paymentMethod}` : '';
        const dueDateText = context.dueDate ? ` Due date: ${context.dueDate}.` : '';

        const templates = {
            packaging: `GoldenThreads: Hi ${customerName}, your order ${orderId} is now in packaging. We are preparing it for release and will update you again once it is out for delivery or ready for completion.`,
            payment_received: `GoldenThreads: Hi ${customerName}, we received your payment of ${paymentAmount}${paymentMethod} for order ${orderId}. Total paid: ${totalPaid}. Remaining balance: ${balanceDue}. Thank you!`,
            invoice_ready: `GoldenThreads: Hi ${customerName}, your invoice for order ${orderId} is ready. Amount due: ${invoiceAmount}.${dueDateText} Please contact us for billing details.`,
            order_confirmed: `GoldenThreads: Hi ${customerName}, your order ${orderId} has been confirmed and is now being prepared.`,
            in_production: `GoldenThreads: Hi ${customerName}, your order ${orderId} is now in production. We'll update you once it is ready.`,
            ready_for_pickup: `GoldenThreads: Hi ${customerName}, your order ${orderId} is ready for pickup. Please visit us at your convenience.`,
            ready_for_delivery: `GoldenThreads: Hi ${customerName}, your order ${orderId} is ready for delivery. Our team will contact you shortly for the delivery schedule.`,
            transit: `GoldenThreads: Hi ${customerName}, your order ${orderId} is out for delivery today. Please ensure someone is available to receive it.`,
            delivered: `GoldenThreads: Hi ${customerName}, your order ${orderId} has been delivered successfully. Thank you for your business!`,
            rework_needed: `GoldenThreads: Hi ${customerName}, your order ${orderId} needs minor adjustments after quality inspection. We are working on it and will update you soon.`,
            order_completed: `GoldenThreads: Hi ${customerName}, your order ${orderId} is now fully paid. Total bill: ${totalBill}. Total paid: ${totalPaid}. We will notify you once it is ready for delivery or pickup. Thank you!`
        };

        const message = templates[templateType] || templateType;
        const result = await sendSMS(customerPhone, message, orderId);

        const notification = {
            id: 'SMS-' + Date.now(),
            phone: customerPhone,
            recipientName: customerName,
            message: message,
            type: mapAutoSmsType(templateType),
            orderId: orderId,
            status: result.success ? 'sent' : 'failed',
            messageId: result.messageId || null,
            provider: getSmsConfig().provider || 'traccar',
            sentDate: new Date().toLocaleDateString(),
            sentTime: new Date().toLocaleTimeString(),
            autoTriggered: true,
            context: context,
            error: result.error || null
        };

        await persistSmsNotification(notification);

        if (document.getElementById('sms_historyBody')) {
            await loadSMSHistory();
        }

        if (result.success) {
            console.log('✓ Auto-sent SMS for order', orderId, '- Type:', templateType);
        } else {
            console.error('✗ Failed to auto-send SMS:', result.error);
        }

    } catch (error) {
        console.error('Error in autoSendSMS:', error);
    }
}

function resolveSmsOrder(orderId) {
    const key = String(orderId || '').trim();
    if (!key) return null;

    const orders = AppState.orders || [];
    const jobOrders = AppState.jobOrders || [];
    const order = orders.find(o =>
        String(o.orderId || '') === key ||
        String(o.jobOrderRef || '') === key ||
        String(o.jobOrderId || '') === key
    );
    const jobOrder = jobOrders.find(jo =>
        String(jo.jobId || '') === key ||
        String(jo.id || '') === key ||
        String(jo.orderRef || '') === key
    );

    if (order) {
        return {
            ...order,
            orderId: order.orderId || order.id || key,
            customerName: order.customerName || order.clientName || jobOrder?.clientName || 'Customer',
            customerPhone: order.customerPhone || order.contactNumber || order.phone || jobOrder?.contactNumber || ''
        };
    }

    if (!jobOrder) return null;

    const linkedOrder = orders.find(o =>
        String(o.orderId || '') === String(jobOrder.orderRef || '') ||
        String(o.jobOrderRef || '') === String(jobOrder.jobId || '') ||
        String(o.jobOrderId || '') === String(jobOrder.id || '')
    );
    if (linkedOrder) {
        return {
            ...linkedOrder,
            orderId: linkedOrder.orderId || linkedOrder.id || jobOrder.orderRef || jobOrder.jobId || jobOrder.id || key,
            customerName: linkedOrder.customerName || linkedOrder.clientName || jobOrder.clientName || 'Customer',
            customerPhone: linkedOrder.customerPhone || linkedOrder.contactNumber || linkedOrder.phone || jobOrder.contactNumber || ''
        };
    }

    if (!jobOrder.contactNumber) return null;

    return {
        orderId: jobOrder.orderRef || jobOrder.jobId || jobOrder.id || key,
        customerName: jobOrder.clientName || 'Customer',
        customerPhone: jobOrder.contactNumber || ''
    };
}


function testSMS() {
    const message = document.getElementById('sms_message')?.value;
    if (!message) {
        showMessage('No Message', 'Please enter a message first', 'warning');
        return;
    }
    showMessage('Test SMS', 'Test functionality — configure Semaphore to send real messages.', 'info');
}

// ==========================================
// INVENTORY DEDUCTION & RESTORATION SYSTEM
// ==========================================

async function deductInventoryForBatch(batchId, materials) {
    try {
        if (!materials || materials.length === 0) {
            console.warn('No materials to deduct for batch:', batchId);
            return { success: true, message: 'No materials to deduct' };
        }

        const deductions = [];
        const insufficientStock = [];

        for (const material of materials) {
            const inventoryItem = AppState.inventoryManagementItems.find(
                item => item.itemCode === material.itemCode && item.status === 'active'
            );

            if (!inventoryItem) {
                insufficientStock.push({ itemCode: material.itemCode, required: material.quantity, available: 0 });
                continue;
            }

            if ((inventoryItem.quantity || 0) < material.quantity) {
                insufficientStock.push({ itemCode: material.itemCode, required: material.quantity, available: inventoryItem.quantity || 0 });
            }
        }

        if (insufficientStock.length > 0) {
            return { success: false, insufficientStock, message: 'Insufficient inventory for production' };
        }

        for (const material of materials) {
            const inventoryItem = AppState.inventoryManagementItems.find(
                item => item.itemCode === material.itemCode && item.status === 'active'
            );

            if (inventoryItem) {
                const oldQuantity = inventoryItem.quantity || 0;
                inventoryItem.quantity = oldQuantity - material.quantity;

                const deduction = {
                    id: `DED-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                    batchId,
                    itemCode: material.itemCode,
                    itemName: inventoryItem.itemName,
                    quantityDeducted: material.quantity,
                    previousQuantity: oldQuantity,
                    newQuantity: inventoryItem.quantity,
                    reason: 'Production batch creation',
                    timestamp: new Date().toISOString(),
                    createdBy: AppState.currentUser?.username || 'system'
                };

                if (!AppState.inventoryDeductionHistory) AppState.inventoryDeductionHistory = [];
                AppState.inventoryDeductionHistory.push(deduction);
                deductions.push(deduction);
            }
        }

        await syncNow();
        return { success: true, deductions, message: `Successfully deducted ${deductions.length} items` };

    } catch (error) {
        console.error('Error deducting inventory:', error);
        return { success: false, message: error.message };
    }
}

async function restoreInventoryForBatch(batchId) {
    try {
        if (!AppState.inventoryDeductionHistory) AppState.inventoryDeductionHistory = [];

        const batchDeductions = AppState.inventoryDeductionHistory.filter(d => d.batchId === batchId && !d.restored);

        if (batchDeductions.length === 0) return { success: true, message: 'No inventory to restore' };

        const restorations = [];

        for (const deduction of batchDeductions) {
            const inventoryItem = AppState.inventoryManagementItems.find(item => item.itemCode === deduction.itemCode);

            if (inventoryItem) {
                const oldQuantity = inventoryItem.quantity || 0;
                inventoryItem.quantity = oldQuantity + deduction.quantityDeducted;
                deduction.restored = true;
                deduction.restoredAt = new Date().toISOString();
                deduction.restoredBy = AppState.currentUser?.username || 'system';
                restorations.push({ itemCode: deduction.itemCode, itemName: deduction.itemName, quantityRestored: deduction.quantityDeducted, newQuantity: inventoryItem.quantity });
            }
        }

        await syncNow();
        return { success: true, restorations, message: `Successfully restored ${restorations.length} items` };

    } catch (error) {
        console.error('Error restoring inventory:', error);
        return { success: false, message: error.message };
    }
}

// Hook into batch creation
const originalCompleteBatchCreation = window.completeBatchCreation;
if (originalCompleteBatchCreation) {
    window.completeBatchCreation = async function (batchData) {
        if (batchData.materials && batchData.materials.length > 0) {
            showLoading('Checking inventory...');
            const result = await deductInventoryForBatch(batchData.batchId, batchData.materials);
            if (!result.success) {
                hideLoading();
                if (result.insufficientStock) {
                    const stockList = result.insufficientStock.map(item =>
                        `• ${item.itemCode}: Need ${item.required}, Have ${item.available}`).join('\n');
                    showMessage('Insufficient Inventory', `Cannot create batch due to insufficient stock:\n\n${stockList}`, 'error');
                    return;
                } else {
                    showMessage('Error', result.message, 'error');
                    return;
                }
            }
            hideLoading();
            showMessage('Inventory Deducted', `${result.deductions.length} materials deducted from inventory`, 'success');
        }
        return originalCompleteBatchCreation(batchData);
    };
}

// Hook into order discard
const originalDiscardOrder = window.discardOrder;
if (originalDiscardOrder) {
    window.discardOrder = async function (orderId) {
        const linkedBatches = AppState.productions.filter(p => p.orderRef === orderId && p.status !== 'completed');
        if (linkedBatches.length > 0) {
            const confirmRestore = confirm(
                `This order has ${linkedBatches.length} active production batch(es). Discarding will restore materials to inventory. Continue?`
            );
            if (!confirmRestore) return;
            showLoading('Restoring inventory...');
            for (const batch of linkedBatches) await restoreInventoryForBatch(batch.batchId);
            hideLoading();
            showMessage('Inventory Restored', `Materials restored from ${linkedBatches.length} batch(es)`, 'success');
        }
        return originalDiscardOrder(orderId);
    };
}

function viewBatchDeductionHistory(batchId) {
    if (!AppState.inventoryDeductionHistory) AppState.inventoryDeductionHistory = [];

    const deductions = AppState.inventoryDeductionHistory.filter(d => d.batchId === batchId);

    if (deductions.length === 0) {
        showMessage('No History', 'No inventory deductions found for this batch', 'info');
        return;
    }

    const historyHtml = deductions.map(d => `
        <tr style="border-bottom:1px solid #F0F0F0;">
            <td style="padding:10px 12px;font-size:13px;color:#1A2332;font-family:'DM Mono',monospace;">${d.itemCode}</td>
            <td style="padding:10px 12px;font-size:13px;color:#1A2332;">${d.itemName}</td>
            <td style="padding:10px 12px;font-size:13px;color:#1A2332;text-align:right;">${d.quantityDeducted}</td>
            <td style="padding:10px 12px;font-size:13px;color:#576F72;text-align:center;">${d.previousQuantity} → ${d.newQuantity}</td>
            <td style="padding:10px 12px;text-align:center;">
                <span style="font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px;${d.restored ? 'background:#DCFCE7;color:#16A34A;' : 'background:#DBEAFE;color:#2563EB;'}">${d.restored ? 'Restored' : 'Active'}</span>
            </td>
            <td style="padding:10px 12px;font-size:12px;color:#9CA3AF;white-space:nowrap;">${new Date(d.timestamp).toLocaleString()}</td>
        </tr>
    `).join('');

    const html = `
        <div style="padding:1.5rem;">
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="border-bottom:2px solid #F0F0F0;">
                        <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Item Code</th>
                        <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Item Name</th>
                        <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Qty Deducted</th>
                        <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Stock Change</th>
                        <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Status</th>
                        <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.7px;">Date</th>
                    </tr>
                </thead>
                <tbody>${historyHtml}</tbody>
            </table>
            <div style="margin-top:1rem;text-align:right;">
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;

    showModal(html, `Deduction History — ${batchId}`);
}

// Change API Key when switching
const SMS_CONFIG_LS_KEY = 'gt_sms_config';

function getSmsConfig() {
    try {
        const saved = JSON.parse(localStorage.getItem(SMS_CONFIG_LS_KEY) || '{}');
        return {
            enabled: saved.enabled !== false,
            provider: saved.provider || 'traccar',
            semaphoreApiKey: saved.semaphoreApiKey || '',
            sendername: saved.sendername || 'SEMAPHORE'
        };
    } catch (e) {
        return {
            enabled: true,
            provider: 'traccar',
            semaphoreApiKey: '',
            sendername: 'SEMAPHORE'
        };
    }
}

function _saveSmsConfigToStorage(cfg) {
    try { localStorage.setItem(SMS_CONFIG_LS_KEY, JSON.stringify(cfg)); } catch (e) { /* ignore */ }
}

// ==========================================
// UNIFIED SMS DISPATCHER
// Routes to the correct provider based on config
// ==========================================

async function sendSMS(phone, message, orderId = null) {
    const cfg = getSmsConfig();
    const provider = cfg.provider || 'semaphore';

    if (provider === 'traccar') {
        return sendSMSViaTraccar(phone, message, orderId);
    }
    return sendSMSViaSemaphore(phone, message, orderId);
}

// ==========================================
// TRACCAR SMS GATEWAY INTEGRATION
// Uses an Android phone running Traccar Client as an SMS gateway.
// Traccar Client docs: https://www.traccar.org/client/
// SMS Gateway endpoint: GET http://<phone-ip>:8082/?phone=<number>&message=<text>
// ==========================================

async function sendSMSViaTraccar(phone, message, orderId = null) {
    try {
        const formattedPhone = formatPhilippineNumber(phone);
        if (!formattedPhone) throw new Error('Invalid Philippine mobile number format');

        console.log('Sending SMS via Traccar SMS Gateway to:', formattedPhone);

        const response = await fetch('api/sms/sms_proxy.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action:      'send_traccar',
                number:      formattedPhone,
                message:     message
            })
        });

        const data = await response.json();
        if (!data.ok) throw new Error(data.error || 'Traccar SMS Gateway error');

        return { success: true, messageId: data.message_id || ('TRACCAR-' + Date.now()), status: 'sent', provider: 'traccar' };

    } catch (error) {
        console.error('Traccar SMS Gateway error:', error);
        return { success: false, error: error.message, status: 'failed' };
    }
}

function formatPhilippineNumber(phone) {
    if (!phone) return null;
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('639') && cleaned.length === 12) return cleaned;
    if (cleaned.startsWith('09') && cleaned.length === 11) return '63' + cleaned.substring(1);
    if (cleaned.startsWith('9') && cleaned.length === 10) return '63' + cleaned;
    return null;
}

function isValidPhilippineNumber(phone) {
    const formatted = formatPhilippineNumber(phone);
    return formatted !== null && formatted.length === 12 && formatted.startsWith('639');
}

async function sendSMSViaSemaphore(phone, message, orderId = null) {
    try {
        const cfg = getSmsConfig();
        if (!cfg || !cfg.semaphoreApiKey) {
            throw new Error('Semaphore API key not configured');
        }

        const formattedPhone = formatPhilippineNumber(phone);
        if (!formattedPhone) throw new Error('Invalid Philippine mobile number format');

        console.log('Sending SMS via Semaphore proxy to:', formattedPhone);

        // Use PHP proxy to avoid CORS issues
        const response = await fetch('api/sms/semaphore_proxy.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'send',
                apikey: cfg.semaphoreApiKey,
                number: formattedPhone,
                message: message,
                sendername: cfg.sendername || 'SEMAPHORE'
            })
        });

        const data = await response.json();

        if (!data.ok) throw new Error(data.error || 'Semaphore API error');

        return { success: true, messageId: data.message_id, status: 'sent', provider: 'semaphore' };

    } catch (error) {
        console.error('Semaphore SMS error:', error);
        return { success: false, error: error.message, status: 'failed' };
    }
}

// ==========================================
// CONSOLE LOGGING
// ==========================================
console.log('%c🔐 GoldenThreads IMS System - Enhanced Version', 'color: #D4AF37; font-size: 16px; font-weight: bold;');
console.log('%c✓ MySQL Authentication Active', 'color: #27AE60; font-weight: bold;');
console.log('%c✓ Inventory Deduction System Active', 'color: #27AE60; font-weight: bold;');
console.log('%c✓ SMS Integration Active (Semaphore + Traccar Gateway)', 'color: #27AE60; font-weight: bold;');

// ==========================================
// SMS HISTORY
// ==========================================

/**
 * Save an SMS send event to sms_history table
 */
async function logSmsHistory(phoneNumber, message, status, recipientName, type, orderId) {
    try {
        const res = await fetch('api/sms/history.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phoneNumber, message, status, recipientName, type, orderId })
        });
        const data = await res.json();
        if (!data.success) console.warn('SMS history log failed:', data.message);
    } catch (e) {
        console.warn('SMS history log error:', e);
    }
}

async function persistSmsNotification(notification) {
    if (!AppState.smsNotifications) AppState.smsNotifications = [];
    AppState.smsNotifications.push(notification);

    await logSmsHistory(
        notification.phone,
        notification.message,
        notification.status,
        notification.recipientName,
        notification.type || 'manual',
        notification.orderId || null
    );

    try {
        await syncNow();
    } catch (e) {
        console.warn('SMS sync warning:', e);
    }
}

function mapAutoSmsType(templateType) {
    const map = {
        packaging: 'delivery_update',
        payment_received: 'payment_update',
        invoice_ready: 'payment_update',
        order_completed: 'payment_update',
        ready_for_delivery: 'delivery_update',
        transit: 'delivery_update',
        delivered: 'delivery_update',
        ready_for_pickup: 'ready_for_pickup',
        in_production: 'production_update',
        rework_needed: 'production_update',
        rework_completed: 'production_update',
        order_confirmed: 'order_update'
    };
    return map[templateType] || templateType || 'manual';
}

function formatSmsCurrency(value) {
    const amount = parseFloat(value);
    if (!Number.isFinite(amount)) return 'PHP 0.00';
    return 'PHP ' + amount.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatSmsTypeLabel(type) {
    const normalized = String(type || 'manual').replace(/[_-]+/g, ' ').trim();
    if (!normalized) return 'Manual';
    return normalized.replace(/\b\w/g, char => char.toUpperCase());
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function applySmsLogFilters() {
    const search = (document.getElementById('sms-log-search')?.value || '').trim().toLowerCase();
    const type = (document.getElementById('sms-log-type')?.value || '').trim().toLowerCase();
    const status = (document.getElementById('sms-log-status')?.value || '').trim().toLowerCase();

    document.querySelectorAll('[data-sms-row="1"]').forEach(row => {
        const rowSearch = row.dataset.search || '';
        const rowType = row.dataset.type || '';
        const rowStatus = row.dataset.status || '';
        const matchesSearch = !search || rowSearch.includes(search);
        const matchesType = !type || rowType === type;
        const matchesStatus = !status || rowStatus === status;
        row.style.display = matchesSearch && matchesType && matchesStatus ? '' : 'none';
    });
}

async function loadGatewaySettings() {
    const urlInput = document.getElementById('gw-url');
    const keyInput = document.getElementById('gw-key');
    const badge = document.getElementById('sms-gateway-status-badge');
    const hint = document.getElementById('gw-key-hint');
    if (!urlInput || !keyInput) return;

    try {
        const res = await fetch('api/sms/gateway.php');
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Failed to load gateway settings');

        const gateway = data.data || {};
        urlInput.value = gateway.gatewayUrl || '';
        keyInput.value = gateway.apiKey || '';
        keyInput.readOnly = false;
        keyInput.style.background = 'white';

        if (hint) {
            hint.style.display = 'block';
            hint.textContent = gateway.hasApiKey
                ? 'Saved API key is loaded. You can edit and save a new one anytime.'
                : 'Enter your Traccar device token and save it.';
        }
        if (badge) {
            badge.dataset.gatewayReady = gateway.configured ? '1' : '';
            badge.textContent = gateway.configured ? 'Configured' : 'Not Configured';
            badge.style.background = gateway.configured ? '#DCFCE7' : '#F3F4F6';
            badge.style.color = gateway.configured ? '#16A34A' : '#6B7280';
        }
    } catch (error) {
        console.error('Failed to load gateway settings:', error);
        if (badge) {
            badge.textContent = 'Unavailable';
            badge.style.background = '#FEE2E2';
            badge.style.color = '#DC2626';
        }
    }
}

async function saveGatewaySettings() {
    try {
        const gatewayUrl = document.getElementById('gw-url')?.value?.trim() || '';
        const apiKey = document.getElementById('gw-key')?.value?.trim() || '';

        if (!gatewayUrl) {
            showMessage('Validation Error', 'Please enter the gateway URL.', 'warning');
            return;
        }

        if (!apiKey) {
            showMessage('Validation Error', 'Please enter the API key.', 'warning');
            return;
        }

        const res = await fetch('api/sms/gateway.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gatewayUrl, apiKey })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Failed to load gateway settings');
        await loadGatewaySettings();
        showMessage('Gateway Ready', data.message || 'Gateway settings saved successfully.', 'success');
    } catch (error) {
        console.error('Failed to save gateway settings:', error);
        showMessage('Gateway Error', error.message || 'Failed to load gateway settings.', 'error');
    }
}

function testGateway() {
    return sendSMSNotification();
}

function testSMS() {
    return sendSMSNotification();
}

/**
 * Load and render the SMS History page panel
 */
async function renderSmsHistoryPanel(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
            <h3 style="font-family:'Playfair Display',serif;font-size:1.15rem;font-weight:700;color:#1F2937;margin:0;">
                SMS History
            </h3>
            <button id="smsHistoryBulkDeleteBtn" onclick="bulkDeleteSmsHistory()" 
                style="display:none;padding:7px 14px;background:#FEE2E2;color:#EF4444;border:1px solid #FECACA;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">
                <i class="fas fa-trash"></i> Delete Selected
            </button>
        </div>
        <div style="overflow-x:auto;border-radius:10px;border:1px solid #F0EBE3;">
            <table style="width:100%;border-collapse:collapse;font-size:0.875rem;">
                <thead style="background:linear-gradient(to right,#faf7f0,#f5f0e8);">
                    <tr>
                        <th style="padding:0.9rem 1rem;text-align:center;width:40px;">
                            <input type="checkbox" id="smsHistorySelectAll" onchange="toggleAllSmsHistory(this.checked)">
                        </th>
                        <th style="padding:0.9rem 1rem;text-align:left;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Recipient</th>
                        <th style="padding:0.9rem 1rem;text-align:left;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Phone</th>
                        <th style="padding:0.9rem 1rem;text-align:left;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Message</th>
                        <th style="padding:0.9rem 1rem;text-align:center;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Status</th>
                        <th style="padding:0.9rem 1rem;text-align:center;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Sent At</th>
                        <th style="padding:0.9rem 1rem;text-align:center;color:#576f72;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Actions</th>
                    </tr>
                </thead>
                <tbody id="smsHistoryBody">
                    <tr><td colspan="7" style="padding:2.5rem;text-align:center;color:#9CA3AF;">Loading...</td></tr>
                </tbody>
            </table>
        </div>
    `;

    try {
        const res = await fetch('api/sms/history.php');
        const data = await res.json();
        if (!data.success) throw new Error(data.message);

        const records = data.data || [];
        const tbody = document.getElementById('smsHistoryBody');
        if (!tbody) return;

        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="padding:2.5rem;text-align:center;color:#9CA3AF;">No SMS history records found.</td></tr>';
            return;
        }

        tbody.innerHTML = records.map((r, idx) => {
            const rowBg = idx % 2 === 0 ? 'white' : '#FDFCFA';
            const statusColor = r.status === 'sent' ? '#10B981' : r.status === 'failed' ? '#EF4444' : '#F59E0B';
            const sentAt = r.sentAt ? new Date(r.sentAt).toLocaleString('en-PH') : '—';
            const msgPreview = (r.message || '').length > 60 ? r.message.substring(0, 60) + '…' : (r.message || '—');

            return `
            <tr style="background:${rowBg};border-bottom:1px solid #F5F0EA;">
                <td style="padding:12px 16px;text-align:center;">
                    <input type="checkbox" class="sms-history-check" data-id="${r.id}" onchange="updateSmsHistoryBulkBtn()">
                </td>
                <td style="padding:12px 16px;color:#1F2937;font-weight:600;font-size:13px;">${r.recipientName || '—'}</td>
                <td style="padding:12px 16px;color:#4B5563;font-size:13px;">${r.phoneNumber || '—'}</td>
                <td style="padding:12px 16px;color:#4B5563;font-size:12px;max-width:260px;" title="${(r.message||'').replace(/"/g,'&quot;')}">${msgPreview}</td>
                <td style="padding:12px 16px;text-align:center;">
                    <span style="background:${statusColor}22;color:${statusColor};padding:4px 10px;border-radius:4px;font-size:11px;font-weight:700;text-transform:uppercase;">${r.status || 'unknown'}</span>
                </td>
                <td style="padding:12px 16px;text-align:center;color:#6B7280;font-size:12px;">${sentAt}</td>
                <td style="padding:12px 16px;text-align:center;">
                    <button class="gt-btn-action gt-btn-delete" onclick="deleteSmsHistoryRecord(${r.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>`;
        }).join('');

    } catch (e) {
        const tbody = document.getElementById('smsHistoryBody');
        if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="padding:2.5rem;text-align:center;color:#EF4444;">Error loading SMS history: ${e.message}</td></tr>`;
    }
}

async function deleteSmsHistoryRecord(id) {
    if (!confirm('Delete this SMS history record?')) return;
    try {
        const res = await fetch('api/sms/history.php', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) {
            showNotification('SMS record deleted.', 'success');
            renderSmsHistoryPanel('smsHistoryPanelContainer');
        } else {
            showNotification('Delete failed: ' + data.message, 'error');
        }
    } catch (e) {
        showNotification('Error: ' + e.message, 'error');
    }
}

function toggleAllSmsHistory(checked) {
    document.querySelectorAll('.sms-history-check').forEach(cb => cb.checked = checked);
    updateSmsHistoryBulkBtn();
}

function updateSmsHistoryBulkBtn() {
    const anyChecked = document.querySelectorAll('.sms-history-check:checked').length > 0;
    const btn = document.getElementById('smsHistoryBulkDeleteBtn');
    if (btn) btn.style.display = anyChecked ? 'inline-flex' : 'none';
}

async function bulkDeleteSmsHistory() {
    const ids = [...document.querySelectorAll('.sms-history-check:checked')].map(cb => parseInt(cb.dataset.id));
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} SMS record(s)?`)) return;
    try {
        const res = await fetch('api/sms/history.php', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids })
        });
        const data = await res.json();
        if (data.success) {
            showNotification(`${data.data.deleted} SMS record(s) deleted.`, 'success');
            renderSmsHistoryPanel('smsHistoryPanelContainer');
        } else {
            showNotification('Bulk delete failed: ' + data.message, 'error');
        }
    } catch (e) {
        showNotification('Error: ' + e.message, 'error');
    }
}
