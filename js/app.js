// Main Application Logic

let currentMonth = getCurrentMonth();
let isEditMode = false;
let editingExpenseId = null;

/**
 * Initialize application
 */
function initializeApp() {
    // Check LocalStorage availability
    if (!isLocalStorageAvailable()) {
        alert('LocalStorage is not available. Data will not be saved.');
        return;
    }

    // Load data
    initializeDefaultCategories();
    loadAllExpenses();

    // Set current month to today
    currentMonth = getCurrentMonth();

    // Initialize UI
    renderMonthDisplay();
    renderCategoryDropdown('expense-category');
    renderMonthlyView();
    renderCategoryList();

    // Set today's date as default
    document.getElementById('expense-date').value = getTodayDate();

    // Initialize event listeners
    initializeEventListeners();
    initializeCategoryEvents();
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', handleTabClick);
    });

    // Month navigation
    document.getElementById('prev-month').addEventListener('click', handlePrevMonth);
    document.getElementById('next-month').addEventListener('click', handleNextMonth);

    // Expense form
    document.getElementById('expense-form').addEventListener('submit', handleExpenseSubmit);
    document.getElementById('cancel-btn').addEventListener('click', handleCancelEdit);

    // Export/Import
    document.getElementById('export-json-btn').addEventListener('click', handleExportJSON);
    document.getElementById('export-csv-btn').addEventListener('click', handleExportCSV);
    document.getElementById('import-file').addEventListener('change', handleImportFile);
    document.getElementById('clear-data-btn').addEventListener('click', handleClearData);
}

/**
 * Handle tab click
 */
function handleTabClick(e) {
    const tabName = e.target.dataset.tab;
    
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-view`).classList.add('active');

    // Update charts if consolidated view
    if (tabName === 'consolidated') {
        renderConsolidatedView();
        updateChartsOnViewChange();
    }

    // Update category list if settings view
    if (tabName === 'settings') {
        renderCategoryList();
    }
}

/**
 * Handle previous month button
 */
function handlePrevMonth() {
    currentMonth = getPreviousMonth(currentMonth);
    renderMonthDisplay();
    renderMonthlyView();
}

/**
 * Handle next month button
 */
function handleNextMonth() {
    currentMonth = getNextMonth(currentMonth);
    renderMonthDisplay();
    renderMonthlyView();
}

/**
 * Render month display
 */
function renderMonthDisplay() {
    document.getElementById('current-month-display').textContent = getMonthName(currentMonth);
}

/**
 * Handle expense form submit
 */
function handleExpenseSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    clearFormErrors();

    // Get form data
    const formData = {
        date: document.getElementById('expense-date').value,
        category: document.getElementById('expense-category').value,
        amount: document.getElementById('expense-amount').value,
        description: document.getElementById('expense-description').value
    };

    // Add or update expense
    let result;
    if (isEditMode && editingExpenseId) {
        result = updateExpense(editingExpenseId, formData);
    } else {
        result = addExpense(formData);
    }

    if (result.success) {
        // Reset form
        document.getElementById('expense-form').reset();
        document.getElementById('expense-date').value = getTodayDate();
        
        // Exit edit mode
        exitEditMode();

        // Update month to show the expense
        const expenseMonth = formData.date.substring(0, 7);
        currentMonth = expenseMonth;
        renderMonthDisplay();

        // Refresh view
        renderMonthlyView();
    } else {
        // Show error
        showFormError(result.message);
    }
}

/**
 * Handle cancel edit button
 */
function handleCancelEdit() {
    exitEditMode();
    document.getElementById('expense-form').reset();
    document.getElementById('expense-date').value = getTodayDate();
    clearFormErrors();
}

/**
 * Enter edit mode
 * @param {string} expenseId - Expense ID to edit
 */
function enterEditMode(expenseId) {
    const expense = expenses.find(exp => exp.id === expenseId);
    if (!expense) return;

    isEditMode = true;
    editingExpenseId = expenseId;

    // Populate form
    document.getElementById('expense-date').value = expense.date;
    document.getElementById('expense-category').value = expense.category;
    document.getElementById('expense-amount').value = expense.amount;
    document.getElementById('expense-description').value = expense.description;

    // Update button text
    document.getElementById('submit-btn').textContent = 'Update Expense';
    document.getElementById('cancel-btn').style.display = 'inline-block';

    // Scroll to form
    document.querySelector('.expense-form-container').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Exit edit mode
 */
function exitEditMode() {
    isEditMode = false;
    editingExpenseId = null;
    document.getElementById('submit-btn').textContent = 'Add Expense';
    document.getElementById('cancel-btn').style.display = 'none';
}

/**
 * Handle edit expense button click
 * @param {string} expenseId - Expense ID
 */
function handleEditExpense(expenseId) {
    enterEditMode(expenseId);
}

/**
 * Handle delete expense button click
 * @param {string} expenseId - Expense ID
 */
function handleDeleteExpense(expenseId) {
    if (!confirm('Are you sure you want to delete this expense?')) {
        return;
    }

    const result = deleteExpense(expenseId);
    if (result.success) {
        renderMonthlyView();
    } else {
        alert(result.message);
    }
}

/**
 * Render monthly view
 */
function renderMonthlyView() {
    const tbody = document.getElementById('expense-table-body');
    const monthExpenses = getExpensesByMonth(currentMonth);
    const sortedExpenses = sortByDate(monthExpenses);

    // Clear table
    tbody.innerHTML = '';

    // Render expenses
    if (sortedExpenses.length === 0) {
        tbody.innerHTML = '<tr class="no-data"><td colspan="5">No expenses for this month</td></tr>';
    } else {
        sortedExpenses.forEach(expense => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDate(expense.date)}</td>
                <td>${expense.category}</td>
                <td>${formatCurrency(expense.amount)}</td>
                <td>${expense.description || '-'}</td>
                <td class="action-buttons">
                    <button class="btn btn-small btn-secondary" onclick="handleEditExpense('${expense.id}')">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="handleDeleteExpense('${expense.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Update monthly total
    const total = calculateMonthlyTotal(currentMonth);
    document.getElementById('monthly-total').textContent = formatCurrency(total);
}

/**
 * Render consolidated view
 */
function renderConsolidatedView() {
    const thead = document.getElementById('consolidated-header');
    const tbody = document.getElementById('consolidated-table-body');
    const monthlyData = getMonthlyData();
    const categoryList = getCategories();

    // Clear table
    tbody.innerHTML = '';

    if (monthlyData.length === 0) {
        tbody.innerHTML = '<tr class="no-data"><td colspan="2">No expenses recorded</td></tr>';
        document.getElementById('grand-total').textContent = '$0.00';
        return;
    }

    // Build header with categories
    thead.innerHTML = '<th>Month</th>';
    categoryList.forEach(cat => {
        thead.innerHTML += `<th>${cat.name}</th>`;
    });
    thead.innerHTML += '<th>Total</th>';

    // Build rows
    monthlyData.forEach(data => {
        const row = document.createElement('tr');
        let html = `<td>${getMonthName(data.month)}</td>`;
        
        categoryList.forEach(cat => {
            const amount = data.categoryTotals[cat.name] || 0;
            html += `<td>${formatCurrency(amount)}</td>`;
        });
        
        html += `<td><strong>${formatCurrency(data.total)}</strong></td>`;
        row.innerHTML = html;
        tbody.appendChild(row);
    });

    // Update grand total
    const grandTotal = calculateGrandTotal();
    document.getElementById('grand-total').textContent = formatCurrency(grandTotal);
}

/**
 * Clear form errors
 */
function clearFormErrors() {
    document.querySelectorAll('.error-message').forEach(span => {
        span.textContent = '';
    });
}

/**
 * Show form error
 * @param {string} message - Error message
 */
function showFormError(message) {
    // Show in amount error by default
    document.getElementById('amount-error').textContent = message;
}

/**
 * Handle export to JSON
 */
function handleExportJSON() {
    const json = exportToJSON();
    const filename = `household-expenses-${new Date().toISOString().split('T')[0]}.json`;
    downloadFile(json, filename, 'application/json');
}

/**
 * Handle export to CSV
 */
function handleExportCSV() {
    const csv = exportToCSV();
    const filename = `household-expenses-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csv, filename, 'text/csv');
}

/**
 * Handle import file
 */
function handleImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            const result = importFromJSON(data);
            
            const statusDiv = document.getElementById('import-status');
            statusDiv.textContent = result.message;
            statusDiv.className = 'status-message ' + (result.success ? 'success' : 'error');

            if (result.success) {
                // Reload data
                initializeDefaultCategories();
                loadAllExpenses();
                renderMonthlyView();
                renderCategoryList();
                renderCategoryDropdown('expense-category');
            }

            // Clear status after 5 seconds
            setTimeout(() => {
                statusDiv.textContent = '';
                statusDiv.className = 'status-message';
            }, 5000);
        } catch (error) {
            const statusDiv = document.getElementById('import-status');
            statusDiv.textContent = 'Error: Invalid JSON file';
            statusDiv.className = 'status-message error';
        }
    };
    reader.readAsText(file);

    // Reset file input
    e.target.value = '';
}

/**
 * Handle clear all data
 */
function handleClearData() {
    if (!confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
        return;
    }

    if (!confirm('This will delete all expenses and categories. Are you absolutely sure?')) {
        return;
    }

    clearAllData();
    
    // Reinitialize
    initializeDefaultCategories();
    loadAllExpenses();
    renderMonthlyView();
    renderCategoryList();
    renderCategoryDropdown('expense-category');

    alert('All data has been cleared.');
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
