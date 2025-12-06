let expenses = [];

if (localStorage.getItem("expenses")) {
  expenses = JSON.parse(localStorage.getItem("expenses"));
}

function addExpense() {
  let category = document.getElementById("category").value;
  let amount = parseFloat(document.getElementById("amount").value);
  let description = document.getElementById("description").value;
  let date =
    document.getElementById("date").value ||
    new Date().toISOString().split("T")[0];

    //this data must not be empty
    if (!category) {
      alert("Please select category!");
      return;
    }
    if (!amount || amount <= 0) {
      alert("Please enter a valid amount!");
      return;
    }

  expenses.push({ category, amount, description, date });
  saveExpenses();
  renderTable();
  updateSummary();
  localStorage.setItem("expenses", JSON.stringify(expenses));
  alert("Expense added successfully!");
  //clear data
  document.getElementById("category").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("description").value = "";
  document.getElementById("date").value = "";
}

function deleteExpense(index) {
  if (index < 0 || index >= expenses.length) {
    alert("Invalid expense index!");
    return;
  }

  expenses.splice(index, 1);
  saveExpenses();
  renderTable();
  updateSummary();
}

function renderTable() {
  let sortBy = document.getElementById("sortBy").value;
  let tableBody = document.querySelector("#expenseTable tbody");
  tableBody.innerHTML = "";

  //sort from ...
  let sorted = [...expenses];
  sorted.sort((a, b) => {
    if (sortBy === "category") return a.category.localeCompare(b.category);
    if (sortBy === "amount") return b.amount - a.amount;
    if (sortBy === "date") return new Date(b.date) - new Date(a.date);
  });

  //show total summary
  sorted.forEach((exp) => {
    let row = `<tr>
      <td>${exp.date}</td>
      <td>${exp.category}</td>
      <td>${exp.amount.toFixed(2)}฿</td>
      <td>${exp.description}</td>
    <td class="actions-cell"><button class="delete-btn" onclick="deleteExpense(${expenses.indexOf(
      exp
    )})">Delete</button></td>
    </tr>`;
    tableBody.innerHTML += row;
  });
}

function updateSummary() {
    let start = document.getElementById("filterStart").value;
    let end = document.getElementById("filterEnd").value;

    let filtered = expenses.filter((exp) => {
        return (!start || exp.date >= start) && (!end || exp.date <= end);
    });

    let summary = {};
    filtered.forEach((exp) => {
        summary[exp.category] = (summary[exp.category] || 0) + exp.amount;
    });

    //store total summary
    let summaryList = document.getElementById("summaryList");
    summaryList.innerHTML = "";
    for (let cate in summary) {
        summaryList.innerHTML += `<li>${cate}: ${summary[cate].toFixed(2)}฿</li>`;
    }
}

function applyFilter() {
  let start = document.getElementById("filterStart").value;
  let end = document.getElementById("filterEnd").value;
  //sort then filter
  let sortBy = document.getElementById("sortBy").value;
  expenses.sort((a, b) => {
    if (sortBy === "category") return a.category.localeCompare(b.category);
    if (sortBy === "amount") return b.amount - a.amount;
    if (sortBy === "date") return new Date(b.date) - new Date(a.date);
  });
  let filtered = expenses.filter((exp) => {
    return (!start || exp.date >= start) && (!end || exp.date <= end);
  });

  //show filter data
  let tableBody = document.querySelector("#expenseTable tbody");
  tableBody.innerHTML = "";
  filtered.forEach((exp, i) => {
    let row = `<tr>
      <td>${exp.date}</td>
      <td>${exp.category}</td>
      <td>${exp.amount.toFixed(2)}฿</td>
      <td>${exp.description}</td>
      <td class=\"actions-cell\"><button class=\"delete-btn\" onclick=\"deleteFilteredExpense(${i})\">Delete</button></td>
    </tr>`;
    tableBody.innerHTML += row;
  });

  //delete filter
  window.deleteFilteredExpense = function(idx) {
    let start = document.getElementById("filterStart").value;
    let end = document.getElementById("filterEnd").value;
    let filtered = expenses.filter((exp) => {
      return (!start || exp.date >= start) && (!end || exp.date <= end);
    });
    if (idx < 0 || idx >= filtered.length) return;
    let toDelete = filtered[idx];
    let mainIdx = expenses.indexOf(toDelete);
    if (mainIdx !== -1) {
      expenses.splice(mainIdx, 1);
      saveExpenses();
      applyFilter();
    }
  }

  //update summary category (filter)
  let summary = {};
  filtered.forEach((exp) => {
    summary[exp.category] = (summary[exp.category] || 0) + exp.amount;
  });
  let summaryList = document.getElementById("summaryList");
  summaryList.innerHTML = "";
  for (let cat in summary) {
    summaryList.innerHTML += `<li>${cat}: ${summary[cat].toFixed(2)}฿</li>`;
  }
}

//save to localstorage
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderTable();
  updateSummary();
}