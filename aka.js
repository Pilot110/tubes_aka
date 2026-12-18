// Data real dari Kaggle: Indonesia Tourism Destination Dataset (tourism_with_id.csv & tourism_rating.csv)
const tourismData = {
  parangtritis: {
    name: "Pantai Parangtritis (Yogyakarta)",
    years: ["Skor 1", "Skor 2", "Skor 3", "Skor 4", "Skor 5"],
    visits: [3, 10, 12, 6, 8]
  },
  lalakon: {
    name: "Gunung Lalakon (Bandung)",
    years: ["Skor 1", "Skor 2", "Skor 3", "Skor 4", "Skor 5"],
    visits: [11, 9, 6, 4, 9]
  },
  gerejamaria: {
    name: "Gereja Perawan Maria Tak Berdosa (Surabaya)",
    years: ["Skor 1", "Skor 2", "Skor 3", "Skor 4", "Skor 5"],
    visits: [5, 7, 8, 8, 10]
  },
  kesirat: {
    name: "Pantai Kesirat (Yogyakarta)",
    years: ["Skor 1", "Skor 2", "Skor 3", "Skor 4", "Skor 5"],
    visits: [4, 12, 8, 2, 11]
  },
  sungaimudal: {
    name: "Taman Sungai Mudal (Yogyakarta)",
    years: ["Skor 1", "Skor 2", "Skor 3", "Skor 4", "Skor 5"],
    visits: [1, 9, 10, 9, 7]
  },
  perkota: {
    name: "Agregasi Total Rating 5 Kota",
    years: ["Surabaya", "Semarang", "Jakarta", "Bandung", "Yogyakarta"],
    visits: [1050, 1317, 1920, 2842, 2871]
  }
};

// 1. Algoritma Fibonacci Iteratif - Kompleksitas Waktu: O(n)
function fibIterative(n) {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    let next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}

// 2. Algoritma Fibonacci Rekursif - Kompleksitas Waktu: O(2^n)
function fibRecursive(n) {
  if (n <= 1) return n;
  return fibRecursive(n - 1) + fibRecursive(n - 2);
}

// Fungsi pengukur running time menggunakan performance.now()
function measureTime(fn, n, iterations = 1) {
  const start = performance.now();
  let result;
  for (let i = 0; i < iterations; i++) {
    result = fn(n);
  }
  const end = performance.now();
  return {
    result,
    timeMs: (end - start) / iterations
  };
}

// Hitung skor kesesuaian terhadap 5 suku pertama deret Fibonacci [1, 1, 2, 3, 5]
function calculateFitScore(visits) {
  const fibBase = [1, 1, 2, 3, 5];
  const maxVisit = Math.max(...visits);
  const maxFib = Math.max(...fibBase);
  let totalError = 0;

  const scaledFib = fibBase.map((f) => (f / maxFib) * maxVisit);
  for (let i = 0; i < visits.length; i++) {
    totalError += Math.abs(visits[i] - scaledFib[i]) / maxVisit;
  }

  const avgError = totalError / visits.length;
  const score = Math.max(0, (1 - avgError) * 100);
  return { score: score.toFixed(1), scaledFib };
}

// Elemen DOM
const inputSizeEl = document.getElementById("inputSize");
const nValueEl = document.getElementById("nValue");
const algorithmEl = document.getElementById("algorithm");
const destinationEl = document.getElementById("destination");
const runBtn = document.getElementById("runBtn");
const resetBtn = document.getElementById("resetBtn");
const tableBody = document.getElementById("resultTableBody");
const summarySection = document.getElementById("summarySection");

let timeChart = null;
let trendChart = null;

inputSizeEl.addEventListener("input", () => {
  nValueEl.textContent = inputSizeEl.value;
});

runBtn.addEventListener("click", runAnalysis);
resetBtn.addEventListener("click", () => {
  tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Klik "Jalankan Analisis" untuk melihat hasil.</td></tr>';
  summarySection.style.display = "none";
  if (timeChart) timeChart.destroy();
  if (trendChart) trendChart.destroy();
});

function runAnalysis() {
  const maxN = parseInt(inputSizeEl.value, 10);
  const algoMode = algorithmEl.value;
  const destKey = destinationEl.value;
  const dest = tourismData[destKey];

  // Buat variasi input size dari 1 sampai maxN
  const testSizes = [];
  const step = maxN <= 15 ? 2 : 5;
  for (let n = 1; n < maxN; n += step) {
    testSizes.push(n);
  }
  if (!testSizes.includes(maxN)) testSizes.push(maxN);

  const labels = [];
  const iterTimes = [];
  const recTimes = [];
  tableBody.innerHTML = "";

  testSizes.forEach((n) => {
    labels.push(`n=${n}`);

    // Ukur iteratif (diulang 1000x agar waktu terukur jelas, lalu dirata-rata)
    let iterRes = null;
    if (algoMode === "both" || algoMode === "iterative") {
      iterRes = measureTime(fibIterative, n, 1000);
      iterTimes.push(Number(iterRes.timeMs.toFixed(5)));
    } else {
      iterTimes.push(null);
    }

    // Ukur rekursif
    let recRes = null;
    if (algoMode === "both" || algoMode === "recursive") {
      recRes = measureTime(fibRecursive, n, 1);
      recTimes.push(Number(recRes.timeMs.toFixed(4)));
    } else {
      recTimes.push(null);
    }

    const fibVal = iterRes ? iterRes.result : recRes.result;
    const tIterStr = iterRes ? iterRes.timeMs.toFixed(5) : "-";
    const tRecStr = recRes ? recRes.timeMs.toFixed(4) : "-";
    const diffStr = iterRes && recRes ? (recRes.timeMs - iterRes.timeMs).toFixed(4) + " ms" : "-";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${n}</strong></td>
      <td>${fibVal.toLocaleString("id-ID")}</td>
      <td>${tIterStr}</td>
      <td>${tRecStr}</td>
      <td>${diffStr}</td>
    `;
    tableBody.appendChild(row);
  });

  // Update kartu ringkasan
  const { score, scaledFib } = calculateFitScore(dest.visits);
  summarySection.style.display = "grid";
  document.getElementById("statIter").textContent =
    iterTimes[iterTimes.length - 1] !== null ? `${iterTimes[iterTimes.length - 1]} ms` : "-";
  document.getElementById("statRec").textContent =
    recTimes[recTimes.length - 1] !== null ? `${recTimes[recTimes.length - 1]} ms` : "-";
  document.getElementById("statFit").textContent = `${score}%`;

  // Render Grafik 1: Running Time
  if (timeChart) timeChart.destroy();
  const ctxTime = document.getElementById("timeChart").getContext("2d");
  const datasetsTime = [];

  if (algoMode === "both" || algoMode === "iterative") {
    datasetsTime.push({
      label: "Iteratif O(n) [ms]",
      data: iterTimes,
      borderColor: "#16a34a",
      backgroundColor: "rgba(22, 163, 74, 0.15)",
      tension: 0.3,
      fill: true
    });
  }
  if (algoMode === "both" || algoMode === "recursive") {
    datasetsTime.push({
      label: "Rekursif O(2ⁿ) [ms]",
      data: recTimes,
      borderColor: "#dc2626",
      backgroundColor: "rgba(220, 38, 38, 0.15)",
      tension: 0.3,
      fill: true
    });
  }

  timeChart = new Chart(ctxTime, {
    type: "line",
    data: { labels, datasets: datasetsTime },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Waktu (milidetik)" } },
        x: { title: { display: true, text: "Input Size (n)" } }
      }
    }
  });

  // Render Grafik 2: Kesesuaian Data Wisata vs Pola Fibonacci
  if (trendChart) trendChart.destroy();
  const ctxTrend = document.getElementById("trendChart").getContext("2d");
  trendChart = new Chart(ctxTrend, {
    type: "line",
    data: {
      labels: dest.years,
      datasets: [
        {
          label: `Data Asli: ${dest.name}`,
          data: dest.visits,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          tension: 0.3,
          fill: true
        },
        {
          label: "Pola Fibonacci (Diskalakan)",
          data: scaledFib.map((v) => Math.round(v)),
          borderColor: "#f59e0b",
          borderDash: [6, 6],
          tension: 0.3,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Jumlah Rating" } }
      }
    }
  });
}