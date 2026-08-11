(() => {
  const KEY = "beembox_consent_v1";
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const text = {
    label: "Datenschutzeinstellungen",
    title: "Ihre Datenschutzeinstellungen",
    intro: "Wir verwenden derzeit keine Analyse-, Werbe- oder Marketingdienste. Erforderlich gespeichert wird nur Ihre Auswahl. Optionale Dienste bleiben bis zu Ihrer Einwilligung gesperrt.",
    essential: "Erforderlich",
    essentialText: "Sichere Bereitstellung der Website und Speicherung Ihrer Auswahl.",
    statistics: "Statistik",
    statisticsText: "Derzeit ist kein Statistikdienst eingebunden.",
    marketing: "Marketing",
    marketingText: "Derzeit ist kein Marketingdienst eingebunden.",
    always: "Immer aktiv",
    reject: "Nur erforderliche",
    save: "Auswahl speichern",
    policy: "Cookie-Richtlinie",
    privacy: "Datenschutz",
    close: "Datenschutzeinstellungen schließen"
  };

  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      return value?.version === 1 && Date.now() - value.updatedAt <= MAX_AGE ? value : null;
    } catch { return null; }
  };
  const write = (statistics, marketing) => {
    const value = {version: 1, essential: true, statistics, marketing, updatedAt: Date.now()};
    localStorage.setItem(KEY, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("beembox:consent", {detail: value}));
  };

  const layer = document.createElement("div");
  layer.className = "consent-backdrop";
  layer.hidden = true;
  layer.innerHTML = `<section class="consent-dialog" role="dialog" aria-modal="true" aria-labelledby="consent-title">
    <button type="button" class="consent-close" data-consent-close aria-label="${text.close}">×</button>
    <p class="consent-eyebrow">${text.label}</p><h2 id="consent-title">${text.title}</h2><p>${text.intro}</p>
    <div class="consent-options">
      <div class="consent-option"><div><strong>${text.essential}</strong><span>${text.essentialText}</span></div><span class="consent-always">${text.always}</span></div>
      <label class="consent-option"><div><strong>${text.statistics}</strong><span>${text.statisticsText}</span></div><input type="checkbox" data-consent-statistics disabled></label>
      <label class="consent-option"><div><strong>${text.marketing}</strong><span>${text.marketingText}</span></div><input type="checkbox" data-consent-marketing disabled></label>
    </div>
    <div class="consent-links"><a href="/cookies/">${text.policy}</a><a href="/datenschutz/">${text.privacy}</a></div>
    <div class="consent-actions"><button type="button" class="button" data-consent-reject>${text.reject}</button><button type="button" class="button" data-consent-save>${text.save}</button></div>
  </section>`;
  document.body.append(layer);
  const stats = layer.querySelector("[data-consent-statistics]");
  const ads = layer.querySelector("[data-consent-marketing]");
  let previousFocus;
  const open = () => {
    const value = read();
    stats.checked = Boolean(value?.statistics);
    ads.checked = Boolean(value?.marketing);
    previousFocus = document.activeElement;
    layer.hidden = false;
    document.body.classList.add("consent-open");
    layer.querySelector("[data-consent-reject]").focus();
  };
  const close = () => {
    layer.hidden = true;
    document.body.classList.remove("consent-open");
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  };
  const decide = (statistics, marketing) => { write(Boolean(statistics), Boolean(marketing)); close(); };
  layer.querySelector("[data-consent-reject]").addEventListener("click", () => decide(false, false));
  layer.querySelector("[data-consent-save]").addEventListener("click", () => decide(stats.checked, ads.checked));
  layer.querySelector("[data-consent-close]").addEventListener("click", () => { if (read()) close(); });
  layer.addEventListener("click", event => { if (event.target === layer && read()) close(); });
  layer.addEventListener("keydown", event => { if (event.key === "Escape" && read()) close(); });
  document.querySelectorAll("[data-cookie-settings]").forEach(button => button.addEventListener("click", open));
  const consent = read();
  if (consent) window.dispatchEvent(new CustomEvent("beembox:consent", {detail: consent})); else open();
})();
