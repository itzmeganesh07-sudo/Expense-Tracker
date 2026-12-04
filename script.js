
// ======================================
// 1. SELECT HTML ELEMENTS
// ======================================

const form = document.getElementById("expense-form");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");

const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");


// ======================================
// 2. STORE TRANSACTIONS
// ======================================

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions;
    }
} catch (error) {
    console.error("Unable to load transactions:", error);
}


// ======================================
// 3. SAVE TRANSACTIONS
// ======================================

function saveTransactions() {
    try {
        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );
    } catch (error) {
        console.error("Unable to save transactions:", error);
        alert("Unable to save data in this browser.");
    }
}


// ======================================
// 4. FORMAT AMOUNT IN INDIAN RUPEES
// ======================================

function formatAmount(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// ======================================
// 5. ADD NEW TRANSACTION
// ======================================

function addTransaction(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const type = typeInput.value;
    const date = dateInput.value;

    // Validate inputs
    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date ||
        !["income", "expense"].includes(type)
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    // Create transaction object
    const transaction = {
        id: crypto.randomUUID(),
        title: title,
        amount: amount,
        category: category,
        type: type,
        date: date
    };

    // Add transaction to array
    transactions.push(transaction);

    // Save and update dashboard
    saveTransactions();

    renderTransactions();

    // Reset form
    form.reset();

    // Set today's date again
    setTodayDate();
}


// ======================================
// 6. DISPLAY TRANSACTIONS
// ======================================

function renderTransactions() {

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedFilter = filterInput.value;

    // Search and filter transactions
    const filteredTransactions = transactions.filter(function(item) {

        const matchesSearch =
            item.title.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesFilter =
            selectedFilter === "all" ||
            item.type === selectedFilter;

        return matchesSearch && matchesFilter;
    });

    // Clear previous list
    transactionList.replaceChildren();

    // Show or hide empty message
    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    // Create transaction elements
    filteredTransactions.forEach(function(item) {

        const transactionDiv = document.createElement("div");
        transactionDiv.className = "transaction";

        const infoDiv = document.createElement("div");
        infoDiv.className = "transaction-info";

        const heading = document.createElement("h4");
        heading.textContent = item.title;

        const details = document.createElement("p");
        details.textContent = `${item.category} | ${item.date}`;

        infoDiv.append(heading, details);

        const amountDiv = document.createElement("div");

        amountDiv.className =
            item.type === "income"
                ? "amount income-amount"
                : "amount expense-amount";

        const sign = item.type === "income" ? "+" : "-";

        amountDiv.textContent =
            sign + formatAmount(item.amount);

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        // Store transaction ID in button
        deleteButton.dataset.id = item.id;

        transactionDiv.append(
            infoDiv,
            amountDiv,
            deleteButton
        );

        transactionList.appendChild(transactionDiv);
    });

    // Update summary cards
    updateSummary();
}


// ======================================
// 7. CALCULATE BALANCE, INCOME, EXPENSE
// ======================================

function updateSummary() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpense;

    incomeElement.textContent = formatAmount(totalIncome);

    expenseElement.textContent = formatAmount(totalExpense);

    balanceElement.textContent = formatAmount(balance);
}


// ======================================
// 8. DELETE TRANSACTION
// ======================================

transactionList.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton) {
        return;
    }

    const id = deleteButton.dataset.id;

    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveTransactions();

    renderTransactions();
});


// ======================================
// 9. SEARCH TRANSACTIONS
// ======================================

searchInput.addEventListener("input", function() {
    renderTransactions();
});


// ======================================
// 10. FILTER TRANSACTIONS
// ======================================

filterInput.addEventListener("change", function() {
    renderTransactions();
});


// ======================================
// 11. SET TODAY'S DATE
// ======================================

function setTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}


// ======================================
// 12. INITIALIZE APPLICATION
// ======================================

form.addEventListener("submit", addTransaction);

setTodayDate();

renderTransactions();
