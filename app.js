console.log("Dashboard loaded..")

//sidebar logic

const openBtn=document.querySelector('.btn_one');
const closeBtn=document.querySelector('.dashboard-close');
const sidebar=document.querySelector('.sidebar_menu');
const main=document.querySelector('.main');


function isMobile() {
    return window.innerWidth <= 1024;
}

openBtn.addEventListener('click', () => {
    sidebar.classList.add('active');
    openBtn.classList.add('disappear');

    if (isMobile()) {
        document.body.classList.add('no-scroll');
    } else {
        main.classList.add('active');
    }
});

closeBtn.addEventListener('click', () => {
    sidebar.classList.remove('active');
    openBtn.classList.remove('disappear');
    document.body.classList.remove('no-scroll');
    main.classList.remove('active');
});

document.addEventListener("click", (e) => {
    if (
        isMobile() &&
        sidebar.classList.contains("active") &&
        !sidebar.contains(e.target) &&
        !openBtn.contains(e.target)
    ) {
        sidebar.classList.remove("active");
        document.body.classList.remove("no-scroll");
        openBtn.classList.remove("disappear");
    }
});


//localStorage

const storedTransactions = localStorage.getItem("transactions");

let transactions = storedTransactions
  ? JSON.parse(storedTransactions)
  : [
      {
        desc: "Groceries",
        amount: 300,
        category: "Food",
        type: "expense",
        date: new Date().toISOString()
      },
      {
        desc: "Rent",
        amount: 1200,
        category: "Rent",
        type: "expense",
        date: new Date().toISOString()
      }
    ];


function saveTransactions() 
{
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

//chart and transactions

const transactionsBody = document.querySelector(".transactions-body");

function renderTransactions() {
  transactionsBody.innerHTML = "";

  // Transaction rows
  transactions.forEach((tx, index) => {
    const row = document.createElement("div");
    row.classList.add("transaction-row");

    if (index % 2 === 1) {
      row.classList.add("odd");
    }

    row.innerHTML = `
        <span class="tx-desc">${tx.desc}</span>
        <span class="tx-category">${tx.category}</span>
        <span class="tx-amount ${tx.type}">
            ${tx.type === "expense" ? "-" : "+"}₹${tx.amount}
        </span>
        <button class="tx-delete" data-index="${index}"><i class="fa-regular fa-trash-can"></i></button>
    `;


    transactionsBody.appendChild(row);
  });
}

transactionsBody.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".tx-delete");

  if (!deleteBtn) return;

  const index = Number(deleteBtn.dataset.index);

  transactions.splice(index, 1);

  saveTransactions();
  renderTransactions();
  updateExpenseChart();
  updateMonthlyChart();
  updateSummaryCards();
});


function getExpenseByCategory() 
{
  const categoryTotals = {};

  transactions.forEach(tx => {
    if (tx.type === "expense") {
      categoryTotals[tx.category] =
        (categoryTotals[tx.category] || 0) + tx.amount;
    }
  });

  return categoryTotals;
}

const ctx = document.getElementById("expenseChart");

const expenseData = getExpenseByCategory();

const chartColors = {
  Rent: "#2196F3",
  Food: "#009688",
  Travel: "#9C27B0",
  Shopping: "#795548",
  Other: "#F44336"
};

const expenseChart = new Chart(ctx, {
  type: "doughnut",
  data: {
    labels: Object.keys(expenseData),
    datasets: [{
      data: Object.values(expenseData),
      backgroundColor: Object.keys(expenseData).map(
        label => chartColors[label] || "#999"
      )
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "right" }
    }
  }
});


function updateExpenseChart() {
  const data = getExpenseByCategory();
  const labels = Object.keys(data);

  expenseChart.data.labels = labels;
  expenseChart.data.datasets[0].data = Object.values(data);

  expenseChart.data.datasets[0].backgroundColor =
    labels.map(label => chartColors[label] || "#999");

  expenseChart.update();
}


//monthly chart

function getMonthlyExpenses() {
  const monthlyTotals = {};

  transactions.forEach(tx => {
    if (tx.type !== "expense") 
        return;

    const date = tx.date ? new Date(tx.date) : new Date();
    const month = date.toLocaleString("default", { month: "short" });

    monthlyTotals[month] =
      (monthlyTotals[month] || 0) + tx.amount;
  });

  return monthlyTotals;
}

const monthlyCtx = document.getElementById("monthlyChart");

const monthlyChart = new Chart(monthlyCtx, {
  type: "bar",
  data: {
    labels: [],
    datasets: [{
      label: "Monthly Expenses",
      data: [],
      backgroundColor: "#009688"
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false
  }
});

const monthColorMap = {
  Jan: "#009688",
  Feb: "#2196F3",
  Mar: "#9C27B0",
  Apr: "#795548",
  May: "#F44336",
  Jun: "#4CAF50",
  Jul: "#FF9800",
  Aug: "#3F51B5",
  Sep: "#E91E63",
  Oct: "#00BCD4",
  Nov: "#8BC34A",
  Dec: "#FF5722"
};


function updateMonthlyChart() {
  const data = getMonthlyExpenses();
  const monthOrder = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  monthlyChart.data.labels = monthOrder;
  monthlyChart.data.datasets[0].data = monthOrder.map(
    month => data[month] || 0
  );

  monthlyChart.data.datasets[0].backgroundColor = monthOrder.map(
    month => monthColorMap[month]
  );

  monthlyChart.update();
}

// Transaction form

const txForm = document.getElementById("txForm");
const txDesc = document.getElementById("txDesc");
const txAmount = document.getElementById("txAmount");
const txCategory = document.getElementById("txCategory");
const txType = document.getElementById("txType");

txForm.addEventListener("submit",(e)=>{
    
    e.preventDefault();

    const newTransaction = {
        desc: txDesc.value.trim(),
        amount: Math.abs(Number(txAmount.value)),
        category: txCategory.value,
        type: txType.value,
        date: new Date().toISOString()
    };


    if (
        !newTransaction.desc ||
        !newTransaction.amount ||
        !newTransaction.category ||
        !newTransaction.type
        ) 
        return;

    transactions.unshift(newTransaction);
    
    saveTransactions();
    renderTransactions();
    updateExpenseChart();
    updateMonthlyChart();
    updateSummaryCards();

    txForm.reset();
});

// Value Container

let income=document.querySelector("#income h2");
let expenses=document.querySelector("#expenses h2");
let balance=document.querySelector("#balance h2");

function getTotalIncome() 
{
  return transactions
    .filter(tx => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
}

function getTotalExpenses() 
{
  return transactions
    .filter(tx => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);
}

function updateSummaryCards() {
  const income1 = getTotalIncome();
  const expenses1 = getTotalExpenses();
  const balance1 = income1 - expenses1;

  income.innerText = `₹${income1}`;
  expenses.innerText = `₹${expenses1}`;
  balance.innerText = `₹${balance1}`;
}


renderTransactions();
updateExpenseChart();
updateMonthlyChart();
updateSummaryCards();