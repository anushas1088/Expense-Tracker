// USER
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function getCurrentUser() {
    return localStorage.getItem("currentUser");
}

// Passwords are hashed in the browser for this demo project.
// This is not a replacement for secure server-side authentication.
async function hashPassword(value) {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error("Secure password hashing needs HTTPS or localhost.");
    }

    const data = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

async function register() {
    const userName = document.getElementById("name").value.trim();
    const userEmail = document.getElementById("email").value.trim().toLowerCase();
    const userPassword = document.getElementById("password").value;

    if (!userName || !userEmail || !userPassword) {
        alert("Please fill all fields.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
        alert("Please enter a valid email address.");
        return;
    }

    if (userPassword.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    const users = getUsers();

    if (users.some(user => user.email === userEmail)) {
        alert("Email is already registered.");
        return;
    }

    try {
        users.push({
            name: userName,
            email: userEmail,
            password: await hashPassword(userPassword)
        });

        saveUsers(users);
        alert("Registration successful. Please login.");
        location.href = "login.html";
    } catch (error) {
        alert(error.message);
    }
}

async function login() {
    const userEmail = document.getElementById("email").value.trim().toLowerCase();
    const userPassword = document.getElementById("password").value;

    if (!userEmail || !userPassword) {
        alert("Please enter email and password.");
        return;
    }

    const users = getUsers();
    const user = users.find(item => item.email === userEmail);

    if (!user) {
        alert("Invalid email or password.");
        return;
    }

    try {
        const enteredHash = await hashPassword(userPassword);

        // Supports accounts created by the earlier version of this project.
        // Their plain-text password is replaced with a hash after a successful login.
        if (user.password !== enteredHash && user.password !== userPassword) {
            alert("Invalid email or password.");
            return;
        }

        if (user.password === userPassword) {
            user.password = enteredHash;
            saveUsers(users);
        }

        localStorage.setItem("currentUser", user.email);
        location.href = "dashboard.html";
    } catch (error) {
        alert(error.message);
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    location.href = "login.html";
}

// LOGIN CHECK
function checkLogin() {
    const page = location.pathname.split("/").pop();
    const publicPages = ["login.html", "register.html", "index.html", ""];

    if (!publicPages.includes(page) && !getCurrentUser()) {
        location.href = "login.html";
        return false;
    }

    if ((page === "login.html" || page === "register.html") && getCurrentUser()) {
        location.href = "dashboard.html";
        return false;
    }

    return true;
}

// UTIL
function getExpenses() {
    return JSON.parse(localStorage.getItem("expenses")) || [];
}

function saveExpenses(expenses) {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function getUserExpenses() {
    return getExpenses().filter(expense => expense.user === getCurrentUser());
}

function getBudgetKey() {
    return "budget_" + getCurrentUser();
}

function getBudget() {
    return Number(localStorage.getItem(getBudgetKey())) || 0;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ADD / EDIT
let editId = null;

function addExpense() {
    const amountValue = Number(document.getElementById("amount").value);
    const categoryValue = document.getElementById("category").value;
    const dateValue = document.getElementById("date").value;

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        alert("Please enter an amount greater than zero.");
        return;
    }

    if (!categoryValue || !dateValue) {
        alert("Please select a category and date.");
        return;
    }

    let expenses = getExpenses();

    if (editId !== null) {
        expenses = expenses.map(expense =>
            expense.id === editId && expense.user === getCurrentUser()
                ? { ...expense, amount: amountValue, category: categoryValue, date: dateValue }
                : expense
        );

        editId = null;
        const saveButton = document.querySelector("#dashboardExpenseForm button");
        if (saveButton) saveButton.innerText = "Save";
    } else {
        expenses.push({
            id: Date.now(),
            user: getCurrentUser(),
            amount: amountValue,
            category: categoryValue,
            date: dateValue
        });
    }

    saveExpenses(expenses);
    document.getElementById("amount").value = "";
    loadDashboard();
    loadTransactions();
}

function deleteExpense(id) {
    const expenses = getExpenses().filter(expense =>
        !(expense.id === id && expense.user === getCurrentUser())
    );

    saveExpenses(expenses);
    loadDashboard();
    loadTransactions();
}

function editExpense(id) {
    const expense = getUserExpenses().find(item => Number(item.id) === Number(id));

    if (!expense) return;

    // The edit form is on the dashboard, so open it from the Transactions page.
    const page = location.pathname.split("/").pop();
    if (page !== "dashboard.html") {
        localStorage.setItem("pendingEditId", String(id));
        location.href = "dashboard.html";
        return;
    }

    document.getElementById("amount").value = expense.amount;
    document.getElementById("category").value = expense.category;
    document.getElementById("date").value = expense.date;
    editId = Number(id);

    const saveButton = document.querySelector("#dashboardExpenseForm button");
    if (saveButton) saveButton.innerText = "Update";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// DASHBOARD
function loadDashboard() {
    const expenses = getUserExpenses();
    const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    const budget = getBudget();

    const list = document.getElementById("list");
    if (!list) return;

    list.innerHTML = "";

    expenses.slice(-5).reverse().forEach(expense => {
        list.innerHTML += `
            <tr>
                <td>${Number(expense.amount).toFixed(2)}</td>
                <td>${escapeHTML(expense.category)}</td>
                <td>${escapeHTML(expense.date)}</td>
                <td>
                    <button onclick="editExpense(${Number(expense.id)})" aria-label="Edit expense">✏</button>
                    <button onclick="deleteExpense(${Number(expense.id)})" aria-label="Delete expense">❌</button>
                </td>
            </tr>
        `;
    });

    document.getElementById("total").innerText = total.toFixed(2);
    document.getElementById("count").innerText = expenses.length;
    document.getElementById("budgetDisplay").innerText = budget.toFixed(2);
    document.getElementById("remaining").innerText = (budget - total).toFixed(2);

    const percent = budget ? (total / budget) * 100 : 0;
    document.getElementById("progressBar").style.width = Math.min(percent, 100) + "%";
    document.getElementById("progressBar").style.background = percent >= 100 ? "#dc2626" : "#22c55e";

    const message = document.getElementById("budgetMsg");
    if (budget === 0) {
        message.innerText = "Set a budget to track your spending.";
    } else if (percent >= 100) {
        message.innerText = "You crossed your budget!";
    } else if (percent >= 80) {
        message.innerText = "Warning: You are near your budget.";
    } else {
        message.innerText = "You are within your budget.";
    }
}

// BUDGET
function setBudget() {
    const value = Number(document.getElementById("budgetInput").value);

    if (!Number.isFinite(value) || value <= 0) {
        alert("Please enter a budget greater than zero.");
        return;
    }

    localStorage.setItem(getBudgetKey(), value);
    document.getElementById("budgetInput").value = "";
    loadDashboard();
}

// FILTER
function applyFilters() {
    let expenses = getUserExpenses();

    const search = document.getElementById("searchText").value.trim().toLowerCase();
    const category = document.getElementById("filterCategory").value;
    const from = document.getElementById("fromDate").value;
    const to = document.getElementById("toDate").value;

    if (from && to && from > to) {
        alert("From date cannot be later than To date.");
        return;
    }

    expenses = expenses.filter(expense =>
        (!search ||
            String(expense.amount).includes(search) ||
            expense.category.toLowerCase().includes(search) ||
            expense.date.includes(search)) &&
        (!category || expense.category === category) &&
        (!from || expense.date >= from) &&
        (!to || expense.date <= to)
    );

    displayTransactions(expenses);
}

function resetFilters() {
    document.getElementById("searchText").value = "";
    document.getElementById("filterCategory").value = "";
    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";
    loadTransactions();
}

// DISPLAY
function displayTransactions(data) {
    const table = document.getElementById("transactions");
    if (!table) return;

    table.innerHTML = "";

    data.forEach(expense => {
        table.innerHTML += `
            <tr>
                <td>${Number(expense.amount).toFixed(2)}</td>
                <td>${escapeHTML(expense.category)}</td>
                <td>${escapeHTML(expense.date)}</td>
                <td>
                    <button onclick="editExpense(${Number(expense.id)})" aria-label="Edit expense">✏</button>
                    <button onclick="deleteExpense(${Number(expense.id)})" aria-label="Delete expense">❌</button>
                </td>
            </tr>
        `;
    });

    if (data.length === 0) {
        table.innerHTML = '<tr><td colspan="4">No transactions found.</td></tr>';
    }
}

function loadTransactions() {
    displayTransactions(getUserExpenses());
}

// ANALYTICS
function loadAnalytics() {
    if (typeof Chart === "undefined") {
        alert("Chart.js could not load. Please check your internet connection.");
        return;
    }

    const expenses = getUserExpenses();

    const categoryData = {};
    expenses.forEach(expense => {
        categoryData[expense.category] = (categoryData[expense.category] || 0) + Number(expense.amount);
    });

    const pieCanvas = document.getElementById("pieChart");
    const lineCanvas = document.getElementById("expenseChart");
    if (!pieCanvas || !lineCanvas) return;

    if (window.pieChartInstance) window.pieChartInstance.destroy();

    window.pieChartInstance = new Chart(pieCanvas, {
        type: "pie",
        data: {
            labels: Object.keys(categoryData),
            datasets: [{
                data: Object.values(categoryData)
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    const chartType = document.getElementById("chartType").value;
    const totals = {};

    expenses.forEach(expense => {
        const key = chartType === "month"
            ? expense.date.slice(0, 7)
            : expense.date.slice(0, 4);

        totals[key] = (totals[key] || 0) + Number(expense.amount);
    });

    const labels = Object.keys(totals).sort();
    const values = labels.map(label => totals[label]);

    if (window.expenseChartInstance) window.expenseChartInstance.destroy();

    window.expenseChartInstance = new Chart(lineCanvas, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: chartType === "month" ? "Monthly Expenses" : "Yearly Expenses",
                data: values,
                fill: false,
                tension: 0.4,
                pointRadius: 6,
                pointHoverRadius: 8,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// AUTO LOAD
document.addEventListener("DOMContentLoaded", function () {
    if (!checkLogin()) return;

    const page = location.pathname.split("/").pop();

    if (page === "dashboard.html") {
        const dateInput = document.getElementById("date");
        if (dateInput && !dateInput.value) {
            const today = new Date();
            const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
            dateInput.value = localDate.toISOString().slice(0, 10);
        }
        loadDashboard();

        const pendingEditId = localStorage.getItem("pendingEditId");
        if (pendingEditId) {
            localStorage.removeItem("pendingEditId");
            editExpense(Number(pendingEditId));
        }
    }

    if (page === "transactions.html") loadTransactions();
    if (page === "analytics.html") loadAnalytics();
});
