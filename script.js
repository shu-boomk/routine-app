// --------------------
// タブ切替処理
// --------------------
document.querySelectorAll("nav button").forEach(button => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;
    document.querySelectorAll(".tab-content").forEach(tab => {
      tab.classList.remove("active");
    });
    document.getElementById(target).classList.add("active");
  });
});

// --------------------
// 進捗ゲージ処理
// --------------------
let tasks = [];
const circle = document.querySelector(".progress-ring__circle");
const radius = 50;
const circumference = 2 * Math.PI * radius;

circle.style.strokeDasharray = circumference;
circle.style.strokeDashoffset = circumference;

function updateProgress() {
  const checked = document.querySelectorAll(".task:checked").length;
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((checked / total) * 100);

  const offset = circumference - (percent / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  document.getElementById("progress-text").textContent = percent + "%";

  saveTasks();
}

// 🔹 チェック状態を保存
function saveTasks() {
  const states = [];
  tasks.forEach(task => states.push(task.checked));
  localStorage.setItem("tasks", JSON.stringify(states));
  saveDailyRecord(); // ✅ 履歴も保存
}

// 🔹 保存したチェック状態を読み込み
function loadTasks() {
  const saved = JSON.parse(localStorage.getItem("tasks"));
  if (saved && tasks.length) {
    tasks.forEach((task, i) => {
      task.checked = saved[i];
    });
  }
  updateProgress();
}

// --------------------
// 履歴保存処理
// --------------------
function saveDailyRecord() {
  const checked = document.querySelectorAll(".task:checked").length;
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((checked / total) * 100);

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  let history = JSON.parse(localStorage.getItem("history")) || {};

  history[today] = percent;
  localStorage.setItem("history", JSON.stringify(history));
  renderCalendar();
  renderCharts();
}

// --------------------
// カレンダー表示
// --------------------
function renderCalendar() {
  const calendar = document.getElementById("calendar");
  if (!calendar) return;
  calendar.innerHTML = "";

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  let history = JSON.parse(localStorage.getItem("history")) || {};

  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
    const cell = document.createElement("div");
    cell.classList.add("calendar-cell");
    cell.textContent = i;

    if (history[dateStr] >= 100) {
      cell.classList.add("done");
    } else if (history[dateStr] > 0) {
      cell.classList.add("half");
    } else if (history[dateStr] !== undefined) {
      cell.classList.add("none");
    }

    calendar.appendChild(cell);
  }
}

// --------------------
// Chart.js 統計表示
// --------------------
let barChart, lineChart, pieChart;

function renderCharts() {
  const ctxBar = document.getElementById("barChart");
  const ctxLine = document.getElementById("lineChart");
  const ctxPie = document.getElementById("pieChart");

  if (!ctxBar) return; // ページ未表示ならスキップ

  let history = JSON.parse(localStorage.getItem("history")) || {};
  const dates = Object.keys(history);
  const values = Object.values(history);

  // 棒グラフ
  if (barChart) barChart.destroy();
  barChart = new Chart(ctxBar, {
    type: "bar",
    data: {
      labels: dates,
      datasets: [{
        label: "達成率 (%)",
        data: values,
        backgroundColor: "#3c6e71"
      }]
    },
    options: { responsive: true, scales: { y: { min: 0, max: 100 } } }
  });

  // 折れ線グラフ
  if (lineChart) lineChart.destroy();
  lineChart = new Chart(ctxLine, {
    type: "line",
    data: {
      labels: dates,
      datasets: [{
        label: "達成率の推移",
        data: values,
        borderColor: "#d9c3a3",
        backgroundColor: "#d9c3a3",
        fill: false
      }]
    },
    options: { responsive: true, scales: { y: { min: 0, max: 100 } } }
  });

  // 円グラフ
  const success = values.filter(v => v === 100).length;
  const half = values.filter(v => v > 0 && v < 100).length;
  const fail = values.filter(v => v === 0).length;

  if (pieChart) pieChart.destroy();
  pieChart = new Chart(ctxPie, {
    type: "pie",
    data: {
      labels: ["達成", "半分", "未達成"],
      datasets: [{
        data: [success, half, fail],
        backgroundColor: ["#a7c957", "#e9c46a", "#e76f51"]
      }]
    }
  });
}

// --------------------
// タスク編集ページ
// --------------------
const taskForm = document.getElementById("taskForm");
const newTaskInput = document.getElementById("newTask");
const taskList = document.getElementById("taskList");

function renderEditableTasks() {
  if (!taskList) return;
  taskList.innerHTML = "";

  let customTasks = JSON.parse(localStorage.getItem("customTasks")) || [
    "サプリを飲んだ",
    "瞑想のYouTubeを観た",
    "本を読んだ",
    "実際に瞑想した",
    "英語の勉強をした"
  ];

  customTasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.textContent = task;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "削除";
    deleteBtn.addEventListener("click", () => {
      customTasks.splice(index, 1);
      localStorage.setItem("customTasks", JSON.stringify(customTasks));
      renderEditableTasks();
      renderHomeTasks();
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

// タスク追加
if (taskForm) {
  taskForm.addEventListener("submit", e => {
    e.preventDefault();
    let customTasks = JSON.parse(localStorage.getItem("customTasks")) || [];
    if (newTaskInput.value.trim() !== "") {
      customTasks.push(newTaskInput.value.trim());
      localStorage.setItem("customTasks", JSON.stringify(customTasks));
      newTaskInput.value = "";
      renderEditableTasks();
      renderHomeTasks();
    }
  });
}

// --------------------
// ホームのタスク描画
// --------------------
function renderHomeTasks() {
  const card = document.querySelector("#home .card");
  if (!card) return;
  card.innerHTML = "";

  let customTasks = JSON.parse(localStorage.getItem("customTasks")) || [
    "サプリを飲んだ",
    "瞑想のYouTubeを観た",
    "本を読んだ",
    "実際に瞑想した",
    "英語の勉強をした"
  ];

  customTasks.forEach((taskText) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task");

    label.appendChild(checkbox);
    label.append(" " + taskText);
    card.appendChild(label);
    card.appendChild(document.createElement("br"));
  });

  tasks = document.querySelectorAll(".task");
  tasks.forEach(task => {
    task.addEventListener("change", updateProgress);
  });

  loadTasks();
}

// --------------------
// 初期化
// --------------------
renderEditableTasks();
renderHomeTasks();
renderCalendar();
renderCharts();
