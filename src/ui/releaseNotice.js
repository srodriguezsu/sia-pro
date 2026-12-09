import { createGoToButton } from "../utils/siaNavigation.js";

/**
 * One-time cards at the top of the modal:
 * - Welcome, for a new user without saved data: the three steps to get started.
 * - What's new, the first time the modal is opened after an update.
 * The last version seen is saved, so each card appears once.
 */

const SEEN_KEY = "sia_pro_seen_version";

/** Changes of the current version, shown once after updating. Keep it short. */
const WHATS_NEW = [
    "Los mensajes de ánimo ahora tienen en cuenta tu PAPA y cuántos semestres te faltan.",
    "La carga automática de notas espera a que el SIA termine, para no saltarse asignaturas.",
    "La pestaña Mi carrera ahora se llama Avance.",
    "Nuevo enlace para enviarnos comentarios o reportar errores."
];

function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

function currentVersion() {
    try { return chrome.runtime.getManifest().version; } catch (e) { return null; }
}

/**
 * Renders the welcome or what's-new card (when due) into the given container.
 *
 * @param {HTMLElement} container - Element that receives the card.
 * @param {{hasData: boolean, onTab: function(string): void}} opts - Whether the student already has
 *   saved data, and how to switch the modal to one of its tabs.
 * @returns {boolean} True when a card is shown (so other prompts can wait).
 */
export function renderReleaseNotice(container, { hasData, onTab }) {
    if (!container) return false;
    container.innerHTML = "";
    const version = currentVersion();
    if (!version) return false;
    const seen = read(SEEN_KEY);
    if (seen === version) return false;

    // Users of versions without this key who already have data are updating, not new
    const isNew = !seen && !hasData;
    const card = isNew ? welcomeCard(onTab) : whatsNewCard(version);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "sia-notice-close";
    close.textContent = isNew ? "Entendido" : "Cerrar";
    close.addEventListener("click", () => {
        write(SEEN_KEY, version);
        card.remove();
    });
    card.appendChild(close);
    container.appendChild(card);
    return true;
}

function baseCard(title) {
    const card = document.createElement("div");
    card.className = "sia-notice";
    const h = document.createElement("div");
    h.className = "sia-notice-title";
    h.textContent = title;
    card.appendChild(h);
    return card;
}

function welcomeCard(onTab) {
    const card = baseCard("¡Te damos la bienvenida a SIA UNAL Pro!");
    const intro = document.createElement("p");
    intro.className = "sia-notice-text";
    intro.textContent = "Para empezar, carga tus datos en tres pasos. Solo hace falta la primera vez:";
    const list = document.createElement("ol");
    list.className = "sia-notice-steps";

    const step = (text, action) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.textContent = text;
        li.appendChild(span);
        if (action) li.appendChild(action);
        list.appendChild(li);
    };
    step("Abre tu historia académica: ahí leemos tus semestres y créditos.", createGoToButton("historia", "historia", "Ir a Mi historia académica"));
    step("Abre Mis calificaciones para cargar las notas de tus asignaturas.", createGoToButton("calificaciones", "gpa", "Ir a Mis calificaciones"));
    const planBtn = document.createElement("button");
    planBtn.type = "button";
    planBtn.className = "sia-goto-btn";
    planBtn.textContent = "Abrir Horario";
    planBtn.addEventListener("click", () => onTab("horario"));
    step("Planea tu próximo semestre y genera horarios sin cruces.", planBtn);

    const privacy = document.createElement("p");
    privacy.className = "sia-notice-note";
    privacy.textContent = "Tus datos se guardan solo en este navegador; no se envían a ningún servidor.";
    card.append(intro, list, privacy);
    return card;
}

function whatsNewCard(version) {
    const card = baseCard(`Novedades de la versión ${version}`);
    const list = document.createElement("ul");
    list.className = "sia-notice-list";
    for (const item of WHATS_NEW) {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    }
    card.appendChild(list);
    return card;
}
