import { compareTipologias, getTipologiaKey, tipologiaClass, formatTipologiaName } from "../utils/tipologias.js";

/** Label of the typology selector in "Asignaturas disponibles para cursar". */
const LABEL_RE = /tipo de asignatura/i;

/**
 * Finds the "¿Qué tipo de asignatura?" select of SIA's "Asignaturas disponibles para cursar".
 *
 * @returns {HTMLSelectElement|null} The select, or null when not on that page.
 */
function findTipologiaSelect() {
    const label = [...document.querySelectorAll("label")].find((l) => LABEL_RE.test(l.textContent));
    const select = label?.htmlFor ? document.getElementById(label.htmlFor) : null;
    return select instanceof HTMLSelectElement ? select : null;
}

/** Sets the select's own typology class from its selected option (only when it changed, to avoid observer loops). */
function syncSelectColor(select) {
    const text = select.selectedOptions[0]?.text;
    const wanted = getTipologiaKey(text) ? `sia-tipo-select-colored ${tipologiaClass(text)}` : "";
    if ((select.dataset.siaProTipoClass || "") === wanted) return;
    (select.dataset.siaProTipoClass || "").split(" ").filter(Boolean).forEach((c) => select.classList.remove(c));
    wanted.split(" ").filter(Boolean).forEach((c) => select.classList.add(c));
    select.dataset.siaProTipoClass = wanted;
}

/**
 * Orders the typology options like the rest of SIA Pro and gives each its color.
 * Options keep their value (SIA's server index), so only the display changes. Options that are
 * not a single typology (blank, "TODAS MENOS LIBRE ELECCIÓN") stay first. Idempotent: SIA
 * re-renders the select on partial page refreshes, so this runs on every DOM change.
 *
 * @returns {void}
 */
export function enhanceTipologiaSelect() {
    const select = findTipologiaSelect();
    if (!select || select.options.length === 0) return;

    if (!select.dataset.siaProTipo) {
        select.dataset.siaProTipo = "1";
        select.classList.add("sia-tipo-select");
        select.addEventListener("change", () => syncSelectColor(select));
    }

    const options = [...select.options];
    const general = options.filter((o) => !getTipologiaKey(o.text));
    const typed = options.filter((o) => getTipologiaKey(o.text)).sort((a, b) => compareTipologias(a.text, b.text));
    const ordered = [...general, ...typed];

    // Reorder only when needed, so the MutationObserver does not loop
    if (ordered.some((o, i) => o !== options[i])) {
        const selectedValue = select.value;
        ordered.forEach((o) => select.appendChild(o));
        select.value = selectedValue;
    }

    typed.forEach((o) => {
        if (o.dataset.siaProTipo) return;
        o.dataset.siaProTipo = "1";
        o.className = `sia-tipo-option ${tipologiaClass(o.text)}`;
        o.textContent = `● ${formatTipologiaName(o.text)}`;
    });

    syncSelectColor(select);
}
