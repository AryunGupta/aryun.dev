const TEAMS = ["ARI","ATL","BAL","BUF","CAR","CHI","CIN","CLE","DAL","DEN","DET","GB",
               "HOU","IND","JAX","KC","LA","LAC","LV","MIA","MIN","NE","NO","NYG","NYJ",
               "PHI","PIT","SEA","SF","TB","TEN","WAS"];

const TEAM_STATS = [
  {t:"ARI",w:48.5},{t:"ATL",w:50.0},{t:"BAL",w:62.8},{t:"BUF",w:70.5},
  {t:"CAR",w:23.2},{t:"CHI",w:38.2},{t:"CIN",w:47.2},{t:"CLE",w:47.6},
  {t:"DAL",w:43.2},{t:"DEN",w:46.6},{t:"DET",w:37.9},{t:"GB",w:69.2},
  {t:"HOU",w:42.4},{t:"IND",w:43.3},{t:"JAX",w:33.8},{t:"KC",w:75.0},
  {t:"LA",w:48.8},{t:"LAC",w:41.5},{t:"LV",w:48.0},{t:"MIA",w:49.4},
  {t:"MIN",w:57.6},{t:"NE",w:46.8},{t:"NO",w:61.8},{t:"NYG",w:31.6},
  {t:"NYJ",w:28.4},{t:"PHI",w:58.2},{t:"PIT",w:58.0},{t:"SEA",w:55.6},
  {t:"SF",w:66.2},{t:"TB",w:58.7},{t:"TEN",w:43.6},{t:"WAS",w:36.0}
];

const SEASON_ACC = [
  {s:1999,a:99.0},{s:2000,a:99.0},{s:2001,a:99.0},{s:2002,a:99.5},
  {s:2003,a:99.0},{s:2004,a:99.5},{s:2005,a:100.0},{s:2006,a:100.0},
  {s:2007,a:100.0},{s:2008,a:99.0},{s:2009,a:99.5},{s:2010,a:100.0},
  {s:2011,a:99.5},{s:2012,a:100.0},{s:2013,a:100.0},{s:2014,a:99.5},
  {s:2015,a:99.5},{s:2016,a:100.0},{s:2017,a:100.0},{s:2018,a:98.0},
  {s:2019,a:100.0},{s:2020,a:99.4},{s:2021,a:100.0},{s:2022,a:99.1},
  {s:2023,a:100.0},{s:2024,a:98.9}
];

let teamChartInst = null;
let accChartInst = null;
let chartsRendered = false;

function toggle(id) {
  const card = document.getElementById("card-" + id);
  const wasOpen = card.classList.contains("open");
  document.querySelectorAll(".project-card").forEach(c => c.classList.remove("open"));
  if (!wasOpen) {
    card.classList.add("open");
    if (id === "nfl" && !chartsRendered) {
      setTimeout(() => {
        populateSelects();
        renderTeamChart("win");
        renderAccChart();
        chartsRendered = true;
      }, 80);
    }
    setTimeout(() => {
      card.scrollIntoView({behavior: "smooth", block: "start"});
    }, 60);
  }
}

function populateSelects() {
  const awayEl = document.getElementById("away_team");
  const homeEl = document.getElementById("home_team");
  if (!awayEl || !homeEl) return;
  TEAMS.forEach(t => {
    [awayEl, homeEl].forEach(el => {
      const o = document.createElement("option");
      o.value = t; o.textContent = t; el.appendChild(o);
    });
  });
  awayEl.value = "KC";
  homeEl.value = "PHI";
}

function runPrediction() {
  const away = document.getElementById("away_team").value;
  const home = document.getElementById("home_team").value;
  if (away === home) { alert("Away and home teams must be different."); return; }
  const location = document.getElementById("location").value;
  const aw = TEAM_STATS.find(x => x.t === away)?.w || 50;
  const hw = TEAM_STATS.find(x => x.t === home)?.w || 50;
  const homeAdv = location === "Home" ? 5 : 0;
  const homeProb = Math.round((hw + homeAdv) / (hw + homeAdv + aw) * 100);
  const awayProb = 100 - homeProb;
  const winner = homeProb >= 50 ? home : away;
  const placeholder = document.getElementById("p-placeholder");
  const result = document.getElementById("p-result");
  if (placeholder) placeholder.style.display = "none";
  if (result) {
    result.classList.add("show");
    document.getElementById("pr-winner").textContent = winner + " wins";
    document.getElementById("pr-away-lbl").textContent = away;
    document.getElementById("pr-home-lbl").textContent = home;
    document.getElementById("pr-away-pct").textContent = awayProb.toFixed(1) + "%";
    document.getElementById("pr-home-pct").textContent = homeProb.toFixed(1) + "%";
    document.getElementById("pr-bar-fill").style.width = homeProb.toFixed(1) + "%";
    document.getElementById("pr-note").textContent =
      "Based on 2019\u20132024 win rates" + (location === "Home" ? " + home advantage" : "");
  }
}

function sortTeams(by, btn) {
  document.querySelectorAll(".sort-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  if (teamChartInst) { teamChartInst.destroy(); teamChartInst = null; }
  renderTeamChart(by);
}

function renderTeamChart(by) {
  const canvas = document.getElementById("teamChart");
  if (!canvas) return;
  let data = [...TEAM_STATS];
  if (by === "win") data.sort((a,b) => b.w - a.w);
  const colors = data.map(d => d.w >= 60 ? "#f59e0b" : d.w >= 40 ? "#a8a29e" : "#78716c");
  teamChartInst = new Chart(canvas.getContext("2d"), {
    type: "bar",
    data: {
      labels: data.map(d => d.t),
      datasets: [{
        data: data.map(d => d.w),
        backgroundColor: colors.map(c => c + "bb"),
        borderColor: colors, borderWidth: 1, borderRadius: 2
      }]
    },
    options: {
      indexAxis: "y", responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: {display: false},
        tooltip: {
          backgroundColor: "#292524", borderColor: "#3c3836", borderWidth: 1,
          titleColor: "#fafaf9", bodyColor: "#a8a29e",
          callbacks: {label: c => " " + c.parsed.x.toFixed(1) + "% win rate (2019\u20132024)"}
        }
      },
      scales: {
        x: { min: 0, max: 100, grid: {color: "#3c3836"},
          ticks: {color: "#78716c", font: {family:"DM Sans",size:11}, callback: v => v + "%"} },
        y: { grid: {display:false}, ticks: {color:"#a8a29e", font:{family:"DM Sans",size:12}} }
      }
    }
  });
}

function renderAccChart() {
  const canvas = document.getElementById("accChart");
  if (!canvas) return;
  accChartInst = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: {
      labels: SEASON_ACC.map(d => d.s),
      datasets: [{
        data: SEASON_ACC.map(d => d.a),
        borderColor: "#f59e0b", backgroundColor: "rgba(245,158,11,0.07)",
        borderWidth: 1.5, pointBackgroundColor: "#f59e0b",
        pointRadius: 3, pointHoverRadius: 5, tension: 0.3, fill: true
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: {display: false},
        tooltip: {
          backgroundColor: "#292524", borderColor: "#3c3836", borderWidth: 1,
          titleColor: "#fafaf9", bodyColor: "#a8a29e",
          callbacks: {label: c => " " + c.parsed.y.toFixed(1) + "% accuracy"}
        }
      },
      scales: {
        x: { grid: {color: "#3c3836"},
          ticks: {color: "#78716c", font: {family:"DM Sans",size:11}, maxTicksLimit:14} },
        y: { min: 95, max: 101, grid: {color: "#3c3836"},
          ticks: {color: "#78716c", font: {family:"DM Sans",size:11}, callback: v => v + "%"} }
      }
    }
  });
}
