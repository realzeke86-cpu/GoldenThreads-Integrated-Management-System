// ==========================================================
// payroll.js
// GoldenThreads IMS ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ Employee management, attendance, payroll computation
// ==========================================================

// ----------------------------------------------------------
// MAIN PAGE LOADER ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â called by auth.js loadPageContent()
// Renders the full Employee & Payroll shell into #contentArea
// ----------------------------------------------------------
function loadPayrollContent(preferredTab = null) {
    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;

    const activeEmps = (AppState.employees || []).filter(e =>
        e.status !== 'terminated' && e.status !== 'Terminated' && e.status !== 'Inactive'
    );
    const today = new Date().toISOString().split('T')[0];
    const todayAtt = (AppState.employeeAttendance || []).filter(a => a.date === today);
    const presentToday = todayAtt.filter(a => a.status === 'Present').length;
    const absentToday = todayAtt.filter(a =>
        a.status === 'Absent' || a.status === 'Leave' || a.status === 'On Leave'
    ).length;

    const now = new Date();
    const monthlyAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const totalPayroll = activeEmps.reduce((sum, emp) => {
        const dailyRate = parseFloat(emp.salary) || 0;
        const days = monthlyAtt.filter(a =>
            a.employeeId === (emp.employeeId || emp.id) && a.status === 'Present'
        ).length;
        const gross = dailyRate * days;
        return sum + (gross - gross * 0.1);
    }, 0);

    contentArea.innerHTML = `
        <div style="padding:0.25rem 0; display:flex; flex-direction:column; gap:1.5rem;">

            <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ 4 Stat Cards ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
            <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:1.25rem;">

                <!-- Total Employees -->
                <div style="background:white; border-radius:16px; padding:1.5rem 1.75rem;
                            box-shadow:0 2px 10px rgba(44,54,57,0.07); display:flex;
                            align-items:center; gap:1.1rem;">
                    <div style="width:52px;height:52px;border-radius:14px;background:#FFF8E6;
                                display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                             stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                    </div>
                    <div>
                        <div style="font-size:11px;font-weight:600;text-transform:uppercase;
                                    letter-spacing:0.6px;color:#9CA3AF;margin-bottom:4px;">Total Employees</div>
                        <div id="empTotalCount" style="font-family:'Playfair Display',serif;
                             font-size:2rem;font-weight:700;color:#1F2937;line-height:1;">
                            ${activeEmps.length}
                        </div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:3px;">Active workforce</div>
                    </div>
                </div>

                <!-- Present Today -->
                <div style="background:white; border-radius:16px; padding:1.5rem 1.75rem;
                            box-shadow:0 2px 10px rgba(44,54,57,0.07); display:flex;
                            align-items:center; gap:1.1rem;">
                    <div style="width:52px;height:52px;border-radius:14px;background:#ECFDF5;
                                display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                             stroke="#10B981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                            <polyline points="22 4 12 14.01 9 11.01"/>
                        </svg>
                    </div>
                    <div>
                        <div style="font-size:11px;font-weight:600;text-transform:uppercase;
                                    letter-spacing:0.6px;color:#9CA3AF;margin-bottom:4px;">Present Today</div>
                        <div id="empPresentCount" style="font-family:'Playfair Display',serif;
                             font-size:2rem;font-weight:700;color:#1F2937;line-height:1;">
                            ${presentToday}
                        </div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:3px;">Attendance rate</div>
                    </div>
                </div>

                <!-- Absent Today -->
                <div style="background:white; border-radius:16px; padding:1.5rem 1.75rem;
                            box-shadow:0 2px 10px rgba(44,54,57,0.07); display:flex;
                            align-items:center; gap:1.1rem;">
                    <div style="width:52px;height:52px;border-radius:14px;background:#FFF1F2;
                                display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                             stroke="#F43F5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="15" y1="9" x2="9" y2="15"/>
                            <line x1="9" y1="9" x2="15" y2="15"/>
                        </svg>
                    </div>
                    <div>
                        <div style="font-size:11px;font-weight:600;text-transform:uppercase;
                                    letter-spacing:0.6px;color:#9CA3AF;margin-bottom:4px;">Absent Today</div>
                        <div id="empDeptCount" style="font-family:'Playfair Display',serif;
                             font-size:2rem;font-weight:700;color:#1F2937;line-height:1;">
                            ${absentToday}
                        </div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:3px;">Absent / On leave</div>
                    </div>
                </div>

                <!-- Total Payroll -->
                <div style="background:white; border-radius:16px; padding:1.5rem 1.75rem;
                            box-shadow:0 2px 10px rgba(44,54,57,0.07); display:flex;
                            align-items:center; gap:1.1rem;">
                    <div style="width:52px;height:52px;border-radius:14px;background:#FFF0F9;
                                display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                             stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="12" y1="8" x2="12" y2="16"/>
                            <line x1="8" y1="12" x2="16" y2="12"/>
                        </svg>
                    </div>
                    <div>
                        <div style="font-size:11px;font-weight:600;text-transform:uppercase;
                                    letter-spacing:0.6px;color:#9CA3AF;margin-bottom:4px;">Total Payroll</div>
                        <div id="empTotalPayroll" style="font-family:'Playfair Display',serif;
                             font-size:2rem;font-weight:700;color:#1F2937;line-height:1;">
                            \u20B1${Math.round(totalPayroll).toLocaleString('en-PH')}
                        </div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:3px;">This month</div>
                    </div>
                </div>

            </div>

            <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ Search bar + Tabs + Action button ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
            <div style="background:white; border-radius:16px;
                        box-shadow:0 2px 10px rgba(44,54,57,0.07); overflow:hidden;">

                <!-- Top bar: search left, button right -->
                <div style="display:flex; align-items:center; justify-content:space-between;
                            padding:1rem 1.5rem; border-bottom:1px solid #F5F0EA;">
                    <div id="empSearchWrap" style="flex:1; min-width:200px; position:relative;">
                        <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#9CA3AF;" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        <input type="text" id="empSearchInput" placeholder="Search by name or ID..."
                               oninput="filterActivePayrollTab()"
                               style="width:100%;padding:8px 12px 8px 32px;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;outline:none;box-sizing:border-box;font-family:inherit;"
                               onfocus="this.style.borderColor='#D1D5DB'"
                               onblur="this.style.borderColor='#E5E7EB'">
                    </div>
                    <div id="payrollTabAction">
                        <button onclick="openAddEmployeeModal()"
                                style="padding:9px 20px; background:linear-gradient(135deg,#F59E0B,#D97706);
                                       color:white; border:none; border-radius:8px; font-size:13px;
                                       font-weight:700; font-family:inherit; cursor:pointer;
                                       display:inline-flex; align-items:center; gap:6px;
                                       box-shadow:0 3px 10px rgba(245,158,11,0.3);">
                            + Add Employee
                        </button>
                    </div>
                </div>

                <!-- Tab navigation (classic underline style) -->
                <div style="display:flex; gap:0; padding:0 1.5rem; border-bottom:2px solid #F0EBE3;">
                    <button class="payroll-nav-tab" data-tab="employees"
                            onclick="switchPayrollTab('employees')"
                            style="padding:0.85rem 1.5rem; font-size:14px; font-weight:600;
                                   font-family:inherit; border:none; background:none; cursor:pointer;
                                   border-bottom:3px solid #F59E0B; color:#F59E0B;
                                   margin-bottom:-2px; transition:all 0.2s;">
                        All Employees
                    </button>
                    <button class="payroll-nav-tab" data-tab="payrolls"
                            onclick="switchPayrollTab('payrolls')"
                            style="padding:0.85rem 1.5rem; font-size:14px; font-weight:600;
                                   font-family:inherit; border:none; background:none; cursor:pointer;
                                   border-bottom:3px solid transparent; color:#9CA3AF;
                                   margin-bottom:-2px; transition:all 0.2s;">
                        Payroll
                    </button>
                    <button class="payroll-nav-tab" data-tab="attendance"
                            onclick="switchPayrollTab('attendance')"
                            style="padding:0.85rem 1.5rem; font-size:14px; font-weight:600;
                                   font-family:inherit; border:none; background:none; cursor:pointer;
                                   border-bottom:3px solid transparent; color:#9CA3AF;
                                   margin-bottom:-2px; transition:all 0.2s;">
                        Attendance
                    </button>
                    <button class="payroll-nav-tab" data-tab="history"
                            onclick="switchPayrollTab('history')"
                            style="padding:0.85rem 1.5rem; font-size:14px; font-weight:600;
                                   font-family:inherit; border:none; background:none; cursor:pointer;
                                   border-bottom:3px solid transparent; color:#9CA3AF;
                                   margin-bottom:-2px; transition:all 0.2s;">
                        History
                    </button>
                    <button class="payroll-nav-tab" data-tab="weeklyPayroll"
                            onclick="switchPayrollTab('weeklyPayroll')"
                            style="padding:0.85rem 1.5rem; font-size:14px; font-weight:600;
                                   font-family:inherit; border:none; background:none; cursor:pointer;
                                   border-bottom:3px solid transparent; color:#9CA3AF;
                                   margin-bottom:-2px; transition:all 0.2s;">
                        Payroll Summary
                    </button>
                </div>

                <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ All Employees tab panel ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
                <div id="employeesTab" class="tab-content" style="display:block; padding:1.5rem 1.75rem 2rem;">
                    <div style="margin-bottom:1rem;">
                        <h3 style="font-family:'Playfair Display',serif; font-size:1.15rem;
                                   font-weight:700; color:#1F2937; margin:0;">Employee Directory</h3>
                    </div>
                    <div style="overflow-x:auto; border-radius:10px; border:1px solid #F0EBE3;">
                        <table style="width:100%; border-collapse:collapse; font-size:0.875rem;">
                            <thead style="background:linear-gradient(to right,#faf7f0,#f5f0e8);">
                                <tr>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Employee</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Position</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Department</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Daily Rate</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Status</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Emp. Type</th>
                                    <th style="padding:0.9rem 1rem; text-align:center; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="empDirectoryBody">
                                <tr><td colspan="7" style="padding:2.5rem; text-align:center; color:#9CA3AF;">
                                    Loading employees...
                                </td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ Payroll tab panel ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
                <div id="payrollsTab" class="tab-content" style="display:none; padding:1.5rem 1.75rem 2rem;">
                    <div style="display:flex;flex-direction:column;gap:1.5rem;">
                        <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;">
                            <div style="background:white;border:1px solid #EEF2F7;border-radius:16px;padding:1.35rem 1.5rem;box-shadow:0 6px 18px rgba(15,23,42,0.06);"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94A3B8;">Total Gross Pay</div><div id="payrollStatGross" style="margin-top:8px;font-size:2rem;font-weight:800;color:#1E3A8A;">\u20B10.00</div></div>
                            <div style="background:white;border:1px solid #EEF2F7;border-radius:16px;padding:1.35rem 1.5rem;box-shadow:0 6px 18px rgba(15,23,42,0.06);"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94A3B8;">Total Net Pay</div><div id="payrollStatNet" style="margin-top:8px;font-size:2rem;font-weight:800;color:#16A34A;">\u20B10.00</div></div>
                            <div style="background:white;border:1px solid #EEF2F7;border-radius:16px;padding:1.35rem 1.5rem;box-shadow:0 6px 18px rgba(15,23,42,0.06);"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94A3B8;">Total Late Deductions</div><div id="payrollStatLate" style="margin-top:8px;font-size:2rem;font-weight:800;color:#DC2626;">\u20B10.00</div></div>
                            <div style="background:white;border:1px solid #EEF2F7;border-radius:16px;padding:1.35rem 1.5rem;box-shadow:0 6px 18px rgba(15,23,42,0.06);"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94A3B8;">Employees Paid</div><div id="payrollStatFinalizedCount" style="margin-top:8px;font-size:2rem;font-weight:800;color:#1E3A8A;">0</div></div>
                        </div>

                        <div style="background:white;border-radius:16px;box-shadow:0 6px 18px rgba(15,23,42,0.06);overflow:hidden;border:1px solid #EEF2F7;">
                            <div style="padding:1.35rem 1.5rem;border-bottom:1px solid #EEF2F7;">
                                <h3 style="font-size:1.2rem;font-weight:800;color:#1E3A8A;margin:0;">Generate Payroll</h3>
                                <p style="margin:6px 0 0;font-size:13px;color:#94A3B8;">Choose a payroll period and either all employees or one specific employee, then review the preview before saving.</p>
                            </div>
                            <div style="padding:1.5rem;display:grid;grid-template-columns:180px 180px minmax(220px,1fr) auto;gap:14px;align-items:end;">
                                <div>
                                    <label style="display:block;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">Period From</label>
                                    <input type="date" id="payrollPeriodFrom" style="width:100%;padding:11px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;font-family:inherit;">
                                </div>
                                <div>
                                    <label style="display:block;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">Period To</label>
                                    <input type="date" id="payrollPeriodTo" style="width:100%;padding:11px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;font-family:inherit;">
                                </div>
                                <div>
                                    <label style="display:block;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">Employee</label>
                                    <select id="payrollEmployeeFilter" style="width:100%;padding:11px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:14px;font-family:inherit;background:white;"></select>
                                </div>
                                <button onclick="openCreatePayrollModal()" style="padding:12px 20px;background:linear-gradient(135deg,#1D4ED8,#1E3A8A);color:white;border:none;border-radius:10px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:8px;box-shadow:0 8px 18px rgba(30,58,138,0.22);"><i class="fas fa-cog"></i> Generate Payroll</button>
                            </div>
                        </div>

                        <div style="background:white;border-radius:16px;box-shadow:0 6px 18px rgba(15,23,42,0.06);overflow:hidden;border:1px solid #EEF2F7;">
                            <div style="padding:1.35rem 1.5rem;border-bottom:1px solid #EEF2F7;">
                                <h3 style="font-size:1.2rem;font-weight:800;color:#1E3A8A;margin:0;">Payroll Records</h3>
                                <p style="margin:6px 0 0;font-size:13px;color:#94A3B8;">Generated payroll runs that can still be printed, finalized, or deleted.</p>
                            </div>
                            <div style="overflow-x:auto;">
                                <table style="width:100%; border-collapse:collapse; font-size:0.875rem;">
                                    <thead style="background:#F8FAFC;">
                                        <tr>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">#</th>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Payroll ID</th>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Coverage</th>
                                            <th style="padding:0.95rem 1rem;text-align:center;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Employee</th>
                                            <th style="padding:0.95rem 1rem;text-align:right;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Gross</th>
                                            <th style="padding:0.95rem 1rem;text-align:right;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Net</th>
                                            <th style="padding:0.95rem 1rem;text-align:center;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Status</th>
                                            <th style="padding:0.95rem 1rem;text-align:center;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody id="monthlyPayrollBody">
                                        <tr><td colspan="8" style="padding:2.5rem; text-align:center; color:#9CA3AF;">Loading payroll records...</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div style="background:white;border-radius:16px;box-shadow:0 6px 18px rgba(15,23,42,0.06);overflow:hidden;border:1px solid #EEF2F7;">
                            <div style="padding:1.35rem 1.5rem;border-bottom:1px solid #EEF2F7;">
                                <h3 style="font-size:1.2rem;font-weight:800;color:#1E3A8A;margin:0;">Payroll Logs / History</h3>
                                <p style="margin:6px 0 0;font-size:13px;color:#94A3B8;">Finalized payroll runs are archived here for future reference.</p>
                            </div>
                            <div style="overflow-x:auto;">
                                <table style="width:100%; border-collapse:collapse; font-size:0.875rem;">
                                    <thead style="background:#F8FAFC;">
                                        <tr>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">#</th>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Payroll ID</th>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Coverage</th>
                                            <th style="padding:0.95rem 1rem;text-align:center;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Employee</th>
                                            <th style="padding:0.95rem 1rem;text-align:right;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Net Paid</th>
                                            <th style="padding:0.95rem 1rem;text-align:left;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Finalized</th>
                                            <th style="padding:0.95rem 1rem;text-align:center;color:#64748B;border-bottom:1px solid #E2E8F0;font-weight:800;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody id="payrollHistoryBody">
                                        <tr><td colspan="7" style="padding:2.5rem; text-align:center; color:#9CA3AF;">Loading payroll history...</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ Attendance tab panel ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
                <div id="attendanceTab" class="tab-content" style="display:none; padding:1.5rem 1.75rem 2rem;">

                    <!-- Date picker + Mark All Present -->
                    <div style="display:flex; align-items:center; justify-content:space-between;
                                margin-bottom:1rem; flex-wrap:wrap; gap:0.75rem;">
                        <div style="display:flex; align-items:center; gap:0.75rem;">
                            <label style="font-size:13.5px; font-weight:600; color:#374151;">Date:</label>
                            <input type="date" id="attendanceDatePicker"
                                   value="${today}"
                                   onchange="loadAttendanceForDate()"
                                   style="padding:7px 10px; border:1.5px solid #E8E4D9;
                                          border-radius:8px; font-size:13px; font-family:inherit;
                                          outline:none; transition:border-color 0.2s; cursor:pointer;"
                                   onfocus="this.style.borderColor='#F59E0B'"
                                   onblur="this.style.borderColor='#E8E4D9'">
                        </div>
                        <button onclick="markAllPresent()"
                                style="padding:9px 20px; background:linear-gradient(135deg,#F59E0B,#D97706);
                                       color:white; border:none; border-radius:8px; font-size:13px;
                                       font-weight:700; font-family:inherit; cursor:pointer;
                                       display:inline-flex; align-items:center; gap:6px;
                                       box-shadow:0 3px 10px rgba(245,158,11,0.3);">
                            Mark All Present
                        </button>
                    </div>

                    <div style="overflow-x:auto; border-radius:10px; border:1px solid #F0EBE3;">
                        <table style="width:100%; border-collapse:collapse; font-size:0.875rem;">
                            <thead id="attendanceTableHead"
                                   style="background:linear-gradient(to right,#faf7f0,#f5f0e8);">
                                <tr>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Employee</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Dept</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Attendance</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Time In</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Time Out</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">OT Hrs</th>
                                    <th style="padding:0.9rem 1rem; text-align:left; color:#576f72;
                                               border-bottom:1.5px solid #EAE0D0; font-weight:700;
                                               font-size:10.5px; text-transform:uppercase; letter-spacing:1px;">Status</th>
                                </tr>
                            </thead>
                            <tbody id="attendanceTableBody">
                                <tr><td colspan="7" style="padding:2.5rem; text-align:center; color:#9CA3AF;">
                                    Loading attendance...
                                </td></tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Save / Discard buttons -->
                    <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:1rem;">
                        <button onclick="discardAttendanceChanges()"
                                style="padding:9px 20px; background:white; color:#6B7280;
                                       border:1.5px solid #D1D5DB; border-radius:8px; font-size:13px;
                                       font-weight:600; font-family:inherit; cursor:pointer;
                                       transition:all 0.2s;"
                                onmouseover="this.style.borderColor='#9CA3AF';this.style.color='#374151';"
                                onmouseout="this.style.borderColor='#D1D5DB';this.style.color='#6B7280';">
                            Cancel
                        </button>
                        <button onclick="saveAttendanceChanges()"
                                style="padding:9px 20px; background:linear-gradient(135deg,#F59E0B,#D97706);
                                       color:white; border:none; border-radius:8px; font-size:13px;
                                       font-weight:700; font-family:inherit; cursor:pointer;
                                       display:inline-flex; align-items:center; gap:6px;
                                       box-shadow:0 3px 10px rgba(245,158,11,0.3);">
                            Save Changes
                        </button>
                    </div>

                <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ History tab panel ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
                    <div style="margin-top:1.5rem;background:white;border:1px solid #EEF2F7;border-radius:16px;box-shadow:0 6px 18px rgba(15,23,42,0.05);overflow:hidden;">
                        <div style="padding:1.15rem 1.35rem;border-bottom:1px solid #EEF2F7;display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
                            <div>
                                <h3 style="font-size:1rem;font-weight:800;color:#1F2937;margin:0;">Monthly Attendance Matrix</h3>
                                <p style="margin:5px 0 0;font-size:12px;color:#94A3B8;">Track attendance across a date range and search for a specific employee.</p>
                            </div>
                            <div style="font-size:11px;color:#94A3B8;text-align:right;">P = Present/Late, H = Half-day, A = Absent, LV = Leave</div>
                        </div>
                        <div style="padding:1rem 1.35rem;border-bottom:1px solid #EEF2F7;display:grid;grid-template-columns:170px 170px minmax(220px,1fr) auto;gap:12px;align-items:end;">
                            <div>
                                <label style="display:block;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">From</label>
                                <input type="date" id="attendanceRangeFrom" onchange="renderAttendanceMatrix()" style="width:100%;padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:13px;font-family:inherit;">
                            </div>
                            <div>
                                <label style="display:block;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">To</label>
                                <input type="date" id="attendanceRangeTo" onchange="renderAttendanceMatrix()" style="width:100%;padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:13px;font-family:inherit;">
                            </div>
                            <div>
                                <label style="display:block;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">Employee Search</label>
                                <input type="text" id="attendanceMatrixSearch" oninput="renderAttendanceMatrix()" placeholder="Search employee name or ID..." style="width:100%;padding:10px 12px;border:1px solid #CBD5E1;border-radius:10px;font-size:13px;font-family:inherit;">
                            </div>
                            <button onclick="resetAttendanceMatrixFilters()" style="padding:10px 16px;background:white;border:1px solid #CBD5E1;border-radius:10px;font-size:13px;font-weight:700;color:#475569;cursor:pointer;">Reset</button>
                        </div>
                        <div id="attendanceMatrixWrap" style="overflow:auto;"></div>
                    </div>
                </div>

                <div id="historyTab" class="tab-content" style="display:none; padding:1.5rem 1.75rem 2rem;">
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1.25rem; flex-wrap:wrap; gap:0.75rem;">
                        <div style="display:flex; align-items:center; gap:0.75rem;">
                            <label style="font-size:13px; font-weight:600; color:#6B7280;">Date:</label>
                            <input type="date" id="historyDatePicker"
                                   onchange="renderAttendanceHistoryTable()"
                                   style="padding:6px 12px; border:1.5px solid #E5E7EB; border-radius:8px;
                                          font-size:13px; font-family:inherit; color:#374151; cursor:pointer;">
                            <button onclick="historyGoToPrevDay()"
                                    style="padding:5px 9px; border:1.5px solid #E5E7EB; border-radius:6px;
                                           background:white; cursor:pointer; font-size:13px; color:#6B7280;">&#8249;</button>
                            <button onclick="historyGoToNextDay()"
                                    style="padding:5px 9px; border:1.5px solid #E5E7EB; border-radius:6px;
                                           background:white; cursor:pointer; font-size:13px; color:#6B7280;">&#8250;</button>
                            <button onclick="historyGoToToday()"
                                    style="padding:5px 12px; border:1.5px solid #E5E7EB; border-radius:6px;
                                           background:white; cursor:pointer; font-size:13px; color:#374151; font-weight:600;">Today</button>
                        </div>
                        <button onclick="exportAttendanceHistoryCSV()"
                                style="padding:7px 16px; border:1.5px solid #E5E7EB; border-radius:8px; background:white;
                                       cursor:pointer; font-size:13px; font-weight:600; color:#374151; display:inline-flex; align-items:center; gap:6px;">
                            &#8659; Export CSV
                        </button>
                    </div>

                    <div style="margin-bottom:0.75rem; display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="font-family:'Playfair Display',serif; font-size:1rem; font-weight:700; color:#1F2937; margin:0;">
                            Attendance Summary
                        </h3>
                        <span id="historyDateLabel" style="font-size:13px; font-weight:600; color:#F59E0B;"></span>
                    </div>

                    <div style="overflow-x:auto; border-radius:12px; border:1px solid #F3F4F6;">
                        <table style="width:100%; border-collapse:collapse; font-size:0.875rem;">
                            <thead>
                                <tr style="background:#FAFAFA; border-bottom:2px solid #F0EBE3;">
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Employee</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Department</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Time In</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Time Out</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Hours Worked</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">OT Hrs</th>
                                    <th style="padding:10px 12px; text-align:left; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9CA3AF;">Status</th>
                                </tr>
                            </thead>
                            <tbody id="historyTableBody">
                                <tr><td colspan="7" style="padding:3rem; text-align:center; color:#9CA3AF;">Select a date to view attendance</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ Weekly Payroll tab panel ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ -->
                <div id="weeklyPayrollTab" class="tab-content" style="display:none; padding:1.5rem 1.75rem 2rem;">
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1.25rem; flex-wrap:wrap; gap:0.75rem;">
                        <div style="display:flex; align-items:center; gap:0.75rem;">
                            <label style="font-size:13px; font-weight:600; color:#6B7280;">From:</label>
                            <input type="date" id="weeklyFromDate"
                                   onchange="renderWeeklyPayrollTable()"
                                   style="padding:6px 12px; border:1.5px solid #E5E7EB; border-radius:8px;
                                          font-size:13px; font-family:inherit; color:#374151;">
                            <label style="font-size:13px; font-weight:600; color:#6B7280;">To:</label>
                            <input type="date" id="weeklyToDate"
                                   onchange="renderWeeklyPayrollTable()"
                                   style="padding:6px 12px; border:1.5px solid #E5E7EB; border-radius:8px;
                                          font-size:13px; font-family:inherit; color:#374151;">
                        </div>
                        <button onclick="exportWeeklyPayrollCSV()"
                                style="padding:7px 16px; border:1.5px solid #E5E7EB; border-radius:8px; background:white;
                                       cursor:pointer; font-size:13px; font-weight:600; color:#374151; display:inline-flex; align-items:center; gap:6px;">
                            &#8659; Export CSV
                        </button>
                    </div>
                    <div id="weeklyPayrollContent">
                        <div style="text-align:center; padding:3rem; color:#9CA3AF; font-size:13px;">Select a date range to view weekly payroll</div>
                    </div>
                </div>

            </div>
        </div>
    `;

    const validTabs = ['employees', 'payrolls', 'attendance', 'history', 'weeklyPayroll'];
    const savedTab = localStorage.getItem('lastTab_payroll') || 'employees';
    const initialTab = validTabs.includes(preferredTab) ? preferredTab : (validTabs.includes(savedTab) ? savedTab : 'employees');

    try {
        switchPayrollTab(initialTab);
    } catch (error) {
        console.error('Failed to initialize payroll tab:', error);
        switchPayrollTab('employees');
    }

    try {
        updatePayrollStats();
    } catch (error) {
        console.error('Failed to update payroll stats:', error);
    }
}

// Payroll Tab Switching
function switchPayrollTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.payroll-nav-tab').forEach(tab => {
        tab.style.color = '#9CA3AF';
        tab.style.borderBottomColor = 'transparent';
    });

    const activeTab = document.querySelector(`.payroll-nav-tab[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.style.color = '#F59E0B';
        activeTab.style.borderBottomColor = '#F59E0B';
    }

    // Update content panels
    document.querySelectorAll('.tab-content').forEach(c => { c.style.display = 'none'; });
    const content = document.getElementById(tabName + 'Tab');
    if (content) content.style.display = 'block';

    // Render appropriate content
    if (tabName === 'employees') renderEmployeesTable();
    if (tabName === 'attendance') renderAttendanceTable();
    if (tabName === 'payrolls') renderPayrollsTable();
    if (tabName === 'history') initAttendanceHistory();
    if (tabName === 'weeklyPayroll') initWeeklyPayroll();

    // Update the top-bar search placeholder and clear value on tab switch
    const searchInput = document.getElementById('empSearchInput');
    if (searchInput) {
        searchInput.value = '';
        if (tabName === 'employees') {
            searchInput.placeholder = 'Search by name or ID...';
        } else if (tabName === 'payrolls') {
            searchInput.placeholder = 'Search payroll by name or ID...';
        } else if (tabName === 'history') {
            searchInput.placeholder = 'Search attendance history...';
        } else if (tabName === 'weeklyPayroll') {
            searchInput.placeholder = 'Search weekly payroll...';
        } else {
            searchInput.placeholder = 'Search employees...';
        }
    }

    // Update action button
    const actionDiv = document.getElementById('payrollTabAction');
    if (actionDiv) {
        const btnBase = 'padding:9px 20px; color:white; border:none; border-radius:8px; font-size:13px; font-weight:700; font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 3px 10px rgba(245,158,11,0.3);';
        if (tabName === 'employees') {
            actionDiv.innerHTML = `<button onclick="openAddEmployeeModal()" style="${btnBase} background:linear-gradient(135deg,#F59E0B,#D97706);">+ Add Employee</button>`;
        } else {
            actionDiv.innerHTML = '';
        }
    }

    // Save tab state
    localStorage.setItem('lastTab_payroll', tabName);
}

// Stub kept for call-site compatibility ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â stat cards are now updated by updatePayrollStats()
function updatePayrollTabCards() { updatePayrollStats(); }

// Unified search handler ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â called by the top-bar search input on every tab
function filterActivePayrollTab() {
    const searchInput = document.getElementById('empSearchInput');
    const search = (searchInput?.value || '').toLowerCase().trim();

    const employeesTabVisible = document.getElementById('employeesTab')?.style.display !== 'none';
    const payrollsTabVisible = document.getElementById('payrollsTab')?.style.display !== 'none';
    const attendanceTabVisible = document.getElementById('attendanceTab')?.style.display !== 'none';
    const historyTabVisible = document.getElementById('historyTab')?.style.display !== 'none';
    const weeklyTabVisible = document.getElementById('weeklyPayrollTab')?.style.display !== 'none';

    if (employeesTabVisible) {
        const rows = document.querySelectorAll('#empDirectoryBody tr[data-emp-search]');
        rows.forEach(row => {
            const searchableText = (row.getAttribute('data-emp-search') || '').toLowerCase();
            row.style.display = (search === '' || searchableText.includes(search)) ? '' : 'none';
        });
    } else if (payrollsTabVisible) {
        const rows = document.querySelectorAll('#monthlyPayrollBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = (search === '' || text.includes(search)) ? '' : 'none';
        });
    } else if (attendanceTabVisible) {
        const rows = document.querySelectorAll('#attendanceTableBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = (search === '' || text.includes(search)) ? '' : 'none';
        });
    } else if (historyTabVisible) {
        const rows = document.querySelectorAll('#historyTableBody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = (search === '' || text.includes(search)) ? '' : 'none';
        });
    } else if (weeklyTabVisible) {
        const rows = document.querySelectorAll('#weeklyPayrollContent tr[data-emp-search]');
        rows.forEach(row => {
            const text = (row.getAttribute('data-emp-search') || '').toLowerCase();
            row.style.display = (search === '' || text.includes(search)) ? '' : 'none';
        });
    }
}

// Legacy ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â kept for any external call-site compatibility, delegates to unified handler
function filterPayrollTab(tabType) {
    filterActivePayrollTab();
}

// Role Salary Management
function openRoleSalariesModal() {
    const roles = Object.keys(AppState.roleSalaries || {});
    const salaryRows = roles.map(role => `
        <tr>
            <td style="padding:0.5rem;font-weight:600;">${role}</td>
            <td style="padding:0.5rem;">
                <input type="number" id="salary_${role}" class="q-input" value="${AppState.roleSalaries[role]}" min="0" step="0.01" style="width:100%;">
            </td>
            <td style="padding:0.5rem;">
                <button class="btn-sm btn-primary" onclick="updateRoleSalary('${role}')" style="padding:0.4rem 0.8rem;">Update</button>
            </td>
        </tr>
    `).join('');

    const modalContent = `
        <div style="max-height:400px;overflow-y:auto;">
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="background:#f5f5f5;">
                        <th style="padding:0.5rem;text-align:left;">Role</th>
                        <th style="padding:0.5rem;text-align:left;">Monthly Salary (PHP)</th>
                        <th style="padding:0.5rem;text-align:left;">Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${salaryRows}
                </tbody>
            </table>
        </div>
        <div style="margin-top:1rem;display:flex;gap:0.5rem;">
            <button class="btn btn-primary" onclick="closeModal()">Done</button>
        </div>
    `;

    const modal = createLargeModal('Manage Role Salaries', modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function updateRoleSalary(role) {
    const salaryInput = document.getElementById(`salary_${role}`);
    const newSalary = parseFloat(salaryInput.value);
    if (newSalary && newSalary >= 0) {
        showLoading('Updating salary...');
        AppState.roleSalaries[role] = newSalary;

        // Update all employees with this role to the new salary
        (AppState.employees || []).forEach(emp => {
            if (emp.role === role) {
                emp.salary = newSalary;
            }
        });

        syncNow('employees').then(() => {
            hideLoading();
            showMessage('Success', `Salary for ${role} updated to PHP ${newSalary.toFixed(2)}. ${(AppState.employees || []).filter(e => e.role === role).length} employee(s) updated.`, 'success');
            renderEmployeesTable();
        }).catch(err => {
            hideLoading();
            showMessage('Error', 'Failed to update salary: ' + err.message, 'error');
        });
    } else {
        showMessage('Error', 'Please enter a valid salary amount', 'error');
    }
}

// Employees
function getDepartmentDailyRate(department, fallback = 0) {
    const targetDepartment = String(department || '').trim().toLowerCase();
    if (!targetDepartment) return parseFloat(fallback) || 0;

    const sameDepartmentEmployees = (AppState.employees || []).filter(emp =>
        String(emp.department || '').trim().toLowerCase() === targetDepartment &&
        parseFloat(emp.salary) > 0
    );

    if (sameDepartmentEmployees.length > 0) {
        return parseFloat(sameDepartmentEmployees[sameDepartmentEmployees.length - 1].salary) || parseFloat(fallback) || 0;
    }

    return parseFloat(fallback) || 0;
}

function syncDepartmentRateInput(selectId, inputId) {
    const department = document.getElementById(selectId)?.value || '';
    const input = document.getElementById(inputId);
    if (!department || !input) return;
    const departmentRate = getDepartmentDailyRate(department, input.value);
    if (departmentRate > 0) input.value = departmentRate;
}

async function applyDepartmentRateToEmployees(department, dailyRate, exceptEmployeeId = null) {
    if (!department || !(dailyRate > 0)) return;

    const sameDepartmentEmployees = (AppState.employees || []).filter(emp =>
        String(emp.department || '').trim().toLowerCase() === String(department).trim().toLowerCase() &&
        String(emp.employeeId || emp.id || '') !== String(exceptEmployeeId || '')
    );

    for (const emp of sameDepartmentEmployees) {
        emp.salary = dailyRate;
        await saveItem('employees', emp);
    }
}

function renderEmployeesTable() {
    const tbody = document.getElementById('empDirectoryBody');
    if (!tbody) return;

    const activeEmps = (AppState.employees || []).filter(e => e.status !== 'terminated' && e.status !== 'Terminated' && e.status !== 'Inactive');
    const allEmps = AppState.employees || [];

    if (allEmps.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:2.5rem;text-align:center;color:#9CA3AF;">No employees yet. Click "+ Add Employee" to get started.</td></tr>';
        return;
    }

    const departmentColors = {
        'Production': { bg: '#EDE7F6', color: '#5E35B1' },
        'Quality Control': { bg: '#E3F2FD', color: '#1565C0' },
        'Packaging': { bg: '#FCE4EC', color: '#C62828' },
        'Cutting': { bg: '#FFF3E0', color: '#E65100' },
        'Sewing': { bg: '#E8F5E9', color: '#2E7D32' },
        'Designing': { bg: '#F3E5F5', color: '#7B1FA2' },
    };

    tbody.innerHTML = allEmps.map((emp, idx) => {
        const name = emp.name || ((emp.firstName || '') + ' ' + (emp.lastName || '')).trim() || 'Unknown';
        const position = emp.role || emp.position || 'Staff';
        const dept = emp.department || emp.role || 'N/A';
        const dailyRate = parseFloat(emp.salary) || 0;
        const isActive = emp.status !== 'terminated' && emp.status !== 'Terminated' && emp.status !== 'Inactive';
        const statusLabel = isActive ? 'Active' : (emp.status === 'On Leave' ? 'On Leave' : 'Inactive');
        const statusBg = isActive ? '#D1FAE5' : (emp.status === 'On Leave' ? '#FEF3C7' : '#FEE2E2');
        const statusColor = isActive ? '#065F46' : (emp.status === 'On Leave' ? '#92400E' : '#991B1B');

        const empTypeStyles = {
            'Regular': { bg: '#D1FAE5', color: '#065F46' },
            'Probationary': { bg: '#FEF3C7', color: '#92400E' },
            'Contractual': { bg: '#DBEAFE', color: '#1E40AF' }
        };
        const empType = emp.employmentType || 'Regular';
        const empTypeStyle = empTypeStyles[empType] || { bg: '#F3F4F6', color: '#374151' };

        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const deptStyle = departmentColors[dept] || { bg: '#F3F4F6', color: '#374151' };
        const avatarColors = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#06B6D4'];
        const avatarBg = avatarColors[idx % avatarColors.length];
        const rowBg = idx % 2 === 0 ? 'white' : '#FDFCFA';

        return `
        <tr style="background:${rowBg};border-bottom:1px solid #F5F0EA;" data-emp-search="${name.toLowerCase()} ${(emp.employeeId || '').toLowerCase()} ${position.toLowerCase()} ${empType.toLowerCase()}">
            <td style="padding:12px 16px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <div style="width:38px;height:38px;border-radius:50%;background:${avatarBg};color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0;">${initials}</div>
                    <div>
                        <div style="font-weight:700;color:#1F2937;font-size:13.5px;">${name}</div>
                        <div style="color:#9CA3AF;font-size:11.5px;">${emp.employeeId || '-'}</div>
                    </div>
                </div>
            </td>
            <td style="padding:12px 16px;color:#374151;font-size:13px;">${position}</td>
            <td style="padding:12px 16px;">
                <span style="background:${deptStyle.bg};color:${deptStyle.color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">${dept}</span>
            </td>
            <td style="padding:12px 16px;font-weight:700;color:#1F2937;font-size:13px;">PHP ${dailyRate.toLocaleString()}</td>
            <td style="padding:12px 16px;">
                <span style="background:${statusBg};color:${statusColor};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;">${statusLabel}</span>
            </td>
            <td style="padding:12px 16px;">
                <span style="background:${empTypeStyle.bg};color:${empTypeStyle.color};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;">${empType}</span>
            </td>
            <td style="padding:12px 16px;">
                <button onclick="viewEmployeeProfile('${emp.employeeId || emp.id || ''}')" class="gt-btn-action gt-btn-view" title="View Profile" style="width:auto;padding:0 12px;font-size:12px;font-weight:600;gap:5px;"><i class="fas fa-eye"></i> View</button>
            </td>
        </tr>`;
    }).join('');
}

function openAddEmployeeModal() {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can add employees.', 'error'); return; }
    const deptOptions = ['Production', 'Quality Control', 'Packaging', 'Delivery', 'Cutting', 'Sewing', 'Designing', 'Administration'];
    const posOptions = ['Sewer', 'Cutter', 'Quality Control', 'Packer', 'Driver', 'Supervisor', 'Designer', 'Admin Staff', 'Production Manager', 'Quality Inspector', 'Staff'];

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'addEmpModal';
    modal.innerHTML = `
        <div class="modal-content modal-large" style="max-width:720px;width:min(720px,calc(100vw - 48px));border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);display:flex;flex-direction:column;max-height:min(88vh,900px);">
            <div class="modal-header" style="background:white;padding:1.5rem 2rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
                <h2 style="font-size:18px;font-weight:700;color:#1F2937;margin:0;">Add New Employee</h2>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div class="modal-body" style="padding:1.75rem 2rem 0;background:white;display:flex;flex-direction:column;gap:1.1rem;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">First Name <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="ae_firstName" placeholder="Juan" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Last Name <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="ae_lastName" placeholder="Dela Cruz" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Position <span style="color:#EF4444;">*</span></label>
                        <select id="ae_position" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                            <option value="">Select position</option>
                            ${posOptions.map(p => `<option value="${p}">${p}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Department <span style="color:#EF4444;">*</span></label>
                        <select id="ae_department" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onchange="syncDepartmentRateInput('ae_department','ae_dailyRate')" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                            <option value="">Select department</option>
                            ${deptOptions.map(d => `<option value="${d}">${d}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Contact Number <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="ae_contact" placeholder="09XX XXX XXXX" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Email</label>
                        <input type="email" id="ae_email" placeholder="employee@email.com" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Address</label>
                    <input type="text" id="ae_address" placeholder="Full address" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Daily Rate (PHP) <span style="color:#EF4444;">*</span></label>
                        <input type="number" id="ae_dailyRate" placeholder="610" min="0" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Start Date <span style="color:#EF4444;">*</span></label>
                        <input type="date" id="ae_startDate" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Employment Type <span style="color:#EF4444;">*</span></label>
                    <select id="ae_employmentType" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                        <option value="">Select employment type</option>
                        <option value="Regular">Regular</option>
                        <option value="Probationary">Probationary</option>
                        <option value="Contractual">Contractual</option>
                    </select>
                </div>
                <div class="modal-action-group" style="display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.5rem;">
                    <button onclick="closeModal()" style="padding:9px 20px;border:1.5px solid #E8E4D9;background:white;color:#6B7280;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;transition:all 0.2s;" onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#E8E4D9'">Cancel</button>
                    <button onclick="createEmployee()" style="padding:9px 22px;background:#F59E0B;color:white;border:none;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:700;box-shadow:0 4px 12px rgba(245,158,11,0.3);transition:all 0.2s;" onmouseover="this.style.background='#D97706'" onmouseout="this.style.background='#F59E0B'">Add Employee</button>
                </div>
            </div>
            <div class="modal-footer"></div>
        </div>
    `;
    if (typeof normalizeModalLayout === 'function') {
        try { normalizeModalLayout(modal); } catch (err) { console.warn('normalizeModalLayout failed:', err); }
    }
    const empFooter = modal.querySelector('.modal-footer');
    const empActions = modal.querySelector('.modal-action-group');
    if (empFooter && empActions && empActions.closest('.modal-footer') !== empFooter) {
        empFooter.innerHTML = '';
        empFooter.appendChild(empActions);
        empFooter.classList.add('has-actions');
    }
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

function updateSalaryFromRole() {
    const roleSelect = document.getElementById('emp_role');
    const salaryInput = document.getElementById('emp_salary');
    const role = roleSelect.value;
    if (role && AppState.roleSalaries[role]) {
        salaryInput.value = AppState.roleSalaries[role];
    }
}

async function createEmployee() {
    showLoading('Adding employee...');
    try {
        const firstName = (document.getElementById('ae_firstName')?.value || '').trim();
        const lastName = (document.getElementById('ae_lastName')?.value || '').trim();
        const position = document.getElementById('ae_position')?.value || '';
        const department = document.getElementById('ae_department')?.value || '';
        const contact = document.getElementById('ae_contact')?.value || '';
        const email = document.getElementById('ae_email')?.value || '';
        const address = document.getElementById('ae_address')?.value || '';
        const dailyRate = parseFloat(document.getElementById('ae_dailyRate')?.value) || 0;
        const startDate = document.getElementById('ae_startDate')?.value || new Date().toISOString().split('T')[0];
        const employmentType = document.getElementById('ae_employmentType')?.value || 'Regular';

        const name = (firstName + ' ' + lastName).trim();

        if (!firstName || !lastName) {
            hideLoading();
            showMessage('Validation Error', 'Please enter first and last name', 'warning');
            return;
        }
        if (!position) {
            hideLoading();
            showMessage('Validation Error', 'Please select a position', 'warning');
            return;
        }
        if (!department) {
            hideLoading();
            showMessage('Validation Error', 'Please select a department', 'warning');
            return;
        }
        if (!contact) {
            hideLoading();
            showMessage('Validation Error', 'Please enter a contact number', 'warning');
            return;
        }
        if (dailyRate <= 0) {
            hideLoading();
            showMessage('Validation Error', 'Please enter a valid daily rate', 'warning');
            return;
        }

        // Generate sequential employee ID
        const existingNums = (AppState.employees || []).map(e => parseInt((e.employeeId || '').replace(/\D/g, '')) || 0);
        const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1;
        const employeeId = 'EMP' + String(nextNum).padStart(3, '0');

        const emp = {
            employeeId,
            name,
            firstName,
            lastName,
            role: position,
            position,
            department,
            contact,
            email,
            address,
            salary: dailyRate,
            startDate,
            employmentType,
            status: 'active'
        };

        await saveItem('employees', emp);
        AppState.employees.push(emp);
        await applyDepartmentRateToEmployees(department, dailyRate, employeeId);
        hideLoading();
        document.getElementById('modalContainer').innerHTML = '';
        renderEmployeesTable();
        renderPayrollsTable();
        updatePayrollStats();
        setTimeout(() => {
            showMessage('Success', `Employee ${employeeId} added successfully!`, 'success');
        }, 150);
    } catch (error) {
        hideLoading();
        console.error('Error creating employee:', error);
        showMessage('Error', 'Failed to add employee: ' + error.message, 'error');
    }
}

function viewEmployee(employeeId) {
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const content = `
            <div>
                <p><strong>ID:</strong> ${emp.employeeId}</p>
                <p><strong>Name:</strong> ${emp.name}</p>
                <p><strong>Role:</strong> ${emp.role}</p>
                <p><strong>Status:</strong> ${formatStatus(emp.status)}</p>
                <p><strong>Salary:</strong> PHP ${(emp.salary || 0).toFixed(2)}</p>
                <p><strong>Start Date:</strong> ${emp.startDate || '-'}</p>
            </div>
        `;
    const modal = createModal('Employee - ' + emp.employeeId, content);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function openEditEmployeeModal(employeeId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can edit employee records.', 'error'); return; }
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const roleOptions = Object.keys(AppState.roleSalaries || {});
    const modalContent = `
            <form id="editEmployeeForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="edit_emp_name" class="q-input" value="${emp.name}">
                    </div>
                    <div class="form-group">
                        <label>Role</label>
                        <select id="edit_emp_role" class="q-input" onchange="updateEditSalaryFromRole('${employeeId}')">
                            <option value="${emp.role}">${emp.role}</option>
                            ${roleOptions.map(role => role !== emp.role ? `<option value="${role}">${role}</option>` : '').join('')}
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Monthly Salary (PHP)</label>
                        <input type="number" id="edit_emp_salary" class="q-input" min="0" step="0.01" value="${emp.salary}">
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select id="edit_emp_status" class="q-input"><option value="active">Active</option><option value="on-leave">On Leave</option><option value="terminated">Terminated</option></select>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Save Changes</button>
                </div>
            </form>
        `;

    const modal = createLargeModal('Edit Employee - ' + emp.employeeId, modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    // set current status
    setTimeout(() => { const sel = document.getElementById('edit_emp_status'); if (sel) sel.value = emp.status || 'active'; }, 50);

    document.getElementById('editEmployeeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        emp.name = document.getElementById('edit_emp_name')?.value || emp.name;
        emp.role = document.getElementById('edit_emp_role')?.value || emp.role;
        emp.salary = parseFloat(document.getElementById('edit_emp_salary')?.value) || emp.salary;
        emp.status = document.getElementById('edit_emp_status')?.value || emp.status;
        await saveItem('employees', emp);
        closeModal();
        renderEmployeesTable();
        updatePayrollStats();
        showMessage('Success', 'Employee updated', 'success');
    });
}

function updateEditSalaryFromRole(employeeId) {
    const roleSelect = document.getElementById('edit_emp_role');
    const salaryInput = document.getElementById('edit_emp_salary');
    const role = roleSelect.value;
    if (role && AppState.roleSalaries[role]) {
        salaryInput.value = AppState.roleSalaries[role];
    }
}

function openPhotoUploadModal(employeeId) {
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const modalContent = `
        <div style="text-align: center;">
            <div style="margin-bottom: 1.5rem;">
                <img src="${emp.profilePhoto || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23D4AF37%22%3E%3Cpath d=%22M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z%22%3E%3C/path%3E%3C/svg%3E'}" alt="${emp.name}" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 3px solid #D4AF37;">
            </div>
            <div style="margin-bottom: 1.5rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Upload Profile Photo</label>
                <input type="file" id="photoFileInput" accept="image/*" style="display: block; width: 100%; padding: 0.75rem; border: 2px dashed #D4AF37; border-radius: 8px; cursor: pointer;">
                <p style="font-size: 0.85rem; color: #999; margin-top: 0.5rem;">Recommended: Square image, at least 400x400px</p>
            </div>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="saveEmployeePhoto('${employeeId}')">Upload Photo</button>
            </div>
        </div>
    `;
    const modal = createModal('Change Profile Photo - ' + emp.name, modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function saveEmployeePhoto(employeeId) {
    const fileInput = document.getElementById('photoFileInput');
    if (!fileInput.files || fileInput.files.length === 0) {
        showMessage('Error', 'Please select a photo', 'warning');
        return;
    }

    showLoading('Uploading photo...');
    try {
        const file = fileInput.files[0];
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const emp = AppState.employees.find(emp => emp.employeeId === employeeId);
                if (!emp) {
                    hideLoading();
                    showMessage('Error', 'Employee not found', 'error');
                    return;
                }
                emp.profilePhoto = e.target.result;
                await saveItem('employees', emp);
                hideLoading();
                closeModal();
                renderEmployeesTable();
                showMessage('Success', 'Profile photo updated successfully!', 'success');
            } catch (error) {
                hideLoading();
                console.error('Error saving photo:', error);
                showMessage('Error', 'Failed to save photo: ' + error.message, 'error');
            }
        };
        reader.readAsDataURL(file);
    } catch (error) {
        hideLoading();
        console.error('Error uploading photo:', error);
        showMessage('Error', 'Failed to upload photo: ' + error.message, 'error');
    }
}

function viewEmployeeProfile(employeeId) {
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;

    const name = emp.name || ((emp.firstName || '') + ' ' + (emp.lastName || '')).trim() || 'Unknown';
    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const position = emp.role || emp.position || 'Staff';
    const dept = emp.department || emp.role || 'N/A';
    const dailyRate = parseFloat(emp.salary) || 0;
    const isActive = emp.status !== 'terminated' && emp.status !== 'Terminated';
    const statusLabel = isActive ? 'Active' : (emp.status || 'Inactive');

    // Attendance calculations for current month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const empAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return a.employeeId === employeeId && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const presentDays = empAtt.filter(a => a.status === 'Present').length;
    const absentDays = empAtt.filter(a => a.status === 'Absent').length;
    const leaveDays = empAtt.filter(a => a.status === 'Leave' || a.status === 'Sick Leave').length;
    const totalDays = presentDays + absentDays + leaveDays;
    const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    // Payroll calculations
    const grossPay = dailyRate * presentDays;
    const sss = Math.round(grossPay * 0.045);
    const philhealth = Math.round(grossPay * 0.025);
    const pagibig = Math.round(grossPay * 0.03);
    const totalDeductions = sss + philhealth + pagibig;
    const netPay = grossPay - totalDeductions;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:520px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.25rem 1.75rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:17px;font-weight:700;color:#1F2937;margin:0;">Employee Profile</h2>
                <div style="display:flex;align-items:center;gap:12px;">
                    ${isAdminUser() ? `<button onclick="openEditEmployeeModalFromProfile('${employeeId}')" style="padding:7px 16px;background:#3B82F6;color:white;border:none;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;gap:6px;" onmouseover="this.style.background='#2563EB'" onmouseout="this.style.background='#3B82F6'">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                    </button>` : ''}
                    <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
                </div>
            </div>
            <div style="padding:1.5rem 1.75rem;background:white;max-height:80vh;overflow-y:auto;">

                <!-- Avatar Header Banner -->
                <div style="background:linear-gradient(135deg,#FEF3C7,#FDE68A);border-radius:12px;padding:1.25rem 1.5rem;display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;">
                    <div style="width:52px;height:52px;border-radius:50%;background:#F59E0B;color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;flex-shrink:0;">${initials}</div>
                    <div>
                        <div style="font-size:18px;font-weight:700;color:#1F2937;">${name}</div>
                        <div style="font-size:12.5px;color:#78716C;">${emp.employeeId} - ${position}</div>
                    </div>
                </div>

                <!-- Employee Info -->
                <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;margin-bottom:1.5rem;">
                    ${[
            ['Department', dept],
            ['Daily Rate', 'PHP ' + dailyRate.toLocaleString()],
            ['Employment Type', (() => {
                const et = emp.employmentType || 'Regular';
                const etStyles = {
                    'Regular': { bg: '#D1FAE5', color: '#065F46' },
                    'Probationary': { bg: '#FEF3C7', color: '#92400E' },
                    'Contractual': { bg: '#DBEAFE', color: '#1E40AF' }
                };
                const s = etStyles[et] || { bg: '#F3F4F6', color: '#374151' };
                return `<span style="background:${s.bg};color:${s.color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">${et}</span>`;
            })()],
            ['Contact', emp.contact || emp.contactNumber || '-'],
            ['Email', emp.email || '-'],
            ['Address', emp.address || '-'],
            ['Start Date', emp.startDate || '-'],
            ['Status', statusLabel],
        ].map(([label, val], i) => `
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:${i % 2 === 0 ? 'white' : '#FDFCFA'};border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">${label}:</span>
                            <span style="font-size:13px;font-weight:600;color:#1F2937;">${val}</span>
                        </div>
                    `).join('')}
                </div>

                <!-- Attendance Summary -->
                <div style="margin-bottom:1.5rem;">
                    <h3 style="font-size:14.5px;font-weight:700;color:#1F2937;margin:0 0 0.75rem 0;">Attendance Summary</h3>
                    <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;">
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:white;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Present Days:</span>
                            <span style="font-size:13px;font-weight:700;color:#10B981;">${presentDays}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Absent Days:</span>
                            <span style="font-size:13px;font-weight:700;color:#EF4444;">${absentDays}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:white;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Leave Days:</span>
                            <span style="font-size:13px;font-weight:700;color:#F59E0B;">${leaveDays}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:#FDFCFA;">
                            <span style="font-size:13px;color:#6B7280;">Attendance Rate:</span>
                            <span style="font-size:13px;font-weight:600;color:#1F2937;">${attendanceRate}%</span>
                        </div>
                    </div>
                </div>

                <!-- Payroll Summary -->
                <div style="margin-bottom:1rem;">
                    <h3 style="font-size:14.5px;font-weight:700;color:#1F2937;margin:0 0 0.75rem 0;">Payroll Summary</h3>
                    <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;">
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:white;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Gross Pay:</span>
                            <span style="font-size:13px;font-weight:600;color:#1F2937;">PHP ${grossPay.toLocaleString()}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">SSS (4.5%):</span>
                            <span style="font-size:13px;font-weight:600;color:#EF4444;">PHP ${sss.toLocaleString()}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:white;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">PhilHealth (2.5%):</span>
                            <span style="font-size:13px;font-weight:600;color:#EF4444;">PHP ${philhealth.toLocaleString()}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Pag-IBIG (3%):</span>
                            <span style="font-size:13px;font-weight:600;color:#EF4444;">PHP ${pagibig.toLocaleString()}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:white;border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:13px;color:#6B7280;">Total Deductions:</span>
                            <span style="font-size:13px;font-weight:600;color:#EF4444;">PHP ${totalDeductions.toLocaleString()}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;padding:9px 16px;background:#FDFCFA;">
                            <span style="font-size:13px;font-weight:700;color:#1F2937;">Net Pay:</span>
                            <span style="font-size:14px;font-weight:700;color:#10B981;">PHP ${netPay.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

function openEditEmployeeModalFromProfile(employeeId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can edit employee records.', 'error'); return; }
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;

    // Clear any open modals immediately without waiting for closeModal's 350ms timer
    document.querySelectorAll('.modal').forEach(m => m.remove());
    const existingMc = document.getElementById('modalContainer');
    if (existingMc) { existingMc.innerHTML = ''; }
    document.body.style.overflow = '';

    const deptOptions = ['Production', 'Quality Control', 'Packaging', 'Delivery', 'Cutting', 'Sewing', 'Designing', 'Administration'];
    const posOptions = ['Sewer', 'Cutter', 'Quality Control', 'Packer', 'Driver', 'Supervisor', 'Designer', 'Admin Staff', 'Production Manager', 'Quality Inspector', 'Staff'];

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:520px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.5rem 2rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;color:#1F2937;margin:0;">Edit Employee</h2>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div style="padding:1.75rem 2rem;background:white;display:flex;flex-direction:column;gap:1.1rem;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">First Name <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="edit_ae_firstName" value="${emp.firstName || ''}" placeholder="Juan" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Last Name <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="edit_ae_lastName" value="${emp.lastName || ''}" placeholder="Dela Cruz" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Position <span style="color:#EF4444;">*</span></label>
                        <select id="edit_ae_position" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                            <option value="">Select position</option>
                            ${posOptions.map(p => `<option value="${p}" ${emp.position === p || emp.role === p ? 'selected' : ''}>${p}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Department <span style="color:#EF4444;">*</span></label>
                        <select id="edit_ae_department" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onchange="syncDepartmentRateInput('edit_ae_department','edit_ae_dailyRate')" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                            ${deptOptions.map(d => `<option value="${d}" ${emp.department === d ? 'selected' : ''}>${d}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Contact Number <span style="color:#EF4444;">*</span></label>
                        <input type="text" id="edit_ae_contact" value="${emp.contact || emp.contactNumber || ''}" placeholder="09XX XXX XXXX" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Email</label>
                        <input type="email" id="edit_ae_email" value="${emp.email || ''}" placeholder="employee@email.com" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Address</label>
                    <input type="text" id="edit_ae_address" value="${emp.address || ''}" placeholder="Full address" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Daily Rate (PHP) <span style="color:#EF4444;">*</span></label>
                        <input type="number" id="edit_ae_dailyRate" value="${emp.salary || 0}" placeholder="610" min="0" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Start Date <span style="color:#EF4444;">*</span></label>
                        <input type="date" id="edit_ae_startDate" value="${emp.startDate || ''}" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Status <span style="color:#EF4444;">*</span></label>
                    <select id="edit_ae_status" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                        <option value="active" ${emp.status === 'active' ? 'selected' : ''}>Active</option>
                        <option value="on-leave" ${emp.status === 'on-leave' ? 'selected' : ''}>On Leave</option>
                        <option value="terminated" ${emp.status === 'terminated' || emp.status === 'Terminated' ? 'selected' : ''}>Terminated</option>
                    </select>
                </div>
                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Employment Type <span style="color:#EF4444;">*</span></label>
                    <select id="edit_ae_employmentType" style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;" onfocus="this.style.borderColor='#F59E0B'" onblur="this.style.borderColor='#E8E4D9'">
                        <option value="Regular" ${(emp.employmentType || 'Regular') === 'Regular' ? 'selected' : ''}>Regular</option>
                        <option value="Probationary" ${emp.employmentType === 'Probationary' ? 'selected' : ''}>Probationary</option>
                        <option value="Contractual" ${emp.employmentType === 'Contractual' ? 'selected' : ''}>Contractual</option>
                    </select>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.5rem;">
                    <button onclick="closeModal()" style="padding:9px 20px;border:1.5px solid #E8E4D9;background:white;color:#6B7280;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;transition:all 0.2s;" onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#E8E4D9'">Cancel</button>
                    <button onclick="updateEmployeeFromProfile('${employeeId}')" style="padding:9px 22px;background:#F59E0B;color:white;border:none;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:700;box-shadow:0 4px 12px rgba(245,158,11,0.3);transition:all 0.2s;" onmouseover="this.style.background='#D97706'" onmouseout="this.style.background='#F59E0B'">Save Changes</button>
                </div>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

async function updateEmployeeFromProfile(employeeId) {
    showLoading('Updating employee...');
    try {
        const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
        if (!emp) {
            hideLoading();
            showMessage('Error', 'Employee not found', 'error');
            return;
        }

        const firstName = (document.getElementById('edit_ae_firstName')?.value || '').trim();
        const lastName = (document.getElementById('edit_ae_lastName')?.value || '').trim();
        const position = document.getElementById('edit_ae_position')?.value || '';
        const department = document.getElementById('edit_ae_department')?.value || '';
        const contact = document.getElementById('edit_ae_contact')?.value || '';
        const email = document.getElementById('edit_ae_email')?.value || '';
        const address = document.getElementById('edit_ae_address')?.value || '';
        const dailyRate = parseFloat(document.getElementById('edit_ae_dailyRate')?.value) || 0;
        const startDate = document.getElementById('edit_ae_startDate')?.value || '';
        const status = document.getElementById('edit_ae_status')?.value || 'active';
        const employmentType = document.getElementById('edit_ae_employmentType')?.value || 'Regular';

        if (!firstName || !lastName) {
            hideLoading();
            showMessage('Validation Error', 'Please enter first and last name', 'warning');
            return;
        }
        if (!position) {
            hideLoading();
            showMessage('Validation Error', 'Please select a position', 'warning');
            return;
        }
        if (!department) {
            hideLoading();
            showMessage('Validation Error', 'Please select a department', 'warning');
            return;
        }
        if (!contact) {
            hideLoading();
            showMessage('Validation Error', 'Please enter a contact number', 'warning');
            return;
        }
        if (dailyRate <= 0) {
            hideLoading();
            showMessage('Validation Error', 'Please enter a valid daily rate', 'warning');
            return;
        }

        const name = (firstName + ' ' + lastName).trim();

        // Update employee object
        emp.name = name;
        emp.firstName = firstName;
        emp.lastName = lastName;
        emp.role = position;
        emp.position = position;
        emp.department = department;
        emp.contact = contact;
        emp.email = email;
        emp.address = address;
        emp.salary = dailyRate;
        emp.startDate = startDate;
        emp.status = status;
        emp.employmentType = employmentType;

        await saveItem('employees', emp);
        await applyDepartmentRateToEmployees(department, dailyRate, emp.employeeId || emp.id);
        hideLoading();
        closeModal();
        renderEmployeesTable();
        renderPayrollsTable();
        updatePayrollStats();
        setTimeout(() => {
            showMessage('Success', `Employee ${employeeId} updated successfully!`, 'success');
        }, 150);
    } catch (error) {
        hideLoading();
        console.error('Error updating employee:', error);
        showMessage('Error', 'Failed to update employee: ' + error.message, 'error');
    }
}

function confirmTerminateEmployee(employeeId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can terminate employees.', 'error'); return; }
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const modal = createModal('Terminate Employee', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #e74c3c;">Terminate Employee?</p>
            <p style="margin-bottom: 1rem; color: #333;">Employee: <strong>${emp.name}</strong></p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">This action cannot be undone. The employee will be marked as terminated.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="terminateEmployeeConfirmed('${employeeId}')" style="padding: 0.75rem 1.5rem; background: #e74c3c;">Terminate</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function terminateEmployeeConfirmed(employeeId) {
    showLoading('Terminating employee...');
    try {
        const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
        if (!emp) return;
        emp.status = 'terminated';
        await saveItem('employees', emp);
        hideLoading();
        closeModal();
        renderEmployeesTable();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Employee terminated successfully', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to terminate employee: ' + error.message, 'error');
    }
}

async function terminateEmployee(employeeId) {
    confirmTerminateEmployee(employeeId);
}

function confirmRehireEmployee(employeeId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can rehire employees.', 'error'); return; }
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const modal = createModal('Rehire Employee', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #27AE60;">Rehire Employee?</p>
            <p style="margin-bottom: 1rem; color: #333;">Employee: <strong>${emp.name}</strong></p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">This will restore the employee status to active.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="rehireEmployeeConfirmed('${employeeId}')" style="padding: 0.75rem 1.5rem; background: #27AE60;">Rehire</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function confirmDeleteEmployee(employeeId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can delete employees.', 'error'); return; }
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;
    const modal = createModal('Delete Employee', `
        <div style="padding: 1rem; text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 1rem; color: #c62828;">Delete Employee?</p>
            <p style="margin-bottom: 1rem; color: #333;">Employee: <strong>${emp.name}</strong></p>
            <p style="margin-bottom: 1.5rem; color: #666; font-size: 0.9rem;">This will permanently remove the employee record from the system.</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding: 0.75rem 1.5rem; background: #95a5a6;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteEmployeeConfirmed('${employeeId}')" style="padding: 0.75rem 1.5rem; background: #c62828; color: white;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteEmployeeConfirmed(employeeId) {
    showLoading('Deleting employee...');
    try {
        // Remove employee from main list
        AppState.employees = (AppState.employees || []).filter(e => e.employeeId !== employeeId);

        // Also remove from any payroll selections
        if (window.payrollSelectedEmployees) {
            window.payrollSelectedEmployees = (window.payrollSelectedEmployees || []).filter(id => id !== employeeId);
            updatePayrollEmployeeList();
        }

        // Cascade-remove employee from payrolls: remove entries, recompute totals, drop empty payroll runs
        if (AppState.payrolls && AppState.payrolls.length > 0) {
            AppState.payrolls = (AppState.payrolls || []).map(p => {
                p.entries = (p.entries || []).filter(en => en.employeeId !== employeeId);
                p.totalAmount = (p.entries || []).reduce((s, x) => s + (x.salary || 0), 0);
                return p;
            }).filter(p => (p.entries || []).length > 0);
        }

        await syncNow('employees', 'payrolls');
        hideLoading();
        closeModal();
        renderEmployeesTable();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Employee deleted successfully', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to delete employee: ' + error.message, 'error');
    }
}

async function rehireEmployeeConfirmed(employeeId) {
    showLoading('Rehiring employee...');
    try {
        const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
        if (!emp) return;
        emp.status = 'active';
        await saveItem('employees', emp);
        hideLoading();
        closeModal();
        renderEmployeesTable();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Employee rehired successfully', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to rehire employee: ' + error.message, 'error');
    }
}

// Payroll Overview Table (Weekly)
function renderPayrollsTable() {
    const tbody = document.getElementById('monthlyPayrollBody');
    if (!tbody) return;

    const activeEmps = (AppState.employees || []).filter(e => e.status !== 'terminated' && e.status !== 'Terminated' && e.status !== 'Inactive');
    if (activeEmps.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="padding:2.5rem;text-align:center;color:#9CA3AF;">No employees found.</td></tr>';
        return;
    }

    // Current week Mon-Sun
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay(); // 1=Mon, 7=Sun
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const weeklyAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return d >= monday && d <= sunday;
    });

    const avatarColors = ['#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#06B6D4'];
    const fmtDate = d => d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

    // Add week label above table
    const headerDiv = tbody.closest('div')?.previousElementSibling?.querySelector('h3');
    if (headerDiv) {
        headerDiv.innerHTML = `Payroll Summary <span style="font-size:12px;font-weight:400;color:#9CA3AF;margin-left:8px;">Week of ${fmtDate(monday)} - ${fmtDate(sunday)}</span>`;
    }

    tbody.innerHTML = activeEmps.map((emp, idx) => {
        const name = emp.name || ((emp.firstName || '') + ' ' + (emp.lastName || '')).trim() || 'Unknown';
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const dailyRate = parseFloat(emp.salary) || 0;
        const weeklyRate = dailyRate * 6;
        const empAtt = weeklyAtt.filter(a => a.employeeId === (emp.employeeId || emp.id) && !a.paid);
        const daysPresent = empAtt.filter(a => a.status === 'Present').length;
        const daysAbsent = empAtt.filter(a => a.status === 'Absent').length;
        const grossPay = dailyRate * daysPresent;
        const sss = grossPay * 0.045;
        const philhealth = grossPay * 0.025;
        const pagibig = grossPay * 0.03;
        const totalDeductions = sss + philhealth + pagibig;
        const netPay = grossPay - totalDeductions;
        const avatarBg = avatarColors[idx % avatarColors.length];
        const rowBg = idx % 2 === 0 ? 'white' : '#FDFCFA';

        return `
        <tr style="background:${rowBg};border-bottom:1px solid #F5F0EA;">
            <td style="padding:12px 16px;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <div style="width:38px;height:38px;border-radius:50%;background:${avatarBg};color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0;">${initials}</div>
                    <div>
                        <div style="font-weight:700;color:#1F2937;font-size:13.5px;">${name}</div>
                        <div style="color:#9CA3AF;font-size:11.5px;">${emp.employeeId || '-'}</div>
                    </div>
                </div>
            </td>
            <td style="padding:12px 16px;color:#374151;font-size:13px;">PHP ${dailyRate.toLocaleString()}/day<br><span style="color:#9CA3AF;font-size:11px;">Weekly rate: PHP ${weeklyRate.toLocaleString()}</span></td>
            <td style="padding:12px 16px;text-align:center;font-weight:600;color:#10B981;font-size:13px;">${daysPresent}</td>
            <td style="padding:12px 16px;text-align:center;font-weight:600;color:${daysAbsent > 0 ? '#EF4444' : '#9CA3AF'};font-size:13px;">${daysAbsent}</td>
            <td style="padding:12px 16px;text-align:right;font-weight:700;color:#1F2937;font-size:13px;">PHP ${Math.round(grossPay).toLocaleString()}</td>
            <td style="padding:12px 16px;text-align:right;font-weight:600;color:#EF4444;font-size:13px;">PHP ${Math.round(totalDeductions).toLocaleString()}</td>
            <td style="padding:12px 16px;text-align:right;font-weight:700;color:#10B981;font-size:13.5px;">PHP ${Math.round(netPay).toLocaleString()}</td>
            <td style="padding:12px 16px;text-align:center;">
                <button onclick="openGeneratePayslipModal('${emp.employeeId}')" style="padding:6px 12px;background:white;color:#374151;border:1.5px solid #D1D5DB;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;white-space:nowrap;" onmouseover="this.style.borderColor='#F59E0B';this.style.color='#F59E0B'" onmouseout="this.style.borderColor='#D1D5DB';this.style.color='#374151'">Generate Payslip</button>
            </td>
        </tr>`;
    }).join('');
}

// Keep old renderPayrollRunsTable for any legacy reference
function renderPayrollRunsTable() { renderPayrollsTable(); }

function openGeneratePayslipModal(employeeId) {
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;

    const name = emp.name || ((emp.firstName || '') + ' ' + (emp.lastName || '')).trim() || 'Unknown';
    const position = emp.role || emp.position || 'Staff';
    const dept = emp.department || emp.role || 'N/A';
    const dailyRate = parseFloat(emp.salary) || 0;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthLabel = monthNames[currentMonth] + ' ' + currentYear;
    const dateLabel = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const empAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return a.employeeId === employeeId && d.getMonth() === currentMonth && d.getFullYear() === currentYear && !a.paid;
    });
    const presentDays = empAtt.filter(a => a.status === 'Present').length;
    const absentDays = empAtt.filter(a => a.status === 'Absent').length;
    const leaveDays = empAtt.filter(a => a.status === 'Leave' || a.status === 'Sick Leave').length;
    const totalDays = presentDays + absentDays + leaveDays;
    const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    const grossPay = dailyRate * presentDays;
    const sss = Math.round(grossPay * 0.045);
    const philhealth = Math.round(grossPay * 0.025);
    const pagibig = Math.round(grossPay * 0.03);
    const totalDeductions = sss + philhealth + pagibig;
    const netPay = grossPay - totalDeductions;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'payslipModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:500px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.25rem 1.75rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:17px;font-weight:700;color:#1F2937;margin:0;">Employee Payslip</h2>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div id="payslipContent" style="padding:1.5rem 1.75rem;background:white;max-height:78vh;overflow-y:auto;">

                <!-- Company Header -->
                <div style="background:linear-gradient(135deg,#FEF3C7,#FDE68A);border-radius:12px;padding:1.25rem;text-align:center;margin-bottom:1.5rem;">
                    <div style="font-size:18px;font-weight:800;color:#1F2937;font-family:'Playfair Display',serif;">GoldenThreads Garments</div>
                    <div style="font-size:12px;color:#78716C;margin-top:4px;">Monthly Payslip - ${dateLabel}</div>
                </div>

                <!-- Employee Information -->
                <div style="font-size:10.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Employee Information</div>
                <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;margin-bottom:1.25rem;">
                    ${[
            ['Employee Name', name],
            ['Employee ID', emp.employeeId],
            ['Position', position],
            ['Department', dept],
        ].map(([l, v], i) => `
                        <div style="display:flex;justify-content:space-between;padding:8px 14px;background:${i % 2 === 0 ? 'white' : '#FDFCFA'};border-bottom:1px solid #F5F0EA;">
                            <span style="font-size:12.5px;color:#6B7280;">${l}:</span>
                            <span style="font-size:12.5px;font-weight:600;color:#1F2937;">${v}</span>
                        </div>
                    `).join('')}
                </div>

                <!-- Attendance Summary -->
                <div style="font-size:10.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Attendance Summary</div>
                <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;margin-bottom:1.25rem;">
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Daily Rate:</span>
                        <span style="font-size:12.5px;font-weight:600;color:#1F2937;">PHP ${dailyRate.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Days Present:</span>
                        <span style="font-size:12.5px;font-weight:600;color:#10B981;">${presentDays} days</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Days Absent:</span>
                        <span style="font-size:12.5px;font-weight:600;color:#EF4444;">${absentDays} days</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Days on Leave:</span>
                        <span style="font-size:12.5px;font-weight:600;color:#F59E0B;">${leaveDays} days</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;">
                        <span style="font-size:12.5px;color:#6B7280;">Attendance Rate:</span>
                        <span style="font-size:12.5px;font-weight:600;color:#1F2937;">${attendanceRate}%</span>
                    </div>
                </div>

                <!-- Earnings -->
                <div style="font-size:10.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Earnings</div>
                <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;margin-bottom:1.25rem;">
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Basic Pay (PHP ${dailyRate.toLocaleString()} x ${presentDays} days):</span>
                        <span style="font-size:12.5px;font-weight:600;color:#1F2937;">PHP ${grossPay.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:#FDFCFA;">
                        <span style="font-size:12.5px;font-weight:700;color:#1F2937;">Gross Pay:</span>
                        <span style="font-size:12.5px;font-weight:700;color:#1F2937;">PHP ${grossPay.toLocaleString()}</span>
                    </div>
                </div>

                <!-- Deductions -->
                <div style="font-size:10.5px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Deductions</div>
                <div style="border:1px solid #F0EBE3;border-radius:10px;overflow:hidden;margin-bottom:1.25rem;">
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">SSS Contribution (4.5%):</span>
                        <span style="font-size:12.5px;font-weight:600;color:#EF4444;">PHP ${sss.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:#FDFCFA;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">PhilHealth (2.5%):</span>
                        <span style="font-size:12.5px;font-weight:600;color:#EF4444;">PHP ${philhealth.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:white;border-bottom:1px solid #F5F0EA;">
                        <span style="font-size:12.5px;color:#6B7280;">Pag-IBIG (3%):</span>
                        <span style="font-size:12.5px;font-weight:600;color:#EF4444;">PHP ${pagibig.toLocaleString()}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;padding:8px 14px;background:#FDFCFA;">
                        <span style="font-size:12.5px;font-weight:700;color:#EF4444;">Total Deductions:</span>
                        <span style="font-size:12.5px;font-weight:700;color:#EF4444;">PHP ${totalDeductions.toLocaleString()}</span>
                    </div>
                </div>

                <!-- Net Pay -->
                <div style="background:#F0FDF4;border:1.5px solid #BBF7D0;border-radius:12px;padding:1rem 1.25rem;display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
                    <span style="font-size:15px;font-weight:700;color:#1F2937;">NET PAY:</span>
                    <span style="font-size:22px;font-weight:800;color:#10B981;font-family:'Playfair Display',serif;">PHP ${netPay.toLocaleString()}</span>
                </div>

                <!-- Note -->
                <div style="text-align:center;color:#9CA3AF;font-size:11px;margin-bottom:1.25rem;">
                    Note: This is a computer-generated payslip. No signature required.<br>For questions or concerns, please contact HR Department.
                </div>

                <!-- Buttons -->
                <div style="display:flex;gap:10px;justify-content:center;">
                    <button onclick="payAndPrint('${employeeId}')" style="display:inline-flex;align-items:center;gap:8px;padding:10px 24px;background:#10B981;color:white;border:none;border-radius:8px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 4px 12px rgba(16,185,129,0.3);transition:all 0.2s;" onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10B981'">
                        Pay & Print
                    </button>
                    <button onclick="printPayslip('${employeeId}')" style="display:inline-flex;align-items:center;gap:8px;padding:10px 20px;background:white;color:#374151;border:1.5px solid #D1D5DB;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#D1D5DB'">
                        Print Only
                    </button>
                </div>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

async function payAndPrint(employeeId) {
    const emp = AppState.employees.find(e => String(e.employeeId || e.id) === String(employeeId));
    if (!emp) return;

    const picker = document.getElementById('payrollMonthPicker');
    let currentMonth, currentYear;
    if (picker && picker.value) {
        const [y, m] = picker.value.split('-').map(Number);
        currentYear = y; currentMonth = m - 1;
    } else {
        const now = new Date();
        currentMonth = now.getMonth(); currentYear = now.getFullYear();
    }
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const monthLabel = monthNames[currentMonth] + ' ' + currentYear;
    const payrollId = 'PAY-' + currentYear + '-' + String(currentMonth + 1).padStart(2, '0');

    const name = emp.name || ((emp.firstName || '') + ' ' + (emp.lastName || '')).trim() || 'Unknown';
    const dailyRate = parseFloat(emp.salary) || 0;

    // Only count UNPAID attendance records for this month
    const empAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return a.employeeId === employeeId &&
            d.getMonth() === currentMonth &&
            d.getFullYear() === currentYear &&
            !a.paid;
    });

    if (empAtt.length === 0) {
        showMessage('Nothing to Pay', 'No unpaid attendance records found for ' + name + ' in ' + monthLabel + '.', 'info');
        return;
    }

    const presentDays = empAtt.filter(a => a.status === 'Present').length;
    const absentDays = empAtt.filter(a => a.status === 'Absent').length;
    const leaveDays = empAtt.filter(a => a.status === 'Leave' || a.status === 'Sick Leave').length;
    const grossPay = dailyRate * presentDays;
    const sss = Math.round(grossPay * 0.045);
    const philhealth = Math.round(grossPay * 0.025);
    const pagibig = Math.round(grossPay * 0.03);
    const totalDeductions = sss + philhealth + pagibig;
    const netPay = grossPay - totalDeductions;

    // Capture payslip HTML BEFORE closing modal
    const payslipEl = document.getElementById('payslipContent');
    const payslipHTML = payslipEl ? payslipEl.innerHTML : null;

    const newEntry = {
        employeeId, employeeName: name,
        position: emp.role || emp.position || '',
        department: emp.department || '',
        dailyRate, presentDays, absentDays, leaveDays,
        grossPay, sss, philhealth, pagibig, totalDeductions, netPay,
        salary: netPay, paidAt: new Date().toISOString(),
    };

    // Upsert into monthly payroll record
    let payrollRecord = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    if (payrollRecord) {
        const entries = Array.isArray(payrollRecord.entries) ? payrollRecord.entries : [];
        const entryIdx = entries.findIndex(e => e.employeeId === employeeId);
        if (entryIdx !== -1) entries[entryIdx] = newEntry; else entries.push(newEntry);
        payrollRecord.entries = entries;
        payrollRecord.totalAmount = entries.reduce((s, e) => s + (e.netPay || 0), 0);
        payrollRecord.status = 'completed';
    } else {
        payrollRecord = {
            payrollId, period: monthLabel,
            processedBy: AppState.currentUser?.username || 'system',
            status: 'completed', totalAmount: netPay, entries: [newEntry],
        };
    }

    try {
        showLoading('Processing payment...');

        // Save payroll record
        await saveItem('payrolls', payrollRecord);
        const idx = (AppState.payrolls || []).findIndex(p => p.payrollId === payrollId);
        if (idx !== -1) AppState.payrolls[idx] = payrollRecord;
        else AppState.payrolls = [...(AppState.payrolls || []), payrollRecord];

        // Mark each attendance record as paid=true in DB
        for (const rec of empAtt) {
            rec.paid = true;
            await saveItem('employeeAttendance', rec);
        }

        hideLoading();
        closeModal();
        renderPayrollsTable();
        renderAttendanceTable();
        showMessage('Success', name + ' paid for ' + monthLabel + '. Gross pay reset to PHP 0.', 'success');

        // Print using captured HTML
        if (payslipHTML) {
            const pw = window.open('', '_blank', 'width=800,height=600');
            if (pw) {
                pw.document.write(`<!DOCTYPE html><html><head>
                    <title>Payslip - ${name} - ${monthLabel}</title>
                    <style>body{font-family:Arial,sans-serif;padding:20px;max-width:500px;margin:0 auto;}
                    @media print{body{padding:0;}button{display:none!important;}}@page{margin:1cm;}</style>
                    </head><body>${payslipHTML}</body></html>`);
                pw.document.close();
                setTimeout(() => { pw.focus(); pw.print(); }, 500);
            } else {
                showMessage('Print', 'Allow popups to print the payslip.', 'warning');
            }
        }
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Payment failed: ' + err.message, 'error');
    }
}

function printPayslip(employeeId) {
    const content = document.getElementById('payslipContent');
    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
        showMessage('Error', 'Please allow popups to print the payslip', 'warning');
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Payslip - Print</title>
            <style>
                body {
                    font-family: 'DM Sans', Arial, sans-serif;
                    padding: 20px;
                    max-width: 500px;
                    margin: 0 auto;
                }
                @media print {
                    body {
                        padding: 0;
                    }
                    button {
                        display: none !important;
                    }
                }
                @page {
                    margin: 1cm;
                }
            </style>
        </head>
        <body>
            ${content.innerHTML}
        </body>
        </html>
    `);
    printWindow.document.close();

    // Wait for content to load before printing
    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
    }, 500);
}

function confirmDeletePayroll(payrollId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can delete payroll records.', 'error'); return; }
    const p = (AppState.payrolls || []).find(x => x.payrollId === payrollId);
    if (!p) return;
    const modal = createModal('Delete Payroll', `
        <div style="padding:1rem;text-align:center;">
            <p style="font-size:1rem;color:#c62828;margin-bottom:0.5rem;">Delete payroll ${p.payrollId}?</p>
            <p style="color:var(--text-muted);margin-bottom:1rem;">Period: <strong>${p.period || '-'}</strong><br/>Total: <strong>PHP ${(p.totalAmount || 0).toFixed(2)}</strong></p>
            <div style="display:flex;gap:0.5rem;justify-content:center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding:0.6rem 1rem;">Cancel</button>
                <button class="btn btn-primary" onclick="deletePayrollConfirmed('${payrollId}')" style="padding:0.6rem 1rem;background:#c62828;color:white;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deletePayrollConfirmed(payrollId) {
    showLoading('Deleting payroll...');
    try {
        AppState.payrolls = (AppState.payrolls || []).filter(p => p.payrollId !== payrollId);
        await syncNow('payrolls');
        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Payroll deleted', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete payroll: ' + (err.message || err), 'error');
    }
}

function openCreatePayrollModal() {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can create payroll runs.', 'error'); return; }
    if (!AppState.employees || AppState.employees.length === 0) {
        showMessage('No Employees', 'Add employees before creating payroll runs', 'warning');
        return;
    }

    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const autoPayrollPeriod = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

    const activeEmployees = AppState.employees.filter(emp => emp.status === 'active' || !emp.status);

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'createPayrollModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:560px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.5rem 2rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;color:#1F2937;margin:0;">Create Payroll Run</h2>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div style="padding:1.75rem 2rem;background:white;display:flex;flex-direction:column;gap:1.1rem;">

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Payroll Period</label>
                        <input type="text" id="pay_period"
                               value="${autoPayrollPeriod}" readonly
                               style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;background:#F9F9F9;color:#6B7280;cursor:not-allowed;">
                    </div>
                    <div>
                        <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Processed By</label>
                        <input type="text" id="pay_processedBy"
                               value="${AppState.currentUser?.username || ''}"
                               style="width:100%;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;box-sizing:border-box;transition:all 0.2s;"
                               onfocus="this.style.borderColor='#10B981'" onblur="this.style.borderColor='#E8E4D9'">
                    </div>
                </div>

                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Add Employee <span style="color:#EF4444;">*</span></label>
                    <div style="display:flex;gap:0.5rem;">
                        <select id="pay_emp_select"
                                style="flex:1;padding:8px 12px;border:1.5px solid #E8E4D9;border-radius:8px;font-size:13.5px;font-family:inherit;outline:none;background:white;cursor:pointer;transition:all 0.2s;"
                                onfocus="this.style.borderColor='#10B981'" onblur="this.style.borderColor='#E8E4D9'">
                            <option value="">Select employee</option>
                            ${activeEmployees.map(emp => `<option value="${emp.employeeId}">${emp.employeeId} - ${emp.name} (PHP ${(emp.salary || 0).toLocaleString()})</option>`).join('')}
                        </select>
                        <button type="button" onclick="addEmployeeToPayroll()"
                                style="padding:8px 16px;background:#10B981;color:white;border:none;border-radius:8px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap;transition:all 0.2s;"
                                onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10B981'">
                            + Add
                        </button>
                    </div>
                </div>

                <div>
                    <label style="display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:5px;">Included Employees</label>
                    <div id="pay_emp_list"
                         style="border:1.5px solid #E8E4D9;padding:0.75rem;border-radius:8px;min-height:80px;max-height:200px;overflow-y:auto;background:#FAFAF9;">
                        <p style="color:#9CA3AF;text-align:center;font-size:13px;margin:0;">No employees added yet</p>
                    </div>
                </div>

                <div style="display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.5rem;">
                    <button onclick="closeModal()"
                            style="padding:9px 20px;border:1.5px solid #E8E4D9;background:white;color:#6B7280;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;transition:all 0.2s;"
                            onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#E8E4D9'">
                        Cancel
                    </button>
                    <button onclick="createPayroll()"
                            style="padding:9px 22px;background:#10B981;color:white;border:none;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:700;box-shadow:0 4px 12px rgba(16,185,129,0.3);transition:all 0.2s;"
                            onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10B981'">
                        Create Payroll
                    </button>
                </div>

            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);

    window.payrollSelectedEmployees = [];
    updatePayrollEmployeeList();
}

function addEmployeeToPayroll() {
    const select = document.getElementById('pay_emp_select');
    const selectedId = select?.value;

    if (!selectedId) {
        showMessage('Select Employee', 'Please select an employee from the dropdown', 'warning');
        return;
    }

    // Check if already selected
    if (window.payrollSelectedEmployees.includes(selectedId)) {
        showMessage('Already Selected', 'This employee is already in the payroll', 'warning');
        return;
    }

    window.payrollSelectedEmployees.push(selectedId);
    select.value = '';
    updatePayrollEmployeeList();
}

function removeEmployeeFromPayroll(employeeId) {
    window.payrollSelectedEmployees = window.payrollSelectedEmployees.filter(id => id !== employeeId);
    updatePayrollEmployeeList();
}

function updatePayrollEmployeeList() {
    const listDiv = document.getElementById('pay_emp_list');
    if (!listDiv) return;

    if (window.payrollSelectedEmployees.length === 0) {
        listDiv.innerHTML = '<p style="color:#999;text-align:center;">No employees selected yet</p>';
        return;
    }

    listDiv.innerHTML = window.payrollSelectedEmployees.map(eid => {
        const emp = AppState.employees.find(e => e.employeeId === eid);
        return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem;border-bottom:1px solid #ddd;">
                <span>${eid} - ${emp?.name} (PHP ${(emp?.salary || 0).toFixed(2)})</span>
                <button type="button" class="btn-sm" onclick="removeEmployeeFromPayroll('${eid}')" style="padding:0.25rem 0.5rem;background:#e74c3c;color:white;border:none;border-radius:3px;cursor:pointer;font-size:0.75rem;">Remove</button>
            </div>
        `;
    }).join('');
}

async function createPayroll() {
    showLoading('Creating payroll...');
    try {
        const period = document.getElementById('pay_period')?.value || '';
        const processedBy = document.getElementById('pay_processedBy')?.value || AppState.currentUser?.username || 'system';
        const selected = window.payrollSelectedEmployees || [];

        if (!period || selected.length === 0) {
            hideLoading();
            showMessage('Validation Error', 'Please select at least one employee', 'warning');
            return;
        }

        // Calculate entries with attendance-based deductions
        const entries = selected.map(eid => {
            const emp = AppState.employees.find(x => x.employeeId === eid);
            let baseSalary = emp?.salary || 0;

            // Count absences in this payroll period and deduct
            const periodMonth = period.split(' ')[0]; // e.g., "Jan"
            const periodYear = period.split(' ')[1]; // e.g., "2026"
            const absenceCount = (AppState.employeeAttendance || []).filter(att => {
                const [attMonth, attDay, attYear] = att.date.split('-').reverse();
                const monthNames = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
                const monthIndex = monthNames.indexOf(attMonth);
                const attMonthName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][monthIndex];
                return att.employeeId === eid && att.status === 'absent' && attMonthName === periodMonth && attYear === periodYear;
            }).length;

            // Deduct per absence (daily rate = monthly salary / 22 working days)
            const dailyRate = baseSalary / 22;
            const deduction = absenceCount * dailyRate;
            const finalSalary = baseSalary - deduction;

            return {
                employeeId: eid,
                name: emp?.name || '',
                salary: finalSalary,
                baseSalary: baseSalary,
                absences: absenceCount,
                deduction: deduction,
                status: 'pending'
            };
        });

        const total = entries.reduce((s, x) => s + (x.salary || 0), 0);

        const payroll = {
            payrollId: `PAY-${Date.now()}`,
            period: period,
            entries: entries,
            totalAmount: total,
            processedBy: processedBy,
            status: 'pending',
            createdDate: new Date().toLocaleDateString()
        };

        AppState.payrolls.push(payroll);
        await saveItem('payrolls', payroll);
        window.payrollSelectedEmployees = [];
        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Payroll ' + payroll.payrollId + ' created successfully!', 'success');
    } catch (error) {
        hideLoading();
        console.error('Error creating payroll:', error);
        showMessage('Error', 'Failed to create payroll: ' + error.message, 'error');
    }
}

function viewPayroll(payrollId) {
    const p = AppState.payrolls.find(x => x.payrollId === payrollId);
    if (!p) return;

    const statusColors = { paid: { bg: '#D1FAE5', color: '#065F46' }, pending: { bg: '#FEF3C7', color: '#92400E' } };
    const sc = statusColors[p.status] || { bg: '#F3F4F6', color: '#374151' };

    const rows = (p.entries || []).map(en => `
        <tr style="border-bottom:1px solid #F5F0EA;">
            <td style="padding:10px 12px;font-size:13px;color:#374151;">${en.employeeId}</td>
            <td style="padding:10px 12px;font-size:13px;font-weight:600;color:#1F2937;">${en.name}</td>
            <td style="padding:10px 12px;font-size:13px;color:#374151;">PHP ${(en.baseSalary || en.salary || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            <td style="padding:10px 12px;font-size:13px;text-align:center;color:#EF4444;">${en.absences || 0}</td>
            <td style="padding:10px 12px;font-size:13px;color:#EF4444;">PHP ${(en.deduction || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            <td style="padding:10px 12px;font-size:13px;font-weight:700;color:#065F46;">PHP ${(en.salary || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            <td style="padding:10px 12px;">
                <span style="background:${sc.bg};color:${sc.color};padding:3px 10px;border-radius:20px;font-size:11.5px;font-weight:600;">${en.status || p.status}</span>
            </td>
        </tr>`).join('');

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'viewPayrollModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:680px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.5rem 2rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <div>
                    <h2 style="font-size:18px;font-weight:700;color:#1F2937;margin:0;">Payroll ${p.payrollId}</h2>
                    <div style="font-size:12.5px;color:#9CA3AF;margin-top:3px;">Period: ${p.period} &nbsp;-&nbsp; Processed by: ${p.processedBy || '-'}</div>
                </div>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div style="padding:1.5rem 2rem;background:white;display:flex;flex-direction:column;gap:1.25rem;">

                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;">
                    <div style="background:#F9F7F2;border-radius:10px;padding:1rem 1.25rem;">
                        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:#90a4a8;">Employees</div>
                        <div style="font-size:1.6rem;font-weight:700;color:#1F2937;margin-top:4px;">${(p.entries || []).length}</div>
                    </div>
                    <div style="background:#F9F7F2;border-radius:10px;padding:1rem 1.25rem;">
                        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:#90a4a8;">Total Payout</div>
                        <div style="font-size:1.4rem;font-weight:700;color:#065F46;margin-top:4px;">PHP ${(p.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div style="background:#F9F7F2;border-radius:10px;padding:1rem 1.25rem;">
                        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:#90a4a8;">Status</div>
                        <div style="margin-top:6px;"><span style="background:${sc.bg};color:${sc.color};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;">${p.status}</span></div>
                    </div>
                </div>

                <div style="overflow-x:auto;border-radius:10px;border:1px solid #F0EBE3;">
                    <table style="width:100%;border-collapse:collapse;font-size:0.875rem;">
                        <thead style="background:linear-gradient(to right,#faf7f0,#f5f0e8);">
                            <tr>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Emp ID</th>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Name</th>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Base Salary</th>
                                <th style="padding:10px 12px;text-align:center;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Absences</th>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Deduction</th>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Final Salary</th>
                                <th style="padding:10px 12px;text-align:left;color:#576f72;font-weight:700;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;border-bottom:1.5px solid #EAE0D0;">Status</th>
                            </tr>
                        </thead>
                        <tbody>${rows || '<tr><td colspan="7" style="padding:2rem;text-align:center;color:#9CA3AF;">No entries</td></tr>'}</tbody>
                    </table>
                </div>

                <div style="display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.25rem;">
                    <button onclick="closeModal()"
                            style="padding:9px 20px;border:1.5px solid #E8E4D9;background:white;color:#6B7280;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;transition:all 0.2s;"
                            onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#E8E4D9'">
                        Close
                    </button>
                    ${p.status !== 'paid' ? `
                    <button onclick="confirmProcessPayroll('${p.payrollId}')"
                            style="padding:9px 22px;background:#10B981;color:white;border:none;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:700;box-shadow:0 4px 12px rgba(16,185,129,0.3);transition:all 0.2s;"
                            onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10B981'">
                        Process Payment
                    </button>` : ''}
                </div>

            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

function confirmProcessPayroll(payrollId) {
    const p = AppState.payrolls.find(x => x.payrollId === payrollId);
    if (!p) return;

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'confirmPayrollModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:420px;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.15);">
            <div style="background:white;padding:1.5rem 2rem;border-bottom:1px solid #F0EBE3;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;color:#1F2937;margin:0;">Confirm Payment</h2>
                <button onclick="closeModal()" style="background:none;border:none;font-size:22px;color:#9CA3AF;cursor:pointer;line-height:1;padding:0;">&times;</button>
            </div>
            <div style="padding:1.75rem 2rem;background:white;display:flex;flex-direction:column;gap:1rem;">
                <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:1.25rem;">
                    <div style="font-size:13px;color:#374151;margin-bottom:6px;">Payroll Run: <strong>${payrollId}</strong></div>
                    <div style="font-size:13px;color:#374151;margin-bottom:6px;">Employees: <strong>${(p.entries || []).length}</strong></div>
                    <div style="font-size:13px;color:#374151;">Total Payout: <strong style="color:#065F46;">PHP ${(p.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></div>
                </div>
                <p style="font-size:13.5px;color:#6B7280;margin:0;">This will mark the payroll run as <strong>paid</strong> and cannot be undone.</p>
                <div style="display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.25rem;">
                    <button onclick="closeModal()"
                            style="padding:9px 20px;border:1.5px solid #E8E4D9;background:white;color:#6B7280;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:600;transition:all 0.2s;"
                            onmouseover="this.style.borderColor='#9CA3AF'" onmouseout="this.style.borderColor='#E8E4D9'">
                        Cancel
                    </button>
                    <button onclick="processPayrollConfirmed('${payrollId}')"
                            style="padding:9px 22px;background:#10B981;color:white;border:none;border-radius:8px;cursor:pointer;font-size:13.5px;font-weight:700;box-shadow:0 4px 12px rgba(16,185,129,0.3);transition:all 0.2s;"
                            onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10B981'">
                        Confirm & Process
                    </button>
                </div>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

async function processPayrollConfirmed(payrollId) {
    showLoading('Processing payroll...');
    try {
        const p = AppState.payrolls.find(x => x.payrollId === payrollId);
        if (!p) return;
        p.status = 'paid';
        p.paidDate = new Date().toLocaleDateString();
        p.entries.forEach(e => e.status = 'paid');
        await saveItem('payrolls', p);
        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Payroll processed and marked as paid', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to process payroll: ' + error.message, 'error');
    }
}

async function processPayroll(payrollId) {
    confirmProcessPayroll(payrollId);
}

function payrollPeso(value) {
    return `\u20B1${Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function payrollFormatDateRange(from, to) {
    if (!from || !to) return '\u2014';
    const fromDate = new Date(from);
    const toDate = new Date(to);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) return `${from} - ${to}`;
    return `${fromDate.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })} - ${toDate.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

function payrollGetFilteredEmployees() {
    const activeEmployees = (AppState.employees || []).filter(emp => {
        const status = String(emp.status || '').toLowerCase();
        return status !== 'terminated' && status !== 'inactive';
    });
    const selectedEmployeeId = document.getElementById('payrollEmployeeFilter')?.value || 'all';
    if (selectedEmployeeId === 'all') return activeEmployees;
    return activeEmployees.filter(emp => String(emp.employeeId || emp.id || '') === String(selectedEmployeeId));
}

function payrollGetAttendanceBetween(employeeId, periodFrom, periodTo) {
    const from = new Date(`${periodFrom}T00:00:00`);
    const to = new Date(`${periodTo}T23:59:59`);
    return (AppState.employeeAttendance || []).filter(record => {
        const recordDate = new Date(`${record.date}T00:00:00`);
        return String(record.employeeId || '') === String(employeeId) &&
            !Number.isNaN(recordDate.getTime()) &&
            recordDate >= from &&
            recordDate <= to;
    });
}

function payrollComputeEmployeeEntry(employee, periodFrom, periodTo) {
    const employeeId = employee.employeeId || employee.id || '';
    const attendance = payrollGetAttendanceBetween(employeeId, periodFrom, periodTo);
    const normalizedAttendance = attendance.map(a => ({
        ...a,
        normalizedStatus: String(a.status || '').trim().toLowerCase()
    }));
    const presentDays = normalizedAttendance.filter(a => a.normalizedStatus === 'present').length;
    const lateDays = normalizedAttendance.filter(a => a.normalizedStatus === 'late').length;
    const halfDays = normalizedAttendance.filter(a => a.normalizedStatus === 'half-day' || a.normalizedStatus === 'half day').length;
    const leaveDays = normalizedAttendance.filter(a => a.normalizedStatus === 'leave' || a.normalizedStatus === 'sick leave').length;
    const paidDays = presentDays + lateDays + (halfDays * 0.5);
    const overtimeHours = normalizedAttendance.reduce((sum, a) => {
        if (['present', 'late', 'half-day', 'half day'].includes(a.normalizedStatus)) {
            return sum + (parseFloat(a.overtimeHours) || 0);
        }
        return sum;
    }, 0);
    const rate = parseFloat(employee.salary || 0) || 0;
    const basicPay = paidDays * rate;
    const lateDeduct = lateDays * (rate * 0.1);
    const otPay = overtimeHours * ((rate / 8) * 1.25);
    const allowance = parseFloat(employee.allowance || 0) || 0;
    const grossPay = basicPay + otPay + allowance;
    const govt = grossPay * 0.1;
    const totalDeductions = lateDeduct + govt;
    const netPay = Math.max(0, grossPay - totalDeductions);

    return {
        employeeId,
        name: employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown',
        position: employee.position || employee.role || 'Staff',
        daysWorked: paidDays,
        rate,
        basicPay,
        lateDeduct,
        otPay,
        allowance,
        govt,
        grossPay,
        netPay,
        overtimeHours,
        lateDays,
        presentDays,
        halfDays,
        leaveDays,
        status: 'ready'
    };
}

function payrollBuildPreviewData() {
    const periodFrom = document.getElementById('payrollPeriodFrom')?.value || '';
    const periodTo = document.getElementById('payrollPeriodTo')?.value || '';
    const employeeFilter = document.getElementById('payrollEmployeeFilter')?.value || 'all';

    if (!periodFrom || !periodTo) throw new Error('Please select both payroll dates.');
    if (periodFrom > periodTo) throw new Error('Period From cannot be later than Period To.');

    const employees = payrollGetFilteredEmployees();
    if (!employees.length) throw new Error('No employees matched the selected payroll filter.');

    const entries = employees.map(emp => payrollComputeEmployeeEntry(emp, periodFrom, periodTo));
    const totals = entries.reduce((acc, entry) => {
        acc.gross += entry.grossPay;
        acc.net += entry.netPay;
        acc.late += entry.lateDeduct;
        acc.govt += entry.govt;
        return acc;
    }, { gross: 0, net: 0, late: 0, govt: 0 });

    return {
        payrollId: `PAY-${Date.now()}`,
        periodFrom,
        periodTo,
        period: payrollFormatDateRange(periodFrom, periodTo),
        employeeFilter,
        scopeLabel: employeeFilter === 'all' ? 'All Employees' : (entries[0]?.name || 'Selected Employee'),
        entries,
        totals,
        createdAt: new Date().toISOString(),
        processedBy: AppState.currentUser?.username || 'system',
        status: 'draft'
    };
}
function payrollFindExistingMatches(preview) {
    const targetEmployees = new Set((preview.entries || []).map(entry => String(entry.employeeId || entry.id || '')).filter(Boolean));
    const previewFrom = new Date(`${preview.periodFrom}T00:00:00`);
    const previewTo = new Date(`${preview.periodTo}T23:59:59`);

    return (AppState.payrolls || []).filter(payroll => {
        const payrollFrom = new Date(`${payroll.periodFrom}T00:00:00`);
        const payrollTo = new Date(`${payroll.periodTo}T23:59:59`);
        if (Number.isNaN(previewFrom.getTime()) || Number.isNaN(previewTo.getTime()) || Number.isNaN(payrollFrom.getTime()) || Number.isNaN(payrollTo.getTime())) return false;

        const overlaps = previewFrom <= payrollTo && payrollFrom <= previewTo;
        if (!overlaps) return false;

        const payrollEmployees = new Set((payroll.entries || []).map(entry => String(entry.employeeId || entry.id || '')).filter(Boolean));
        for (const employeeId of targetEmployees) {
            if (payrollEmployees.has(employeeId)) return true;
        }
        return false;
    });
}

function renderPayrollFilterOptions() {
    const select = document.getElementById('payrollEmployeeFilter');
    if (!select) return;
    const activeEmployees = (AppState.employees || []).filter(emp => {
        const status = String(emp.status || '').toLowerCase();
        return status !== 'terminated' && status !== 'inactive';
    });
    const current = select.value || 'all';
    select.innerHTML = ['<option value="all">All Employees</option>']
        .concat(activeEmployees.map(emp => `<option value="${emp.employeeId || emp.id}">${emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`.trim()} - ${emp.position || emp.role || 'Staff'}</option>`))
        .join('');
    select.value = activeEmployees.some(emp => String(emp.employeeId || emp.id) === String(current)) || current === 'all' ? current : 'all';
}

function initializePayrollGeneratorForm() {
    const fromEl = document.getElementById('payrollPeriodFrom');
    const toEl = document.getElementById('payrollPeriodTo');
    if (fromEl && !fromEl.value) {
        const today = new Date();
        const isoDate = today.toISOString().split('T')[0];
        fromEl.value = isoDate;
    }
    if (toEl && !toEl.value) {
        const today = new Date();
        const isoDate = today.toISOString().split('T')[0];
        toEl.value = isoDate;
    }
    renderPayrollFilterOptions();
}

function renderPayrollPreviewModal(preview) {
    const existingMatches = payrollFindExistingMatches(preview);
    const alreadyExists = existingMatches.length;
    const duplicateNames = [...new Set(existingMatches.flatMap(payroll => (payroll.entries || []).map(entry => entry.name)).filter(Boolean))];
    const hasDuplicates = alreadyExists > 0;
    const rows = preview.entries.map(entry => `
        <tr style="border-bottom:1px solid #EEF2F7;">
            <td style="padding:10px 12px;font-weight:700;color:#1F2937;">${entry.name}</td>
            <td style="padding:10px 12px;color:#475569;">${entry.position}</td>
            <td style="padding:10px 12px;text-align:center;color:#475569;">${entry.daysWorked}</td>
            <td style="padding:10px 12px;text-align:right;color:#475569;">${payrollPeso(entry.rate)}</td>
            <td style="padding:10px 12px;text-align:right;color:#1E3A8A;font-weight:700;">${payrollPeso(entry.basicPay)}</td>
            <td style="padding:10px 12px;text-align:right;color:#DC2626;font-weight:700;">${payrollPeso(entry.lateDeduct)}</td>
            <td style="padding:10px 12px;text-align:right;color:#2563EB;font-weight:700;">${payrollPeso(entry.otPay)}</td>
            <td style="padding:10px 12px;text-align:right;color:#475569;">${payrollPeso(entry.allowance)}</td>
            <td style="padding:10px 12px;text-align:right;color:#D97706;font-weight:700;">${payrollPeso(entry.govt)}</td>
            <td style="padding:10px 12px;text-align:right;color:#1E3A8A;font-weight:800;">${payrollPeso(entry.grossPay)}</td>
            <td style="padding:10px 12px;text-align:right;color:#16A34A;font-weight:800;">${payrollPeso(entry.netPay)}</td>
        </tr>
    `).join('');

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'payrollPreviewModal';
    modal.dataset.preview = JSON.stringify(preview);
    modal.innerHTML = `
        <div class="modal-content" style="max-width:1100px;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(15,23,42,0.22);max-height:min(86vh,920px);display:flex;flex-direction:column;">
            <div style="background:white;padding:1.4rem 1.75rem;border-bottom:1px solid #EEF2F7;display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                    <h2 style="font-size:20px;font-weight:800;color:#1F2937;margin:0;">Generate Payroll</h2>
                    <p style="margin:5px 0 0;font-size:13px;color:#94A3B8;">Review the payroll run before saving it to your payroll records.</p>
                </div>
                <button onclick="closeModal()" style="background:#F1F5F9;border:none;width:28px;height:28px;border-radius:8px;font-size:16px;color:#94A3B8;cursor:pointer;">&times;</button>
            </div>
            <div style="padding:1.5rem 1.75rem;background:white;flex:1 1 auto;min-height:0;overflow-y:auto;">
                <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:1rem 1.25rem;margin-bottom:1rem;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;">
                    <div><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Period From</div><div style="margin-top:6px;font-size:14px;font-weight:700;color:#1F2937;">${preview.periodFrom}</div></div>
                    <div><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Period To</div><div style="margin-top:6px;font-size:14px;font-weight:700;color:#1F2937;">${preview.periodTo}</div></div>
                    <div><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Employees</div><div style="margin-top:6px;font-size:14px;font-weight:700;color:#1F2937;">${preview.scopeLabel}</div></div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-bottom:1rem;">
                    <div style="background:white;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Will Generate</div><div style="margin-top:8px;font-size:1.9rem;font-weight:800;color:#1E3A8A;">${preview.entries.length}</div></div>
                    <div style="background:white;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Already Exists</div><div style="margin-top:8px;font-size:1.9rem;font-weight:800;color:#D97706;">${alreadyExists}</div></div>
                    <div style="background:white;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Gross Pay</div><div style="margin-top:8px;font-size:1.9rem;font-weight:800;color:#1E3A8A;">${payrollPeso(preview.totals.gross)}</div></div>
                    <div style="background:white;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Net Pay</div><div style="margin-top:8px;font-size:1.9rem;font-weight:800;color:#16A34A;">${payrollPeso(preview.totals.net)}</div></div>
                    <div style="background:white;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Late Deduct</div><div style="margin-top:8px;font-size:1.9rem;font-weight:800;color:#DC2626;">${payrollPeso(preview.totals.late)}</div></div>
                </div>
                ${hasDuplicates ? `<div style="margin-bottom:1rem;padding:14px 16px;border:1px solid #FCD34D;border-radius:14px;background:#FFFBEB;color:#92400E;"><div style="font-size:13px;font-weight:800;margin-bottom:6px;">Payroll already exists for some selected employees</div><div style="font-size:13px;line-height:1.6;">${duplicateNames.join(', ')} already has payroll within the selected date range. Delete the existing payroll first or change the payroll dates before generating again.</div></div>` : ''}
                <div style="font-size:12px;color:#94A3B8;margin-bottom:10px;">Review the full payroll computation below. Once generated, this payroll will appear in the payroll records table as a draft run.</div>
                <div style="border:1px solid #E2E8F0;border-radius:14px;overflow:auto;">
                    <table style="width:100%;border-collapse:collapse;min-width:980px;font-size:13px;">
                        <thead style="background:#F8FAFC;">
                            <tr>
                                <th style="padding:10px 12px;text-align:left;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Employee</th>
                                <th style="padding:10px 12px;text-align:left;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Position</th>
                                <th style="padding:10px 12px;text-align:center;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Days</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Rate</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Basic</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Late</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">OT</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Allowance</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Gov't</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Gross</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;letter-spacing:1px;">Net</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
            <div style="padding:1rem 1.75rem;border-top:1px solid #EEF2F7;background:white;display:flex;justify-content:flex-end;gap:10px;">
                <button onclick="closeModal()" style="padding:10px 20px;border:1px solid #CBD5E1;background:white;color:#475569;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;">Cancel</button>
                <button onclick="createPayrollFromCurrentPreview()" ${hasDuplicates ? 'disabled' : ''} style="padding:10px 20px;border:none;${hasDuplicates ? 'background:#CBD5E1;color:#64748B;cursor:not-allowed;' : 'background:linear-gradient(135deg,#1D4ED8,#1E3A8A);color:white;cursor:pointer;'}border-radius:10px;font-size:14px;font-weight:700;">Generate Payroll</button>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}

function openCreatePayrollModal() {
    try {
        if (!isAdminUser()) throw new Error('Only administrators can generate payroll.');
        renderPayrollPreviewModal(payrollBuildPreviewData());
    } catch (error) {
        showMessage('Payroll', error.message, 'warning');
    }
}
async function createPayrollFromCurrentPreview() {
    const modal = document.getElementById('payrollPreviewModal');
    if (!modal?.dataset.preview) return;
    const preview = JSON.parse(modal.dataset.preview);
    showLoading('Generating payroll...');
    try {
        const existingMatches = payrollFindExistingMatches(preview);
        if (existingMatches.length) {
            const duplicateNames = [...new Set(existingMatches.flatMap(payroll => (payroll.entries || []).map(entry => entry.name)).filter(Boolean))];
            throw new Error('Payroll already exists for: ' + duplicateNames.join(', ') + '. One or more selected dates overlap an existing payroll for these employees.');
        }

        const payrollsToSave = [{
            ...preview,
            totalAmount: preview.totals?.net || 0,
            entries: (preview.entries || []).map(entry => ({ ...entry, status: 'draft' })),
            createdAt: new Date().toISOString(),
            createdDate: new Date().toLocaleDateString(),
            processedBy: preview.processedBy || AppState.currentUser?.username || 'system',
            status: 'draft',
            finalizedAt: null
        }];

        for (const payroll of payrollsToSave) {
            AppState.payrolls = [...(AppState.payrolls || []), payroll];
            await saveItem('payrolls', payroll);
        }

        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', String(preview.employeeFilter || 'all') === 'all'
            ? `${payrollsToSave.length} payroll records generated successfully.`
            : `Payroll ${payrollsToSave[0].payrollId} generated successfully.`, 'success');
    } catch (error) {
        hideLoading();
        showMessage(error.message.includes('Payroll already exists for:') ? 'Payroll Warning' : 'Error', error.message.includes('Payroll already exists for:') ? error.message : 'Failed to generate payroll: ' + error.message, error.message.includes('Payroll already exists for:') ? 'warning' : 'error');
    }
}
function renderPayrollRunDetailModal(payrollId) {
    const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    if (!payroll) return;
    const isSinglePayroll = (payroll.entries || []).length === 1;
    const rows = (payroll.entries || []).map(entry => `
        <tr style="border-bottom:1px solid #EEF2F7;">
            <td style="padding:10px 12px;font-weight:700;color:#1F2937;">${entry.name}</td>
            <td style="padding:10px 12px;color:#475569;">${entry.position || 'Staff'}</td>
            <td style="padding:10px 12px;text-align:center;color:#475569;">${entry.daysWorked || 0}</td>
            <td style="padding:10px 12px;text-align:right;color:#1E3A8A;font-weight:700;">${payrollPeso(entry.grossPay)}</td>
            <td style="padding:10px 12px;text-align:right;color:#16A34A;font-weight:700;">${payrollPeso(entry.netPay)}</td>
            ${isSinglePayroll ? `<td style="padding:10px 12px;text-align:center;"><button onclick="printPayrollEntryPayslip('${payrollId}','${entry.employeeId}')" style="padding:6px 10px;border:1px solid #CBD5E1;background:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Print Payslip</button></td>` : ''}
        </tr>
    `).join('');
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'viewPayrollModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:900px;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(15,23,42,0.22);max-height:min(88vh,920px);display:flex;flex-direction:column;">
            <div style="background:white;padding:1.35rem 1.75rem;border-bottom:1px solid #EEF2F7;display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                    <h2 style="font-size:20px;font-weight:800;color:#1F2937;margin:0;">${payrollDisplayId(payroll.payrollId)}</h2>
                    <p style="margin:5px 0 0;font-size:13px;color:#94A3B8;">${payroll.period || payrollFormatDateRange(payroll.periodFrom, payroll.periodTo)} &middot; ${payroll.scopeLabel || 'Payroll Run'}</p>
                </div>
                <button onclick="closeModal()" style="background:#F1F5F9;border:none;width:28px;height:28px;border-radius:8px;font-size:16px;color:#94A3B8;cursor:pointer;">&times;</button>
            </div>
            <div class="modal-body" style="padding:1.5rem 1.75rem;background:white;flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;overflow-x:hidden;">
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:1rem;">
                    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Employees</div><div style="margin-top:8px;font-size:1.8rem;font-weight:800;color:#1E3A8A;">${(payroll.entries || []).length}</div></div>
                    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Gross Pay</div><div style="margin-top:8px;font-size:1.8rem;font-weight:800;color:#1E3A8A;">${payrollPeso(payroll.totals?.gross || 0)}</div></div>
                    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:1rem;"><div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Net Pay</div><div style="margin-top:8px;font-size:1.8rem;font-weight:800;color:#16A34A;">${payrollPeso(payroll.totals?.net || payroll.totalAmount || 0)}</div></div>
                </div>
                <div style="border:1px solid #E2E8F0;border-radius:14px;overflow:auto;max-height:calc(88vh - 280px);">
                    <table style="width:100%;border-collapse:collapse;font-size:13px;">
                        <thead style="background:#F8FAFC;">
                            <tr>
                                <th style="padding:10px 12px;text-align:left;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Employee</th>
                                <th style="padding:10px 12px;text-align:left;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Position</th>
                                <th style="padding:10px 12px;text-align:center;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Days</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Gross</th>
                                <th style="padding:10px 12px;text-align:right;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Net</th>
                                ${isSinglePayroll ? '<th style="padding:10px 12px;text-align:center;color:#94A3B8;font-size:10.5px;text-transform:uppercase;">Payslip</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    const mc = document.getElementById('modalContainer');
    mc.innerHTML = '';
    mc.appendChild(modal);
}
function viewPayroll(payrollId) {
    renderPayrollRunDetailModal(payrollId);
}

function payrollDisplayId(payrollId = '') {
    return String(payrollId || '').replace(/-EMP[a-z0-9_-]+$/i, '');
}

function printPayrollEntryPayslip(payrollId, employeeId) {
    const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    const entry = payroll?.entries?.find(e => String(e.employeeId) === String(employeeId));
    if (!payroll || !entry) return;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
        showMessage('Print', 'Please allow popups to print the payslip.', 'warning');
        return;
    }
    win.document.write(`<!doctype html><html><head><title>Payslip ${entry.name}</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#1f2937}.card{border:1px solid #e5e7eb;border-radius:12px;padding:18px;margin-bottom:16px}h1{margin:0 0 8px}table{width:100%;border-collapse:collapse}td{padding:8px 0;border-bottom:1px solid #eef2f7}.total{font-size:24px;font-weight:800;color:#16a34a}</style></head><body><div class="card"><h1>GoldenThreads Payslip</h1><div>${payroll.period || payrollFormatDateRange(payroll.periodFrom, payroll.periodTo)}</div><div>${entry.name} - ${entry.position || 'Staff'}</div></div><div class="card"><table><tr><td>Days Worked</td><td style="text-align:right">${entry.daysWorked || 0}</td></tr><tr><td>Daily Rate</td><td style="text-align:right">${payrollPeso(entry.rate)}</td></tr><tr><td>Basic Pay</td><td style="text-align:right">${payrollPeso(entry.basicPay)}</td></tr><tr><td>Late Deduction</td><td style="text-align:right;color:#dc2626">${payrollPeso(entry.lateDeduct)}</td></tr><tr><td>OT Pay</td><td style="text-align:right">${payrollPeso(entry.otPay)}</td></tr><tr><td>Allowance</td><td style="text-align:right">${payrollPeso(entry.allowance)}</td></tr><tr><td>Gov't Contributions</td><td style="text-align:right">${payrollPeso(entry.govt)}</td></tr></table></div><div class="card"><div>Net Pay</div><div class="total">${payrollPeso(entry.netPay)}</div></div><script>window.print();setTimeout(()=>window.close(),200);</script></body></html>`);
    win.document.close();
}

function printPayrollPayslips(payrollId) {
    const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    if (!payroll) return;
    payroll.entries.forEach(entry => printPayrollEntryPayslip(payrollId, entry.employeeId));
}

function confirmDeletePayroll(payrollId) {
    const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    if (!payroll) return;
    const modal = createModal('Delete Payroll', `
        <div style="padding:1rem 0.5rem;text-align:center;">
            <p style="font-size:15px;color:#DC2626;font-weight:700;margin-bottom:8px;">Delete payroll ${payrollDisplayId(payroll.payrollId)}?</p>
            <p style="color:#64748B;margin-bottom:1rem;">This draft payroll can be generated again later using the same period and employee selection.</p>
            <div style="display:flex;justify-content:center;gap:10px;">
                <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="deletePayrollConfirmed('${payrollId}')" style="background:#DC2626;color:white;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deletePayrollConfirmed(payrollId) {
    showLoading('Deleting payroll...');
    try {
        await deleteItem('payrolls', 'payroll_id', payrollId);
        AppState.payrolls = (AppState.payrolls || []).filter(payroll => payroll.payrollId !== payrollId);
        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Payroll deleted.', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to delete payroll: ' + error.message, 'error');
    }
}

function confirmProcessPayroll(payrollId) {
    const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
    if (!payroll) return;
    const modal = createModal('Finalize Payroll', `
        <div style="padding:1rem 0.5rem;">
            <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:1rem;margin-bottom:1rem;">
                <div style="font-size:13px;color:#475569;margin-bottom:6px;">Payroll Run: <strong>${payrollDisplayId(payroll.payrollId)}</strong></div>
                <div style="font-size:13px;color:#475569;margin-bottom:6px;">Coverage: <strong>${payroll.scopeLabel || payroll.period || '-'}</strong></div>
                <div style="font-size:13px;color:#475569;">Net Pay: <strong style="color:#16A34A;">${payrollPeso(payroll.totals?.net || payroll.totalAmount || 0)}</strong></div>
            </div>
            <p style="font-size:13.5px;color:#64748B;margin:0 0 1rem;">Once finalized, this payroll run moves to Payroll Logs / History and is no longer editable.</p>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
                <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="processPayrollConfirmed('${payrollId}')" style="background:#16A34A;color:white;">Finalize Payroll</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function processPayrollConfirmed(payrollId) {
    showLoading('Finalizing payroll...');
    try {
        const payroll = (AppState.payrolls || []).find(p => p.payrollId === payrollId);
        if (!payroll) throw new Error('Payroll run not found.');
        payroll.status = 'finalized';
        payroll.finalizedAt = new Date().toISOString();
        payroll.entries = (payroll.entries || []).map(entry => ({ ...entry, status: 'finalized' }));
        await saveItem('payrolls', payroll);
        hideLoading();
        closeModal();
        renderPayrollsTable();
        updatePayrollStats();
        showMessage('Success', 'Payroll finalized and moved to history.', 'success');
    } catch (error) {
        hideLoading();
        showMessage('Error', 'Failed to finalize payroll: ' + error.message, 'error');
    }
}

function renderPayrollsTable() {
    initializePayrollGeneratorForm();

    const draftBody = document.getElementById('monthlyPayrollBody');
    const historyBody = document.getElementById('payrollHistoryBody');
    if (!draftBody || !historyBody) return;

    const payrolls = (AppState.payrolls || []).slice().sort((a, b) => new Date(b.createdAt || b.createdDate || 0) - new Date(a.createdAt || a.createdDate || 0));
    const drafts = payrolls.filter(payroll => String(payroll.status || '').toLowerCase() !== 'finalized');
    const history = payrolls.filter(payroll => String(payroll.status || '').toLowerCase() === 'finalized');

    const grossTotal = payrolls.reduce((sum, payroll) => sum + (payroll.totals?.gross || 0), 0);
    const netTotal = payrolls.reduce((sum, payroll) => sum + (payroll.totals?.net || payroll.totalAmount || 0), 0);
    const lateTotal = payrolls.reduce((sum, payroll) => sum + (payroll.totals?.late || 0), 0);
    const employeesPaid = history.reduce((sum, payroll) => sum + ((payroll.entries || []).length), 0);

    const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    setText('payrollStatGross', payrollPeso(grossTotal));
    setText('payrollStatNet', payrollPeso(netTotal));
    setText('payrollStatLate', payrollPeso(lateTotal));
    setText('payrollStatFinalizedCount', String(employeesPaid));

    draftBody.innerHTML = drafts.length ? drafts.map((payroll, index) => `
        <tr style="border-bottom:1px solid #EEF2F7;">
            <td style="padding:12px 16px;color:#64748B;">${index + 1}</td>
            <td style="padding:12px 16px;font-weight:800;color:#1F2937;">${payrollDisplayId(payroll.payrollId)}</td>
            <td style="padding:12px 16px;color:#475569;">${payroll.period || payrollFormatDateRange(payroll.periodFrom, payroll.periodTo)}</td>
            <td style="padding:12px 16px;color:#475569;font-weight:700;">${(payroll.entries || []).length === 1 ? ((payroll.entries || [])[0]?.name || payroll.scopeLabel || 'Employee') : `${(payroll.entries || []).length} Employees`}</td>
            <td style="padding:12px 16px;text-align:right;color:#1E3A8A;font-weight:800;">${payrollPeso(payroll.totals?.gross || 0)}</td>
            <td style="padding:12px 16px;text-align:right;color:#16A34A;font-weight:800;">${payrollPeso(payroll.totals?.net || payroll.totalAmount || 0)}</td>
            <td style="padding:12px 16px;text-align:center;"><span style="background:#FEF3C7;color:#92400E;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;">Draft</span></td>
            <td style="padding:12px 16px;text-align:center;"><div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;"><button onclick="viewPayroll('${payroll.payrollId}')" style="padding:6px 10px;border:1px solid #CBD5E1;background:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">View</button>${(payroll.entries || []).length === 1 ? `<button onclick="printPayrollPayslips('${payroll.payrollId}')" style="padding:6px 10px;border:1px solid #CBD5E1;background:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Print Payslip</button>` : ''}<button onclick="confirmProcessPayroll('${payroll.payrollId}')" style="padding:6px 10px;border:none;background:#16A34A;color:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Finalize</button><button onclick="confirmDeletePayroll('${payroll.payrollId}')" style="padding:6px 10px;border:none;background:#DC2626;color:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Delete</button></div></td>
        </tr>
    `).join('') : '<tr><td colspan="8" style="padding:2.5rem;text-align:center;color:#9CA3AF;">No payroll records yet. Generate a payroll above.</td></tr>';

    historyBody.innerHTML = history.length ? history.map((payroll, index) => `
        <tr style="border-bottom:1px solid #EEF2F7;">
            <td style="padding:12px 16px;color:#64748B;">${index + 1}</td>
            <td style="padding:12px 16px;font-weight:800;color:#1F2937;">${payrollDisplayId(payroll.payrollId)}</td>
            <td style="padding:12px 16px;color:#475569;">${payroll.period || payrollFormatDateRange(payroll.periodFrom, payroll.periodTo)}</td>
            <td style="padding:12px 16px;color:#475569;font-weight:700;">${(payroll.entries || []).length === 1 ? ((payroll.entries || [])[0]?.name || payroll.scopeLabel || 'Employee') : `${(payroll.entries || []).length} Employees`}</td>
            <td style="padding:12px 16px;text-align:right;color:#16A34A;font-weight:800;">${payrollPeso(payroll.totals?.net || payroll.totalAmount || 0)}</td>
            <td style="padding:12px 16px;color:#475569;">${(payroll.finalizedAt || payroll.updatedAt) ? new Date(payroll.finalizedAt || payroll.updatedAt).toLocaleString('en-PH') : '\u2014'}</td>
            <td style="padding:12px 16px;text-align:center;"><div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;"><button onclick="viewPayroll('${payroll.payrollId}')" style="padding:6px 10px;border:1px solid #CBD5E1;background:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">View</button>${(payroll.entries || []).length === 1 ? `<button onclick="printPayrollPayslips('${payroll.payrollId}')" style="padding:6px 10px;border:1px solid #CBD5E1;background:white;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Print Payslip</button>` : ''}</div></td>
        </tr>
    `).join('') : '<tr><td colspan="7" style="padding:2.5rem;text-align:center;color:#9CA3AF;">No finalized payroll history yet.</td></tr>';
}

function updatePayrollStats() {
    // Legacy dashboard elements
    const empCountEl = document.getElementById('dashEmployeeCount');
    const payrollCountEl = document.getElementById('dashPayrollCount');
    if (empCountEl) empCountEl.textContent = AppState.employees.length;
    if (payrollCountEl) payrollCountEl.textContent = AppState.payrolls.length;

    // New employee page stat cards
    const activeEmployees = (AppState.employees || []).filter(e => e.status !== 'terminated' && e.status !== 'Terminated' && e.status !== 'Inactive');
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = (AppState.employeeAttendance || []).filter(a => a.date === today);
    const presentToday = todayAttendance.filter(a => a.status === 'Present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'Absent' || a.status === 'On Leave' || a.status === 'Leave').length;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlyAtt = (AppState.employeeAttendance || []).filter(a => {
        const d = new Date(a.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const totalPayroll = activeEmployees.reduce((sum, emp) => {
        const dailyRate = parseFloat(emp.salary) || 0;
        const daysPresent = monthlyAtt.filter(a => a.employeeId === (emp.employeeId || emp.id) && a.status === 'Present').length;
        const gross = dailyRate * daysPresent;
        return sum + (gross - gross * 0.1);
    }, 0);

    const totalEl = document.getElementById('empTotalCount');
    const presentEl = document.getElementById('empPresentCount');
    const deptEl = document.getElementById('empDeptCount');
    const payrollEl = document.getElementById('empTotalPayroll');
    if (totalEl) totalEl.textContent = activeEmployees.length;
    if (presentEl) presentEl.textContent = presentToday;
    if (deptEl) deptEl.textContent = absentToday;
    if (payrollEl) payrollEl.textContent = '\u20B1' + Math.round(totalPayroll).toLocaleString('en-PH');
}

// Attendance
let currentWeekStart = null;

function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

function getWeekEnd(date) {
    const start = getWeekStart(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 5); // Saturday
    return end;
}

function formatDateWithDay(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const d = new Date(date);
    const dayName = days[d.getDay()];
    const dayNum = d.getDate();
    return `${dayName}, ${dayNum}`;
}

function formatDateYMD(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function renderAttendanceTableHeaders() {
    const thead = document.getElementById('attendanceTableHead');
    if (!thead) return;

    if (!currentWeekStart) currentWeekStart = getWeekStart(new Date());

    const headerRow = thead.querySelector('tr');
    headerRow.innerHTML = '<th style="width:20%;text-align:left;">Employee</th>';

    const today = formatDateYMD(new Date());

    for (let i = 0; i < 6; i++) {
        const cellDate = new Date(currentWeekStart);
        cellDate.setDate(cellDate.getDate() + i);
        const dateHeader = formatDateWithDay(cellDate);
        const dateStr = formatDateYMD(cellDate);
        const isToday = dateStr === today;
        const th = document.createElement('th');
        th.style.cssText = `width:13.33%;text-align:center;${isToday ? 'background-color:rgba(0,0,0,0.15);font-weight:bold;' : ''}`;
        th.textContent = dateHeader;
        headerRow.appendChild(th);
    }
}

function previousWeek() {
    if (!currentWeekStart) currentWeekStart = new Date();
    currentWeekStart.setDate(currentWeekStart.getDate() - 7);
    renderAttendanceTable();
}

function nextWeek() {
    if (!currentWeekStart) currentWeekStart = new Date();
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    renderAttendanceTable();
}

function goToCurrentWeek() {
    currentWeekStart = getWeekStart(new Date());
    renderAttendanceTable();
}

function initializeAttendanceMatrixFilters() {
    const fromEl = document.getElementById('attendanceRangeFrom');
    const toEl = document.getElementById('attendanceRangeTo');
    if (!fromEl || !toEl) return;
    const now = new Date();
    if (!fromEl.value) fromEl.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    if (!toEl.value) toEl.value = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
}

function resetAttendanceMatrixFilters() {
    const searchEl = document.getElementById('attendanceMatrixSearch');
    if (searchEl) searchEl.value = '';
    const fromEl = document.getElementById('attendanceRangeFrom');
    const toEl = document.getElementById('attendanceRangeTo');
    const now = new Date();
    if (fromEl) fromEl.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    if (toEl) toEl.value = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    renderAttendanceMatrix();
}

function getAttendanceMatrixStatusCode(status) {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'present' || normalized === 'late') return 'P';
    if (normalized === 'half-day' || normalized === 'half day') return 'H';
    if (normalized === 'leave' || normalized === 'sick leave') return 'LV';
    if (normalized === 'absent') return 'A';
    return '';
}

function getAttendanceMatrixCodeStyle(code) {
    if (code === 'P') return { bg: '#DBEAFE', color: '#2563EB', border: '#93C5FD' };
    if (code === 'H') return { bg: '#FEF3C7', color: '#B45309', border: '#FCD34D' };
    if (code === 'LV') return { bg: '#E0E7FF', color: '#4F46E5', border: '#A5B4FC' };
    if (code === 'A') return { bg: '#FEE2E2', color: '#DC2626', border: '#FCA5A5' };
    return { bg: '#F8FAFC', color: '#CBD5E1', border: '#E2E8F0' };
}

function renderAttendanceMatrix() {
    const wrap = document.getElementById('attendanceMatrixWrap');
    if (!wrap) return;

    initializeAttendanceMatrixFilters();

    const fromEl = document.getElementById('attendanceRangeFrom');
    const toEl = document.getElementById('attendanceRangeTo');
    const search = (document.getElementById('attendanceMatrixSearch')?.value || '').toLowerCase().trim();
    const from = fromEl?.value || '';
    const to = toEl?.value || '';

    if (!from || !to || from > to) {
        wrap.innerHTML = '<div style="padding:2rem;text-align:center;color:#94A3B8;font-size:13px;">Select a valid attendance date range to view the matrix.</div>';
        return;
    }

    const activeEmployees = (AppState.employees || []).filter(emp => {
        const status = String(emp.status || '').toLowerCase();
        if (status === 'terminated' || status === 'inactive') return false;
        const hay = `${emp.name || ''} ${emp.employeeId || emp.id || ''} ${emp.department || ''} ${emp.position || emp.role || ''}`.toLowerCase();
        return !search || hay.includes(search);
    });

    if (!activeEmployees.length) {
        wrap.innerHTML = '<div style="padding:2rem;text-align:center;color:#94A3B8;font-size:13px;">No employees matched the attendance search.</div>';
        return;
    }

    const days = [];
    const cursor = new Date(`${from}T00:00:00`);
    const end = new Date(`${to}T00:00:00`);
    while (cursor <= end) {
        days.push(new Date(cursor));
        cursor.setDate(cursor.getDate() + 1);
    }

    const headerCells = days.map(day => `<th style="padding:10px 8px;text-align:center;min-width:42px;color:#64748B;font-size:10px;font-weight:800;border-bottom:1px solid #E2E8F0;">${day.getDate()}</th>`).join('');

    const rows = activeEmployees.map(emp => {
        const employeeId = emp.employeeId || emp.id || '';
        const employeeName = emp.name || 'Unknown';
        const department = emp.department || emp.role || 'N/A';
        let presentCount = 0;
        let lateCount = 0;
        let absentCount = 0;

        const dayCells = days.map(day => {
            const ymd = formatDateYMD(day);
            const record = (AppState.employeeAttendance || []).find(a => String(a.employeeId) === String(employeeId) && a.date === ymd);
            const code = getAttendanceMatrixStatusCode(record?.status);
            if (code === 'P') presentCount++;
            if (String(record?.status || '').toLowerCase() === 'late') lateCount++;
            if (code === 'A') absentCount++;
            const style = getAttendanceMatrixCodeStyle(code);
            return `<td style="padding:6px;text-align:center;border-bottom:1px solid #F1F5F9;"><span style="display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:6px;border:1px solid ${style.border};background:${style.bg};color:${style.color};font-size:10px;font-weight:800;">${code || ''}</span></td>`;
        }).join('');

        return `
            <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;min-width:180px;font-size:12px;font-weight:700;color:#1F2937;">${employeeName}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;min-width:160px;font-size:12px;color:#475569;">${department}</td>
                ${dayCells}
                <td style="padding:10px 8px;border-bottom:1px solid #E2E8F0;text-align:center;font-size:12px;font-weight:800;color:#1E3A8A;">${presentCount}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #E2E8F0;text-align:center;font-size:12px;font-weight:800;color:#D97706;">${lateCount}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #E2E8F0;text-align:center;font-size:12px;font-weight:800;color:#DC2626;">${absentCount}</td>
            </tr>
        `;
    }).join('');

    wrap.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:12px;min-width:${380 + (days.length * 44)}px;">
            <thead style="background:#F8FAFC;">
                <tr>
                    <th style="padding:10px 12px;text-align:left;min-width:180px;color:#64748B;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E2E8F0;">Employee</th>
                    <th style="padding:10px 12px;text-align:left;min-width:160px;color:#64748B;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E2E8F0;">Department</th>
                    ${headerCells}
                    <th style="padding:10px 8px;text-align:center;color:#64748B;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E2E8F0;">P</th>
                    <th style="padding:10px 8px;text-align:center;color:#64748B;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E2E8F0;">Late</th>
                    <th style="padding:10px 8px;text-align:center;color:#64748B;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #E2E8F0;">A</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

function renderAttendanceTable() {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;

    initializeAttendanceMatrixFilters();

    // Set date picker to today if not set
    const datePicker = document.getElementById('attendanceDatePicker');
    if (datePicker && !datePicker.value) {
        datePicker.value = new Date().toISOString().split('T')[0];
    }

    const selectedDate = datePicker?.value || new Date().toISOString().split('T')[0];

    // Ensure employeeAttendance is initialized
    if (!AppState.employeeAttendance) AppState.employeeAttendance = [];

    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );

    if (activeEmployees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:3rem;text-align:center;color:#9CA3AF;">No employees found</td></tr>';
        return;
    }

    tbody.innerHTML = activeEmployees.map(emp => {
        const employeeId = emp.employeeId || emp.id || '';
        const employeeName = emp.name || 'Unknown';
        const department = emp.department || emp.role || 'N/A';

        // Get or create attendance record for this employee on this date
        let record = AppState.employeeAttendance.find(a =>
            a.employeeId === employeeId && a.date === selectedDate
        );

        if (!record) {
            record = {
                id: `ATT-${Date.now()}-${employeeId}`,
                date: selectedDate,
                employeeId: employeeId,
                employeeName: employeeName,
                status: 'Absent',
                timeIn: '',
                timeOut: '',
                overtimeHours: 0,
                notes: '',
                createdDate: new Date().toISOString()
            };
            AppState.employeeAttendance.push(record);
        }

        // Get department color for avatar
        const departmentColors = {
            'Sewing': '#E0F2FE',
            'Cutting': '#FEF3C7',
            'Quality Control': '#E9D5FF',
            'Packaging': '#FCE7F3',
            'Staff': '#F3F4F6'
        };
        const bgColor = departmentColors[department] || '#F3F4F6';

        // Get initials for avatar
        const initials = employeeName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

        // Status badge color
        const statusColors = {
            'Present': '#D1FAE5',
            'Absent': '#FEE2E2',
            'Leave': '#FEF3C7',
            'Sick Leave': '#DBEAFE',
            'Late': '#FED7AA',
            'Half-day': '#FEF3C7'
        };
        const statusTextColors = {
            'Present': '#065F46',
            'Absent': '#991B1B',
            'Leave': '#92400E',
            'Sick Leave': '#1E40AF',
            'Late': '#C2410C',
            'Half-day': '#B45309'
        };
        const status = record.status || 'Absent';

        return `
            <tr style="border-bottom:1px solid #F3F4F6;">
                <td style="padding:10px 8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <div style="width:32px;height:32px;border-radius:50%;background:${bgColor};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;color:#374151;flex-shrink:0;">
                            ${initials}
                        </div>
                        <div>
                            <div style="font-weight:600;color:#1F2937;font-size:12px;">${employeeName}</div>
                            <div style="font-size:11px;color:#9CA3AF;">${employeeId}</div>
                        </div>
                    </div>
                </td>
                <td style="padding:10px 8px;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;background:${bgColor};color:#374151;">
                        ${department}
                    </span>
                </td>
                <td style="padding:10px 8px;">
                    <select data-emp-id="${employeeId}" data-date="${selectedDate}" data-field="status" onchange="updateAttendanceField(this)" style="padding:5px 8px;border:1px solid #E8E4D9;border-radius:6px;font-size:12px;cursor:pointer;min-width:100px;">
                        <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
                        <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
                        <option value="Leave" ${status === 'Leave' ? 'selected' : ''}>Leave</option>
                        <option value="Sick Leave" ${status === 'Sick Leave' ? 'selected' : ''}>Sick Leave</option>
                        <option value="Late" ${status === 'Late' ? 'selected' : ''}>Late</option>
                        <option value="Half-day" ${status === 'Half-day' ? 'selected' : ''}>Half-day</option>
                    </select>
                </td>
                <td style="padding:10px 8px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <svg style="width:14px;height:14px;color:#9CA3AF;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <input type="time" value="${record.timeIn || ''}" data-emp-id="${employeeId}" data-date="${selectedDate}" data-field="timeIn" onchange="updateAttendanceField(this)" style="padding:5px 8px;border:1px solid #E8E4D9;border-radius:6px;font-size:12px;min-width:85px;">
                    </div>
                </td>
                <td style="padding:10px 8px;">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <svg style="width:14px;height:14px;color:#9CA3AF;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <input type="time" value="${record.timeOut || ''}" data-emp-id="${employeeId}" data-date="${selectedDate}" data-field="timeOut" onchange="updateAttendanceField(this)" style="padding:5px 8px;border:1px solid #E8E4D9;border-radius:6px;font-size:12px;min-width:85px;">
                    </div>
                </td>
                <td style="padding:10px 8px;">
                    <input type="number" value="${record.overtimeHours || 0}" min="0" max="24" step="0.5" data-emp-id="${employeeId}" data-date="${selectedDate}" data-field="overtimeHours" onchange="updateAttendanceField(this)" style="padding:5px 6px;border:1px solid #E8E4D9;border-radius:6px;font-size:12px;width:55px;text-align:center;">
                </td>
                <td style="padding:10px 8px;">
                    <span style="display:inline-block;padding:4px 10px;border-radius:16px;font-size:11px;font-weight:600;background:${statusColors[status] || '#F3F4F6'};color:${statusTextColors[status] || '#6B7280'};">
                        ${status}
                    </span>
                </td>
            </tr>
        `;
    }).join('');

    renderAttendanceMatrix();
}

// New function to load attendance for a selected date
function loadAttendanceForDate() {
    renderAttendanceTable();
}

// Update attendance field
function updateAttendanceField(input) {
    const employeeId = input.getAttribute('data-emp-id');
    const date = input.getAttribute('data-date');
    const field = input.getAttribute('data-field');
    const value = input.value;

    if (!AppState.employeeAttendance) AppState.employeeAttendance = [];

    let record = AppState.employeeAttendance.find(a =>
        a.employeeId === employeeId && a.date === date
    );

    if (record) {
        record[field] = value;

        // Auto-mark as late when time in is after the standard start
        if (field === 'timeIn' && value && !['Leave', 'Sick Leave'].includes(record.status)) {
            record.status = isAttendanceTimeLate(value) ? 'Late' : 'Present';
        }

        // Recalculate overtime when either time field changes
        if (field === 'timeIn' || field === 'timeOut') {
            record.overtimeHours = calculateAttendanceOvertime(record.timeIn, record.timeOut);
            renderAttendanceTable();
        }

        // Update status badge if status changed
        if (field === 'status') {
            renderAttendanceTable();
        }
    }

    // Mark as pending
    if (!window.pendingAttendanceChanges) window.pendingAttendanceChanges = new Set();
    pendingAttendanceChanges.add(`${employeeId}-${date}`);
}

function calculateAttendanceOvertime(timeIn, timeOut) {
    if (!timeIn || !timeOut) return 0;
    const inParts = timeIn.split(':').map(Number);
    const outParts = timeOut.split(':').map(Number);
    if (inParts.length !== 2 || outParts.length !== 2) return 0;
    const inMinutes = inParts[0] * 60 + inParts[1];
    const outMinutes = outParts[0] * 60 + outParts[1];
    const workedMinutes = outMinutes - inMinutes;
    if (Number.isNaN(workedMinutes) || workedMinutes <= 0) return 0;

    const overtime = Math.max(0, workedMinutes / 60 - 8);
    return Math.round(overtime * 2) / 2;
}

function isAttendanceTimeLate(timeIn) {
    if (!timeIn) return false;
    const [hour, minute] = timeIn.split(':').map(Number);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return false;
    const inMinutes = hour * 60 + minute;
    const thresholdMinutes = 8 * 60; // 08:00
    return inMinutes > thresholdMinutes;
}

// Mark all employees as present for the selected date
function markAllPresent() {
    const datePicker = document.getElementById('attendanceDatePicker');
    const selectedDate = datePicker?.value || new Date().toISOString().split('T')[0];

    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );

    if (!AppState.employeeAttendance) AppState.employeeAttendance = [];

    activeEmployees.forEach(emp => {
        const employeeId = emp.employeeId || emp.id;
        const employeeName = emp.name || 'Unknown';

        let record = AppState.employeeAttendance.find(a =>
            a.employeeId === employeeId && a.date === selectedDate
        );

        if (record) {
            record.status = 'Present';
            if (!record.timeIn) record.timeIn = '08:00';
            if (!record.timeOut) record.timeOut = '17:00';
        } else {
            AppState.employeeAttendance.push({
                id: `ATT-${Date.now()}-${employeeId}`,
                date: selectedDate,
                employeeId: employeeId,
                employeeName: employeeName,
                status: 'Present',
                timeIn: '08:00',
                timeOut: '17:00',
                overtimeHours: 0,
                notes: '',
                createdDate: new Date().toISOString()
            });
        }

        if (!window.pendingAttendanceChanges) window.pendingAttendanceChanges = new Set();
        pendingAttendanceChanges.add(`${employeeId}-${selectedDate}`);
    });

    renderAttendanceTable();
    showNotification('All employees marked as present', 'success');
}

// Filter attendance table
function filterAttendanceTable() {
    const searchInput = document.getElementById('empSearchInput');
    const search = (searchInput?.value || '').toLowerCase().trim();
    const rows = document.querySelectorAll('#attendanceTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(search) ? '' : 'none';
    });
}

// Save all pending attendance changes to MySQL
async function saveAttendanceChanges() {
    if (pendingAttendanceChanges.size === 0) {
        showMessage('Info', 'No changes to save', 'info');
        return;
    }

    showLoading('Saving attendance...');
    try {
        await syncNow('employeeAttendance');
        hideLoading();
        pendingAttendanceChanges.clear();
        renderAttendanceTable();
        updatePayrollTabCards();
        showMessage('Success', 'Attendance saved successfully', 'success');
    } catch (err) {
        hideLoading();
        console.error('Error saving attendance:', err);
        showMessage('Error', 'Failed to save attendance: ' + (err.message || err), 'error');
    }
}

// Discard all pending attendance changes
function discardAttendanceChanges() {
    if (pendingAttendanceChanges.size === 0) {
        showMessage('Info', 'No pending changes to discard', 'info');
        return;
    }

    // Reload from MySQL to reset to last saved state
    showLoading('Reloading data...');
    loadAllDataFromDB()
        .then(() => {
            hideLoading();
            pendingAttendanceChanges.clear();
            renderAttendanceTable();
            showMessage('Info', 'Changes discarded', 'info');
        })
        .catch(err => {
            hideLoading();
            console.error('Error discarding changes:', err);
            showMessage('Error', 'Failed to reload data: ' + (err.message || err), 'error');
        });
}

// Removed: openAddAttendanceModal - no longer needed with weekly grid view

function _oldOpenAddAttendanceModal() {
    const activeEmployees = (AppState.employees || []).filter(e => e.status === 'active' || !e.status);
    if (activeEmployees.length === 0) {
        showMessage('No Employees', 'Add active employees before recording attendance', 'warning');
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const modalContent = `
        <form id="addAttendanceForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Date *</label>
                    <input type="date" id="att_date" class="q-input" value="${today}" required>
                </div>
                <div class="form-group">
                    <label>Employee *</label>
                    <select id="att_employee" class="q-input" required>
                        <option value="">-- Select Employee --</option>
                        ${activeEmployees.map(emp => `<option value="${emp.employeeId}" data-name="${emp.name}|${emp.salary}">${emp.employeeId} - ${emp.name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;">
                        <input type="checkbox" id="att_status" style="width:18px;height:18px;cursor:pointer;">
                        <span>Present</span>
                    </label>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="att_notes" class="q-input" placeholder="e.g., Sick leave, Emergency" style="min-height:80px;"></textarea>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Add Attendance</button>
            </div>
        </form>
    `;

    const modal = createModal('Record Attendance', modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    document.getElementById('addAttendanceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Recording attendance...');
        try {
            const empId = document.getElementById('att_employee').value;
            const empOption = document.querySelector(`#att_employee option[value="${empId}"]`);
            const [empName, salary] = empOption?.getAttribute('data-name').split('|') || ['', '0'];

            const attendance = {
                id: `ATT-${Date.now()}`,
                date: document.getElementById('att_date').value,
                employeeId: empId,
                employeeName: empName,
                status: document.getElementById('att_status').checked ? 'present' : 'absent',
                notes: document.getElementById('att_notes').value || '',
                createdDate: new Date().toLocaleDateString()
            };

            AppState.employeeAttendance.push(attendance);
            await saveItem('employeeAttendance', attendance);
            hideLoading();
            closeModal();
            renderAttendanceTable();
            showMessage('Success', 'Attendance recorded successfully', 'success');
        } catch (err) {
            hideLoading();
            showMessage('Error', 'Failed to record attendance: ' + (err.message || err), 'error');
        }
    });
}

function editAttendance(attendanceId) {
    const att = (AppState.employeeAttendance || []).find(a => a.id === attendanceId);
    if (!att) return;

    const modalContent = `
        <form id="editAttendanceForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Date *</label>
                    <input type="date" id="edit_att_date" class="q-input" value="${att.date}" required>
                </div>
                <div class="form-group">
                    <label>Employee *</label>
                    <input type="text" class="q-input" value="${att.employeeName}" disabled style="background:#f5f5f5;">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;">
                        <input type="checkbox" id="edit_att_status" ${att.status === 'present' ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;">
                        <span>Present</span>
                    </label>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="edit_att_notes" class="q-input" placeholder="e.g., Sick leave" style="min-height:80px;">${att.notes || ''}</textarea>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Save Changes</button>
            </div>
        </form>
    `;

    const modal = createModal('Edit Attendance', modalContent);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');

    document.getElementById('editAttendanceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        showLoading('Saving attendance...');
        try {
            att.date = document.getElementById('edit_att_date').value;
            att.status = document.getElementById('edit_att_status').checked ? 'present' : 'absent';
            att.notes = document.getElementById('edit_att_notes').value || '';

            await saveItem('employeeAttendance', att);
            hideLoading();
            closeModal();
            renderAttendanceTable();
            showMessage('Success', 'Attendance updated successfully', 'success');
        } catch (err) {
            hideLoading();
            showMessage('Error', 'Failed to update attendance: ' + (err.message || err), 'error');
        }
    });
}

function toggleAttendanceStatus(attendanceId, isPresent) {
    const att = (AppState.employeeAttendance || []).find(a => a.id === attendanceId);
    if (!att) return;
    att.status = isPresent ? 'present' : 'absent';
    saveItem('employeeAttendance', att).then(() => {
        renderAttendanceTable();
    }).catch(err => {
        console.error('Failed to toggle attendance:', err);
    });
}

function confirmDeleteAttendance(attendanceId) {
    if (!isAdminUser()) { showMessage('Access Denied', 'Only administrators can delete attendance records.', 'error'); return; }
    const att = (AppState.employeeAttendance || []).find(a => a.id === attendanceId);
    if (!att) return;
    const modal = createModal('Delete Attendance Record', `
        <div style="padding:1rem;text-align:center;">
            <p style="font-size:1rem;color:#c62828;margin-bottom:0.5rem;">Delete attendance record?</p>
            <p style="color:var(--text-muted);margin-bottom:1rem;">Date: <strong>${att.date}</strong><br/>Employee: <strong>${att.employeeName}</strong></p>
            <div style="display:flex;gap:0.5rem;justify-content:center;">
                <button class="btn btn-secondary" onclick="closeModal()" style="padding:0.6rem 1rem;">Cancel</button>
                <button class="btn btn-primary" onclick="deleteAttendanceConfirmed('${attendanceId}')" style="padding:0.6rem 1rem;background:#c62828;color:white;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

async function deleteAttendanceConfirmed(attendanceId) {
    showLoading('Deleting attendance record...');
    try {
        AppState.employeeAttendance = (AppState.employeeAttendance || []).filter(a => a.id !== attendanceId);
        await syncNow('employeeAttendance');
        hideLoading();
        closeModal();
        renderAttendanceTable();
        showMessage('Success', 'Attendance record deleted', 'success');
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete record: ' + (err.message || err), 'error');
    }
}


function loadReportsContent() {
    const contentArea = document.getElementById('contentArea');
    const now = new Date();
    const monthName = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();

    contentArea.innerHTML = `
        <div style="padding:0.5rem;overflow-x:hidden;">

            <!-- Generate Reports Section -->
            <div id="generateReportsSection"></div>

            <!-- Top: full-width header card -->
            <div style="background:white;border-radius:10px;box-shadow:0 2px 8px rgba(44,54,57,0.06);padding:1rem 1.5rem;display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
                <div>
                    <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#aaa;margin-bottom:0.2rem;">Reports &amp; Analytics</div>
                    <div style="font-size:0.85rem;color:#576f72;font-weight:500;">Updated: ${now.toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })} &mdash; ${now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                <div></div>
            </div>

            <!-- 5 Key Metric Cards -->
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:1rem;margin-bottom:1.5rem;">
                <div style="background:white;border-radius:10px;padding:1rem 1.25rem;box-shadow:0 2px 8px rgba(44,54,57,0.06);border-top:3px solid #D4AF37;">
                    <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;margin-bottom:0.35rem;">Total Job Orders</div>
                    <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#2c3639;line-height:1;" id="rptTotalOrders">0</div>
                    <div style="margin-top:0.4rem;" id="rptOrdersBadge"></div>
                </div>
                <div style="background:white;border-radius:10px;padding:1rem 1.25rem;box-shadow:0 2px 8px rgba(44,54,57,0.06);border-top:3px solid #27AE60;">
                    <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;margin-bottom:0.35rem;">Production Rate</div>
                    <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#2c3639;line-height:1;" id="rptProductionRate">0%</div>
                    <div style="margin-top:0.4rem;" id="rptProductionBadge"></div>
                </div>
                <div style="background:white;border-radius:10px;padding:1rem 1.25rem;box-shadow:0 2px 8px rgba(44,54,57,0.06);border-top:3px solid #3498DB;">
                    <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;margin-bottom:0.35rem;">Revenue This Month</div>
                    <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#2c3639;line-height:1;" id="rptTotalRevenue">PHP 0.00</div>
                    <div style="margin-top:0.4rem;" id="rptRevenueBadge"></div>
                </div>
                <div style="background:white;border-radius:10px;padding:1rem 1.25rem;box-shadow:0 2px 8px rgba(44,54,57,0.06);border-top:3px solid #9B59B6;">
                    <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;margin-bottom:0.35rem;">Inventory Level</div>
                    <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#2c3639;line-height:1;" id="rptInventoryValue">PHP 0.00</div>
                    <div style="margin-top:0.4rem;" id="rptInventoryBadge"></div>
                </div>
                <div style="background:white;border-radius:10px;padding:1rem 1.25rem;box-shadow:0 2px 8px rgba(44,54,57,0.06);border-top:3px solid #F39C12;">
                    <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;margin-bottom:0.35rem;">Active Employees</div>
                    <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#2c3639;line-height:1;" id="rptTotalPayrolls">0</div>
                    <div style="margin-top:0.4rem;" id="rptPayrollBadge"></div>
                </div>
            </div>

            <!-- Row 1: Job Orders + Production -->
            <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:1.25rem;margin-bottom:1.25rem;">
                <div style="background:white;border-radius:12px;padding:1.5rem;box-shadow:0 2px 10px rgba(44,54,57,0.07);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                        <div>
                            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;">Job Orders</div>
                            <div style="font-size:0.75rem;color:#aaa;margin-top:0.2rem;">Status breakdown - ${monthName} ${year}</div>
                        </div>
                        <span id="rptOrdersTotalBadge" style="font-size:0.72rem;font-weight:700;color:#D4AF37;background:rgba(212,175,55,0.1);padding:0.2rem 0.6rem;border-radius:20px;">0 total</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:1.5rem;">
                        <div style="position:relative;flex-shrink:0;">
                            <canvas id="jobOrdersDonut" width="110" height="110"></canvas>
                            <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;">
                                <div style="font-family:'Playfair Display',serif;font-size:1.4rem;font-weight:700;color:#2c3639;line-height:1;" id="donutCenterNum">0</div>
                                <div style="font-size:0.6rem;color:#888;text-transform:uppercase;letter-spacing:0.5px;">orders</div>
                            </div>
                        </div>
                        <div style="flex:1;">
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.35rem 0;border-bottom:1px solid #f5f5f5;">
                                <span style="display:flex;align-items:center;gap:0.4rem;font-size:0.85rem;color:#444;"><span style="width:10px;height:10px;border-radius:50%;background:#27AE60;display:inline-block;"></span>Completed</span>
                                <span style="font-weight:700;color:#2c3639;font-size:0.85rem;" id="joCompleted">0</span>
                            </div>
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.35rem 0;border-bottom:1px solid #f5f5f5;">
                                <span style="display:flex;align-items:center;gap:0.4rem;font-size:0.85rem;color:#444;"><span style="width:10px;height:10px;border-radius:50%;background:#3498DB;display:inline-block;"></span>In Production</span>
                                <span style="font-weight:700;color:#3498DB;font-size:0.85rem;" id="joInProduction">0</span>
                            </div>
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.35rem 0;border-bottom:1px solid #f5f5f5;">
                                <span style="display:flex;align-items:center;gap:0.4rem;font-size:0.85rem;color:#444;"><span style="width:10px;height:10px;border-radius:50%;background:#D4AF37;display:inline-block;"></span>For Delivery</span>
                                <span style="font-weight:700;color:#D4AF37;font-size:0.85rem;" id="joForDelivery">0</span>
                            </div>
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.35rem 0;">
                                <span style="display:flex;align-items:center;gap:0.4rem;font-size:0.85rem;color:#444;"><span style="width:10px;height:10px;border-radius:50%;background:#E74C3C;display:inline-block;"></span>Delayed</span>
                                <span style="font-weight:700;color:#E74C3C;font-size:0.85rem;" id="joDelayed">0</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style="background:white;border-radius:12px;padding:1.5rem;box-shadow:0 2px 10px rgba(44,54,57,0.07);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.75rem;">
                        <div>
                            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;">Production</div>
                            <div style="font-size:0.75rem;color:#aaa;margin-top:0.2rem;">Monthly output - last 6 months</div>
                        </div>
                        <span id="rptProductionRateBadge" style="font-size:0.72rem;font-weight:700;color:#27AE60;background:rgba(39,174,96,0.1);padding:0.2rem 0.6rem;border-radius:20px;">0% rate</span>
                    </div>
                    <canvas id="productionLineChart" height="90" style="width:100%;display:block;"></canvas>
                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.75rem;margin-top:1rem;padding-top:0.75rem;border-top:1px solid #f0ebe3;">
                        <div>
                            <div style="font-size:0.72rem;color:#576f72;text-transform:uppercase;letter-spacing:0.5px;">Units Produced (MTD)</div>
                            <div style="font-size:1rem;font-weight:700;color:#2c3639;margin-top:0.2rem;" id="rptUnitsMTD">0</div>
                        </div>
                        <div>
                            <div style="font-size:0.72rem;color:#576f72;text-transform:uppercase;letter-spacing:0.5px;">Rejected (QC)</div>
                            <div style="font-size:1rem;font-weight:700;color:#E74C3C;margin-top:0.2rem;" id="rptRejected">0</div>
                        </div>
                        <div>
                            <div style="font-size:0.72rem;color:#576f72;text-transform:uppercase;letter-spacing:0.5px;">Pass Rate</div>
                            <div style="font-size:1rem;font-weight:700;color:#27AE60;margin-top:0.2rem;" id="rptPassRate">0%</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Row 2: Inventory + Billing + Employees -->
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1.25rem;margin-bottom:1.75rem;">
                <div style="background:white;border-radius:12px;padding:1.5rem;box-shadow:0 2px 10px rgba(44,54,57,0.07);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                        <div>
                            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;">Inventory</div>
                            <div style="font-size:0.75rem;color:#aaa;margin-top:0.2rem;">Stock levels by material</div>
                        </div>
                        <span id="rptLowStockBadge" style="font-size:0.72rem;font-weight:700;color:#E74C3C;background:rgba(231,76,60,0.1);padding:0.2rem 0.6rem;border-radius:20px;display:none;">0 critical</span>
                    </div>
                    <div id="rptInventoryBars" style="display:flex;flex-direction:column;gap:0.6rem;">
                        <div style="text-align:center;color:#aaa;font-size:0.85rem;padding:1rem 0;">Loading...</div>
                    </div>
                    <div style="margin-top:1rem;padding-top:0.75rem;border-top:1px solid #f0ebe3;">
                        <a href="#" onclick="event.preventDefault();navigateTo('inventory');" style="font-size:0.8rem;color:#D4AF37;font-weight:600;text-decoration:none;display:flex;align-items:center;justify-content:space-between;">Show Details <span>&rsaquo;</span></a>
                    </div>
                </div>

                <div style="background:white;border-radius:12px;padding:1.5rem;box-shadow:0 2px 10px rgba(44,54,57,0.07);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.75rem;">
                        <div>
                            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;">Billing</div>
                            <div style="font-size:0.75rem;color:#aaa;margin-top:0.2rem;">Payment status - ${monthName} ${year}</div>
                        </div>
                        <span id="rptBillingTotalBadge" style="font-size:0.72rem;font-weight:700;color:#3498DB;background:rgba(52,152,219,0.1);padding:0.2rem 0.6rem;border-radius:20px;">PHP 0.00</span>
                    </div>
                    <div style="display:flex;justify-content:center;margin-bottom:0.75rem;">
                        <div style="position:relative;width:110px;height:110px;">
                            <canvas id="billingDonut" width="110" height="110"></canvas>
                        </div>
                    </div>
                    <div style="display:flex;justify-content:center;gap:1rem;margin-bottom:0.75rem;font-size:0.72rem;">
                        <span style="display:flex;align-items:center;gap:0.3rem;"><span style="width:10px;height:10px;border-radius:50%;background:#27AE60;display:inline-block;"></span>Paid</span>
                        <span style="display:flex;align-items:center;gap:0.3rem;"><span style="width:10px;height:10px;border-radius:50%;background:#F39C12;display:inline-block;"></span>Outstanding</span>
                        <span style="display:flex;align-items:center;gap:0.3rem;"><span style="width:10px;height:10px;border-radius:50%;background:#E74C3C;display:inline-block;"></span>Overdue</span>
                    </div>
                    <div style="border-top:1px solid #f0ebe3;padding-top:0.75rem;">
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.3rem;">
                            <span style="color:#576f72;">Paid</span><span style="font-weight:700;color:#27AE60;" id="rptBillingPaid">PHP 0.00</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.3rem;">
                            <span style="color:#576f72;">Outstanding</span><span style="font-weight:700;color:#F39C12;" id="rptBillingOutstanding">PHP 0.00</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.75rem;">
                            <span style="color:#576f72;">Overdue</span><span style="font-weight:700;color:#E74C3C;" id="rptBillingOverdue">PHP 0.00</span>
                        </div>
                    </div>
                </div>

                <div style="background:white;border-radius:12px;padding:1.5rem;box-shadow:0 2px 10px rgba(44,54,57,0.07);">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.75rem;">
                        <div>
                            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#576f72;">Employees</div>
                            <div style="font-size:0.75rem;color:#aaa;margin-top:0.2rem;">Productivity by department</div>
                        </div>
                        <span id="rptEmpActiveBadge" style="font-size:0.72rem;font-weight:700;color:#F39C12;background:rgba(243,156,18,0.1);padding:0.2rem 0.6rem;border-radius:20px;">0 active</span>
                    </div>
                    <canvas id="employeesBarChart" height="100" style="width:100%;display:block;"></canvas>
                    <div style="border-top:1px solid #f0ebe3;padding-top:0.75rem;margin-top:0.75rem;">
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.3rem;">
                            <span style="color:#576f72;">Present Today</span><span style="font-weight:700;color:#27AE60;" id="rptEmpPresent">0</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.3rem;">
                            <span style="color:#576f72;">On Leave</span><span style="font-weight:700;color:#3498DB;" id="rptEmpLeave">0</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:0.3rem;">
                            <span style="color:#576f72;">Absent</span><span style="font-weight:700;color:#E74C3C;" id="rptEmpAbsent">0</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;">
                            <span style="color:#576f72;">Overtime Hours</span><span style="font-weight:700;color:#2c3639;" id="rptEmpOvertime">0</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- (Detail tabs removed) -->
            <div id="rptTabsSection" style="display:none;">
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1.5rem;">
                    <button class="tab-btn active" data-tab="invoices" onclick="switchReportTab('invoices')" style="padding:1rem;text-align:center;border:none;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;border-radius:12px;font-weight:600;cursor:pointer;transition:all 0.3s;box-shadow:0 4px 12px rgba(212,175,55,0.3);display:flex;flex-direction:column;align-items:center;justify-content:center;">
                        <div style="font-size:1.4rem;margin-bottom:0.4rem;">INV</div>
                        <div style="font-size:0.85rem;font-weight:700;">Invoices</div>
                        <div style="font-size:0.72rem;margin-top:0.2rem;opacity:0.9;" id="invoiceTabCount">0 records</div>
                    </button>
                    <button class="tab-btn" data-tab="receipts" onclick="switchReportTab('receipts')" style="padding:1rem;text-align:center;border:none;background:#F0EBE3;color:#2C3639;border-radius:12px;font-weight:600;cursor:pointer;transition:all 0.3s;box-shadow:0 2px 8px rgba(44,54,57,0.06);display:flex;flex-direction:column;align-items:center;justify-content:center;">
                        <div style="font-size:1.4rem;margin-bottom:0.4rem;">REC</div>
                        <div style="font-size:0.85rem;font-weight:700;">Receipts</div>
                        <div style="font-size:0.72rem;margin-top:0.2rem;opacity:0.7;" id="receiptTabCount">0 records</div>
                    </button>
                </div>

                <div id="rptInvoicesTab" class="reports-tab-content" style="display:block;background:white;border-radius:12px;padding:1.75rem;box-shadow:0 4px 12px rgba(44,54,57,0.08);">
                    <div style="margin-bottom:1.25rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
                        <h3 style="margin:0;color:#2C3639;font-size:1.1rem;font-weight:700;">Invoices</h3>
                        <button onclick="exportInvoicesCSV()" style="padding:0.45rem 1rem;background:linear-gradient(135deg,#D4AF37,#B8941E);color:#1a2332;border:none;border-radius:6px;font-size:0.8rem;font-weight:700;cursor:pointer;">Export CSV</button>
                    </div>
                    <div style="margin-bottom:1.25rem;">
                        <input type="text" id="invoiceSearch" style="width:100%;padding:0.65rem 1rem;border:2px solid #F0EBE3;border-radius:8px;font-size:0.9rem;box-sizing:border-box;transition:all 0.3s;" placeholder="Search by invoice ID, customer name, or date..." onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#F0EBE3'">
                    </div>
                    <div style="overflow-x:auto;border-radius:8px;border:1px solid #F0EBE3;">
                        <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
                            <thead>
                                <tr style="background:linear-gradient(to right,#faf7f0,#f0ebe3);">
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Invoice ID</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Customer</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:right;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Amount</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Status</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Date</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:center;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="rptInvoicesBody">
                                <tr><td colspan="6" style="padding:1rem;text-align:center;color:#aaa;">No invoices found</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div id="rptReceiptsTab" class="reports-tab-content" style="display:none;background:white;border-radius:12px;padding:1.75rem;box-shadow:0 4px 12px rgba(44,54,57,0.08);">
                    <div style="margin-bottom:1.25rem;">
                        <h3 style="margin:0 0 1rem 0;color:#2C3639;font-size:1.1rem;font-weight:700;">Production Receipts</h3>
                        <input type="text" id="receiptSearch" style="width:100%;padding:0.65rem 1rem;border:2px solid #F0EBE3;border-radius:8px;font-size:0.9rem;box-sizing:border-box;transition:all 0.3s;" placeholder="Search by receipt ID or order ref..." onfocus="this.style.borderColor='#D4AF37'" onblur="this.style.borderColor='#F0EBE3'">
                    </div>
                    <div style="overflow-x:auto;border-radius:8px;border:1px solid #F0EBE3;">
                        <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
                            <thead>
                                <tr style="background:linear-gradient(to right,#faf7f0,#f0ebe3);">
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Receipt ID</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Order Ref</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Customer</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:right;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Amount</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:left;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Date</th>
                                    <th style="padding:0.9rem 1.25rem;text-align:center;color:#2C3639;border-bottom:2px solid #D4AF37;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="rptReceiptsBody">
                                <tr><td colspan="6" style="padding:1rem;text-align:center;color:#aaa;">No receipts found</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    renderReportsOverview();
    renderGenerateReportsSection();
}

function renderGenerateReportsSection() {
    const host = document.getElementById('generateReportsSection');
    if (!host) return;

    const reports = [
        { type: 'monthly',   icon: '📋', label: 'Monthly Summary',   desc: 'Full operations overview — all modules', color: '#1A2332', light: '#F0F2F5' },
        { type: 'sales',     icon: '💰', label: 'Sales Report',       desc: 'Revenue, invoices & collection rates',   color: '#16A34A', light: '#DCFCE7' },
        { type: 'inventory', icon: '📦', label: 'Inventory Report',   desc: 'Stock levels, low items & reorder needs',color: '#2563EB', light: '#DBEAFE' },
        { type: 'production',icon: '⚙️', label: 'Production Report',  desc: 'Batch output, QC rates & timelines',     color: '#D97706', light: '#FEF3C7' },
        { type: 'delivery',  icon: '🚚', label: 'Delivery Report',    desc: 'Delivery status, tracking & performance',color: '#7C3AED', light: '#F3E8FF' },
        { type: 'payroll',   icon: '💵', label: 'Payroll Report',     desc: 'Employee pay, deductions & attendance',  color: '#DB2777', light: '#FCE7F3' },
    ];

    host.innerHTML = `
        <div style="background:white;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06);border:1px solid #F0F0F0;margin-bottom:20px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
                <div>
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#1A2332;">Generate Reports</h3>
                    <p style="margin:4px 0 0;font-size:12px;color:#9CA3AF;">Select a report type to preview and print / save as PDF</p>
                </div>
                <button onclick="openReportGenerator('monthly')"
                    style="padding:9px 18px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:#1A2332;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(212,175,55,0.3);">
                    📋 Generate Full Report
                </button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;">
                ${reports.map(r => `
                <button onclick="openReportGenerator('${r.type}')"
                    style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 10px;border:1.5px solid #F0F0F0;border-radius:10px;background:#FAFAFA;cursor:pointer;transition:all 0.2s;text-align:center;"
                    onmouseover="this.style.borderColor='${r.color}';this.style.background='${r.light}';this.style.transform='translateY(-2px);'"
                    onmouseout="this.style.borderColor='#F0F0F0';this.style.background='#FAFAFA';this.style.transform='translateY(0)';">
                    <div style="width:40px;height:40px;background:${r.light};border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;">${r.icon}</div>
                    <div style="font-size:11px;font-weight:700;color:#1A2332;line-height:1.3;">${r.label}</div>
                    <div style="font-size:10px;color:#9CA3AF;line-height:1.3;">${r.desc}</div>
                </button>`).join('')}
            </div>
        </div>
    `;
}

function renderReportsOverview() {
    const jobOrders = AppState.jobOrders || [];
    const billings = AppState.billings || [];
    const inventoryItems = (AppState.inventoryManagementItems || []).concat(AppState.inventoryCatalogItems || []);
    const employees = AppState.employees || [];
    const productions = AppState.productions || [];
    const el = id => document.getElementById(id);

    // --- Job Orders ---
    // Source of truth is the linked BATCH, not the job order status field,
    // since batch.isFullyCompleted / batch.qcStatus / batch.status drive the real state.
    const totalOrders = jobOrders.length;

    const getBatch = o => (productions || []).find(p =>
        p.jobOrderId === o.id || p.jobOrderId === o.jobId
    );

    // Completed = batch isFullyCompleted flag is set (delivered/picked up)
    const joCompleted = jobOrders.filter(o => {
        const b = getBatch(o);
        return b ? (b.isFullyCompleted === 1 || b.isFullyCompleted === true) : (o.status || '').toLowerCase() === 'completed';
    }).length;

    // For Delivery = batch QC passed but not yet fully completed (ready for delivery/pickup)
    const joForDelivery = jobOrders.filter(o => {
        const b = getBatch(o);
        if (!b) return false;
        const fullyDone = b.isFullyCompleted === 1 || b.isFullyCompleted === true;
        return !fullyDone && b.status === 'completed' && b.qcStatus === 'passed';
    }).length;

    // In Production = has a batch that is active (not completed, not fully done)
    const joInProd = jobOrders.filter(o => {
        const b = getBatch(o);
        const fullyDone = b && (b.isFullyCompleted === 1 || b.isFullyCompleted === true);
        const qcPassed = b && b.status === 'completed' && b.qcStatus === 'passed';
        if (fullyDone || qcPassed) return false;
        if (b && b.status !== 'completed') return true;
        // Fallback: no batch yet but job order is in-progress
        return (o.status || '').toLowerCase() === 'in-progress';
    }).length;

    // Delayed = past due date and not yet fully completed
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const joDelayed = jobOrders.filter(o => {
        const b = getBatch(o);
        const fullyDone = b && (b.isFullyCompleted === 1 || b.isFullyCompleted === true);
        if (fullyDone) return false;
        if (!o.dueDate) return false;
        const due = new Date(o.dueDate); due.setHours(0, 0, 0, 0);
        return due < today;
    }).length;

    const joPending = jobOrders.filter(o => {
        const b = getBatch(o);
        if (b) return false; // has a batch = already started
        return ['pending', 'scheduled', 'new', 'draft'].includes((o.status || '').toLowerCase());
    }).length;

    if (el('rptTotalOrders')) el('rptTotalOrders').textContent = totalOrders;
    if (el('rptOrdersBadge')) el('rptOrdersBadge').innerHTML = `<span style="font-size:0.72rem;color:#D4AF37;font-weight:700;background:rgba(212,175,55,0.1);padding:0.15rem 0.5rem;border-radius:20px;">${joInProd} active</span>`;
    if (el('rptOrdersTotalBadge')) el('rptOrdersTotalBadge').textContent = totalOrders + ' total';
    if (el('joCompleted')) el('joCompleted').textContent = joCompleted;
    if (el('joInProduction')) el('joInProduction').textContent = joInProd;
    if (el('joForDelivery')) el('joForDelivery').textContent = joForDelivery;
    if (el('joDelayed')) el('joDelayed').textContent = joDelayed;
    if (el('donutCenterNum')) el('donutCenterNum').textContent = totalOrders;

    // Job Orders Donut
    const donutCanvas = document.getElementById('jobOrdersDonut');
    if (donutCanvas && donutCanvas.getContext) {
        const ctx = donutCanvas.getContext('2d');
        const data = [joCompleted, joInProd, joForDelivery, joDelayed, joPending];
        const colors = ['#27AE60', '#3498DB', '#D4AF37', '#E74C3C', '#BDC3C7'];
        const total = data.reduce((s, v) => s + v, 0) || 1;
        let startAngle = -Math.PI / 2;
        ctx.clearRect(0, 0, 110, 110);
        data.forEach((val, i) => {
            const slice = (val / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.moveTo(55, 55);
            ctx.arc(55, 55, 50, startAngle, startAngle + slice);
            ctx.closePath();
            ctx.fillStyle = colors[i];
            ctx.fill();
            startAngle += slice;
        });
        ctx.beginPath();
        ctx.arc(55, 55, 32, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
    }

    // --- Production ---
    const now = new Date();
    const months6 = [], months6Labels = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months6.push(d);
        months6Labels.push(d.toLocaleString('default', { month: 'short' }));
    }
    const prodByMonth = months6.map(m =>
        productions.filter(p => {
            const pd = new Date(p.createdAt || p.completionDate || 0);
            return pd.getFullYear() === m.getFullYear() && pd.getMonth() === m.getMonth();
        }).reduce((s, p) => s + (p.producedQuantity || p.quantity || 0), 0)
    );
    const thisMonthdProds = productions.filter(p => {
        const pd = new Date(p.createdAt || p.completionDate || 0);
        return pd.getFullYear() === now.getFullYear() && pd.getMonth() === now.getMonth();
    });
    const unitsMTD = thisMonthdProds.reduce((s, p) => s + (p.producedQuantity || p.quantity || 0), 0);
    const rejected = thisMonthdProds.reduce((s, p) => s + (p.rejectedQuantity || 0), 0);
    const passRate = unitsMTD > 0 ? (((unitsMTD - rejected) / unitsMTD) * 100).toFixed(1) : '100.0';
    const prodRate = jobOrders.length > 0 ? Math.round((joCompleted / jobOrders.length) * 100) : 0;

    if (el('rptProductionRate')) el('rptProductionRate').textContent = prodRate + '%';
    if (el('rptProductionBadge')) el('rptProductionBadge').innerHTML = `<span style="font-size:0.72rem;color:#27AE60;font-weight:700;background:rgba(39,174,96,0.1);padding:0.15rem 0.5rem;border-radius:20px;">On track</span>`;
    if (el('rptProductionRateBadge')) el('rptProductionRateBadge').textContent = prodRate + '% rate';
    if (el('rptUnitsMTD')) el('rptUnitsMTD').textContent = unitsMTD.toLocaleString();
    if (el('rptRejected')) el('rptRejected').textContent = rejected.toLocaleString();
    if (el('rptPassRate')) el('rptPassRate').textContent = passRate + '%';

    // Production Line Chart
    const lineCanvas = document.getElementById('productionLineChart');
    if (lineCanvas && lineCanvas.getContext) {
        const ctx = lineCanvas.getContext('2d');
        const w = lineCanvas.offsetWidth || 300;
        lineCanvas.width = w;
        const h = 90;
        ctx.clearRect(0, 0, w, h);
        const maxVal = Math.max(...prodByMonth, 1);
        const padL = 10, padR = 10, padT = 10, padB = 22;
        const chartW = w - padL - padR;
        const chartH = h - padT - padB;
        const stepX = chartW / (months6Labels.length - 1);
        ctx.strokeStyle = '#f0ebe3';
        ctx.lineWidth = 1;
        [0.25, 0.5, 0.75, 1].forEach(f => {
            const y = padT + chartH * (1 - f);
            ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        });
        ctx.beginPath();
        ctx.strokeStyle = '#3498DB';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        prodByMonth.forEach((v, i) => {
            const x = padL + i * stepX;
            const y = padT + chartH * (1 - v / maxVal);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.beginPath();
        prodByMonth.forEach((v, i) => {
            const x = padL + i * stepX;
            const y = padT + chartH * (1 - v / maxVal);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.lineTo(padL + (months6Labels.length - 1) * stepX, padT + chartH);
        ctx.lineTo(padL, padT + chartH);
        ctx.closePath();
        ctx.fillStyle = 'rgba(52,152,219,0.08)';
        ctx.fill();
        prodByMonth.forEach((v, i) => {
            const x = padL + i * stepX;
            const y = padT + chartH * (1 - v / maxVal);
            ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 2 * Math.PI); ctx.fillStyle = '#3498DB'; ctx.fill();
            ctx.beginPath(); ctx.arc(x, y, 2, 0, 2 * Math.PI); ctx.fillStyle = 'white'; ctx.fill();
        });
        ctx.fillStyle = '#aaa';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        months6Labels.forEach((label, i) => ctx.fillText(label, padL + i * stepX, h - 4));
    }

    // --- Inventory ---
    const invBarsEl = el('rptInventoryBars');
    if (invBarsEl) {
        const grouped = {};
        inventoryItems.forEach(item => {
            const key = item.itemName || item.name || 'Unknown';
            if (!grouped[key]) grouped[key] = { qty: 0, min: item.minStock || item.minimumStock || item.reorderLevel || 0 };
            grouped[key].qty += (item.quantity || 0);
        });
        const sorted = Object.entries(grouped).sort((a, b) => b[1].qty - a[1].qty).slice(0, 6);
        const maxQty = Math.max(...sorted.map(s => s[1].qty), 1);
        let lowCount = 0;
        if (sorted.length === 0) {
            invBarsEl.innerHTML = '<div style="text-align:center;color:#aaa;font-size:0.85rem;padding:1rem 0;">No inventory data</div>';
        } else {
            invBarsEl.innerHTML = sorted.map(([name, info]) => {
                const pct = Math.round((info.qty / maxQty) * 100);
                const isLow = info.min > 0 && info.qty <= info.min;
                if (isLow) lowCount++;
                const barColor = pct > 60 ? '#27AE60' : pct > 30 ? '#F39C12' : '#E74C3C';
                return `<div>
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.2rem;">
                        <span style="color:${isLow ? '#E74C3C' : '#444'};font-weight:${isLow ? '700' : '400'};">${name}</span>
                        <span style="color:${barColor};font-weight:700;">${pct}%</span>
                    </div>
                    <div style="height:6px;background:#f0ebe3;border-radius:3px;overflow:hidden;">
                        <div style="height:100%;width:${pct}%;background:${barColor};border-radius:3px;"></div>
                    </div>
                </div>`;
            }).join('');
            if (lowCount > 0 && el('rptLowStockBadge')) {
                el('rptLowStockBadge').textContent = lowCount + ' critical';
                el('rptLowStockBadge').style.display = '';
            }
        }
    }
    const lowStock = inventoryItems.filter(i => (i.minStock || i.minimumStock || i.reorderLevel || 0) > 0 && (i.quantity || 0) <= (i.minStock || i.minimumStock || i.reorderLevel || 0)).length;
    if (el('rptInventoryValue')) el('rptInventoryValue').textContent = inventoryItems.length + ' items';
    if (el('rptInventoryBadge')) el('rptInventoryBadge').innerHTML = lowStock > 0
        ? `<span style="font-size:0.72rem;color:#E74C3C;font-weight:700;background:rgba(231,76,60,0.1);padding:0.15rem 0.5rem;border-radius:20px;">${lowStock} low items</span>`
        : `<span style="font-size:0.72rem;color:#27AE60;font-weight:700;background:rgba(39,174,96,0.1);padding:0.15rem 0.5rem;border-radius:20px;">All stocked</span>`;

    // --- Billing ---
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const isThisMonth = b => { const d = new Date(b.createdAt || b.dueDate || 0); return d >= thisMonthStart; };
    const paidInvoices = billings.filter(b => (b.status || '').toLowerCase() === 'paid' && b.type !== 'production_receipt');
    const outstandingInvoices = billings.filter(b => ['unpaid', 'pending', 'outstanding'].includes((b.status || '').toLowerCase()) && b.type !== 'production_receipt');
    const overdueInvoices = billings.filter(b => (b.status || '').toLowerCase() === 'overdue' && b.type !== 'production_receipt');
    const paidThisMonth = paidInvoices.filter(isThisMonth);
    const paidTotal = paidThisMonth.reduce((s, b) => s + (parseFloat(b.amount) || 0), 0);
    const paidAllTime = paidInvoices.reduce((s, b) => s + (parseFloat(b.amount) || 0), 0);
    const outstandingTotal = outstandingInvoices.reduce((s, b) => s + (parseFloat(b.amount) || 0), 0);
    const overdueTotal = overdueInvoices.reduce((s, b) => s + (parseFloat(b.amount) || 0), 0);
    const billingGrandTotal = paidTotal + outstandingTotal + overdueTotal;
    const fmt = v => '\u20B1' + v.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const fmtK = v => v >= 1000000 ? '\u20B1' + (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? '\u20B1' + (v / 1000).toFixed(0) + 'K' : '\u20B1' + v.toFixed(0);

    if (el('rptTotalRevenue')) el('rptTotalRevenue').textContent = fmtK(paidTotal);
    if (el('rptRevenueBadge')) el('rptRevenueBadge').innerHTML = `<span style="font-size:0.72rem;color:#3498DB;font-weight:700;background:rgba(52,152,219,0.1);padding:0.15rem 0.5rem;border-radius:20px;">This month</span>`;
    if (el('rptBillingTotalBadge')) el('rptBillingTotalBadge').textContent = fmtK(billingGrandTotal) + ' billed';
    if (el('rptBillingPaid')) el('rptBillingPaid').textContent = fmt(paidTotal);
    if (el('rptBillingOutstanding')) el('rptBillingOutstanding').textContent = fmt(outstandingTotal);
    if (el('rptBillingOverdue')) el('rptBillingOverdue').textContent = fmt(overdueTotal);

    // Billing Donut
    const billingCanvas = document.getElementById('billingDonut');
    if (billingCanvas && billingCanvas.getContext) {
        const ctx = billingCanvas.getContext('2d');
        const vals = [paidTotal, outstandingTotal, overdueTotal];
        const colors = ['#27AE60', '#F39C12', '#E74C3C'];
        const total = vals.reduce((s, v) => s + v, 0) || 1;
        let startAngle = -Math.PI / 2;
        ctx.clearRect(0, 0, 110, 110);
        vals.forEach((val, i) => {
            const slice = (val / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.moveTo(55, 55);
            ctx.arc(55, 55, 50, startAngle, startAngle + slice);
            ctx.closePath();
            ctx.fillStyle = colors[i];
            ctx.fill();
            startAngle += slice;
        });
        ctx.beginPath();
        ctx.arc(55, 55, 30, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
    }

    // --- Employees ---
    const activeEmployees = employees.filter(e => (e.status || 'active').toLowerCase() === 'active');
    const totalEmployees = activeEmployees.length;
    if (el('rptTotalPayrolls')) el('rptTotalPayrolls').textContent = totalEmployees;
    if (el('rptPayrollBadge')) el('rptPayrollBadge').innerHTML = `<span style="font-size:0.72rem;color:#F39C12;font-weight:700;background:rgba(243,156,18,0.1);padding:0.15rem 0.5rem;border-radius:20px;">${totalEmployees} active</span>`;
    if (el('rptEmpActiveBadge')) el('rptEmpActiveBadge').textContent = totalEmployees + ' active';
    const depts = ['Cutting', 'Sewing', 'Finishing', 'QC', 'Packaging'];
    const deptColors = ['#D4AF37', '#27AE60', '#3498DB', '#8B7355', '#F39C12'];
    const deptCounts = depts.map(dept => activeEmployees.filter(e => (e.department || '').toLowerCase() === dept.toLowerCase()).length);
    const maxEmp = Math.max(...deptCounts, 1);
    const presentCount = Math.round(totalEmployees * 0.94);
    const leaveCount = Math.round(totalEmployees * 0.04);
    const absentCount = Math.max(totalEmployees - presentCount - leaveCount, 0);
    const overtimeHrs = (AppState.employeeAttendance || []).reduce((s, a) => s + (a.overtimeHours || 0), 0);
    if (el('rptEmpPresent')) el('rptEmpPresent').textContent = presentCount + ' (' + Math.round((presentCount / Math.max(totalEmployees, 1)) * 100) + '%)';
    if (el('rptEmpLeave')) el('rptEmpLeave').textContent = leaveCount;
    if (el('rptEmpAbsent')) el('rptEmpAbsent').textContent = absentCount;
    if (el('rptEmpOvertime')) el('rptEmpOvertime').textContent = overtimeHrs + ' hrs';

    // Employees Bar Chart
    const barCanvas = document.getElementById('employeesBarChart');
    if (barCanvas && barCanvas.getContext) {
        const ctx = barCanvas.getContext('2d');
        const w = barCanvas.offsetWidth || 240;
        barCanvas.width = w;
        const h = 100;
        ctx.clearRect(0, 0, w, h);
        const padL = 8, padR = 8, padT = 8, padB = 20;
        const chartW = w - padL - padR;
        const chartH = h - padT - padB;
        const gap = chartW / depts.length;
        const barW = gap * 0.55;
        depts.forEach((dept, i) => {
            const barH = deptCounts[i] > 0 ? Math.max((deptCounts[i] / maxEmp) * chartH, 4) : 4;
            const x = padL + i * gap + gap * 0.225;
            const y = padT + chartH - barH;
            ctx.fillStyle = deptColors[i];
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(x, y, barW, barH, [3, 3, 0, 0]);
            } else {
                ctx.rect(x, y, barW, barH);
            }
            ctx.fill();
            ctx.fillStyle = '#aaa';
            ctx.font = '9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(dept.substring(0, 3), x + barW / 2, h - 5);
        });
    }
}

function exportReportsDashboard() {
    exportInvoicesCSV();
}



// View invoice details
function viewReportInvoice(invoiceId) {
    const invoice = (AppState.billings || []).find(b => b.invoiceId === invoiceId);
    if (!invoice) {
        showMessage('Error', 'Invoice not found', 'error');
        return;
    }
    const modal = createModal('Invoice Details', `
        <div style="padding:1.5rem;">
            <p><strong>Invoice ID:</strong> ${invoice.invoiceId}</p>
            <p><strong>Customer:</strong> ${invoice.customerName || '-'}</p>
            <p><strong>Amount:</strong> PHP ${(invoice.amount || 0).toFixed(2)}</p>
            <p><strong>Status:</strong> ${invoice.status || 'paid'}</p>
            <p><strong>Date:</strong> ${invoice.createdDate || '-'}</p>
            <p style="margin-top:1.5rem;font-size:0.85rem;color:#666;">Order Ref: ${invoice.orderRef || '-'}</p>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Delete invoice
function deleteReportInvoice(invoiceId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete invoices', 'error');
        return;
    }
    const invoiceIndex = (AppState.billings || []).findIndex(b => b.invoiceId === invoiceId);
    if (invoiceIndex === -1) {
        showMessage('Error', 'Invoice not found', 'error');
        return;
    }
    const modal = createModal('Confirm Delete', `
        <div style="padding:1.5rem;">
            <p style="margin:0 0 1.5rem 0;color:#333;">Are you sure you want to delete this invoice? This action cannot be undone.</p>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button class="btn-secondary" onclick="closeModal()" style="padding:0.75rem 1.5rem;border:1px solid #DDD;background:#F5F5F5;border-radius:6px;cursor:pointer;font-weight:600;">Cancel</button>
                <button class="btn-danger" onclick="confirmDeleteInvoice('${invoiceId}')" style="padding:0.75rem 1.5rem;border:none;background:#E74C3C;color:white;border-radius:6px;cursor:pointer;font-weight:600;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Confirm and execute invoice deletion
async function confirmDeleteInvoice(invoiceId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete invoices', 'error');
        return;
    }
    showLoading('Deleting invoice...');
    const invoiceIndex = (AppState.billings || []).findIndex(b => b.invoiceId === invoiceId);
    if (invoiceIndex === -1) {
        hideLoading();
        return;
    }
    AppState.billings.splice(invoiceIndex, 1);
    try {
        await syncNowImmediate('billings');
        hideLoading();
        closeModal();
        showMessage('Success', 'Invoice deleted successfully', 'success');
        renderRecentInvoices();
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete invoice: ' + err.message, 'error');
    }
}

function renderRecentInvoices() {
    const body = document.getElementById('rptInvoicesBody');
    const countEl = document.getElementById('invoiceTabCount');
    if (!body) return;
    // Only show paid invoices in reports
    const invoices = (AppState.billings || []).filter(b => (b.status || '').toLowerCase() === 'paid' && b.type !== 'production_receipt').slice().reverse();
    if (countEl) countEl.textContent = invoices.length;
    if (invoices.length === 0) {
        body.innerHTML = '<tr style="border-bottom:1px solid var(--border);"><td colspan="5" style="padding:1rem;text-align:center;color:var(--text-muted);">No invoices found</td></tr>';
        return;
    }
    const isAdmin = isAdminUser();
    body.innerHTML = invoices.slice(0, 20).map(i => `
        <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:1rem 1.5rem;">${i.invoiceId || '-'}</td>
            <td style="padding:1rem 1.5rem;">${i.customerName || '-'}</td>
            <td style="padding:1rem 1.5rem;text-align:right;">PHP ${(i.amount || 0).toFixed(2)}</td>
            <td style="padding:1rem 1.5rem;"><span style="font-size:0.8rem;padding:0.25rem 0.5rem;background:#E8F5E9;color:#2E7D32;border-radius:3px;">${i.status || 'paid'}</span></td>
            <td style="padding:1rem 1.5rem;">${i.createdDate || '-'}</td>
            <td style="padding:1rem 1.5rem;text-align:center;">
                <div class="gt-btn-group"><button class="gt-btn-action gt-btn-view" onclick="viewReportInvoice('${i.invoiceId}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteReportInvoice('${i.invoiceId}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div>
            </td>
        </tr>
    `).join('');
}

// View delivery details
function viewReportDelivery(deliveryId) {
    const delivery = (AppState.deliveries || []).find(d => d.deliveryId === deliveryId);
    if (!delivery) {
        showMessage('Error', 'Delivery not found', 'error');
        return;
    }
    const order = AppState.orders.find(o => o.orderId === delivery.orderRef);
    const modal = createModal('Delivery Details', `
        <div style="padding:1.5rem;">
            <p><strong>Delivery ID:</strong> ${delivery.deliveryId}</p>
            <p><strong>Order Ref:</strong> ${delivery.orderRef || '-'}</p>
            <p><strong>Customer:</strong> ${order?.customerName || '-'}</p>
            <p><strong>Status:</strong> ${delivery.status || 'pending'}</p>
            <p><strong>Date:</strong> ${delivery.createdDate || '-'}</p>
            <p><strong>Delivery Address:</strong> ${delivery.address || '-'}</p>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Delete delivery
function deleteReportDelivery(deliveryId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete deliveries', 'error');
        return;
    }
    const deliveryIndex = (AppState.deliveries || []).findIndex(d => d.deliveryId === deliveryId);
    if (deliveryIndex === -1) {
        showMessage('Error', 'Delivery not found', 'error');
        return;
    }
    const modal = createModal('Confirm Delete', `
        <div style="padding:1.5rem;">
            <p style="margin:0 0 1.5rem 0;color:#333;">Are you sure you want to delete this delivery? This action cannot be undone.</p>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button class="btn-secondary" onclick="closeModal()" style="padding:0.75rem 1.5rem;border:1px solid #DDD;background:#F5F5F5;border-radius:6px;cursor:pointer;font-weight:600;">Cancel</button>
                <button class="btn-danger" onclick="confirmDeleteDelivery('${deliveryId}')" style="padding:0.75rem 1.5rem;border:none;background:#E74C3C;color:white;border-radius:6px;cursor:pointer;font-weight:600;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Confirm and execute delivery deletion
async function confirmDeleteDelivery(deliveryId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete deliveries', 'error');
        return;
    }
    showLoading('Deleting delivery...');
    const deliveryIndex = (AppState.deliveries || []).findIndex(d => d.deliveryId === deliveryId);
    if (deliveryIndex === -1) {
        hideLoading();
        return;
    }
    AppState.deliveries.splice(deliveryIndex, 1);
    try {
        await syncNowImmediate('deliveries');
        hideLoading();
        closeModal();
        showMessage('Success', 'Delivery deleted successfully', 'success');
        renderRecentDeliveries();
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete delivery: ' + err.message, 'error');
    }
}

function renderRecentDeliveries() {
    const body = document.getElementById('rptDeliveriesBody');
    const countEl = document.getElementById('deliveryTabCount');
    if (!body) return;
    // Include all deliveries
    const deliveries = (AppState.deliveries || []).slice().reverse();
    if (countEl) countEl.textContent = deliveries.length;
    if (deliveries.length === 0) {
        body.innerHTML = '<tr style="border-bottom:1px solid var(--border);"><td colspan="5" style="padding:1rem;text-align:center;color:var(--text-muted);">No deliveries found</td></tr>';
        return;
    }
    const isAdmin = isAdminUser();
    body.innerHTML = deliveries.slice(0, 20).map(d => {
        const order = AppState.orders.find(o => o.orderId === d.orderRef);
        const statusBadge = `<span style="font-size:0.8rem;padding:0.25rem 0.5rem;background:#E8F5E9;color:#2E7D32;border-radius:3px;">${d.status || 'pending'}</span>`;
        return `
        <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:1rem 1.5rem;">${d.deliveryId || '-'}</td>
            <td style="padding:1rem 1.5rem;">${d.orderRef || '-'}</td>
            <td style="padding:1rem 1.5rem;">${order?.customerName || '-'}</td>
            <td style="padding:1rem 1.5rem;">${statusBadge}</td>
            <td style="padding:1rem 1.5rem;">${d.createdDate || '-'}</td>
            <td style="padding:1rem 1.5rem;text-align:center;">
                <div class="gt-btn-group"><button class="gt-btn-action gt-btn-view" onclick="viewReportDelivery('${d.deliveryId}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteReportDelivery('${d.deliveryId}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div>
            </td>
        </tr>
    `;
    }).join('');
}

// View receipt details
function viewReportReceipt(receiptId) {
    const receipt = (AppState.billings || []).find(b => b.receiptId === receiptId);
    if (!receipt) {
        showMessage('Error', 'Receipt not found', 'error');
        return;
    }
    const itemsHtml = (receipt.items || []).map(it => `${it.description}: ${it.quantity} x PHP ${it.unitPrice.toFixed(2)} = PHP ${it.subtotal.toFixed(2)}`).join('<br>');
    const modal = createModal('Receipt Details', `
        <div style="padding:1.5rem;">
            <p><strong>Receipt ID:</strong> ${receipt.receiptId}</p>
            <p><strong>Batch ID:</strong> ${receipt.batchId || '-'}</p>
            <p><strong>Order Ref:</strong> ${receipt.orderRef || '-'}</p>
            <p><strong>Customer:</strong> ${receipt.customerName || '-'}</p>
            <p><strong>Items:</strong><br>${itemsHtml || '-'}</p>
            <p><strong>Total:</strong> PHP ${(receipt.total || 0).toFixed(2)}</p>
            <p><strong>Date:</strong> ${receipt.date || '-'}</p>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Delete receipt
function deleteReportReceipt(receiptId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete receipts', 'error');
        return;
    }
    const receiptIndex = (AppState.billings || []).findIndex(b => b.receiptId === receiptId);
    if (receiptIndex === -1) {
        showMessage('Error', 'Receipt not found', 'error');
        return;
    }
    const modal = createModal('Confirm Delete', `
        <div style="padding:1.5rem;">
            <p style="margin:0 0 1.5rem 0;color:#333;">Are you sure you want to delete this receipt? This action cannot be undone.</p>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button class="btn-secondary" onclick="closeModal()" style="padding:0.75rem 1.5rem;border:1px solid #DDD;background:#F5F5F5;border-radius:6px;cursor:pointer;font-weight:600;">Cancel</button>
                <button class="btn-danger" onclick="confirmDeleteReceipt('${receiptId}')" style="padding:0.75rem 1.5rem;border:none;background:#E74C3C;color:white;border-radius:6px;cursor:pointer;font-weight:600;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

// Confirm and execute receipt deletion
async function confirmDeleteReceipt(receiptId) {
    if (!isAdminUser()) {
        showMessage('Access Denied', 'Only administrators can delete receipts', 'error');
        return;
    }
    showLoading('Deleting receipt...');
    const receiptIndex = (AppState.billings || []).findIndex(b => b.receiptId === receiptId);
    if (receiptIndex === -1) {
        hideLoading();
        return;
    }
    AppState.billings.splice(receiptIndex, 1);
    try {
        await syncNowImmediate('billings');
        hideLoading();
        closeModal();
        showMessage('Success', 'Receipt deleted successfully', 'success');
        renderRecentReceipts();
    } catch (err) {
        hideLoading();
        showMessage('Error', 'Failed to delete receipt: ' + err.message, 'error');
    }
}

function renderRecentReceipts() {
    const body = document.getElementById('rptReceiptsBody');
    const countEl = document.getElementById('receiptTabCount');
    if (!body) return;
    // Get production receipts
    const receipts = (AppState.billings || []).filter(b => b.type === 'production_receipt').slice().reverse();
    if (countEl) countEl.textContent = receipts.length;
    if (receipts.length === 0) {
        body.innerHTML = '<tr style="border-bottom:1px solid var(--border);"><td colspan="5" style="padding:1rem;text-align:center;color:var(--text-muted);">No receipts found</td></tr>';
        return;
    }
    const isAdmin = isAdminUser();
    body.innerHTML = receipts.slice(0, 20).map(r => `
        <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:1rem 1.5rem;">${r.receiptId || r.invoiceId || '-'}</td>
            <td style="padding:1rem 1.5rem;">${r.orderRef || '-'}</td>
            <td style="padding:1rem 1.5rem;">${r.customerName || '-'}</td>
            <td style="padding:1rem 1.5rem;text-align:right;">PHP ${(r.total || 0).toFixed(2)}</td>
            <td style="padding:1rem 1.5rem;">${r.date || '-'}</td>
            <td style="padding:1rem 1.5rem;text-align:center;">
                <div class="gt-btn-group"><button class="gt-btn-action gt-btn-view" onclick="viewReportReceipt('${r.receiptId}')" title="View"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `<button class="gt-btn-action gt-btn-delete" onclick="deleteReportReceipt('${r.receiptId}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div>
            </td>
        </tr>
    `).join('');
}

// Switch report tab with new inventory-style structure
function switchReportTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.reports-tab-content').forEach(tab => {
        tab.style.display = 'none';
    });

    // Reset all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.style.background = '#F0EBE3';
        btn.style.color = '#2C3639';
        btn.style.boxShadow = '0 2px 8px rgba(44, 54, 57, 0.06)';
    });

    // Show selected tab
    if (tabName === 'invoices') {
        document.getElementById('rptInvoicesTab').style.display = 'block';
        renderRecentInvoices();
    } else if (tabName === 'receipts') {
        document.getElementById('rptReceiptsTab').style.display = 'block';
        renderRecentReceipts();
    }

    // Highlight selected button
    const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.style.background = 'linear-gradient(135deg, #D4AF37, #B8941E)';
        activeBtn.style.color = 'white';
        activeBtn.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
    }
    // Save tab state
    localStorage.setItem('lastTab_reports', tabName);
}

// Filter report tab by search input
function filterReportTab(tabName) {
    if (tabName === 'invoices') {
        filterInvoiceSearch();
    } else if (tabName === 'receipts') {
        filterReceiptSearch();
    }
}
// Normalize text for searching: lowercase, collapse whitespace, remove punctuation
function normalizeForSearch(s) {
    if (!s) return '';
    return String(s).toLowerCase().replace(/[\u2018\u2019\u201c\u201d]/g, "'").replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Return true if all tokens in `query` are present in `haystack` (both normalized)
function tokensMatch(haystack, query) {
    const hay = normalizeForSearch(haystack);
    const q = normalizeForSearch(query);
    if (!q) return true; // empty query matches everything
    const tokens = q.split(' ');
    return tokens.every(t => hay.indexOf(t) !== -1);
}

function filterInvoiceSearch() {
    const search = (document.getElementById('invoiceSearch')?.value || '');
    const rows = document.querySelectorAll('#rptInvoicesBody tr');
    rows.forEach(row => {
        const text = row.textContent || '';
        row.style.display = tokensMatch(text, search) ? '' : 'none';
    });
}

function filterDeliverySearch() {
    const search = (document.getElementById('deliverySearch')?.value || '');
    const rows = document.querySelectorAll('#rptDeliveriesBody tr');
    rows.forEach(row => {
        const text = row.textContent || '';
        row.style.display = tokensMatch(text, search) ? '' : 'none';
    });
}

function filterReceiptSearch() {
    const search = (document.getElementById('receiptSearch')?.value || '');
    const rows = document.querySelectorAll('#rptReceiptsBody tr');
    rows.forEach(row => {
        const text = row.textContent || '';
        row.style.display = tokensMatch(text, search) ? '' : 'none';
    });
}


function exportInvoicesCSV() {
    // Export only paid invoices from reports
    const list = (AppState.billings || []).filter(b => (b.status || '').toLowerCase() === 'paid');
    if (!list.length) { showMessage('Export', 'No paid invoices to export', 'info'); return; }
    const rows = [['Invoice ID', 'Order Ref', 'Customer', 'Amount', 'Due Date', 'Status', 'CreatedDate']];
    list.forEach(i => rows.push([i.invoiceId, i.orderRef || '', i.customerName || '', (i.amount || 0).toFixed(2), i.dueDate || '', i.status || '', i.createdDate || '']));
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    downloadCSV('invoices-export.csv', csv);
}

function downloadCSV(filename, csvContent) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    if (navigator.msSaveBlob) { navigator.msSaveBlob(blob, filename); } else {
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
// ==========================================================
// HISTORY TAB ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â Read-only attendance log by date
// ==========================================================

function initAttendanceHistory() {
    const picker = document.getElementById('historyDatePicker');
    if (picker && !picker.value) {
        picker.value = new Date().toISOString().split('T')[0];
    }
    renderAttendanceHistoryTable();
}

function historyGoToPrevDay() {
    const picker = document.getElementById('historyDatePicker');
    if (!picker) return;
    const d = new Date(picker.value || new Date());
    d.setDate(d.getDate() - 1);
    picker.value = d.toISOString().split('T')[0];
    renderAttendanceHistoryTable();
}

function historyGoToNextDay() {
    const picker = document.getElementById('historyDatePicker');
    if (!picker) return;
    const d = new Date(picker.value || new Date());
    d.setDate(d.getDate() + 1);
    picker.value = d.toISOString().split('T')[0];
    renderAttendanceHistoryTable();
}

function historyGoToToday() {
    const picker = document.getElementById('historyDatePicker');
    if (!picker) return;
    picker.value = new Date().toISOString().split('T')[0];
    renderAttendanceHistoryTable();
}

function renderAttendanceHistoryTable() {
    const tbody = document.getElementById('historyTableBody');
    const label = document.getElementById('historyDateLabel');
    if (!tbody) return;

    const picker = document.getElementById('historyDatePicker');
    const selectedDate = picker?.value || new Date().toISOString().split('T')[0];

    if (label) {
        const d = new Date(selectedDate + 'T00:00:00');
        label.textContent = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }

    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );

    if (activeEmployees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="padding:3rem;text-align:center;color:#9CA3AF;">No employees found</td></tr>';
        return;
    }

    const departmentColors = {
        'Sewing': '#E0F2FE', 'Cutting': '#FEF3C7', 'Quality Control': '#E9D5FF',
        'Packaging': '#FCE7F3', 'Designing': '#FCE7F3', 'Production': '#FEF3C7',
        'Administration': '#F3F4F6', 'Staff': '#F3F4F6'
    };
    const statusColors = {
        'Present': { bg: '#D1FAE5', text: '#065F46' },
        'Absent': { bg: '#FEE2E2', text: '#991B1B' },
        'Leave': { bg: '#FEF3C7', text: '#92400E' },
        'Sick Leave': { bg: '#DBEAFE', text: '#1E40AF' },
        'Late': { bg: '#FED7AA', text: '#C2410C' }
    };

    tbody.innerHTML = activeEmployees.map(emp => {
        const employeeId = emp.employeeId || emp.id || '';
        const name = emp.name || 'Unknown';
        const dept = emp.department || emp.role || 'N/A';
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const bgColor = departmentColors[dept] || '#F3F4F6';

        // Look up saved attendance record
        const record = (AppState.employeeAttendance || []).find(a =>
            a.employeeId === employeeId && a.date === selectedDate
        );

        const status = record?.status || 'Absent';
        const timeIn = record?.timeIn || '--';
        const timeOut = record?.timeOut || '--';

        // Calculate hours worked
        let hoursWorked = '--';
        if (record?.timeIn && record?.timeOut) {
            const [inH, inM] = record.timeIn.split(':').map(Number);
            const [outH, outM] = record.timeOut.split(':').map(Number);
            const totalMins = (outH * 60 + outM) - (inH * 60 + inM);
            if (totalMins > 0) {
                const hrs = (totalMins / 60).toFixed(1);
                hoursWorked = hrs + 'h';
            }
        }

        const otHrs = record?.overtimeHours ? record.overtimeHours + 'h' : '0';
        const sc = statusColors[status] || { bg: '#F3F4F6', text: '#6B7280' };

        return `
            <tr style="border-bottom:1px solid #F3F4F6;">
                <td style="padding:10px 12px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <div style="width:32px;height:32px;border-radius:50%;background:${bgColor};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;color:#374151;flex-shrink:0;">${initials}</div>
                        <div>
                            <div style="font-weight:600;color:#1F2937;font-size:12px;">${name}</div>
                            <div style="font-size:11px;color:#9CA3AF;">${employeeId}</div>
                        </div>
                    </div>
                </td>
                <td style="padding:10px 12px;">
                    <span style="display:inline-block;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:600;background:${bgColor};color:#374151;">${dept}</span>
                </td>
                <td style="padding:10px 12px;font-size:13px;color:#374151;">${timeIn}</td>
                <td style="padding:10px 12px;font-size:13px;color:#374151;">${timeOut}</td>
                <td style="padding:10px 12px;font-size:13px;font-weight:600;color:#374151;">${hoursWorked}</td>
                <td style="padding:10px 12px;font-size:13px;color:${otHrs !== '0' ? '#F59E0B' : '#9CA3AF'};font-weight:${otHrs !== '0' ? '700' : '400'};">${otHrs}</td>
                <td style="padding:10px 12px;">
                    <span style="display:inline-block;padding:4px 10px;border-radius:16px;font-size:11px;font-weight:600;background:${sc.bg};color:${sc.text};">${status}</span>
                </td>
            </tr>
        `;
    }).join('');
}

function exportAttendanceHistoryCSV() {
    const picker = document.getElementById('historyDatePicker');
    const selectedDate = picker?.value || new Date().toISOString().split('T')[0];
    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );

    const rows = [['Employee', 'Employee ID', 'Department', 'Time In', 'Time Out', 'Hours Worked', 'OT Hours', 'Status']];
    activeEmployees.forEach(emp => {
        const employeeId = emp.employeeId || emp.id || '';
        const record = (AppState.employeeAttendance || []).find(a =>
            a.employeeId === employeeId && a.date === selectedDate
        );
        const status = record?.status || 'Absent';
        const timeIn = record?.timeIn || '';
        const timeOut = record?.timeOut || '';
        let hoursWorked = '';
        if (record?.timeIn && record?.timeOut) {
            const [inH, inM] = record.timeIn.split(':').map(Number);
            const [outH, outM] = record.timeOut.split(':').map(Number);
            const totalMins = (outH * 60 + outM) - (inH * 60 + inM);
            if (totalMins > 0) hoursWorked = (totalMins / 60).toFixed(1) + 'h';
        }
        rows.push([emp.name || '', employeeId, emp.department || emp.role || '', timeIn, timeOut, hoursWorked, record?.overtimeHours || 0, status]);
    });
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    downloadCSV(`attendance-history-${selectedDate}.csv`, csv);
}

// ==========================================================
// WEEKLY PAYROLL TAB ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â Grouped by week, per-employee breakdown
// ==========================================================

function initWeeklyPayroll() {
    const fromEl = document.getElementById('weeklyFromDate');
    const toEl = document.getElementById('weeklyToDate');
    if (!fromEl || !toEl) return;

    if (!fromEl.value || !toEl.value) {
        // Default: current week (Mon-Sun)
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0=Sun
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        fromEl.value = monday.toISOString().split('T')[0];
        toEl.value = sunday.toISOString().split('T')[0];
    }
    renderWeeklyPayrollTable();
}

function renderWeeklyPayrollTable() {
    const container = document.getElementById('weeklyPayrollContent');
    if (!container) return;

    const fromEl = document.getElementById('weeklyFromDate');
    const toEl = document.getElementById('weeklyToDate');
    if (!fromEl?.value || !toEl?.value) {
        container.innerHTML = '<div style="text-align:center;padding:3rem;color:#9CA3AF;font-size:13px;">Select a date range to view weekly payroll</div>';
        return;
    }

    const fromDate = fromEl.value;
    const toDate = toEl.value;

    if (fromDate > toDate) {
        container.innerHTML = '<div style="text-align:center;padding:2rem;color:#EF4444;font-size:13px;font-weight:600;">From date must be before To date.</div>';
        return;
    }

    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );
    const attendance = AppState.employeeAttendance || [];

    // Group dates into ISO weeks within range
    const weeks = [];
    let cursor = new Date(fromDate + 'T00:00:00');
    const end = new Date(toDate + 'T00:00:00');

    while (cursor <= end) {
        // Start of this week bucket (align to Mon)
        const weekStart = new Date(cursor);
        const weekEnd = new Date(cursor);
        weekEnd.setDate(weekStart.getDate() + 6);
        if (weekEnd > end) weekEnd.setTime(end.getTime());

        weeks.push({
            label: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
            startStr: weekStart.toISOString().split('T')[0],
            endStr: weekEnd.toISOString().split('T')[0]
        });

        cursor.setDate(cursor.getDate() + 7);
    }

    if (weeks.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem;color:#9CA3AF;font-size:13px;">No data in range.</div>';
        return;
    }

    const OT_RATE_MULTIPLIER = 1.25; // OT pay = dailyRate / 8 * 1.25 per OT hour
    const DEDUCTION_RATE = 0.05;     // 5% deduction (SSS/Philhealth/Pag-ibig estimate)

    let weekHtml = '';

    weeks.forEach((week, wIdx) => {
        // Collect attendance records in this week range for each employee
        const rows = activeEmployees.map(emp => {
            const employeeId = emp.employeeId || emp.id || '';
            const dailyRate = parseFloat(emp.salary) || 0;
            const hourlyRate = dailyRate / 8;

            const weekRecords = attendance.filter(a => {
                return a.employeeId === employeeId && a.date >= week.startStr && a.date <= week.endStr;
            });

            const daysPresent = weekRecords.filter(a =>
                a.status === 'Present' || a.status === 'Late'
            ).length;

            const totalOTHours = weekRecords.reduce((sum, a) => sum + (parseFloat(a.overtimeHours) || 0), 0);
            const grossPay = (dailyRate * daysPresent) + (hourlyRate * OT_RATE_MULTIPLIER * totalOTHours);
            const deduction = grossPay * DEDUCTION_RATE;
            const netPay = grossPay - deduction;

            return { emp, employeeId, dailyRate, daysPresent, totalOTHours, grossPay, deduction, netPay };
        });

        const weekTotal = rows.reduce((sum, r) => sum + r.netPay, 0);
        const fmt = v => '\u20B1' + v.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        weekHtml += `
            <div style="margin-bottom:1.5rem; border:1px solid #F0EBE3; border-radius:12px; overflow:hidden;">
                <!-- Week header -->
                <div style="display:flex;align-items:center;justify-content:space-between;
                            padding:12px 18px; background:#FAFAF8; border-bottom:1px solid #F0EBE3;cursor:pointer;"
                     onclick="toggleWeekSection(${wIdx})">
                    <div>
                        <div style="font-weight:700;font-size:13.5px;color:#1F2937;">Week ${wIdx + 1}</div>
                        <div style="font-size:11.5px;color:#9CA3AF;margin-top:2px;">${week.label}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;">
                        <span style="font-family:'Playfair Display',serif;font-size:1.1rem;font-weight:700;color:#F59E0B;">${fmt(weekTotal)}</span>
                        <span id="weekChevron${wIdx}" style="color:#9CA3AF;font-size:16px;transition:transform 0.2s;">&#8963;</span>
                    </div>
                </div>

                <!-- Week body -->
                <div id="weekBody${wIdx}">
                    <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;font-size:0.875rem;">
                            <thead>
                                <tr style="background:#FAFAFA;border-bottom:1px solid #F3F4F6;">
                                    <th style="padding:9px 12px;text-align:left;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Employee</th>
                                    <th style="padding:9px 12px;text-align:right;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Daily Rate</th>
                                    <th style="padding:9px 12px;text-align:center;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Days Present</th>
                                    <th style="padding:9px 12px;text-align:center;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">OT Hrs</th>
                                    <th style="padding:9px 12px;text-align:right;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Gross Pay</th>
                                    <th style="padding:9px 12px;text-align:right;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Deductions</th>
                                    <th style="padding:9px 12px;text-align:right;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9CA3AF;">Net Pay</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rows.map(r => {
            const dept = r.emp.department || r.emp.role || '';
            const initials = (r.emp.name || '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            const deptColors = { 'Sewing': '#E0F2FE', 'Cutting': '#FEF3C7', 'Quality Control': '#E9D5FF', 'Packaging': '#FCE7F3', 'Designing': '#FCE7F3', 'Production': '#FEF3C7', 'Administration': '#F3F4F6' };
            const bg = deptColors[dept] || '#F3F4F6';
            return `
                                        <tr style="border-bottom:1px solid #F9F9F9;" data-emp-search="${(r.emp.name || '').toLowerCase()} ${r.employeeId.toLowerCase()}">
                                            <td style="padding:10px 12px;">
                                                <div style="display:flex;align-items:center;gap:8px;">
                                                    <div style="width:30px;height:30px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:10px;color:#374151;flex-shrink:0;">${initials}</div>
                                                    <div>
                                                        <div style="font-weight:600;color:#1F2937;font-size:12px;">${r.emp.name || 'Unknown'}</div>
                                                        <div style="font-size:11px;color:#9CA3AF;">${r.employeeId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style="padding:10px 12px;text-align:right;font-size:13px;color:#374151;">${fmt(r.dailyRate)}</td>
                                            <td style="padding:10px 12px;text-align:center;font-size:13px;font-weight:600;color:${r.daysPresent > 0 ? '#059669' : '#9CA3AF'};">${r.daysPresent}</td>
                                            <td style="padding:10px 12px;text-align:center;font-size:13px;color:${r.totalOTHours > 0 ? '#F59E0B' : '#9CA3AF'};font-weight:${r.totalOTHours > 0 ? '700' : '400'};">${r.totalOTHours > 0 ? r.totalOTHours + 'h' : '0'}</td>
                                            <td style="padding:10px 12px;text-align:right;font-size:13px;color:#1F2937;">${fmt(r.grossPay)}</td>
                                            <td style="padding:10px 12px;text-align:right;font-size:13px;color:#EF4444;">-${fmt(r.deduction)}</td>
                                            <td style="padding:10px 12px;text-align:right;font-size:13px;font-weight:700;color:#1F2937;">${fmt(r.netPay)}</td>
                                        </tr>
                                    `;
        }).join('')}
                            </tbody>
                            <tfoot>
                                <tr style="border-top:2px solid #F0EBE3;background:#FAFAF8;">
                                    <td colspan="6" style="padding:10px 12px;text-align:right;font-size:12px;font-weight:700;color:#6B7280;">Week Total Net Pay:</td>
                                    <td style="padding:10px 12px;text-align:right;font-family:'Playfair Display',serif;font-size:1rem;font-weight:700;color:#F59E0B;">${fmt(weekTotal)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = weekHtml;
}

function toggleWeekSection(idx) {
    const body = document.getElementById('weekBody' + idx);
    const chevron = document.getElementById('weekChevron' + idx);
    if (!body) return;
    const isHidden = body.style.display === 'none';
    body.style.display = isHidden ? '' : 'none';
    if (chevron) chevron.style.transform = isHidden ? '' : 'rotate(180deg)';
}

function exportWeeklyPayrollCSV() {
    const fromEl = document.getElementById('weeklyFromDate');
    const toEl = document.getElementById('weeklyToDate');
    if (!fromEl?.value || !toEl?.value) { showMessage('Export', 'Select a date range first.', 'info'); return; }

    const activeEmployees = (AppState.employees || []).filter(e =>
        e.status !== 'Terminated' && e.status !== 'Inactive'
    );
    const attendance = AppState.employeeAttendance || [];
    const OT_RATE_MULTIPLIER = 1.25;
    const DEDUCTION_RATE = 0.05;

    const rows = [['Employee', 'Employee ID', 'Daily Rate', 'Days Present', 'OT Hours', 'Gross Pay', 'Deductions', 'Net Pay', 'Week']];

    // Build weeks same way as render
    let cursor = new Date(fromEl.value + 'T00:00:00');
    const end = new Date(toEl.value + 'T00:00:00');
    let wIdx = 1;
    while (cursor <= end) {
        const weekStart = new Date(cursor);
        const weekEnd = new Date(cursor);
        weekEnd.setDate(weekStart.getDate() + 6);
        if (weekEnd > end) weekEnd.setTime(end.getTime());
        const startStr = weekStart.toISOString().split('T')[0];
        const endStr = weekEnd.toISOString().split('T')[0];

        activeEmployees.forEach(emp => {
            const employeeId = emp.employeeId || emp.id || '';
            const dailyRate = parseFloat(emp.salary) || 0;
            const hourlyRate = dailyRate / 8;
            const weekRecords = attendance.filter(a => a.employeeId === employeeId && a.date >= startStr && a.date <= endStr);
            const daysPresent = weekRecords.filter(a => a.status === 'Present' || a.status === 'Late').length;
            const totalOTHours = weekRecords.reduce((sum, a) => sum + (parseFloat(a.overtimeHours) || 0), 0);
            const grossPay = (dailyRate * daysPresent) + (hourlyRate * OT_RATE_MULTIPLIER * totalOTHours);
            const deduction = grossPay * DEDUCTION_RATE;
            const netPay = grossPay - deduction;
            rows.push([emp.name || '', employeeId, dailyRate.toFixed(2), daysPresent, totalOTHours, grossPay.toFixed(2), deduction.toFixed(2), netPay.toFixed(2), `Week ${wIdx} (${startStr} to ${endStr})`]);
        });
        cursor.setDate(cursor.getDate() + 7);
        wIdx++;
    }

    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    downloadCSV(`weekly-payroll-${fromEl.value}-to-${toEl.value}.csv`, csv);
}

function configurePayrollModuleView(moduleName) {
    const moduleMap = {
        employees: 'employees',
        attendance: 'attendance',
        payroll: 'payrolls'
    };
    const targetTab = moduleMap[moduleName] || 'employees';

    const tabButtons = Array.from(document.querySelectorAll('.payroll-nav-tab'));
    if (tabButtons.length) {
        const tabBar = tabButtons[0].parentElement;
        if (tabBar) tabBar.style.display = 'none';
    }

    const moduleTitles = {
        employees: {
            title: 'Employees Module',
            body: 'Manage employee profiles, staffing details, and workforce records from this section.'
        },
        attendance: {
            title: 'Attendance Module',
            body: 'Track daily attendance, time records, and attendance history for the workforce.'
        },
        payroll: {
            title: 'Payroll Module',
            body: 'Review payroll records and payroll summaries using the setup aligned with your employee submodule flow.'
        }
    };

    const shell = document.querySelector('#contentArea > div');
    if (shell) {
        const existing = document.getElementById('personnelModuleBanner');
        if (existing) existing.remove();

        const copy = moduleTitles[moduleName] || moduleTitles.employees;
        const banner = document.createElement('div');
        banner.id = 'personnelModuleBanner';
        banner.style.cssText = 'background:linear-gradient(135deg,#fffaf0,#f7f1e3);border:1px solid #eadfca;border-radius:14px;padding:1rem 1.25rem;margin-bottom:-0.25rem;';
        banner.innerHTML = `
            <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#B8941E;margin-bottom:6px;">Personnel</div>
            <div style="font-size:1.05rem;font-weight:700;color:#1F2937;margin-bottom:4px;">${copy.title}</div>
            <div style="font-size:13px;color:#6B7280;line-height:1.55;">${copy.body}</div>
        `;
        shell.prepend(banner);
    }

    localStorage.setItem('payrollLastTab', targetTab);
    if (typeof switchPayrollTab === 'function') switchPayrollTab(targetTab);
}

function loadEmployeesModule() {
    loadPayrollContent('employees');
    configurePayrollModuleView('employees');
}

function loadAttendanceModule() {
    loadPayrollContent('attendance');
    configurePayrollModuleView('attendance');
}

function loadPayrollModule() {
    loadPayrollContent('payrolls');
    configurePayrollModuleView('payroll');
}

function renderStaffAccountRows() {
    const currentUserId = String(AppState.currentUser?.uid || AppState.currentUser?.id || '');
    const users = Array.from(new Map(
        (AppState.employees || []).map(emp => {
            const key = String(emp.userId || emp.uid || emp.employeeId || emp.id || emp.email || emp.name || Math.random());
            return [key, emp];
        })
    ).values());

    if (!users.length) {
        return '<tr><td colspan="5" style="padding:1rem;text-align:center;color:#9CA3AF;">No staff-linked employee records found yet.</td></tr>';
    }

    return users.map(emp => {
        const accountId = String(emp.userId || emp.uid || emp.employeeId || emp.id || '');
        const canDelete = currentUserId && accountId && currentUserId !== accountId && typeof isAdminUser === 'function' && isAdminUser();
        return `
            <tr style="border-bottom:1px solid #F3F4F6;">
                <td style="padding:0.9rem 1rem;color:#1F2937;font-weight:600;">${emp.name || emp.fullName || '-'}</td>
                <td style="padding:0.9rem 1rem;color:#6B7280;">${emp.email || '-'}</td>
                <td style="padding:0.9rem 1rem;color:#6B7280;">${emp.department || '-'}</td>
                <td style="padding:0.9rem 1rem;color:#6B7280;">${emp.role || 'staff'}</td>
                <td style="padding:0.9rem 1rem;text-align:right;">
                    ${canDelete ? `<button onclick="openDeleteStaffAccountModal('${accountId}','${(emp.name || emp.fullName || 'Staff').replace(/'/g, "\\'")}')" style="padding:8px 12px;border:1px solid #FECACA;border-radius:8px;background:#FEF2F2;color:#DC2626;font-size:12px;font-weight:700;cursor:pointer;">Delete</button>` : '<span style="font-size:12px;color:#9CA3AF;">Unavailable</span>'}
                </td>
            </tr>
        `;
    }).join('');
}

function loadUserSettingsContent(section = 'account') {
    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;

    const currentUser = AppState.currentUser || {};
    const isAdmin = typeof isAdminUser === 'function' && isAdminUser();

    if (section === 'staff') {
        contentArea.innerHTML = `
            <div style="display:grid;gap:1.25rem;">
                <div style="background:linear-gradient(135deg,#fffaf0,#f5efe3);border:1px solid #eadfca;border-radius:16px;padding:1.4rem 1.5rem;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#B8941E;margin-bottom:6px;">Administration</div>
                    <div style="font-size:1.15rem;font-weight:700;color:#1F2937;margin-bottom:4px;">Staff Accounts</div>
                    <div style="font-size:13px;color:#6B7280;line-height:1.55;">Create, reset, and review staff login access from a dedicated page instead of using modals.</div>
                </div>
                ${isAdmin ? `
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;">
                        <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                            <div style="font-size:0.95rem;font-weight:700;color:#1F2937;margin-bottom:10px;">Create Staff Account</div>
                            <div style="display:grid;gap:10px;">
                                <input id="staffPage_name" type="text" placeholder="Full name" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <input id="staffPage_username" type="text" placeholder="Username" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <input id="staffPage_email" type="email" placeholder="Email address" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <input id="staffPage_password" type="password" placeholder="Password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <input id="staffPage_confirmPassword" type="password" placeholder="Confirm password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <select id="staffPage_role" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;background:white;">
                                    <option value="staff">Staff</option>
                                    <option value="administrator">Administrator</option>
                                </select>
                                <button onclick="submitStaffAccountPage()" style="padding:10px 16px;border:none;border-radius:10px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;font-weight:700;cursor:pointer;">Create Account</button>
                                <div id="staffPage_createFeedback" style="font-size:12px;color:#6B7280;"></div>
                            </div>
                        </div>
                        <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                            <div style="font-size:0.95rem;font-weight:700;color:#1F2937;margin-bottom:10px;">Reset Staff Password</div>
                            <div style="display:grid;gap:10px;">
                                <input id="staffReset_identifier" type="text" placeholder="Username or email" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <input id="staffReset_password" type="password" placeholder="New password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                                <button onclick="submitStaffPasswordResetPage()" style="padding:10px 16px;border:1px solid #E5E7EB;border-radius:10px;background:white;color:#374151;font-weight:700;cursor:pointer;">Reset Password</button>
                                <div id="staffPage_resetFeedback" style="font-size:12px;color:#6B7280;"></div>
                            </div>
                        </div>
                    </div>
                    <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                        <div style="font-size:0.95rem;font-weight:700;color:#1F2937;margin-bottom:12px;">Staff Accounts Overview</div>
                        <div style="overflow-x:auto;border:1px solid #F3F4F6;border-radius:12px;">
                            <table style="width:100%;border-collapse:collapse;font-size:13px;">
                                <thead style="background:#FAFAF9;">
                                    <tr>
                                        <th style="padding:0.9rem 1rem;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">Name</th>
                                        <th style="padding:0.9rem 1rem;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">Email</th>
                                        <th style="padding:0.9rem 1rem;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">Department</th>
                                        <th style="padding:0.9rem 1rem;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">Role</th>
                                        <th style="padding:0.9rem 1rem;text-align:right;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">Action</th>
                                    </tr>
                                </thead>
                                <tbody>${renderStaffAccountRows()}</tbody>
                            </table>
                        </div>
                    </div>
                ` : `
                    <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;font-size:13px;color:#6B7280;">
                        Administrator access is required to manage staff accounts.
                    </div>
                `}
            </div>
        `;
        return;
    }

    contentArea.innerHTML = `
        <div style="display:grid;gap:1.25rem;">
            <div style="background:linear-gradient(135deg,#fffaf0,#f5efe3);border:1px solid #eadfca;border-radius:16px;padding:1.4rem 1.5rem;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#B8941E;margin-bottom:6px;">Account</div>
                <div style="font-size:1.15rem;font-weight:700;color:#1F2937;margin-bottom:4px;">My Account</div>
                <div style="font-size:13px;color:#6B7280;line-height:1.55;">Manage your own credentials from a dedicated page while keeping the profile dropdown focused on sign out only.</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;">
                <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                    <div style="font-size:0.95rem;font-weight:700;color:#1F2937;margin-bottom:10px;">Profile Snapshot</div>
                    <div style="display:grid;gap:10px;font-size:13px;color:#4B5563;">
                        <div><strong>Name:</strong> ${currentUser.fullName || currentUser.username || 'Current User'}</div>
                        <div><strong>Email:</strong> ${currentUser.email || '-'}</div>
                        <div><strong>Role:</strong> ${currentUser.role || '-'}</div>
                    </div>
                </div>
                <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                    <div style="font-size:0.95rem;font-weight:700;color:#1F2937;margin-bottom:10px;">Change Password</div>
                    <div style="display:grid;gap:10px;">
                        <input id="account_currentPassword" type="password" placeholder="Current password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                        <input id="account_newPassword" type="password" placeholder="New password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                        <input id="account_confirmPassword" type="password" placeholder="Confirm new password" style="padding:10px 12px;border:1px solid #E5E7EB;border-radius:10px;font-size:13px;">
                        <button onclick="submitMyAccountPasswordChange()" style="padding:10px 16px;border:none;border-radius:10px;background:linear-gradient(135deg,#D4AF37,#B8941E);color:white;font-weight:700;cursor:pointer;">Update Password</button>
                        <div id="account_passwordFeedback" style="font-size:12px;color:#6B7280;"></div>
                    </div>
                </div>
            </div>
            <div style="background:white;border:1px solid #F0EBE3;border-radius:14px;padding:1.25rem;">
                <div style="font-size:0.95rem;font-weight:700;color:#DC2626;margin-bottom:8px;">Delete Account</div>
                <div style="font-size:13px;color:#6B7280;line-height:1.55;margin-bottom:12px;">Deleting your account removes your login access but preserves operational records for system continuity.</div>
                <button onclick="openDeleteAccountModal()" style="padding:10px 16px;border:1px solid #FECACA;border-radius:10px;background:#FEF2F2;color:#DC2626;font-weight:700;cursor:pointer;">Delete My Account</button>
            </div>
        </div>
    `;
}

function setInlineSettingsFeedback(elementId, message, isError = false) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.style.color = isError ? '#DC2626' : '#16A34A';
}

function submitMyAccountPasswordChange() {
    const currentPassword = document.getElementById('account_currentPassword')?.value || '';
    const newPassword = document.getElementById('account_newPassword')?.value || '';
    const confirmPassword = document.getElementById('account_confirmPassword')?.value || '';

    if (!currentPassword || !newPassword || !confirmPassword) {
        setInlineSettingsFeedback('account_passwordFeedback', 'Please complete all password fields.', true);
        return;
    }
    if (newPassword.length < 6) {
        setInlineSettingsFeedback('account_passwordFeedback', 'New password must be at least 6 characters.', true);
        return;
    }
    if (newPassword !== confirmPassword) {
        setInlineSettingsFeedback('account_passwordFeedback', 'New password and confirmation do not match.', true);
        return;
    }

    showLoading('Updating password...');
    apiRequest('/auth/change-password.php', 'POST', { currentPassword, newPassword })
        .then(() => {
            hideLoading();
            ['account_currentPassword', 'account_newPassword', 'account_confirmPassword'].forEach(id => {
                const field = document.getElementById(id);
                if (field) field.value = '';
            });
            setInlineSettingsFeedback('account_passwordFeedback', 'Password updated successfully.');
        })
        .catch(err => {
            hideLoading();
            setInlineSettingsFeedback('account_passwordFeedback', err.message || 'Failed to update password.', true);
        });
}

function submitStaffAccountPage() {
    const name = document.getElementById('staffPage_name')?.value.trim();
    const username = document.getElementById('staffPage_username')?.value.trim();
    const email = document.getElementById('staffPage_email')?.value.trim();
    const password = document.getElementById('staffPage_password')?.value;
    const confirmPassword = document.getElementById('staffPage_confirmPassword')?.value;
    const role = document.getElementById('staffPage_role')?.value || 'staff';

    if (!name || !username || !email || !password || !confirmPassword) {
        setInlineSettingsFeedback('staffPage_createFeedback', 'Please complete all staff account fields.', true);
        return;
    }
    if (password !== confirmPassword) {
        setInlineSettingsFeedback('staffPage_createFeedback', 'Passwords do not match.', true);
        return;
    }

    showLoading('Creating staff account...');
    apiRequest('/auth/register.php', 'POST', { username, fullName: name, email, password, role })
        .then(() => {
            hideLoading();
            ['staffPage_name', 'staffPage_username', 'staffPage_email', 'staffPage_password', 'staffPage_confirmPassword'].forEach(id => {
                const field = document.getElementById(id);
                if (field) field.value = '';
            });
            setInlineSettingsFeedback('staffPage_createFeedback', `Account created successfully for ${name}.`);
        })
        .catch(err => {
            hideLoading();
            setInlineSettingsFeedback('staffPage_createFeedback', err.message || 'Failed to create account.', true);
        });
}

function submitStaffPasswordResetPage() {
    const identifier = document.getElementById('staffReset_identifier')?.value.trim();
    const newPassword = document.getElementById('staffReset_password')?.value || '';

    if (!identifier || !newPassword) {
        setInlineSettingsFeedback('staffPage_resetFeedback', 'Please enter the username/email and the new password.', true);
        return;
    }
    if (newPassword.length < 6) {
        setInlineSettingsFeedback('staffPage_resetFeedback', 'New password must be at least 6 characters.', true);
        return;
    }

    showLoading('Resetting staff password...');
    apiRequest('/auth/admin-reset-password.php', 'POST', { identifier, newPassword })
        .then(() => {
            hideLoading();
            const idField = document.getElementById('staffReset_identifier');
            const pwField = document.getElementById('staffReset_password');
            if (idField) idField.value = '';
            if (pwField) pwField.value = '';
            setInlineSettingsFeedback('staffPage_resetFeedback', `Password reset successfully for ${identifier}.`);
        })
        .catch(err => {
            hideLoading();
            setInlineSettingsFeedback('staffPage_resetFeedback', err.message || 'Failed to reset password.', true);
        });
}

function openDeleteStaffAccountModal(uid, displayName) {
    if (!uid) {
        showMessage('Unavailable', 'This staff account is not linked to a deletable login record yet.', 'info');
        return;
    }

    const modal = createModal('Delete Staff Account', `
        <div style="padding:1rem;">
            <p style="margin:0 0 1rem 0;color:#374151;font-size:13px;line-height:1.6;">
                Delete the login account for <strong>${displayName}</strong>? This removes system access but keeps operational records.
            </p>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
                <button onclick="closeModal()" style="padding:10px 14px;border:1px solid #E5E7EB;border-radius:8px;background:white;color:#374151;font-weight:600;cursor:pointer;">Cancel</button>
                <button onclick="deleteStaffAccountConfirmed('${uid}')" style="padding:10px 14px;border:none;border-radius:8px;background:#DC2626;color:white;font-weight:700;cursor:pointer;">Delete</button>
            </div>
        </div>
    `);
    document.getElementById('modalContainer').appendChild(modal);
    modal.classList.add('active');
}

function deleteStaffAccountConfirmed(uid) {
    showLoading('Deleting staff account...');
    apiRequest('/users/delete.php', 'DELETE', { uid })
        .then(() => {
            hideLoading();
            closeModal();
            showMessage('Success', 'Staff account deleted successfully.', 'success');
        })
        .catch(err => {
            hideLoading();
            showMessage('Error', err.message || 'Failed to delete staff account.', 'error');
        });
}





