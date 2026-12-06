//your JS code here. If required.
const URL = "https://jsonplaceholder.typicode.com/todos/1";
const MAX_CALLS = 5;
const ONE_SEC = 1000;
const TEN_SEC = 10000;

const btn = document.getElementById("fetchBtn");
const countEl = document.getElementById("clickCount");
const results = document.getElementById("results");

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// ---------- Rate limiter ----------
const timestamps = []; // times of calls that already ran

const acquire = async () => {
  while (true) {
    const now = Date.now();

    // forget calls older than 10 seconds
    while (timestamps.length && now - timestamps[0] >= TEN_SEC) {
      timestamps.shift();
    }

    const inLastSec = timestamps.filter((t) => now - t < ONE_SEC).length;
    const inLastTen = timestamps.length;

    if (inLastSec < MAX_CALLS && inLastTen < MAX_CALLS) {
      timestamps.push(now);
      return; // allowed
    }

    // wait until the oldest blocking call expires
    const fifthLast = timestamps[timestamps.length - MAX_CALLS];
    const waitMs = Math.max(fifthLast + TEN_SEC - now, 0) + 5;
    await sleep(waitMs);
  }
};

// calls wait in line, in click order
let queue = Promise.resolve();

const rateLimitedFetch = () => {
  queue = queue
    .then(acquire)
    .then(() => fetch(URL))
    .then((res) => res.json())
    .then(showData)
    .catch((err) => {
      const p = document.createElement("p");
      p.textContent = "Error: " + err.message;
      results.appendChild(p);
    });
};

// ---------- Display ----------
const showData = (data) => {
  const p = document.createElement("p");
  p.textContent =
    "ID: " + data.id +
    ", Title: " + data.title +
    ", Completed: " + data.completed;
  results.appendChild(p);
};

// ---------- Click counter ----------
let clicks = 0;
let resetTimer = null;

btn.addEventListener("click", () => {
  clicks++;
  countEl.textContent = clicks;

  // first click of a window starts the 10s timer
  if (!resetTimer) {
    resetTimer = setTimeout(() => {
      clicks = 0;
      countEl.textContent = 0;
      resetTimer = null;
    }, TEN_SEC);
  }

  rateLimitedFetch();
});