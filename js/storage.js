// LocalStorage Management

const STORAGE_KEYS = {
    EXPENSES: 'household_expenses',
    CATEGORIES: 'household_categories'
};

/**
 * Check if LocalStorage is available
 * @returns {boolean} True if available
 */
function isLocalStorageAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Save expenses to LocalStorage
 * @param {Array} expenses - Array of expense objects
 * @returns {boolean} True if successful
 */
function saveExpenses(expenses) {
    try {
        localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
        return true;
    } catch (e) {
        if (e.name === 'QuotaExceededError') {
            alert('Storage quota exceeded. Please export and clear old data.');
        } else {
            console.error('Error saving expenses:', e);
        }
        return false;
    }
}

/**
 * Load expenses from LocalStorage
 * @returns {Array} Array of expense objects
 */
function loadExpenses() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error loading expenses:', e);
        return [];
    }
}

/**
 * Save categories to LocalStorage
 * @param {Array} categories - Array of category objects
 * @returns {boolean} True if successful
 */
function saveCategories(categories) {
    try {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
        return true;
    } catch (e) {
        console.error('Error saving categories:', e);
        return false;
    }
}

/**
 * Load categories from LocalStorage
 * @returns {Array} Array of category objects
 */
function loadCategories() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error loading categories:', e);
        return null;
    }
}

/**
 * Clear all data from LocalStorage
 * @returns {boolean} True if successful
 */
function clearAllData() {
    try {
        localStorage.removeItem(STORAGE_KEYS.EXPENSES);
        localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
        return true;
    } catch (e) {
        console.error('Error clearing data:', e);
        return false;
    }
}

/**
 * Get storage usage information
 * @returns {Object} Storage usage info
 */
function getStorageInfo() {
    try {
        const expenses = localStorage.getItem(STORAGE_KEYS.EXPENSES) || '';
        const categories = localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '';
        const totalSize = new Blob([expenses, categories]).size;
        const maxSize = 5 * 1024 * 1024; // Approximate 5MB limit
        
        return {
            used: totalSize,
            max: maxSize,
            percentage: (totalSize / maxSize * 100).toFixed(2)
        };
    } catch (e) {
        console.error('Error getting storage info:', e);
        return { used: 0, max: 0, percentage: 0 };
    }
}

/**
 * Export data as JSON
 * @returns {string} JSON string of all data
 */
function exportToJSON() {
    const data = {
        expenses: loadExpenses(),
        categories: loadCategories(),
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    return JSON.stringify(data, null, 2);
}

/**
 * Export data as CSV
 * @returns {string} CSV string of expenses
 */
function exportToCSV() {
    const expenses = loadExpenses();
    if (expenses.length === 0) {
        return 'No data to export';
    }

    // CSV Header
    let csv = 'Date,Category,Amount,Description,Month\n';

    // CSV Rows
    expenses.forEach(expense => {
        const row = [
            expense.date,
            expense.category,
            expense.amount,
            `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes
            expense.month
        ].join(',');
        csv += row + '\n';
    });

    return csv;
}

/**
 * Import data from JSON
 * @param {Object} data - Parsed JSON data
 * @returns {Object} Result with success status and message
 */
function importFromJSON(data) {
    try {
        // Validate data structure
        if (!data.expenses || !Array.isArray(data.expenses)) {
            return { success: false, message: 'Invalid data format: expenses array missing' };
        }

        // Load existing data
        const existingExpenses = loadExpenses();
        const existingCategories = loadCategories() || [];

        // Merge expenses (avoid duplicates by ID)
        const existingIds = new Set(existingExpenses.map(e => e.id));
        const newExpenses = data.expenses.filter(e => !existingIds.has(e.id));
        const mergedExpenses = [...existingExpenses, ...newExpenses];

        // Merge categories (avoid duplicates by name)
        const existingCategoryNames = new Set(existingCategories.map(c => c.name));
        const newCategories = (data.categories || []).filter(c => !existingCategoryNames.has(c.name));
        const mergedCategories = [...existingCategories, ...newCategories];

        // Save merged data
        saveExpenses(mergedExpenses);
        saveCategories(mergedCategories);

        return {
            success: true,
            message: `Imported ${newExpenses.length} expenses and ${newCategories.length} categories`
        };
    } catch (e) {
        console.error('Error importing data:', e);
        return { success: false, message: 'Error importing data: ' + e.message };
    }
}

/**
 * Download data as file
 * @param {string} content - File content
 * @param {string} filename - File name
 * @param {string} mimeType - MIME type
 */
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
