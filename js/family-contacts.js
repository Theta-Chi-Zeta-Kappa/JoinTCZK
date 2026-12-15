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

  Promise.all([roster, window.recruitmentContent]).then(([people, {contacts}]) => {
    const names = [contacts.primaryName, contacts.secondaryName].filter(name => normalize(name));
    if (!names.length) return;
    const images = names.map(name => {
      const matches = people.filter(person => normalize(person.name) === normalize(name));
      return portrait(matches.length === 1 ? matches[0] : null, name);
    });
    document.querySelector("[data-recruitment-photos]").replaceChildren(...images);
  }).catch(() => { /* Keep the default chapter logo when contacts are unavailable. */ });
})();
