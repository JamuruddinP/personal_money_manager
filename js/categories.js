// Category Management

const DEFAULT_CATEGORIES = ['EMI', 'Rent', 'Electricity', 'Water', 'Internet'];

let categories = [];

/**
 * Initialize default categories if none exist
 */
function initializeDefaultCategories() {
    const stored = loadCategories();
    if (!stored || stored.length === 0) {
        categories = DEFAULT_CATEGORIES.map(name => ({
            id: generateUUID(),
            name: name,
            createdAt: new Date().toISOString()
        }));
        saveCategories(categories);
    } else {
        categories = stored;
    }
}

/**
 * Get all categories
 * @returns {Array} Array of category objects
 */
function getCategories() {
    return categories;
}

/**
 * Add a new category
 * @param {string} name - Category name
 * @returns {Object} Result with success status and message
 */
function addCategory(name) {
    // Validate name
    const trimmedName = name.trim();
    if (!trimmedName) {
        return { success: false, message: 'Category name cannot be empty' };
    }

    if (trimmedName.length > 50) {
        return { success: false, message: 'Category name too long (max 50 characters)' };
    }

    // Check for duplicates (case-insensitive)
    const exists = categories.some(cat => 
        cat.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (exists) {
        return { success: false, message: 'Category already exists' };
    }

    // Add category
    const newCategory = {
        id: generateUUID(),
        name: trimmedName,
        createdAt: new Date().toISOString()
    };

    categories.push(newCategory);
    saveCategories(categories);

    return { success: true, message: 'Category added successfully', category: newCategory };
}

/**
 * Delete a category
 * @param {string} id - Category ID
 * @returns {Object} Result with success status and message
 */
function deleteCategory(id) {
    const index = categories.findIndex(cat => cat.id === id);
    
    if (index === -1) {
        return { success: false, message: 'Category not found' };
    }

    // Check if category is used in any expenses
    const expenses = loadExpenses();
    const categoryName = categories[index].name;
    const isUsed = expenses.some(exp => exp.category === categoryName);

    if (isUsed) {
        return { 
            success: false, 
            message: 'Cannot delete category that is used in expenses' 
        };
    }

    // Delete category
    categories.splice(index, 1);
    saveCategories(categories);

    return { success: true, message: 'Category deleted successfully' };
}

/**
 * Render category dropdown in select element
 * @param {string} selectId - ID of select element
 * @param {string} selectedValue - Currently selected value (optional)
 */
function renderCategoryDropdown(selectId, selectedValue = '') {
    const select = document.getElementById(selectId);
    if (!select) return;

    // Clear existing options except the first one (placeholder)
    select.innerHTML = '<option value="">Select Category</option>';

    // Add category options
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = category.name;
        if (category.name === selectedValue) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

/**
 * Render category list in settings view
 */
function renderCategoryList() {
    const container = document.getElementById('category-list');
    if (!container) return;

    container.innerHTML = '';

    if (categories.length === 0) {
        container.innerHTML = '<p class="no-data">No categories available</p>';
        return;
    }

    categories.forEach(category => {
        const item = document.createElement('div');
        item.className = 'category-item';
        item.innerHTML = `
            <span>${category.name}</span>
            <button onclick="handleDeleteCategory('${category.id}')" title="Delete category">×</button>
        `;
        container.appendChild(item);
    });
}

/**
 * Handle add category button click
 */
function handleAddCategory() {
    const input = document.getElementById('new-category-name');
    const errorSpan = document.getElementById('category-add-error');
    
    if (!input || !errorSpan) return;

    const name = input.value;
    const result = addCategory(name);

    if (result.success) {
        input.value = '';
        errorSpan.textContent = '';
        renderCategoryList();
        renderCategoryDropdown('expense-category');
    } else {
        errorSpan.textContent = result.message;
    }
}

/**
 * Handle delete category button click
 * @param {string} id - Category ID
 */
function handleDeleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category?')) {
        return;
    }

    const result = deleteCategory(id);
    const errorSpan = document.getElementById('category-add-error');

    if (result.success) {
        if (errorSpan) errorSpan.textContent = '';
        renderCategoryList();
        renderCategoryDropdown('expense-category');
    } else {
        if (errorSpan) {
            errorSpan.textContent = result.message;
        } else {
            alert(result.message);
        }
    }
}

/**
 * Initialize category management event listeners
 */
function initializeCategoryEvents() {
    const addBtn = document.getElementById('add-category-btn');
    if (addBtn) {
        addBtn.addEventListener('click', handleAddCategory);
    }

    const input = document.getElementById('new-category-name');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleAddCategory();
            }
        });
    }
}
