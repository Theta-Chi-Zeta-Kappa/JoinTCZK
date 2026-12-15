(() => {
  const status = document.getElementById("eventsStatus");
  const upcomingGrid = document.getElementById("upcomingEventsGrid");
  const noUpcoming = document.getElementById("noUpcomingEvents");
  const pastSection = document.getElementById("past-events");
  const pastGrid = document.getElementById("pastEventsGrid");
  const fallbackLogo = "/assets/img/recruitment-event.webp";

  const esc = v => String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
  function dateText(e){ return e.date.toLocaleDateString(undefined,{timeZone:'America/New_York',weekday:"long",month:"long",day:"numeric",year:"numeric"}); }
  function timeText(e){ if(e.start && e.end) return `${e.start} – ${e.end}`; return e.start || e.end || ""; }

  function upcomingCard(e){
    const a=document.createElement("article"); a.className="event-card";
    const image=e.image ? `<div class="event-image"><img src="${esc(e.image)}" alt="${esc(e.name)}" loading="lazy"></div>` : `<div class="event-image placeholder"><img src="${fallbackLogo}" alt="" aria-hidden="true"></div>`;
    a.innerHTML=`${image}<div class="event-body"><div class="event-date">${esc(dateText(e))}</div><h3>${esc(e.name)}</h3><div class="event-meta">${timeText(e)?`<span><strong>Time:</strong> ${esc(timeText(e))}</span>`:""}${e.location?`<span><strong>Location:</strong> ${esc(e.location)}</span>`:""}</div>${e.description?`<p class="event-description">${esc(e.description)}</p>`:""}</div>`;
    const img=a.querySelector(".event-image:not(.placeholder) img"); if(img) img.addEventListener("error",()=>{img.parentElement.classList.add("placeholder");img.parentElement.innerHTML=`<img src="${fallbackLogo}" alt="" aria-hidden="true">`;},{once:true});
    if (e.link && /^https?:\/\//i.test(e.link)) {
      const link=document.createElement("a"); link.href=e.link; link.textContent="Event details"; a.lastElementChild.append(link);
    }
    return a;
  }

  function pastCard(e){
    const a=document.createElement("article"); a.className="past-event-card";
    const photo=document.createElement("img");
    function showLogo(){
      photo.onerror=null;
      photo.alt="";
      photo.className="past-event-placeholder";
      photo.src=fallbackLogo;
    }
    if(e.image){photo.alt=e.name;photo.onerror=showLogo;photo.src=e.image;}else showLogo();
    a.innerHTML=`<div class="past-event-content"><div class="event-date">${esc(dateText(e))}</div><h3>${esc(e.name)}</h3>${e.description?`<p>${esc(e.description)}</p>`:""}</div>`;
    a.prepend(photo);
    if (e.link && /^https?:\/\//i.test(e.link)) {
      const link=document.createElement("a"); link.href=e.link; link.textContent="Event details"; a.lastElementChild.append(link);
    }
    return a;
  }

  function render(events){
    const upcoming=events.filter(e=>e.upcoming).sort((a,b)=>a.date-b.date);
    const past=events.filter(e=>!e.upcoming && e.showPast).sort((a,b)=>b.date-a.date);
    status.hidden=true;
    if(upcoming.length){ upcomingGrid.hidden=false; upcomingGrid.replaceChildren(...upcoming.map(upcomingCard)); noUpcoming.hidden=true; }
    else { upcomingGrid.hidden=true; noUpcoming.hidden=false; }
    if(past.length){ pastSection.hidden=false; pastGrid.replaceChildren(...past.map(pastCard)); } else pastSection.hidden=true;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try { render(await window.recruitmentEvents()); }
    catch { status.textContent="The recruitment schedule is temporarily unavailable."; }
  });
})();
