// ==========================================================
// auth.js
// GoldenThreads IMS – Authentication, login/register, page navigation, session management
// ==========================================================

// ==========================================
// PAGE NAVIGATION SYSTEM - FIXED
// ==========================================
function navigateTo(pageName) {
    const loginPage = document.getElementById('loginPage');
    const mainLayout = document.getElementById('mainLayout');

    // Remove active from all nav links
    document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));

    // Remove highlight from all submenu items
    document.querySelectorAll('.submenu-item').forEach(item => {
        item.style.background = '';
        item.style.borderLeft = '';
        item.style.paddingLeft = '';
    });

    if (pageName === 'login') {
        // Always clear any lingering modals when returning to login screen
        const mc = document.getElementById('modalContainer');
        if (mc) mc.innerHTML = '';
        document.querySelectorAll('.modal').forEach(m => m.remove());
        document.body.style.overflow = '';

        loginPage.style.display = 'flex';
        loginPage.classList.add('active');
        mainLayout.style.display = 'none';
        mainLayout.classList.remove('active');
        AppState.currentPage = 'login';
        clearLoginErrors();
        localStorage.removeItem('lastPage');
    } else {
        loginPage.style.display = 'none';
        loginPage.classList.remove('active');
        mainLayout.style.display = 'flex';
        mainLayout.classList.add('active');

        // Always hide overview page when entering the app
        const overviewPage = document.getElementById('overviewPage');
        if (overviewPage) overviewPage.style.display = 'none';

        const navItem = document.querySelector(`[data-page="${getPageDataAttribute(pageName)}"]`);
        if (navItem) navItem.classList.add('active');

        const employeePages = ['employees', 'attendance', 'payroll'];
        if (employeePages.includes(pageName)) {
            const employeeLink = document.querySelector('[data-page="employees"]');
            if (employeeLink) employeeLink.classList.add('active');
        }
        const settingsPages = ['settings', 'settings_account', 'settings_staff'];
        if (settingsPages.includes(pageName)) {
            const settingsLink = document.querySelector('[data-page="settings"]');
            if (settingsLink) settingsLink.classList.add('active');
        }

        try {
            loadPageContent(pageName);
        } catch (error) {
            console.error(`Failed to render page "${pageName}":`, error);
            const contentArea = document.getElementById('contentArea');
            if (contentArea) {
                contentArea.innerHTML = `
                    <div style="background:white;border:1px solid #F0EBE3;border-radius:16px;padding:1.5rem;">
                        <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#DC2626;margin-bottom:8px;">Render Error</div>
                        <div style="font-size:1.05rem;font-weight:700;color:#1F2937;margin-bottom:6px;">This page could not be rendered.</div>
                        <div style="font-size:13px;color:#6B7280;line-height:1.55;">Please refresh the page and try again. If it still fails, the console now includes the exact page error for debugging.</div>
                    </div>
                `;
            }
        }
        AppState.currentPage = pageName;
        // Save current page to localStorage so it persists across refresh
        localStorage.setItem('lastPage', pageName);

        const employeesSubmenu = document.getElementById('employeesSubmenu');
        const employeesArrow = document.getElementById('employeesArrow');
        if (employeesSubmenu && employeesArrow) {
            const submenuItems = employeesSubmenu.querySelectorAll('.submenu-item');
            if (employeePages.includes(pageName)) {
                employeesSubmenu.style.display = 'block';
                employeesArrow.style.transform = 'rotate(90deg)';
                submenuItems.forEach(item => {
                    const isActive = item.getAttribute('data-page') === pageName;
                    item.style.background = isActive ? 'rgba(128,128,128,0.3)' : '';
                    item.style.borderLeft = isActive ? '3px solid #808080' : '';
                    item.style.paddingLeft = isActive ? '47px' : '50px';
                });
            } else {
                employeesSubmenu.style.display = 'none';
                employeesArrow.style.transform = 'rotate(0deg)';
                submenuItems.forEach(item => {
                    item.style.background = '';
                    item.style.borderLeft = '';
                    item.style.paddingLeft = '50px';
                });
            }
        }

        const settingsSubmenu = document.getElementById('settingsSubmenu');
        const settingsArrow = document.getElementById('settingsArrow');
        if (settingsSubmenu && settingsArrow) {
            const submenuItems = settingsSubmenu.querySelectorAll('.submenu-item');
            if (settingsPages.includes(pageName)) {
                settingsSubmenu.style.display = 'block';
                settingsArrow.style.transform = 'rotate(90deg)';
                submenuItems.forEach(item => {
                    const isActive = item.getAttribute('data-page') === pageName;
                    item.style.background = isActive ? 'rgba(128,128,128,0.3)' : '';
                    item.style.borderLeft = isActive ? '3px solid #808080' : '';
                    item.style.paddingLeft = isActive ? '47px' : '50px';
                });
            } else {
                settingsSubmenu.style.display = 'none';
                settingsArrow.style.transform = 'rotate(0deg)';
                submenuItems.forEach(item => {
                    item.style.background = '';
                    item.style.borderLeft = '';
                    item.style.paddingLeft = '50px';
                });
            }
        }

        const deliveryPages = ['delivery', 'delivery_sms'];
        const deliverySubmenu = document.getElementById('deliverySubmenu');
        const deliveryArrow = document.getElementById('deliveryArrow');
        if (deliverySubmenu && deliveryArrow) {
            const submenuItems = deliverySubmenu.querySelectorAll('.submenu-item');
            if (deliveryPages.includes(pageName)) {
                deliverySubmenu.style.display = 'block';
                deliveryArrow.style.transform = 'rotate(90deg)';
                submenuItems.forEach(item => {
                    const isActive = item.getAttribute('data-page') === pageName;
                    item.style.background = isActive ? 'rgba(128,128,128,0.3)' : '';
                    item.style.borderLeft = isActive ? '3px solid #808080' : '';
                    item.style.paddingLeft = isActive ? '47px' : '50px';
                });
            } else {
                deliverySubmenu.style.display = 'none';
                deliveryArrow.style.transform = 'rotate(0deg)';
                submenuItems.forEach(item => {
                    item.style.background = '';
                    item.style.borderLeft = '';
                    item.style.paddingLeft = '50px';
                });
            }
        }
    }
}

// Safe navigation wrapper — blocks restricted pages, passes everything else through.
function safeNavigateTo(pageName) {
    const pageToDataAttr = {
        'employees':     'employees',
        'attendance':    'attendance',
        'payroll':       'payroll',
        'reports':       'reports',
        'inventory':     'inventory',
        'billing':       'billing_delivery',
        'notifications': 'notifications',
        'settings':      'settings',
        'settings_account': 'settings_account',
        'settings_staff': 'settings_staff',
    };
    const restricted = AppState._restrictedPages || [];
    const dataAttr = pageToDataAttr[pageName] || pageName;
    if (restricted.length > 0 && restricted.includes(dataAttr)) {
        return;
    }
    navigateTo(pageName);
}

function handleEmployeesNavigation(event) {
    event.preventDefault();

    if (event.target?.closest('#employeesArrow')) {
        toggleEmployeesSubmenu();
        return;
    }

    navigateTo('employees');

    const submenu = document.getElementById('employeesSubmenu');
    const arrow = document.getElementById('employeesArrow');
    if (submenu) submenu.style.display = 'block';
    if (arrow) arrow.style.transform = 'rotate(90deg)';
}

function handleSettingsNavigation(event) {
    event.preventDefault();

    if (event.target?.closest('#settingsArrow')) {
        toggleSettingsSubmenu();
        return;
    }

    navigateTo('settings_account');

    const submenu = document.getElementById('settingsSubmenu');
    const arrow = document.getElementById('settingsArrow');
    if (submenu) submenu.style.display = 'block';
    if (arrow) arrow.style.transform = 'rotate(90deg)';
}

function handleDeliveryNavigation(event) {
    event.preventDefault();

    if (event.target?.closest('#deliveryArrow')) {
        toggleDeliverySubmenu();
        return;
    }

    navigateTo('delivery');

    const submenu = document.getElementById('deliverySubmenu');
    const arrow = document.getElementById('deliveryArrow');
    if (submenu) submenu.style.display = 'block';
    if (arrow) arrow.style.transform = 'rotate(90deg)';
}

function toggleEmployeesSubmenu() {
    const submenu = document.getElementById('employeesSubmenu');
    const arrow = document.getElementById('employeesArrow');

    if (!submenu) return;

    // Toggle submenu display
    const isVisible = submenu.style.display === 'block';

    if (isVisible) {
        // Collapse submenu
        submenu.style.display = 'none';
        if (arrow) arrow.style.transform = 'rotate(0deg)';
    } else {
        // Expand submenu
        submenu.style.display = 'block';
        if (arrow) arrow.style.transform = 'rotate(90deg)';
    }
}

function toggleSettingsSubmenu() {
    const submenu = document.getElementById('settingsSubmenu');
    const arrow = document.getElementById('settingsArrow');
    if (!submenu) return;

    const isVisible = submenu.style.display === 'block';
    submenu.style.display = isVisible ? 'none' : 'block';
    if (arrow) arrow.style.transform = isVisible ? 'rotate(0deg)' : 'rotate(90deg)';
}

function toggleDeliverySubmenu() {
    const submenu = document.getElementById('deliverySubmenu');
    const arrow = document.getElementById('deliveryArrow');
    if (!submenu) return;

    const isVisible = submenu.style.display === 'block';
    submenu.style.display = isVisible ? 'none' : 'block';
    if (arrow) arrow.style.transform = isVisible ? 'rotate(0deg)' : 'rotate(90deg)';
}

// Initialize sidebar keyboard navigation
function initSidebarKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Only handle arrow keys
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

        // Get the currently focused nav-link or submenu-item
        const currentElement = document.activeElement?.closest('.nav-link, .submenu-item');
        if (!currentElement?.closest('.nav-menu')) return;

        e.preventDefault();

        const direction = e.key === 'ArrowDown' ? 1 : -1;
        const productionSubmenu = document.getElementById('productionSubmenu');
        const productionArrow = document.getElementById('productionArrow');

        // Helper function to get all currently accessible links
        function getAccessibleLinks() {
            return Array.from(document.querySelectorAll('.nav-menu .nav-link, .nav-menu .submenu-item'))
                .filter(link => {
                    // For submenu items, only include if submenu is visible
                    if (link.classList.contains('submenu-item')) {
                        const submenu = link.closest('.production-submenu') || link.closest('.orders-submenu');
                        if (!submenu) return false;

                        // Only include if submenu is currently visible
                        const isVisible = submenu.style.display === 'block';
                        if (!isVisible) return false;

                        // Check if the submenu item itself is disabled
                        if (link.style.pointerEvents === 'none') return false;

                        return true;
                    }

                    // Filter out disabled nav items
                    const navItem = link.closest('.nav-item');
                    if (navItem?.getAttribute('data-disabled') === 'true') return false;
                    if (link.style.pointerEvents === 'none') return false;

                    return true;
                });
        }

        // Get current accessible links
        const allLinks = getAccessibleLinks();

        if (allLinks.length <= 1) return;

        // Find current position
        let currentIdx = allLinks.indexOf(currentElement);
        if (currentIdx === -1) currentIdx = 0;

        // Special case: Pressing down on Production when submenu is closed
        if (currentElement.getAttribute('data-page') === 'Production_Quality' &&
            direction === 1 &&
            productionSubmenu &&
            productionSubmenu.style.display !== 'block') {

            // Open submenu
            productionSubmenu.style.display = 'block';
            if (productionArrow) productionArrow.style.transform = 'rotate(90deg)';

            // Get accessible submenu items (respecting disabled state)
            const submenuItems = Array.from(productionSubmenu.querySelectorAll('.submenu-item'))
                .filter(item => item.style.pointerEvents !== 'none');

            if (submenuItems.length > 0) {
                // Go to first accessible submenu item
                submenuItems[0].focus();
                const pageDataAttr = submenuItems[0].getAttribute('data-page');
                const pageName = getPageNameFromDataAttr(pageDataAttr);
                safeNavigateTo(pageName);
                return;
            } else {
                // No accessible submenu items, close submenu and skip to next main item
                productionSubmenu.style.display = 'none';
                if (productionArrow) productionArrow.style.transform = 'rotate(0deg)';

                // Continue to next main menu item
                const mainLinks = Array.from(document.querySelectorAll('.nav-menu .nav-link'))
                    .filter(link => {
                        const navItem = link.closest('.nav-item');
                        if (navItem?.getAttribute('data-disabled') === 'true') return false;
                        if (link.style.pointerEvents === 'none') return false;
                        return true;
                    });

                const prodIdx = mainLinks.indexOf(currentElement);
                const nextIdx = (prodIdx + 1) % mainLinks.length;
                const nextLink = mainLinks[nextIdx];

                if (nextLink) {
                    nextLink.focus();
                    const pageDataAttr = nextLink.getAttribute('data-page');
                    const pageName = getPageNameFromDataAttr(pageDataAttr);
                    safeNavigateTo(pageName);
                    return;
                }
            }
        }

        // Special case: Pressing up on Production when submenu is closed
        if (currentElement.getAttribute('data-page') === 'Production_Quality' &&
            direction === -1 &&
            productionSubmenu &&
            productionSubmenu.style.display !== 'block') {

            // Open submenu
            productionSubmenu.style.display = 'block';
            if (productionArrow) productionArrow.style.transform = 'rotate(90deg)';

            // Get accessible submenu items
            const submenuItems = Array.from(productionSubmenu.querySelectorAll('.submenu-item'))
                .filter(item => item.style.pointerEvents !== 'none');

            if (submenuItems.length > 0) {
                // Go to last accessible submenu item
                const lastItem = submenuItems[submenuItems.length - 1];
                lastItem.focus();
                const pageDataAttr = lastItem.getAttribute('data-page');
                const pageName = getPageNameFromDataAttr(pageDataAttr);
                safeNavigateTo(pageName);
                return;
            } else {
                // No accessible submenu items, close and go to previous main item
                productionSubmenu.style.display = 'none';
                if (productionArrow) productionArrow.style.transform = 'rotate(0deg)';

                const mainLinks = Array.from(document.querySelectorAll('.nav-menu .nav-link'))
                    .filter(link => {
                        const navItem = link.closest('.nav-item');
                        if (navItem?.getAttribute('data-disabled') === 'true') return false;
                        if (link.style.pointerEvents === 'none') return false;
                        return true;
                    });

                const prodIdx = mainLinks.indexOf(currentElement);
                const prevIdx = (prodIdx - 1 + mainLinks.length) % mainLinks.length;
                const prevLink = mainLinks[prevIdx];

                if (prevLink) {
                    prevLink.focus();
                    const pageDataAttr = prevLink.getAttribute('data-page');
                    const pageName = getPageNameFromDataAttr(pageDataAttr);
                    safeNavigateTo(pageName);
                    return;
                }
            }
        }

        // Special case: Pressing up on first submenu item
        if (currentElement.classList.contains('submenu-item') && direction === -1) {
            const submenu = currentElement.closest('.production-submenu') || currentElement.closest('.orders-submenu');
            if (submenu) {
                const submenuItems = Array.from(submenu.querySelectorAll('.submenu-item'))
                    .filter(item => item.style.pointerEvents !== 'none');

                if (submenuItems[0] === currentElement) {
                    // Go back to parent Production link (don't close submenu yet)
                    const parentLink = submenu.previousElementSibling;
                    if (parentLink?.classList.contains('nav-link')) {
                        parentLink.focus();
                        const pageDataAttr = parentLink.getAttribute('data-page');
                        const pageName = getPageNameFromDataAttr(pageDataAttr);
                        safeNavigateTo(pageName);
                        return;
                    }
                }
            }
        }

        // Special case: Pressing down on last submenu item
        if (currentElement.classList.contains('submenu-item') && direction === 1) {
            const submenu = currentElement.closest('.production-submenu') || currentElement.closest('.orders-submenu');
            if (submenu) {
                const submenuItems = Array.from(submenu.querySelectorAll('.submenu-item'))
                    .filter(item => item.style.pointerEvents !== 'none');

                if (submenuItems[submenuItems.length - 1] === currentElement) {
                    // Close submenu and go to next main item
                    submenu.style.display = 'none';
                    if (submenu.id === 'productionSubmenu' && productionArrow) {
                        productionArrow.style.transform = 'rotate(0deg)';
                    }

                    // Get main links and find next one after Production
                    const mainLinks = Array.from(document.querySelectorAll('.nav-menu .nav-link'))
                        .filter(link => {
                            const navItem = link.closest('.nav-item');
                            if (navItem?.getAttribute('data-disabled') === 'true') return false;
                            if (link.style.pointerEvents === 'none') return false;
                            return true;
                        });

                    const prodLink = mainLinks.find(l => l.getAttribute('data-page') === 'Production_Quality');
                    const prodIdx = mainLinks.indexOf(prodLink);
                    const nextIdx = (prodIdx + 1) % mainLinks.length;
                    const nextLink = mainLinks[nextIdx];

                    if (nextLink) {
                        nextLink.focus();
                        const pageDataAttr = nextLink.getAttribute('data-page');
                        const pageName = getPageNameFromDataAttr(pageDataAttr);
                        safeNavigateTo(pageName);
                        return;
                    }
                }
            }
        }

        // Normal navigation within current list
        let nextIdx = (currentIdx + direction + allLinks.length) % allLinks.length;
        const nextLink = allLinks[nextIdx];

        if (nextIdx !== currentIdx && nextLink) {
            nextLink.focus();
            const pageDataAttr = nextLink.getAttribute('data-page');
            const pageName = getPageNameFromDataAttr(pageDataAttr);
            safeNavigateTo(pageName);
        }
    });
}

// Helper function to get page name from data attribute
function getPageNameFromDataAttr(pageDataAttr) {
    const pageNameMap = {
        'dashboard': 'dashboard',
        'order_job': 'orders',
        'job_orders': 'joborders',
        'Production_Quality': 'production',
        'billing_delivery': 'billing',
        'delivery': 'delivery',
        'delivery_sms': 'delivery_sms',
        'employees': 'employees',
        'attendance': 'attendance',
        'payroll': 'payroll',
        'inventory': 'inventory',
        'reports': 'reports',
        'notifications': 'notifications',
        'settings': 'settings',
        'settings_account': 'settings_account',
        'settings_staff': 'settings_staff'
    };
    return pageNameMap[pageDataAttr] || pageDataAttr;
}

function getPageDataAttribute(pageName) {
    const pageMap = {
        'dashboard': 'dashboard',
        'orders': 'order_job',
        'joborders': 'job_orders',
        'production': 'Production_Quality',
        'employees': 'employees',
        'attendance': 'attendance',
        'payroll': 'payroll',
        'inventory': 'inventory',
        'billing': 'billing_delivery',
        'delivery': 'delivery',
        'delivery_sms': 'delivery_sms',
        'reports': 'reports',
        'notifications': 'notifications',
        'settings': 'settings',
        'settings_account': 'settings_account',
        'settings_staff': 'settings_staff'
    };
    return pageMap[pageName] || pageName;
}

// ==========================================
// DYNAMIC CONTENT LOADER
// ==========================================
function loadPageContent(pageName) {
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');

    const pageTitles = {
        'dashboard': { title: 'Dashboard', subtitle: 'Overview of your system' },
        'joborders': { title: 'Job Orders', subtitle: 'Manage job orders and quotations' },
        'production': { title: 'Production Management', subtitle: 'Track production progress, quality control, and packaging' },
        'employees': { title: 'Employees', subtitle: 'Manage employee profiles and staff records' },
        'attendance': { title: 'Attendance', subtitle: 'Track daily attendance and work hours' },
        'payroll': { title: 'Payroll', subtitle: 'Review payroll records and payroll summaries' },
        'inventory': { title: 'Inventory Management', subtitle: 'Track and manage inventory items' },
        'billing': { title: 'Billing', subtitle: 'Handle invoices and payments' },
        'delivery': { title: 'Delivery Management', subtitle: 'Manage delivery handoff, status updates, and SMS notices' },
        'delivery_sms': { title: 'Delivery SMS Notifications', subtitle: 'Send and manage delivery-related SMS notifications' },
        'reports': { title: 'Reports & Analytics', subtitle: 'View reports and analytics' },
        'notifications': { title: 'SMS Notifications', subtitle: 'Send and manage SMS notifications' },
        'settings': { title: 'User Settings', subtitle: 'Manage your account and staff access tools' },
        'settings_account': { title: 'My Account', subtitle: 'Manage your login, password, and account profile' },
        'settings_staff': { title: 'Staff Accounts', subtitle: 'Create and manage staff login accounts' }
    };

    if (pageTitles[pageName]) {
        pageTitle.textContent = pageTitles[pageName].title;
        pageSubtitle.textContent = pageTitles[pageName].subtitle;
    }

    switch (pageName) {
        case 'dashboard': loadDashboardContent(); break;
        case 'joborders': loadJobOrdersContent(); break;
        case 'production': loadProductionContent(); break;
        case 'employees': loadEmployeesModule(); break;
        case 'attendance': loadAttendanceModule(); break;
        case 'payroll': loadPayrollModule(); break;
        case 'inventory': loadInventoryContent(); break;
        case 'billing': loadBillingContent(); break;
        case 'delivery': loadDeliveryContent(); break;
        case 'delivery_sms': loadDeliveryContent('sms'); break;
        case 'reports': loadReportsContent(); break;
        case 'notifications': loadSMSNotificationsContent(); break;
        case 'settings': loadUserSettingsContent('account'); break;
        case 'settings_account': loadUserSettingsContent('account'); break;
        case 'settings_staff': loadUserSettingsContent('staff'); break;
    }

    // Ensure role permissions are applied for current page
    applyRolePermissions();

    // Update header actions (inject page-specific buttons)
    updateHeaderForPage(pageName);

    // Attach global debounced search handlers for any search inputs that were rendered
    try { attachGlobalDebouncedSearches(); } catch (e) { console.warn('attachGlobalDebouncedSearches failed', e); }
}

function updateHeaderForPage(pageName) {
    // Delegated to setHeaderActions() in ui-utils.js via loadPageContent()
}

// ==========================================
// LOGIN SYSTEM
// ==========================================
const ROLE_PERMISSIONS = {
    administrator: {
        name: 'Administrator',
        allowedPages: ['dashboard', 'job_orders', 'Production_Quality', 'employees', 'attendance', 'payroll', 'inventory', 'billing_delivery', 'delivery', 'reports', 'notifications', 'settings', 'settings_account', 'settings_staff'],
        allowedModules: ['orderTracking', 'productionQuality', 'inventoryManagement', 'billingDelivery', 'employeePayroll', 'reportsAnalytics'],
        restrictedPages: []
    },
    staff: {
        name: 'Staff',
        allowedPages: ['dashboard', 'job_orders', 'Production_Quality'],
        allowedModules: ['orderTracking', 'productionQuality'],
        restrictedPages: ['employees', 'attendance', 'payroll', 'reports', 'inventory', 'billing_delivery', 'delivery', 'notifications', 'settings', 'settings_account', 'settings_staff']
    }
};

const DEMO_USERS = {
    administrator: { username: 'admin', password: 'admin123', role: 'administrator' },
    staff: { username: 'staff', password: 'staff123', role: 'staff' }
};

let selectedRole = null;
let isNewlyRegistered = false;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM Content Loaded – GoldenThreads IMS (MySQL mode)');
    showLoading('Initializing...');
    initializeLoginPage();
    await checkExistingSession();
});

function initializeLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const forgotForm = document.getElementById('forgotForm');

    // Login form
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    // Register form
    if (registerForm) registerForm.addEventListener('submit', handleRegister);

    // Forgot password form
    if (forgotForm) forgotForm.addEventListener('submit', handleForgotPassword);

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    if (emailInput) emailInput.addEventListener('input', () => clearFieldError(emailInput, document.getElementById('emailError')));
    if (passwordInput) passwordInput.addEventListener('input', () => clearFieldError(passwordInput, document.getElementById('passwordError')));

    // Reset submit button to ensure clean state
    const submitBtn = document.querySelector('.sign-in-btn');
    if (submitBtn) {
        submitBtn.disabled = false;
        if (submitBtn.querySelector('span')) {
            submitBtn.querySelector('span').textContent = 'LOG IN';
        }
        submitBtn.style.background = '';
    }
    // Enable password show/hide toggles for any password inputs on the login/register/forgot forms
    try { enablePasswordToggles(); } catch (e) { console.error('enablePasswordToggles init error', e); }

    // Initialize keyboard navigation for login/register forms
    initLoginRegisterKeyboardNavigation();
}

// ==========================================
// LOGIN/REGISTER KEYBOARD NAVIGATION
// ==========================================
function initLoginRegisterKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Only handle arrow keys
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

        // Check if we're on the login page
        const loginPage = document.getElementById('loginPage');
        if (!loginPage || !loginPage.classList.contains('active')) return;

        // Get the currently active form (login or register)
        const activeForm = document.querySelector('.auth-form-container.active');
        if (!activeForm) return;

        // Get the currently focused element that's inside the form
        const currentElement = document.activeElement;
        if (!currentElement || !activeForm.contains(currentElement)) return;

        // Get all focusable elements in the active form (inputs, selects, buttons)
        const focusableElements = Array.from(activeForm.querySelectorAll(
            'input:not([type="hidden"]), select, textarea, button.sign-in-btn'
        )).filter(el => !el.disabled && el.offsetParent !== null); // Only visible, enabled elements

        if (focusableElements.length <= 1) return;

        e.preventDefault();

        // Find current position
        let currentIdx = focusableElements.indexOf(currentElement);
        if (currentIdx === -1) currentIdx = 0;

        // Calculate next index
        const direction = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx = (currentIdx + direction + focusableElements.length) % focusableElements.length;

        // Focus the next element
        focusableElements[nextIdx].focus();
    });
}

// ==========================================
// AUTH TAB SWITCHING
// ==========================================
function switchAuthTab(tabName) {
    // Hide all auth forms
    const forms = document.querySelectorAll('.auth-form-container');
    forms.forEach(form => form.classList.remove('active'));

    // Remove active class from all tab buttons
    const tabBtns = document.querySelectorAll('.auth-tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));

    // Show selected form
    const selectedForm = document.getElementById(tabName + 'Tab');
    if (selectedForm) {
        selectedForm.classList.add('active');
    }

    // Activate selected tab button
    const selectedBtn = document.querySelector(`.auth-tab-btn[data-tab="${tabName}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }

    // Clear any error messages
    clearLoginErrors();

    // Reset selected role when switching to login
    if (tabName === 'login') {
        selectedRole = null;
    }
}

// ==========================================
// FIREBASE AUTHENTICATION FUNCTIONS
// ==========================================
// Authentication is handled by PHP sessions via Auth.login() in db.js
// See handleLogin(), handleRegister(), handleLogout() for implementation

async function firebaseForgotPassword(email) { /* stub — not used in MySQL mode */
    // Password reset requires admin assistance with MySQL/PHP auth
    return { success: false, error: 'Password reset requires admin assistance. Please contact your administrator.' };
}

// ==========================================
// FIRESTORE DATA SYNCHRONIZATION
// ==========================================

// Initialize app (MySQL mode)
async function initializeSampleData() {
    console.log('✓ MySQL mode — data loaded from PHP API');
}

// Clean up real-time listeners and user state
function cleanupUserSession() {
    // Unsubscribe from real-time listener
    if (AppState.realtimeListenerUnsubscribe) {
        AppState.realtimeListenerUnsubscribe();
        AppState.realtimeListenerUnsubscribe = null;
    }

    // Clear user data
    AppState.currentUser = null;

    // Clear all data collections to prevent showing old user's data on next login
    AppState.orders = [];
    AppState.jobOrders = [];
    AppState.productions = [];
    AppState.billings = [];
    AppState.deliveries = [];
    AppState.employees = [];
    AppState.payrolls = [];
    AppState.inventoryManagementItems = [];
    AppState.inventoryCatalogItems = [];
    AppState.inventoryDeductionHistory = [];
    AppState.employeeAttendance = [];
    AppState.currentPage = null;
}

function handleLogin(e) {
    e.preventDefault();
    clearLoginErrors();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.querySelector('#loginForm .sign-in-btn') || document.querySelector('.sign-in-btn');

    // Validation
    if (!username) {
        showFieldError(document.getElementById('username'), document.getElementById('usernameError'), 'Username is required');
        return;
    }

    if (!password) {
        showFieldError(document.getElementById('password'), document.getElementById('passwordError'), 'Password is required');
        return;
    }

    // Disable button and show loading
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'LOGGING IN...';
    }
    showLoading('Verifying your credentials...');

    Auth.login(username, password)
        .then(async (user) => {
            console.log('✓ Login successful:', user.username);
            await loadAllDataFromDB();
            hideLoading();
            if (submitBtn) {
                submitBtn.querySelector('span').textContent = 'SUCCESS!';
                submitBtn.style.background = '#27AE60';
            }
            setTimeout(() => {
                setRestrictedPagesForUser();
                initializeMainLayout();
                // setupRealtimeListener() removed — polling via db.js
                navigateTo('dashboard');
                // Re-apply after nav renders the full layout
                setTimeout(() => applyRolePermissions(), 50);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.querySelector('span').textContent = 'LOG IN';
                    submitBtn.style.background = '';
                }
            }, 500);
        })
        .catch(err => {
            hideLoading();
            console.error('Login error:', err.message);
            let msg = 'Invalid username or password.';
            if (err.message.includes('disabled')) msg = 'This account has been disabled.';
            if (err.message.includes('many')) msg = 'Too many failed attempts. Please try again later.';
            showFormError(msg);
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = 'LOG IN';
                submitBtn.style.background = '';
            }
        });
}


function handleRegister(e) {
    e.preventDefault();
    clearLoginErrors();

    const fullName = document.getElementById('reg_fullname').value.trim();
    const username = document.getElementById('reg_username').value.trim();
    const emailInput = document.getElementById('reg_email') ? document.getElementById('reg_email').value.trim() : '';
    const password = document.getElementById('reg_password').value;
    const confirmPassword = document.getElementById('reg_confirm_password').value;
    const role = document.getElementById('reg_role').value;

    let hasError = false;

    if (!fullName || fullName.length < 3) {
        showFieldError(document.getElementById('reg_fullname'), document.getElementById('fullnameError'), 'Please enter your full name');
        hasError = true;
    }

    if (!username || username.length < 3) {
        showFieldError(document.getElementById('reg_username'), document.getElementById('regUsernameError'), 'Username must be at least 3 characters');
        hasError = true;
    }

    if (!password || password.length < 6) {
        showFieldError(document.getElementById('reg_password'), document.getElementById('regPasswordError'), 'Password must be at least 6 characters');
        hasError = true;
    }

    if (password !== confirmPassword) {
        showFieldError(document.getElementById('reg_confirm_password'), document.getElementById('confirmPasswordError'), 'Passwords do not match');
        hasError = true;
    }

    if (!role) {
        const modal = createModal('⚠️ Choose a Role', `
            <p style="font-size: 1rem; color: #666; text-align: center; padding: 1rem 0;">
                Please select a role to continue with registration.
            </p>
            <button type="button" onclick="closeModal(); document.getElementById('reg_role').focus();" 
                style="width: 100%; padding: 0.7rem; background: var(--navy-dark); color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-family: 'Source Sans 3', sans-serif; letter-spacing: 0.05em; font-size: 0.95rem;">
                OK
            </button>
        `);
        document.getElementById('modalContainer').appendChild(modal);
        modal.classList.add('active');
        hasError = true;
    }

    // Validate email
    let email = '';
    if (!emailInput) {
        showFieldError(document.getElementById('reg_email'), document.getElementById('regEmailError'), 'Please enter an email address');
        hasError = true;
    } else {
        email = emailInput;
        // basic email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showFieldError(document.getElementById('reg_email'), document.getElementById('regEmailError'), 'Please enter a valid email address');
            hasError = true;
        }
    }

    if (hasError) return;

    const submitBtn = document.querySelector('#registerTab button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'CREATING ACCOUNT...';
    }
    showLoading('Creating account...');

    Auth.register(username, fullName, email, password, role)
        .then(() => {
            isNewlyRegistered = true;
            if (submitBtn) {
                submitBtn.className = 'sign-in-btn';
                submitBtn.querySelector('span').textContent = 'ACCOUNT CREATED!';
                submitBtn.style.background = '#27AE60';
            }
            showMessage('Success', 'Account created successfully! You can now log in.', 'success');
            showLoading('Preparing login form...');
            setTimeout(() => {
                const registerForm = document.getElementById('registerForm');
                if (registerForm) registerForm.reset();
                hideLoading();
                switchAuthTab('login');
                isNewlyRegistered = false;
                if (submitBtn) {
                    submitBtn.className = 'sign-in-btn';
                    submitBtn.querySelector('span').textContent = 'CREATE ACCOUNT';
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                }
            }, 1000);
        })
        .catch(error => {
            hideLoading();
            console.error('Registration error:', error.message);
            isNewlyRegistered = false;
            let errorMessage = 'Registration failed. Please try again.';
            if (error.message.includes('already') || error.message.includes('exists')) {
                errorMessage = 'This username or email is already registered.';
                const modal = createModal('Account Already Exists', `
                    <div style="padding: 1rem 0;">
                        <p style="font-size: 1rem; color: #666; margin-bottom: 1.5rem; line-height: 1.6;">
                            The email or username is already connected to an existing account.
                        </p>
                        <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                            <button type="button" onclick="closeModal(); document.getElementById('reg_email').focus();"
                                style="flex:1; padding:0.7rem 1.5rem; background:#F0F0F0; color:var(--navy-dark); border:2px solid #DDD; border-radius:6px; font-weight:600; cursor:pointer; font-family:'Source Sans 3',sans-serif;">
                                Try Different Email
                            </button>
                            <button type="button" onclick="closeModal(); switchAuthTab('login');"
                                style="flex:1; padding:0.7rem 1.5rem; background:var(--navy-dark); color:white; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-family:'Source Sans 3',sans-serif;">
                                Go to Login
                            </button>
                        </div>
                    </div>
                `);
                document.getElementById('modalContainer').appendChild(modal);
                modal.classList.add('active');
            } else {
                showFormError(errorMessage, 'registerFormError');
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.className = 'sign-in-btn';
                submitBtn.querySelector('span').textContent = 'CREATE ACCOUNT';
                submitBtn.style.background = '';
            }
        });
}

// ==========================================
// AUTH HANDLERS - FIREBASE
// ==========================================

function handleForgotPassword(e) {
    e.preventDefault();
    clearLoginErrors();

    const email = document.getElementById('forgot_email').value.trim();
    const forgotFormError = document.getElementById('forgotFormError');
    const forgotFormSuccess = document.getElementById('forgotFormSuccess');

    if (!email || email.length < 5) {
        showFieldError(document.getElementById('forgot_email'), document.getElementById('forgotEmailError'), 'Please enter a valid email address');
        return;
    }

    const submitBtn = document.querySelector('#forgotTab button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'SENDING...';
    }

    // Convert username to email format if needed
    let resetEmail = email;
    if (!email.includes('@')) {
        resetEmail = email + '@goldenthreads.local';
    }

    // Password reset is handled by admin with MySQL/PHP auth (no email service).
    hideLoading();
    if (forgotFormError) forgotFormError.style.display = 'none';
    if (forgotFormSuccess) {
        forgotFormSuccess.textContent = '✓ Request received. Please contact your system administrator to reset your password.';
        forgotFormSuccess.style.display = 'block';
    }
    // Reset form after 4 seconds and return to login
    setTimeout(() => {
        const forgotForm = document.getElementById('forgotForm');
        if (forgotForm) forgotForm.reset();
        if (forgotFormSuccess) forgotFormSuccess.style.display = 'none';
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = 'SEND RESET EMAIL';
        }
        switchAuthTab('login');
    }, 4000);
}

function authenticateUser(username, password, role) {
    const demoUser = DEMO_USERS[role];
    if (demoUser && demoUser.username === username && demoUser.password === password) {
        return { success: true, user: { username, role, displayName: ROLE_PERMISSIONS[role].name } };
    }
    return { success: false, message: 'Invalid username or password' };
}

function createUserSession(user) {
    const sessionData = {
        username: user.username,
        role: user.role,
        displayName: user.displayName,
        permissions: ROLE_PERMISSIONS[user.role],
        loginTime: new Date().toISOString(),
        sessionId: Date.now().toString(36) + Math.random().toString(36).substr(2)
    };

    sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    AppState.currentUser = sessionData;
}

async function checkExistingSession() {
    selectedRole = null;
    try {
        const user = await Auth.checkSession();
        if (user) {
            console.log('✓ Active session found:', user.username);
            await loadAllDataFromDB();
            initializeMainLayout();
            // setupRealtimeListener() removed — polling via db.js
            initSidebarKeyboardNavigation();
            setRestrictedPagesForUser();
            const lastPage = localStorage.getItem('lastPage') || 'dashboard';
            const safePage = isPageAllowedForRole(lastPage) ? lastPage : 'dashboard';
            navigateTo(safePage);
            setTimeout(() => applyRolePermissions(), 50);
            hideLoading();
        } else {
            if (typeof showOverview === 'function') showOverview();
            hideLoading();
        }
    } catch (err) {
        console.warn('Session check failed:', err.message);
        if (typeof showOverview === 'function') showOverview();
        hideLoading();
    }
}

// Helper: given a page name, resolve whether the current role can access it
function isPageAllowedForRole(pageName) {
    if (!AppState._restrictedPages) return true;
    const pageToDataAttr = {
        'employees': 'employees',
        'attendance': 'attendance',
        'payroll':   'payroll',
        'reports':   'reports',
        'inventory': 'inventory',
        'settings':  'settings',
    };
    const dataAttr = pageToDataAttr[pageName] || pageName;
    return !AppState._restrictedPages.includes(dataAttr);
}

function clearLoginErrors() {
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    document.querySelectorAll('.form-group input').forEach(input => input.classList.remove('error'));
    const formError = document.getElementById('formError');
    if (formError) formError.style.display = 'none';
}

function clearFieldError(input, errorElement) {
    input.classList.remove('error');
    if (errorElement) errorElement.textContent = '';
}

function showFieldError(input, errorElement, message) {
    input.classList.add('error');
    if (errorElement) errorElement.textContent = message;
}

function showFormError(message) {
    const formError = document.getElementById('formError');
    if (formError) {
        formError.textContent = message;
        formError.style.display = 'block';
    }
}

// ==========================================
// MAIN LAYOUT INITIALIZATION
// ==========================================
function initializeMainLayout() {
    updateUserDisplay();
    setupUserMenuHandlers();
    applyRolePermissions();
}

function updateUserDisplay() {
    if (!AppState.currentUser) return;

    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');
    const userAvatarEl = document.getElementById('userAvatar');

    // Map raw DB role values to friendly display labels
    const roleDisplayMap = {
        'admin': 'Administrator',
        'administrator': 'Administrator',
        'staff': 'Staff',
    };
    const rawRole = (AppState.currentUser.role || '').toLowerCase();
    const roleLabel = roleDisplayMap[rawRole] || (AppState.currentUser.role.charAt(0).toUpperCase() + AppState.currentUser.role.slice(1));

    const displayName = AppState.currentUser.fullName || AppState.currentUser.username || '';
    // Build initials: up to 2 letters from first + last word
    const parts = displayName.trim().split(/\s+/);
    const initials = parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : displayName.substring(0, 2).toUpperCase() || 'GT';

    if (userNameEl) userNameEl.textContent = displayName;
    if (userRoleEl) userRoleEl.textContent = roleLabel;
    if (userAvatarEl) userAvatarEl.textContent = initials.charAt(0);

    // Populate dropdown identity header
    const dropdownAvatar = document.getElementById('dropdownAvatar');
    const dropdownName   = document.getElementById('dropdownName');
    const dropdownRole   = document.getElementById('dropdownRole');
    if (dropdownAvatar) dropdownAvatar.textContent = initials;
    if (dropdownName)   dropdownName.textContent   = displayName;
    if (dropdownRole)   dropdownRole.textContent   = roleLabel;
}

function setupUserMenuHandlers() {
    const userInfoTrigger = document.getElementById('userInfoTrigger');
    const userSettingsDropdown = document.getElementById('userSettingsDropdown');
    const logoutBtn = document.getElementById('logoutBtn');

    if (userInfoTrigger && userSettingsDropdown) {
        // Remove any existing listeners by cloning and replacing
        const newTrigger = userInfoTrigger.cloneNode(true);
        userInfoTrigger.parentNode.replaceChild(newTrigger, userInfoTrigger);

        newTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            userSettingsDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!userSettingsDropdown.contains(e.target) && !newTrigger.contains(e.target)) {
                userSettingsDropdown.classList.remove('active');
            }
        });
    }

    if (logoutBtn) {
        // Remove existing listener and re-attach
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        newLogoutBtn.addEventListener('click', confirmLogout);
    }
}

function confirmLogout() {
    const modal = createModal('Confirm Logout', `
        <div style="padding:1rem;text-align:center;">
            <div style="margin-bottom:1.5rem;font-size:1.5rem;">
                &#9888;
            </div>
            <p style="font-size:1rem;color:var(--navy-dark);line-height:1.6;margin-bottom:1.5rem;">
                Are you sure you want to log out?
            </p>
            <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
                <button class="btn-secondary" onclick="closeModal()" style="min-width:140px;">Cancel</button>
                <button class="btn-primary" onclick="closeModal(); handleLogout();" style="min-width:140px;white-space:nowrap;">Log Out</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userMenuDropdown');
    const chevron  = document.getElementById('userChevron');
    if (dropdown) {
        const isOpen = dropdown.classList.toggle('active');
        if (chevron) chevron.style.transform = isOpen ? 'rotate(180deg)' : '';

        if (isOpen) {
            document.addEventListener('click', closeUserMenuOnClickOutside);
        } else {
            document.removeEventListener('click', closeUserMenuOnClickOutside);
        }
    }
}

function closeUserMenuOnClickOutside(event) {
    const userMenu = document.getElementById('userMenu');
    const dropdown = document.getElementById('userMenuDropdown');
    const chevron  = document.getElementById('userChevron');

    if (userMenu && dropdown && !userMenu.contains(event.target)) {
        dropdown.classList.remove('active');
        if (chevron) chevron.style.transform = '';
        document.removeEventListener('click', closeUserMenuOnClickOutside);
    }
}

function toggleAccountSubmenu() {
    const submenu = document.getElementById('accountSubmenu');
    const arrow = document.getElementById('accountSettingsArrow');
    // Close create staff submenu if open
    const csSubmenu = document.getElementById('createStaffSubmenu');
    const csArrow = document.getElementById('createStaffArrow');
    if (csSubmenu && csSubmenu.classList.contains('active')) {
        csSubmenu.classList.remove('active');
        if (csArrow) csArrow.style.transform = 'rotate(0)';
    }
    if (submenu) {
        submenu.classList.toggle('active');
        if (arrow) {
            arrow.style.transform = submenu.classList.contains('active') ? 'rotate(90deg)' : 'rotate(0)';
        }
    }
}

function toggleCreateStaffSubmenu() {
    const submenu = document.getElementById('createStaffSubmenu');
    const arrow = document.getElementById('createStaffArrow');
    // Close account settings submenu if open
    const acSubmenu = document.getElementById('accountSubmenu');
    const acArrow = document.getElementById('accountSettingsArrow');
    if (acSubmenu && acSubmenu.classList.contains('active')) {
        acSubmenu.classList.remove('active');
        if (acArrow) acArrow.style.transform = 'rotate(0)';
    }
    if (submenu) {
        submenu.classList.toggle('active');
        if (arrow) {
            arrow.style.transform = submenu.classList.contains('active') ? 'rotate(90deg)' : 'rotate(0)';
        }
    }
}

function openStaffForgotPassword() {
    const modal = createModal('Reset Staff Password', `
        <div>
            <p style="margin-bottom:1.25rem;color:#666;font-size:0.95rem;line-height:1.6;">
                Enter the staff member's username or email to reset their password. As an administrator, you can set a new password directly.
            </p>
            <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.7rem;font-weight:500;letter-spacing:0.15em;color:var(--navy-dark);text-transform:uppercase;margin-bottom:0.5rem;">Staff Username or Email</label>
                <input type="text" id="staffForgotInput" placeholder="e.g. msantos"
                    style="width:100%;padding:0.7rem 0.9rem;border:2px solid #DDD;border-radius:6px;font-size:0.95rem;color:var(--navy-dark);box-sizing:border-box;font-family:'Source Sans 3',sans-serif;">
            </div>
            <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.7rem;font-weight:500;letter-spacing:0.15em;color:var(--navy-dark);text-transform:uppercase;margin-bottom:0.5rem;">New Password for Staff</label>
                <input type="password" id="staffNewPassword" placeholder="Minimum 6 characters"
                    style="width:100%;padding:0.7rem 0.9rem;border:2px solid #DDD;border-radius:6px;font-size:0.95rem;color:var(--navy-dark);box-sizing:border-box;font-family:'Source Sans 3',sans-serif;">
            </div>
            <div id="staffForgotError" style="color:var(--error-red);margin-bottom:1rem;display:none;padding:0.75rem;background:rgba(231,76,60,0.1);border-left:4px solid var(--error-red);border-radius:4px;font-size:0.9rem;"></div>
            <div id="staffForgotSuccess" style="color:#27AE60;margin-bottom:1rem;display:none;padding:0.75rem;background:rgba(39,174,96,0.1);border-left:4px solid #27AE60;border-radius:4px;font-size:0.9rem;"></div>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button type="button" onclick="closeModal()" style="padding:0.7rem 1.5rem;background:#F0F0F0;color:var(--navy-dark);border:2px solid #DDD;border-radius:6px;font-weight:600;cursor:pointer;font-family:'Source Sans 3',sans-serif;letter-spacing:0.05em;font-size:0.9rem;">Cancel</button>
                <button type="button" id="staffForgotBtn" onclick="handleStaffForgotPassword()" style="padding:0.7rem 1.5rem;background:linear-gradient(135deg,var(--gold-primary),var(--gold-dark));color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-family:'Source Sans 3',sans-serif;letter-spacing:0.05em;font-size:0.9rem;">Reset Password</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function handleStaffForgotPassword() {
    const identifier = document.getElementById('staffForgotInput')?.value.trim();
    const newPassword = document.getElementById('staffNewPassword')?.value;
    const errorEl = document.getElementById('staffForgotError');
    const successEl = document.getElementById('staffForgotSuccess');
    const btn = document.getElementById('staffForgotBtn');

    if (errorEl) errorEl.style.display = 'none';
    if (successEl) successEl.style.display = 'none';

    if (!identifier) {
        if (errorEl) { errorEl.textContent = 'Please enter the staff username or email.'; errorEl.style.display = 'block'; }
        return;
    }
    if (!newPassword || newPassword.length < 6) {
        if (errorEl) { errorEl.textContent = 'New password must be at least 6 characters.'; errorEl.style.display = 'block'; }
        return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Resetting...'; }
    showLoading('Resetting staff password...');

    apiRequest('/auth/admin-reset-password.php', 'POST', { identifier, newPassword })
        .then(() => {
            hideLoading();
            if (successEl) { successEl.textContent = '\u2713 Password reset successfully for ' + identifier; successEl.style.display = 'block'; }
            setTimeout(() => closeModal(), 2500);
        })
        .catch(err => {
            hideLoading();
            const msg = err.message?.includes('not found') || err.message?.includes('exist')
                ? 'Staff account not found. Please check the username or email.'
                : (err.message || 'Failed to reset password. Please try again.');
            if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
            if (btn) { btn.disabled = false; btn.textContent = 'Reset Password'; }
        });
}

function openChangePassword() {
    const userEmail = AppState.currentUser?.email;
    if (!userEmail) {
        showMessage('Error', 'User email not found. Please log in again.', 'error');
        return;
    }
    // Show modal that accepts old password + new password + confirm new password
    const modal = createModal('Change Password', `
        <div>
            <p style="margin-bottom:1.25rem;color:#666;font-size:0.95rem;line-height:1.6;">Change your account password. You will be re-authenticated using your current password.</p>
            <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.7rem;font-weight:500;letter-spacing:0.15em;color:var(--navy-dark);text-transform:uppercase;margin-bottom:0.5rem;">Current Password</label>
                <input type="password" id="currentPasswordInput" placeholder="Enter current password" style="width:100%;padding:0.7rem 0.9rem;border:2px solid #DDD;border-radius:6px;font-size:0.95rem;color:var(--navy-dark);transition:all 0.3s ease;box-sizing:border-box;font-family:'Source Sans 3',sans-serif;">
            </div>
            <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.7rem;font-weight:500;letter-spacing:0.15em;color:var(--navy-dark);text-transform:uppercase;margin-bottom:0.5rem;">New Password</label>
                <input type="password" id="newPasswordInput" placeholder="Enter new password (min 6 chars)" style="width:100%;padding:0.7rem 0.9rem;border:2px solid #DDD;border-radius:6px;font-size:0.95rem;color:var(--navy-dark);transition:all 0.3s ease;box-sizing:border-box;font-family:'Source Sans 3',sans-serif;">
            </div>
            <div style="margin-bottom:1rem;">
                <label style="display:block;font-size:0.7rem;font-weight:500;letter-spacing:0.15em;color:var(--navy-dark);text-transform:uppercase;margin-bottom:0.5rem;">Confirm New Password</label>
                <input type="password" id="confirmNewPasswordInput" placeholder="Confirm new password" style="width:100%;padding:0.7rem 0.9rem;border:2px solid #DDD;border-radius:6px;font-size:0.95rem;color:var(--navy-dark);transition:all 0.3s ease;box-sizing:border-box;font-family:'Source Sans 3',sans-serif;">
            </div>
            <div id="changePasswordError" style="color:var(--error-red);margin-bottom:1rem;display:none;padding:0.75rem;background:rgba(231,76,60,0.1);border-left:4px solid var(--error-red);border-radius:4px;font-size:0.9rem;"></div>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button type="button" onclick="closeModal()" style="padding:0.7rem 1.5rem;background:#F0F0F0;color:var(--navy-dark);border:2px solid #DDD;border-radius:6px;font-weight:600;cursor:pointer;transition:all 0.2s ease;font-family:'Source Sans 3',sans-serif;letter-spacing:0.05em;font-size:0.9rem;">Cancel</button>
                <button type="button" id="changePasswordBtn" onclick="confirmChangePassword()" style="padding:0.7rem 1.5rem;background:linear-gradient(135deg,var(--gold-primary),var(--gold-dark));color:white;border:none;border-radius:6px;font-weight:600;cursor:pointer;transition:all 0.2s ease;font-family:'Source Sans 3',sans-serif;letter-spacing:0.05em;font-size:0.9rem;">Change Password</button>
            </div>
        </div>
    `);

    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function openDeleteAccount() {
    const modal = createModal('Delete Account', `
        <div style="padding:1.5rem;text-align:center;">
            <div style="margin-bottom:1rem;font-size:2rem;color:var(--error);">
                ⚠️
            </div>
            <p style="font-size:1rem;color:var(--navy-dark);line-height:1.6;margin-bottom:1rem;">
                Are you sure you want to delete your account? This action cannot be undone.
            </p>
            <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:1.5rem;">
                All your data will be permanently deleted.
            </p>
            <div style="display:flex;gap:1rem;justify-content:center;">
                <button class="btn-secondary" onclick="closeModal()" style="flex:1;">Cancel</button>
                <button class="btn-danger" onclick="closeModal(); handleDeleteAccount();" style="flex:1;background:var(--error);">Delete Account</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function handleDeleteAccount() {
    // TODO: Implement account deletion logic
    console.log('Delete account handler');
}

const photoInputEl = document.getElementById('inventoryPhoto');
const photoPreviewEl = document.getElementById('inventoryPhotoPreview');
if (photoInputEl && photoPreviewEl) {
    photoInputEl.addEventListener('change', (evt) => {
        const f = evt.target.files && evt.target.files[0];
        if (f) {
            photoPreviewEl.src = URL.createObjectURL(f);
            photoPreviewEl.style.display = 'block';
        } else {
            photoPreviewEl.src = '';
            photoPreviewEl.style.display = 'none';
        }
    });
}

function openCreateStaffModal() {
    const modal = createModal('Create Staff Account', `
        <div style="padding:0.5rem 0;">
            <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:1.5rem;line-height:1.6;">
                Create a new staff login account. Staff members can access assigned modules based on their role.
            </p>
            <div class="form-group">
                <label for="newStaffName">FULL NAME</label>
                <input type="text" id="newStaffName" placeholder="e.g. Maria Santos" autocomplete="off" />
                <span class="error-message" id="newStaffNameError"></span>
            </div>
            <div class="form-group">
                <label for="newStaffUsername">USERNAME</label>
                <input type="text" id="newStaffUsername" placeholder="e.g. msantos (min. 3 characters)" autocomplete="off" />
                <span class="error-message" id="newStaffUsernameError"></span>
            </div>
            <div class="form-group">
                <label for="newStaffEmail">EMAIL</label>
                <input type="email" id="newStaffEmail" placeholder="e.g. msantos@goldenthreads.com" autocomplete="off" />
                <span class="error-message" id="newStaffEmailError"></span>
            </div>
            <div class="form-group">
                <label for="newStaffPassword">PASSWORD</label>
                <input type="password" id="newStaffPassword" placeholder="Minimum 6 characters" autocomplete="new-password" />
                <span class="error-message" id="newStaffPasswordError"></span>
            </div>
            <div class="form-group">
                <label for="newStaffConfirmPassword">CONFIRM PASSWORD</label>
                <input type="password" id="newStaffConfirmPassword" placeholder="Re-enter password" autocomplete="new-password" />
                <span class="error-message" id="newStaffConfirmPasswordError"></span>
            </div>
            <div class="form-group">
                <label for="newStaffRole">ROLE</label>
                <select id="newStaffRole">
                    <option value="" disabled selected>Select a role...</option>
                    <option value="staff">Staff</option>
                    <option value="administrator">Administrator</option>
                </select>
                <span class="error-message" id="newStaffRoleError"></span>
            </div>
            <div id="createStaffError" style="color:var(--error-red);margin-bottom:1rem;display:none;padding:0.75rem;background:rgba(231,76,60,0.1);border-left:4px solid var(--error-red);border-radius:4px;font-size:0.9rem;"></div>
            <div id="createStaffSuccess" style="color:#27AE60;margin-bottom:1rem;display:none;padding:0.75rem;background:rgba(39,174,96,0.1);border-left:4px solid #27AE60;border-radius:4px;font-size:0.9rem;"></div>
            <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1.5rem;">
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn-primary" id="createStaffBtn" onclick="handleCreateStaff()">
                    <span id="createStaffBtnText">Create Account</span>
                </button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function handleCreateStaff() {
    const name            = document.getElementById('newStaffName')?.value.trim();
    const username        = document.getElementById('newStaffUsername')?.value.trim();
    const email           = document.getElementById('newStaffEmail')?.value.trim();
    const password        = document.getElementById('newStaffPassword')?.value;
    const confirmPassword = document.getElementById('newStaffConfirmPassword')?.value;
    const role            = document.getElementById('newStaffRole')?.value;
    const errorEl         = document.getElementById('createStaffError');
    const successEl       = document.getElementById('createStaffSuccess');
    const btn             = document.getElementById('createStaffBtn');
    const btnText         = document.getElementById('createStaffBtnText');

    // Clear previous errors
    ['newStaffName','newStaffUsername','newStaffEmail','newStaffPassword','newStaffConfirmPassword','newStaffRole'].forEach(id => {
        const el  = document.getElementById(id);
        const err = document.getElementById(id + 'Error');
        if (el)  el.classList.remove('error');
        if (err) { err.textContent = ''; err.style.display = 'none'; }
    });
    if (errorEl)   errorEl.style.display = 'none';
    if (successEl) successEl.style.display = 'none';

    let valid = true;

    if (!name || name.length < 3) {
        showFieldError(document.getElementById('newStaffName'), document.getElementById('newStaffNameError'), 'Full name must be at least 3 characters');
        valid = false;
    }
    if (!username || username.length < 3) {
        showFieldError(document.getElementById('newStaffUsername'), document.getElementById('newStaffUsernameError'), 'Username must be at least 3 characters');
        valid = false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showFieldError(document.getElementById('newStaffEmail'), document.getElementById('newStaffEmailError'), 'Please enter a valid email address');
        valid = false;
    }
    if (!password || password.length < 6) {
        showFieldError(document.getElementById('newStaffPassword'), document.getElementById('newStaffPasswordError'), 'Password must be at least 6 characters');
        valid = false;
    }
    if (password !== confirmPassword) {
        showFieldError(document.getElementById('newStaffConfirmPassword'), document.getElementById('newStaffConfirmPasswordError'), 'Passwords do not match');
        valid = false;
    }
    if (!role) {
        showFieldError(document.getElementById('newStaffRole'), document.getElementById('newStaffRoleError'), 'Please select a role');
        valid = false;
    }
    if (!valid) return;

    if (btn)     btn.disabled = true;
    if (btnText) btnText.textContent = 'Creating...';
    showLoading('Creating staff account...');

    // Wire to register.php — same endpoint as the main register form
    apiRequest('/auth/register.php', 'POST', { username, fullName: name, email, password, role })
        .then(() => {
            hideLoading();
            if (successEl) {
                successEl.textContent = '\u2713 Account created successfully for "' + name + '"!';
                successEl.style.display = 'block';
            }
            // Reset form fields
            ['newStaffName','newStaffUsername','newStaffEmail','newStaffPassword','newStaffConfirmPassword'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
            const roleEl = document.getElementById('newStaffRole');
            if (roleEl) roleEl.selectedIndex = 0;
            if (btn)     btn.disabled = false;
            if (btnText) btnText.textContent = 'Create Account';
            setTimeout(() => closeModal(), 2000);
        })
        .catch(err => {
            hideLoading();
            const msg = err.message?.includes('already') || err.message?.includes('409') || err.message?.includes('exists') || err.message?.includes('duplicate')
                ? 'That username or email is already registered. Please choose another.'
                : (err.message || 'Failed to create account. Please try again.');
            if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
            if (btn)     btn.disabled = false;
            if (btnText) btnText.textContent = 'Create Account';
        });
}

function handleLogout() {
    // Close any open modals immediately before starting logout
    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) modalContainer.innerHTML = '';
    document.querySelectorAll('.modal').forEach(m => m.remove());

    showLoading('Logging out...');
    AppState.signingOut = true;
    cleanupUserSession();

    Auth.logout()
        .catch(() => {}) // ignore errors, force logout anyway
        .finally(() => {
            hideLoading();
            // Clear any modals that may have appeared during logout
            if (modalContainer) modalContainer.innerHTML = '';
            document.querySelectorAll('.modal').forEach(m => m.remove());
            document.body.style.overflow = '';

            AppState.currentPage = 'overview';
            AppState.signingOut = false;
            const loginForm = document.getElementById('loginForm');
            if (loginForm) loginForm.reset();
            const submitBtn = document.querySelector('.sign-in-btn');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = 'LOG IN';
                submitBtn.style.background = '';
            }
            // Explicitly hide sidebar/mainLayout before showing overview
            const ml = document.getElementById('mainLayout');
            if (ml) { ml.style.display = 'none'; ml.classList.remove('active'); }
            const lp = document.getElementById('loginPage');
            if (lp) { lp.style.display = 'none'; lp.classList.remove('active'); }
            if (typeof showOverview === 'function') showOverview(); else navigateTo('login');
        });
}

// ==========================================
// DELETE ACCOUNT FUNCTIONS
// ==========================================

function openDeleteAccountModal() {
    const modal = createModal('Delete Account', `
        <div style="padding:1.5rem;text-align:center;">
            <div style="margin-bottom:1rem;font-size:2rem;">
                ⚠️
            </div>
            <p style="font-size:1rem;color:var(--navy-dark);line-height:1.6;margin-bottom:1.5rem;font-weight:500;">
                This action will permanently delete your user account and profile (your login credentials).
                Records you created (orders, productions, invoices, inventory adjustments, etc.) will remain in the system and can still be managed by other administrator accounts.
            </p>
            <div style="background:#FFF3CD;border-left:4px solid #FFC107;padding:1rem;margin-bottom:1.5rem;border-radius:4px;text-align:left;">
                <p style="margin:0;font-size:0.9rem;color:#856404;">
                    <strong>Important:</strong>
                </p>
                <ul style="margin:0.5rem 0 0 0;padding-left:1.5rem;font-size:0.85rem;color:#856404;">
                    <li>Your user profile and ability to log in will be removed.</li>
                    <li>Operational data (orders, productions, billings, deliveries, inventory items) will be retained for continuity.</li>
                    <li>If you need your data anonymized or reassigned before deletion, contact an administrator.</li>
                </ul>
            </div>
            <div style="margin-bottom:1.5rem;">
                <label style="display:block;font-size:0.9rem;color:#666;margin-bottom:0.5rem;text-align:left;">
                    Enter your password to confirm deletion:
                </label>
                <input type="password" id="deleteConfirmPassword" placeholder="Enter your password" 
                    style="width:100%;padding:0.75rem;border:1px solid #DDD;border-radius:4px;box-sizing:border-box;font-size:0.9rem;" />
                <span class="error-message" id="deletePasswordError" style="display:block;margin-top:0.25rem;"></span>
            </div>
            <div style="display:flex;gap:1rem;justify-content:center;">
                <button class="btn-secondary" onclick="closeModal()" style="flex:1;">Cancel</button>
                <button class="btn-danger" onclick="handleDeleteAccount()" style="flex:1;background-color:#E74C3C;color:white;padding:0.75rem;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">Delete Account</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function handleDeleteAccount() {
    const password = document.getElementById('deleteConfirmPassword')?.value || '';
    const errorEl = document.getElementById('deletePasswordError');
    if (!password) {
        if (errorEl) { errorEl.textContent = 'Please enter your password to confirm'; errorEl.style.display = 'block'; }
        return;
    }
    showLoading('Deleting account...');
    apiRequest('/auth/delete-account.php', 'POST', { password })
        .then(() => {
            hideLoading();
            document.getElementById('modalContainer').innerHTML = '';
            setTimeout(() => showMessage('Success', 'Your account has been permanently deleted.', 'success'), 150);
            setTimeout(() => { cleanupUserSession(); navigateTo('login'); }, 2000);
        })
        .catch(err => {
            hideLoading();
            const msg = err.message.includes('password') ? 'Incorrect password. Please try again.' : 'Failed to delete account. Please try again.';
            if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
        });
}
// Sets AppState._restrictedPages immediately from role — no DOM needed.
// Call this right after user is authenticated so navigateTo guard works instantly.
function setRestrictedPagesForUser() {
    if (!AppState.currentUser) { AppState._restrictedPages = []; return; }
    const rawRole = (AppState.currentUser.role || '').toLowerCase().trim();
    const role = (rawRole === 'admin' || rawRole === 'administrator') ? 'administrator' : 'staff';
    const permissions = ROLE_PERMISSIONS[role];
    AppState._restrictedPages = (permissions && permissions.restrictedPages) || [];
    console.log(`✓ _restrictedPages set for role "${role}":`, AppState._restrictedPages);
}

function applyRolePermissions() {
    if (!AppState.currentUser) return;

    // Normalize role — DB may store 'admin', 'administrator', 'staff', etc.
    const rawRole = (AppState.currentUser.role || '').toLowerCase().trim();
    const role = (rawRole === 'admin' || rawRole === 'administrator') ? 'administrator' : 'staff';

    // Check if page is ready - if nav items don't exist yet, skip
    const navItems = document.querySelectorAll('.nav-item');
    if (!navItems || navItems.length === 0) return;

    const permissions = ROLE_PERMISSIONS[role];
    const restrictedPages = (permissions && permissions.restrictedPages) || [];

    // ── 1. Full reset of all nav items ──────────────────────────────────────
    navItems.forEach(nav => {
        nav.style.display = '';
        nav.style.pointerEvents = '';
        nav.style.opacity = '';
        nav.style.cursor = '';
        nav.removeAttribute('data-disabled');
        nav.classList.remove('hidden');

        const link = nav.querySelector('.nav-link');
        if (link) {
            link.style.cursor = '';
            link.style.pointerEvents = '';
            link.style.opacity = '';
            link.removeAttribute('title');
            // Remove any previously injected lock badges
            link.querySelectorAll('.nav-lock-badge').forEach(b => b.remove());

            const icon = link.querySelector('.nav-icon');
            const span = link.querySelector('span:not(.submenu-arrow):not(.nav-lock-badge)');
            if (icon) icon.style.opacity = '';
            if (span) span.style.opacity = '';
        }
    });

    // Reset submenu items too
    document.querySelectorAll('.submenu-item').forEach(item => {
        item.style.cursor = '';
        item.style.pointerEvents = '';
        item.style.opacity = '';
        item.removeAttribute('title');
        item.querySelectorAll('.nav-lock-badge').forEach(b => b.remove());
    });

    // ── 2. Admin-only elements (Staff Settings menu, etc.) ───────────────────
    // Treat ONLY 'administrator' (after normalization) as admin — everything else is staff
    const isAdmin = (role === 'administrator');
    console.log(`applyRolePermissions: rawRole="${rawRole}" → role="${role}" → isAdmin=${isAdmin}`);
    document.querySelectorAll('.admin-only').forEach(element => {
        element.style.display = isAdmin ? '' : 'none';
    });

    // ── 3. Lock restricted pages: visible but completely non-navigable ───────
    if (restrictedPages.length > 0) {
        restrictedPages.forEach(page => {
            // Main nav link
            const navLink = document.querySelector(`.nav-link[data-page="${page}"]`);
            if (navLink) {
                const liElement = navLink.closest('.nav-item') || navLink.parentElement;
                if (liElement) {
                    liElement.setAttribute('data-disabled', 'true');
                    liElement.style.cursor = 'no-drop';
                }

                // Completely block pointer events and style as disabled
                navLink.style.cursor = 'no-drop';
                navLink.style.pointerEvents = 'none';
                navLink.style.opacity = '0.45';
                navLink.setAttribute('title', 'Access restricted — contact your administrator');

                // Inject a small lock badge next to the label
                const labelSpan = navLink.querySelector('span:not(.submenu-arrow)');
                if (labelSpan && !navLink.querySelector('.nav-lock-badge')) {
                    const badge = document.createElement('span');
                    badge.className = 'nav-lock-badge';
                    badge.textContent = '🔒';
                    badge.style.cssText = 'font-size:0.7rem;margin-left:auto;opacity:0.7;';
                    navLink.appendChild(badge);
                }
            }

            // Also lock submenu items with the same data-page (e.g. inventory inside Production submenu)
            document.querySelectorAll(`.submenu-item[data-page="${page}"]`).forEach(item => {
                item.style.cursor = 'no-drop';
                item.style.pointerEvents = 'none';
                item.style.opacity = '0.45';
                item.setAttribute('title', 'Access restricted — contact your administrator');
                if (!item.querySelector('.nav-lock-badge')) {
                    const badge = document.createElement('span');
                    badge.className = 'nav-lock-badge';
                    badge.textContent = '🔒';
                    badge.style.cssText = 'font-size:0.65rem;margin-left:6px;opacity:0.7;';
                    item.appendChild(badge);
                }
            });
        });
    }

    // ── 4. Guard navigateTo() so direct calls also get blocked ───────────────
    // Store the restricted page list on AppState so the navigateTo guard can read it
    AppState._restrictedPages = restrictedPages;

    console.log(`✓ Role permissions applied for ${role} — restricted: [${restrictedPages.join(', ')}]`);
}


// ==========================================
// CHANGE PASSWORD
// ==========================================
function confirmChangePassword() {
    const current = document.getElementById('currentPasswordInput')?.value || '';
    const newPwd  = document.getElementById('newPasswordInput')?.value || '';
    const confirm = document.getElementById('confirmNewPasswordInput')?.value || '';
    const errorEl = document.getElementById('changePasswordError');

    const showErr = (msg) => { if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; } };

    if (!current) return showErr('Please enter your current password.');
    if (!newPwd || newPwd.length < 6) return showErr('New password must be at least 6 characters.');
    if (newPwd !== confirm) return showErr('New passwords do not match.');

    const btn = document.getElementById('changePasswordBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Changing...'; }

    apiRequest('/auth/change-password.php', 'POST', { currentPassword: current, newPassword: newPwd })
        .then(() => {
            closeModal();
            showMessage('Success', 'Password changed successfully.', 'success');
        })
        .catch(err => {
            showErr(err.message.includes('password') ? 'Current password is incorrect.' : 'Failed to change password. Please try again.');
            if (btn) { btn.disabled = false; btn.textContent = 'Change Password'; }
        });
}

// ==========================================
// ROLE PERMISSION HELPERS
// ==========================================

/**
 * Returns true if the current user is an admin/administrator.
 * Handles both 'admin' and 'administrator' role strings from DB.
 */
function isAdminUser() {
    const role = (AppState.currentUser?.role || '').toLowerCase();
    return role === 'admin' || role === 'administrator';
}

/**
 * Returns true if the current user is a staff member (not admin).
 */
function isStaffUser() {
    return !isAdminUser();
}
