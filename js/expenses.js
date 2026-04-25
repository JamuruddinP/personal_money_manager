// Expense CRUD Operations

let expenses = [];

/**
 * Load all expenses from storage
 */
function loadAllExpenses() {
    expenses = loadExpenses();
}

/**
 * Get all expenses
 * @returns {Array} Array of expense objects
 */
function getAllExpenses() {
    return expenses;
}

/**
 * Get expenses for a specific month
 * @param {string} month - Month in YYYY-MM format
 * @returns {Array} Array of expense objects
 */
function getExpensesByMonth(month) {
    return expenses.filter(expense => expense.month === month);
}

/**
 * Add a new expense
 * @param {Object} expenseData - Expense data
 * @returns {Object} Result with success status and message
 */
function addExpense(expenseData) {
    // Validate data
    const validation = validateExpenseData(expenseData);
    if (!validation.valid) {
        return { success: false, message: validation.message };
    }

    // Extract month from date
    const month = expenseData.date.substring(0, 7); // YYYY-MM

    // Create expense object
    const expense = {
        id: generateUUID(),
        date: expenseData.date,
        category: expenseData.category,
        amount: parseFloat(expenseData.amount),
        description: expenseData.description || '',
        month: month
    };

    // Add to array and save
    expenses.push(expense);
    saveExpenses(expenses);

    return { success: true, message: 'Expense added successfully', expense };
}

/**
 * Update an existing expense
 * @param {string} id - Expense ID
 * @param {Object} expenseData - Updated expense data
 * @returns {Object} Result with success status and message
 */
function updateExpense(id, expenseData) {
    const index = expenses.findIndex(exp => exp.id === id);
    
    if (index === -1) {
        return { success: false, message: 'Expense not found' };
    }

    // Validate data
    const validation = validateExpenseData(expenseData);
    if (!validation.valid) {
        return { success: false, message: validation.message };
    }

    // Extract month from date
    const month = expenseData.date.substring(0, 7);

    // Update expense
    expenses[index] = {
        ...expenses[index],
        date: expenseData.date,
        category: expenseData.category,
        amount: parseFloat(expenseData.amount),
        description: expenseData.description || '',
        month: month
    };

    saveExpenses(expenses);

    return { success: true, message: 'Expense updated successfully', expense: expenses[index] };
}

/**
 * Delete an expense
 * @param {string} id - Expense ID
 * @returns {Object} Result with success status and message
 */
function deleteExpense(id) {
    const index = expenses.findIndex(exp => exp.id === id);
    
    if (index === -1) {
        return { success: false, message: 'Expense not found' };
    }

    expenses.splice(index, 1);
    saveExpenses(expenses);

    return { success: true, message: 'Expense deleted successfully' };
}

/**
 * Validate expense data
 * @param {Object} data - Expense data to validate
 * @returns {Object} Validation result
 */
function validateExpenseData(data) {
    // Validate date
    if (!data.date) {
        return { valid: false, message: 'Date is required' };
    }
    if (!isValidDate(data.date)) {
        return { valid: false, message: 'Date cannot be in the future' };
    }

    // Validate category
    if (!data.category) {
        return { valid: false, message: 'Category is required' };
    }
    const categoryExists = categories.some(cat => cat.name === data.category);
    if (!categoryExists) {
        return { valid: false, message: 'Invalid category' };
    }

    // Validate amount
    if (!data.amount) {
        return { valid: false, message: 'Amount is required' };
    }
    const amount = parseFloat(data.amount);
    if (!isValidAmount(amount)) {
        return { valid: false, message: 'Amount must be between 0.01 and 999999.99' };
    }

    // Validate description length
    if (data.description && data.description.length > 200) {
        return { valid: false, message: 'Description too long (max 200 characters)' };
    }

    return { valid: true };
}

/**
 * Calculate monthly total for a specific month
 * @param {string} month - Month in YYYY-MM format
 * @returns {number} Total amount
 */
function calculateMonthlyTotal(month) {
    return getExpensesByMonth(month)
        .reduce((sum, expense) => sum + expense.amount, 0);
}

/**
 * Calculate category total for a specific month
 * @param {string} category - Category name
 * @param {string} month - Month in YYYY-MM format
 * @returns {number} Total amount
 */
function calculateCategoryTotal(category, month) {
    return getExpensesByMonth(month)
        .filter(expense => expense.category === category)
        .reduce((sum, expense) => sum + expense.amount, 0);
}

/**
 * Calculate grand total across all expenses
 * @returns {number} Total amount
 */
function calculateGrandTotal() {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

/**
 * Get all unique months from expenses
 * @returns {Array} Array of month strings (YYYY-MM) sorted chronologically
 */
function getAllMonths() {
    const months = new Set(expenses.map(exp => exp.month));
    return Array.from(months).sort();
}

/**
 * Get monthly data for consolidated view
 * @returns {Array} Array of monthly summary objects
 */
function getMonthlyData() {
    const months = getAllMonths();
    const categoryList = getCategories();

    return months.map(month => {
        const monthExpenses = getExpensesByMonth(month);
        const categoryTotals = {};

        categoryList.forEach(cat => {
            categoryTotals[cat.name] = calculateCategoryTotal(cat.name, month);
        });

        const total = calculateMonthlyTotal(month);

        return {
            month,
            categoryTotals,
            total
        };
    });
}

/**
 * Get category breakdown for a specific month
 * @param {string} month - Month in YYYY-MM format
 * @returns {Object} Object with category names as keys and totals as values
 */
function getCategoryBreakdown(month) {
    const breakdown = {};
    const monthExpenses = getExpensesByMonth(month);

    monthExpenses.forEach(expense => {
        if (!breakdown[expense.category]) {
            breakdown[expense.category] = 0;
        }
        breakdown[expense.category] += expense.amount;
    });

    return breakdown;
}
