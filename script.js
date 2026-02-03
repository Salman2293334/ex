document.addEventListener('DOMContentLoaded', function() {
    // Initialize expenses array
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    
    // DOM Elements
    const expenseForm = document.getElementById('expenseForm');
    const amountInput = document.getElementById('amount');
    const categoryInput = document.getElementById('category');
    const descriptionInput = document.getElementById('description');
    const dateInput = document.getElementById('date');
    const expenseList = document.getElementById('expenseList');
    const totalExpenseElement = document.getElementById('totalExpense');
    const todayExpenseElement = document.getElementById('todayExpense');
    const totalEntriesElement = document.getElementById('totalEntries');
    const clearBtn = document.getElementById('clearBtn');
    const searchInput = document.getElementById('searchInput');
    const filterCategory = document.getElementById('filterCategory');
    const emptyMessage = document.getElementById('emptyMessage');
    const lastUpdateElement = document.getElementById('lastUpdate');
    const expenseCountElement = document.getElementById('expenseCount');

    // Set today's date as default
    dateInput.valueAsDate = new Date();

    // Update dashboard
    function updateDashboard() {
        const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const today = new Date().toISOString().split('T')[0];
        const todayTotal = expenses
            .filter(expense => expense.date === today)
            .reduce((sum, expense) => sum + expense.amount, 0);
        
        totalExpenseElement.textContent = `$${total.toFixed(2)}`;
        todayExpenseElement.textContent = `$${todayTotal.toFixed(2)}`;
        totalEntriesElement.textContent = expenses.length;
        expenseCountElement.textContent = `Total expenses: ${expenses.length}`;
        
        // Update last update time
        lastUpdateElement.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    }

    // Validate form
    function validateForm() {
        let isValid = true;
        
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
            el.textContent = '';
        });
        
        // Validate amount
        if (!amountInput.value || amountInput.value <= 0) {
            document.getElementById('amountError').textContent = 'Please enter a valid positive amount';
            document.getElementById('amountError').style.display = 'block';
            isValid = false;
        }
        
        // Validate category
        if (!categoryInput.value) {
            document.getElementById('categoryError').textContent = 'Please select a category';
            document.getElementById('categoryError').style.display = 'block';
            isValid = false;
        }
        
        // Validate date
        if (!dateInput.value) {
            document.getElementById('dateError').textContent = 'Please select a date';
            document.getElementById('dateError').style.display = 'block';
            isValid = false;
        }
        
        return isValid;
    }

    // Add new expense
    function addExpense(amount, category, description, date) {
        const expense = {
            id: Date.now(),
            amount: parseFloat(amount),
            category,
            description: description || `Expense on ${category}`,
            date,
            timestamp: new Date().toISOString()
        };
        
        expenses.push(expense);
        localStorage.setItem('expenses', JSON.stringify(expenses));
        updateDashboard();
        renderExpenses();
        expenseForm.reset();
        dateInput.valueAsDate = new Date();
        
        // Show success message
        showMessage('Expense added successfully!', 'success');
    }

    // Delete expense
    function deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            expenses = expenses.filter(expense => expense.id !== id);
            localStorage.setItem('expenses', JSON.stringify(expenses));
            updateDashboard();
            renderExpenses();
            showMessage('Expense deleted successfully!', 'error');
        }
    }

    // Show message
    function showMessage(text, type) {
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
            color: white;
            border-radius: 5px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => message.remove(), 300);
        }, 3000);
    }

    // Render expenses
    function renderExpenses() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedCategory = filterCategory.value;
        
        // Filter expenses
        let filteredExpenses = expenses;
        
        if (searchTerm) {
            filteredExpenses = filteredExpenses.filter(expense =>
                expense.description.toLowerCase().includes(searchTerm) ||
                expense.category.toLowerCase().includes(searchTerm)
            );
        }
        
        if (selectedCategory) {
            filteredExpenses = filteredExpenses.filter(expense =>
                expense.category === selectedCategory
            );
        }
        
        // Clear list
        expenseList.innerHTML = '';
        
        // Show empty message if no expenses
        if (filteredExpenses.length === 0) {
            emptyMessage.style.display = 'block';
            expenseList.appendChild(emptyMessage);
            return;
        }
        
        emptyMessage.style.display = 'none';
        
        // Add expenses to list
        filteredExpenses.forEach(expense => {
            const expenseItem = document.createElement('div');
            expenseItem.className = `expense-item category-${expense.category}`;
            
            // Format date
            const date = new Date(expense.date);
            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            // Get category name
            const categoryNames = {
                food: 'Food & Dining',
                transport: 'Transportation',
                shopping: 'Shopping',
                entertainment: 'Entertainment',
                bills: 'Bills & Utilities',
                health: 'Health',
                education: 'Education',
                other: 'Other'
            };
            
            expenseItem.innerHTML = `
                <div class="expense-details">
                    <h4>${categoryNames[expense.category] || expense.category}</h4>
                    <p>${expense.description}</p>
                    <small>${formattedDate}</small>
                </div>
                <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            expenseList.appendChild(expenseItem);
        });
    }

    // Clear all expenses
    function clearAllExpenses() {
        if (expenses.length === 0) {
            showMessage('No expenses to clear!', 'error');
            return;
        }
        
        if (confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
            expenses = [];
            localStorage.removeItem('expenses');
            updateDashboard();
            renderExpenses();
            showMessage('All expenses cleared!', 'error');
        }
    }

    // Event Listeners
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            addExpense(
                amountInput.value,
                categoryInput.value,
                descriptionInput.value,
                dateInput.value
            );
        }
    });

    clearBtn.addEventListener('click', clearAllExpenses);
    searchInput.addEventListener('input', renderExpenses);
    filterCategory.addEventListener('change', renderExpenses);

    // Make deleteExpense available globally
    window.deleteExpense = deleteExpense;

    // Initialize
    updateDashboard();
    renderExpenses();
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
});