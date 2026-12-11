(() => {
  const list = document.getElementById("homeEventsList");
  const status = document.getElementById("homeEventsStatus");
  if (!list || !status) return;

  const escapeHtml = value => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  function timeText(event) {
    if (event.start && event.end) return `${event.start} – ${event.end}`;
    return event.start || event.end || "";
  }

  function eventCard(event) {
    const article = document.createElement("article");
    article.className = "event-shell home-event-shell";
    const month = event.date.toLocaleDateString(undefined, {timeZone:'America/New_York', month: "short" }).toUpperCase();
    const day = event.date.toLocaleDateString(undefined, {timeZone:'America/New_York', day: "numeric" });
    const fullDate = event.date.toLocaleDateString(undefined, {timeZone:'America/New_York', weekday: "long", month: "long", day: "numeric" });
    const time = timeText(event);
    const details = [fullDate, time, event.location].filter(Boolean).map(escapeHtml).join(" · ");

    article.innerHTML = `
      <div class="event-date">
        <strong>${escapeHtml(month)}</strong>
        <span>${escapeHtml(day)}</span>
      </div>
      <div class="event-copy">
        <h3>${escapeHtml(event.name)}</h3>
        <p>${details}</p>
      </div>
      <a class="button button-dark" href="/events/">Event Details</a>
    `;
    return article;
  }

  function render(events) {
    const upcoming = events
      .filter(event => event.upcoming)
      .sort((a, b) => a.date - b.date)
      .slice(0, 2);

    if (upcoming.length) {
      list.replaceChildren(...upcoming.map(eventCard));
      return;
    }

    list.innerHTML = `
      <div class="event-shell home-event-empty">
        <div class="event-copy">
          <h3>More events are on the way.</h3>
          <p>Recruitment events change throughout the semester. Visit the Events page or reach out to us and we will help you find the next opportunity to meet the chapter.</p>
        </div>
        <a class="button button-dark" href="/interest/?level=meet#interest-form">I Want to Meet the Chapter</a>
      </div>
    `;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try { render(await window.recruitmentEvents()); }
    catch { status.textContent="The recruitment schedule is temporarily unavailable."; }
  });
})();
