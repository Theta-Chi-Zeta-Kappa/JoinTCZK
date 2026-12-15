(() => {
  const normalize = value => (value || "").trim().replace(/\s+/g, " ").toLowerCase();
  const logo = "/assets/img/mainlogo.png";

  function portrait(person, name) {
    const image = document.createElement("img");
    image.className = "contact-member-photo";
    function showLogo() {
      image.onerror = null;
      image.classList.add("contact-member-photo-fallback");
      image.alt = "";
      image.src = logo;
    }
    if (person?.photo) {
      image.alt = name;
      image.onerror = showLogo;
      image.src = person.photo;
    } else showLogo();
    return image;
  }

  const roster = fetch("https://tczk-admin-api.jackkinn13.workers.dev/api/public/recruitment/brothers", {
    credentials: "omit", signal: AbortSignal.timeout(10000)
  }).then(response => response.ok ? response.json() : []).catch(() => []);

  roster.then(people => {
    const president = people.find(person => normalize(person.position) === "president");
    if (!president) return;
    document.querySelector("[data-president-name]").textContent = president.name;
    document.querySelector("[data-president-role]").hidden = false;
    document.querySelector("[data-president-photos]").replaceChildren(portrait(president, president.name));
  });

  roster.then(people => {
    const chairs = people.filter(person => normalize(person.position) === "recruitment");
    if (!chairs.length) return;
    document.querySelector("[data-recruitment-names]").textContent = chairs.map(person => person.name).join(" and ");
    document.querySelector("[data-recruitment-photos]").replaceChildren(
      ...chairs.map(person => portrait(person, person.name))
    );
  });
})();
