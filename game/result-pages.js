"use strict";

function showBattleStrategy(advice, formationHref) {
  for (const [id, rows] of [["types", [advice.types]], ["roles", [advice.roles]], ["pick", advice.picks]]) {
    const group = document.getElementById("strategy-" + id);
    group.replaceChildren();
    for (const [title, detail] of rows) {
      if (!title) continue;
      const section = document.createElement("section");
      const heading = document.createElement("h3");
      const paragraph = document.createElement("p");
      heading.textContent = title;
      setStrategyText(paragraph, detail);
      section.append(heading, paragraph);
      group.append(section);
    }
    group.hidden = !group.childElementCount;
  }
  document.getElementById("strategy-action").textContent = advice.action;
  const team = document.getElementById("strategy-team");
  team.hidden = !formationHref;
  if (formationHref) team.href = formationHref;
  const retry = document.getElementById("strategy-retry");
  retry.hidden = Boolean(formationHref);
  retry.onclick = () => {
    document.getElementById("strategy-dialog").close();
    document.getElementById("again").click();
  };
}

function setRecruitPending(pending) {
  document.getElementById("result-destinations").hidden = pending;
  const join = document.getElementById("result-join");
  join.textContent = pending ? "新しい仲間を迎える" : "仲間をもう一度見る";
  join.setAttribute("aria-keyshortcuts", pending ? "S" : "G");
  join.toggleAttribute("data-key-start", pending);
}

let resultWeather;
function showResultWeather(host, won) {
  if (!resultWeather) {
    resultWeather = document.createElement("span");
    resultWeather.className = "result-weather";
    resultWeather.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 48; i++) {
      const piece = document.createElement("i");
      piece.style.left = (i * 37 % 101) + "%";
      piece.style.setProperty("--rest-y", (i * 23 % 97) + "%");
      piece.style.setProperty("--tilt", (i * 53 % 160 - 80) + "deg");
      piece.style.setProperty("--drift", (i * 29 % 104 - 52) + "px");
      piece.style.setProperty("--phase", -(i * .373) + "s");
      piece.style.setProperty("--pace", (i * 13 % 19) / 18);
      resultWeather.append(piece);
    }
  }
  resultWeather.dataset.weather = won ? "confetti" : "rain";
  host.append(resultWeather);
}

let battleReviewResize;

function paginateBattleReview() {
  battleReviewResize?.disconnect();
  const report = document.getElementById("outcome");
  const review = report.querySelector(".result-review");
  const columns = [...review.querySelectorAll("ul")];
  const nav = report.querySelector(".review-pages");
  const [previous, next] = nav.querySelectorAll("button");
  let page = 0, count = 1, pages = [];
  function display() {
    pages.forEach(groups => groups.forEach((group, index) => {
      for (const row of group) row.hidden = index !== page;
    }));
    nav.hidden = count < 2;
    nav.querySelector("output").textContent = (page + 1) + " / " + count;
    previous.disabled = page === 0;
    next.disabled = page === count - 1;
    if (document.activeElement === previous && previous.disabled) next.focus({preventScroll: true});
    else if (document.activeElement === next && next.disabled) previous.focus({preventScroll: true});
  }
  function fit() {
    if (!columns[0].getClientRects().length) return;
    for (const list of columns) for (const row of list.children) row.hidden = false;
    const entries = columns.map(list => [...list.children].map(row => ({row, height: parseFloat(getComputedStyle(row).height)})));
    const headers = columns.map(list => list.previousElementSibling.offsetHeight + 2);
    review.style.minHeight = Math.ceil(Math.max(...entries.map((rows, i) =>
      headers[i] + Math.max(0, ...rows.map(entry => entry.height))))) + "px";
    pages = entries.map((rows, i) => {
      const groups = [[]];
      let used = 0;
      const height = columns[i].clientHeight;
      for (const {row, height: size} of rows) {
        if (used && used + size > height + .1) {
          groups.push([]);
          used = 0;
        }
        groups.at(-1).push(row);
        used += size;
      }
      return groups;
    });
    count = Math.max(...pages.map(groups => groups.length));
    page = Math.min(page, count - 1);
    display();
  }
  previous.onclick = () => { if (page > 0) { page--; display(); } };
  next.onclick = () => { if (page + 1 < count) { page++; display(); } };
  battleReviewResize = new ResizeObserver(fit);
  battleReviewResize.observe(report);
  fit();
}
