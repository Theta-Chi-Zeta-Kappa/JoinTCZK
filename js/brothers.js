(() => {
  const grid = document.getElementById("brothersGrid");
  const status = document.getElementById("brothersStatus");

  const fallbackLogo = "/assets/img/mainlogo.png";

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function card(person) {
    const article = document.createElement("article");
    article.className = "brother-card";

    const photoMarkup = person.photo
      ? `<div class="brother-photo"><img src="${escapeHTML(person.photo)}" alt="${escapeHTML(person.name)}" loading="lazy"></div>`
      : `<div class="brother-photo placeholder"><img src="${fallbackLogo}" alt="" aria-hidden="true"></div>`;

    article.innerHTML = `
      ${photoMarkup}
      <div class="brother-info">
        <h2>${escapeHTML(person.name)}</h2>
        ${person.major ? `<p>${escapeHTML(person.major)}</p>` : ""}
        ${person.gradYear ? `<p>Class of ${escapeHTML(person.gradYear)}</p>` : ""}
        ${person.position ? `<p class="brother-position">${escapeHTML(person.position)}</p>` : ""}
      </div>`;

    const img = article.querySelector(".brother-photo:not(.placeholder) img");
    if (img) {
      img.addEventListener("error", () => {
        const wrap = img.parentElement;
        wrap.classList.add("placeholder");
        wrap.innerHTML = `<img src="${fallbackLogo}" alt="" aria-hidden="true">`;
      }, { once: true });
    }

    return article;
  }

  function render(people) {
    grid.classList.toggle("brothers-grid-large", people.length > 9);
    grid.replaceChildren(...people.map(card));
    status.className = "brothers-status";
    status.textContent = people.length
      ? `${people.length} active brother${people.length === 1 ? "" : "s"}`
      : "No active brothers are currently listed.";
  }

  async function load() {
    try {
      const response = await fetch("https://tczk-admin-api.jackkinn13.workers.dev/api/public/recruitment/brothers");
      if (!response.ok) throw new Error("Roster unavailable");
      render(await response.json());
    } catch {
      status.className = "brothers-status error";
      status.textContent = "The roster is temporarily unavailable.";
    }
  }
  load();
})();
