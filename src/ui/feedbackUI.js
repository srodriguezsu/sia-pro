/**
 * Feedback entry points inside the modal: a permanent "Enviar comentarios" link and a one-time
 * rating nudge. 4-5 stars open the Chrome Web Store reviews; 1-3 stars open the feedback form
 * (the store link stays visible there too, so no review gating).
 */

export const FEEDBACK_FORM_URL = "https://forms.gle/Hs1t7D5NQgdxh4GK9";
/** Feedback form with the rating question already answered (rating appended at the end). */
const FEEDBACK_PREFILL_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfSicrBFMlltEVduJ0X0yiibA5z8jJ3VQKasRjm_NPYXYCyog/viewform?usp=pp_url&entry.1072476806=";
export const STORE_REVIEWS_URL = "https://chromewebstore.google.com/detail/ebcehhmonbffeaomdbjkodgkffpfllhi/reviews";

const OPENS_KEY = "sia_pro_modal_opens";
const NUDGE_DONE_KEY = "sia_pro_rating_nudge_done";
/** Times the modal must be opened before asking for a rating. */
const OPENS_BEFORE_NUDGE = 5;

function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

function openUrl(url) {
    window.open(url, "_blank", "noopener");
}

/** Counts one opening of the modal (used to decide when to show the nudge). */
export function countModalOpen() {
    const n = parseInt(read(OPENS_KEY) || "0", 10) + 1;
    write(OPENS_KEY, String(n));
}

function shouldShowNudge() {
    if (read(NUDGE_DONE_KEY) === "1") return false;
    return parseInt(read(OPENS_KEY) || "0", 10) >= OPENS_BEFORE_NUDGE;
}

function finishNudge(box) {
    write(NUDGE_DONE_KEY, "1");
    box.remove();
}

/**
 * Renders the rating nudge (when due) into the given container.
 *
 * @param {HTMLElement} container - Element that receives the nudge.
 * @returns {void}
 */
export function renderRatingNudge(container) {
    if (!container) return;
    container.innerHTML = "";
    if (!shouldShowNudge()) return;

    const box = document.createElement("div");
    box.className = "sia-rating-nudge";

    const text = document.createElement("span");
    text.className = "sia-rating-text";
    text.textContent = "¿Qué tal te ha parecido SIA UNAL Pro?";

    const stars = document.createElement("div");
    stars.className = "sia-rating-stars";
    for (let i = 1; i <= 5; i++) {
        const star = document.createElement("button");
        star.type = "button";
        star.className = "sia-rating-star";
        star.textContent = "★";
        star.setAttribute("aria-label", `${i} de 5`);
        star.addEventListener("mouseenter", () => {
            stars.querySelectorAll(".sia-rating-star").forEach((s, j) => s.classList.toggle("on", j < i));
        });
        star.addEventListener("click", () => onRated(box, i));
        stars.appendChild(star);
    }
    stars.addEventListener("mouseleave", () => {
        stars.querySelectorAll(".sia-rating-star").forEach(s => s.classList.remove("on"));
    });

    const close = document.createElement("button");
    close.type = "button";
    close.className = "sia-rating-close";
    close.textContent = "Ahora no";
    close.addEventListener("click", () => finishNudge(box));

    box.append(text, stars, close);
    container.appendChild(box);
}

function onRated(box, rating) {
    if (rating >= 4) {
        openUrl(STORE_REVIEWS_URL);
        thankYou(box, "¡Gracias! Una reseña en la Chrome Web Store ayuda a que más estudiantes la encuentren.");
        return;
    }
    openUrl(FEEDBACK_PREFILL_URL + rating);
    thankYou(box, "Gracias por contarnos. En el formulario puedes decirnos qué mejorar.", true);
}

function thankYou(box, message, withStoreLink = false) {
    write(NUDGE_DONE_KEY, "1");
    box.innerHTML = "";
    const text = document.createElement("span");
    text.className = "sia-rating-text";
    text.textContent = message;
    box.appendChild(text);
    if (withStoreLink) {
        const link = document.createElement("a");
        link.href = STORE_REVIEWS_URL;
        link.target = "_blank";
        link.rel = "noopener";
        link.className = "sia-rating-link";
        link.textContent = "O déjanos una reseña";
        box.appendChild(link);
    }
    setTimeout(() => box.remove(), 8000);
}
