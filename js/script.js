// ================================
// Expense & Budget Visualizer
// ================================

// Get transactions from Local Storage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let customCategories = JSON.parse(localStorage.getItem("customCategories")) || [];

// ================================
// DOM Elements
// ================================

const transactionForm = document.getElementById("transactionForm");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const categorySelect = document.getElementById("category");
const addCategoryButton = document.getElementById("addCategoryButton");
const themeToggle = document.getElementById("themeToggle");

// ================================
// Save Transactions
// ================================

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// ================================
// Calculate Summary
// ================================

function updateSummary() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpense;

    incomeElement.textContent = formatCurrency(totalIncome);
    expenseElement.textContent = formatCurrency(totalExpense);
    balanceElement.textContent = formatCurrency(balance);
}


// ================================
// Currency Format
// ================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);
}

// ================================
// Custom Categories
// ================================

function saveCategories() {
    localStorage.setItem(
        "customCategories",
        JSON.stringify(customCategories)
    );
}


function displayCategories() {

    customCategories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categorySelect.appendChild(option);

    });
}


addCategoryButton.addEventListener("click", function() {

    const categoryName = prompt("Enter your new category:");

    if (!categoryName) {
        return;
    }

    const trimmedCategory = categoryName.trim();

    if (!trimmedCategory) {
        return;
    }

    if (customCategories.includes(trimmedCategory)) {
        alert("This category already exists.");
        return;
    }

    customCategories.push(trimmedCategory);

    saveCategories();

    const option = document.createElement("option");

    option.value = trimmedCategory;
    option.textContent = trimmedCategory;

    categorySelect.appendChild(option);

    categorySelect.value = trimmedCategory;

});


// ================================
// Dark / Light Mode
// ================================

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Mode";
    } else {
        themeToggle.textContent = "🌙 Dark Mode";
    }

});
// ================================
// Add Transaction
// ================================

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = document.getElementById("description").value;
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();

    updateSummary();
    displayTransactions();
    updateChart();

    transactionForm.reset();

});


// ================================
// Display Transactions
// ================================

function displayTransactions() {

    const transactionList = document.getElementById("transactionList");

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        transactionList.innerHTML = "<p>No transactions yet.</p>";
        return;

    }

    transactions.forEach(function(transaction) {

        const transactionElement = document.createElement("div");

        transactionElement.className = "transaction";

        const sign = transaction.type === "income" ? "+" : "-";

        transactionElement.innerHTML = `
    <div>
        <strong>${transaction.description}</strong>
        <p>${transaction.category} • ${transaction.date}</p>
        <p>${sign}${formatCurrency(transaction.amount)}</p>
    </div>

    <button class="delete-button" onclick="deleteTransaction(${transaction.id})">
        🗑️
    </button>
`;

        transactionList.appendChild(transactionElement);

    });
}

// ================================
// Delete Transaction
// ================================

function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();

    updateSummary();
    displayTransactions();
    updateChart();
}

// ================================
// Monthly Summary
// ================================

const monthFilter = document.getElementById("monthFilter");
const monthlyIncomeElement = document.getElementById("monthlyIncome");
const monthlyExpenseElement = document.getElementById("monthlyExpense");
const monthlyBalanceElement = document.getElementById("monthlyBalance");


function updateMonthlySummary() {

    const selectedMonth = monthFilter.value;

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.date.startsWith(selectedMonth)) {

            if (transaction.type === "income") {
                monthlyIncome += transaction.amount;
            } else {
                monthlyExpense += transaction.amount;
            }

        }

    });

    const monthlyBalance = monthlyIncome - monthlyExpense;

    monthlyIncomeElement.textContent =
        formatCurrency(monthlyIncome);

    monthlyExpenseElement.textContent =
        formatCurrency(monthlyExpense);

    monthlyBalanceElement.textContent =
        formatCurrency(monthlyBalance);
}


monthFilter.addEventListener("change", function() {
    updateMonthlySummary();
});

// ================================
// Spending Chart
// ================================

let spendingChart;

function updateChart() {

    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            if (!categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] = 0;
            }

            categoryTotals[transaction.category] += transaction.amount;
        }

    });

    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);

    const chartCanvas = document.getElementById("spendingChart");

    if (spendingChart) {
        spendingChart.destroy();
    }

    spendingChart = new Chart(chartCanvas, {
        type: "doughnut",

        data: {
            labels: categories,

            datasets: [{
                label: "Spending",
                data: amounts
            }]
        },

        options: {
            responsive: true,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}


// ================================
// Initial Load
// ================================

const currentDate = new Date();

const currentYear = currentDate.getFullYear();

const currentMonth = String(
    currentDate.getMonth() + 1
).padStart(2, "0");

monthFilter.value = `${currentYear}-${currentMonth}`;

displayCategories();
updateSummary();
displayTransactions();
updateChart();
updateMonthlySummary();