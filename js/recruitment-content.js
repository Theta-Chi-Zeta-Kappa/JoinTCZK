window.recruitmentContent = fetch("https://tczk-admin-api.jackkinn13.workers.dev/api/public/recruitment", {
  credentials:"omit", signal:AbortSignal.timeout(10000)
}).then(async response => {
  if (!response.ok) throw new Error("Recruitment information is unavailable.");
  return response.json();
});

const previewParams=new URLSearchParams(location.hash.slice(1));
const previewSlot=previewParams.get("previewSlot");
const previewPath=previewParams.get("image") || "";
const previewValid=/^[a-z0-9-]+$/.test(previewSlot || "") && /^\/assets\/img\/[\w .-]+\.(?:png|webp|jpe?g)$/i.test(previewPath);
if (previewValid) {
  const image=document.querySelector('[data-recruitment-slot="'+CSS.escape(previewSlot)+'"]');
  if(image){image.src=previewPath;image.scrollIntoView({block:"center"});}
  else if(previewSlot.endsWith("-hero"))document.documentElement.style.setProperty("--"+previewSlot,'url("'+encodeURI(previewPath)+'")');
}

window.recruitmentContent.then(({images,contacts}) => {
  for (const {slot,path,alt} of images) {
    if (previewValid && slot===previewSlot) continue;
    if (!/^\/assets\/img\/[\w .-]+$/.test(path)) continue;
    const image = document.querySelector('[data-recruitment-slot="'+CSS.escape(slot)+'"]');
    const preload = new Image();
    preload.onload = () => {
      if (image) {
        image.src = path;
        image.alt = alt;
      } else if (slot.endsWith("-hero") && slot === (location.pathname.split("/").filter(Boolean)[0] || "home")+"-hero") {
        document.documentElement.style.setProperty("--"+slot, 'url("'+encodeURI(path)+'")');
      }
    };
    const page = location.pathname.split("/").filter(Boolean)[0] || "home";
    if (image || slot===page+"-hero") preload.src = path;
  }
  const names = document.querySelector("[data-contact-names]");
  if (names) {
    names.textContent = [contacts.primaryName,contacts.secondaryName].filter(Boolean).join(" and ");
    if (contacts.alias) document.querySelector("[data-contact-link]").href = "mailto:"+contacts.alias;
  }
}).catch(() => { /* Repository images and the interest form remain available. */ });

window.recruitmentEvents = async () => {
  const {events} = await window.recruitmentContent;
  const today = new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  function time(value) {
    if (!value) return "";
    const [hours,minutes] = value.split(":").map(Number);
    return (hours%12 || 12)+":"+String(minutes).padStart(2,"0")+(hours<12?" AM":" PM");
  }
  return events.map(event => ({...event,upcoming:event.date>=today,
    date:new Date(event.date+"T12:00:00Z"),start:event.start?time(event.start):"All day",end:time(event.end)}));
};

