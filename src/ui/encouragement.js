/**
 * Short, close-to-the-student phrases shown in a few places of the modal, meant to
 * keep motivation up (and help prevent dropping out) without being preachy.
 */

const GENERAL = [
    "Cada semestre que terminas es un paso más; no lo subestimes.",
    "Ir a tu ritmo también es avanzar.",
    "Un semestre difícil no define tu camino.",
    "Pedir ayuda a tiempo es de valientes, no de débiles.",
    "Llegaste hasta aquí por algo: confía en eso.",
    "Descansar también hace parte del plan.",
    "No tienes que cargar con todo sin ayuda: tus compañeros, tutores y Bienestar están para apoyarte.",
    "Lo que hoy cuesta, mañana es parte de lo que sabes."
];

/**
 * Picks a phrase that stays the same during the day, so it does not change on every render.
 *
 * @param {string[]} list - Phrases to choose from.
 * @returns {string} Phrase.
 */
function phraseOfTheDay(list) {
    const day = Math.floor(Date.now() / 86400000);
    return list[day % list.length];
}

/** @returns {string} General encouraging phrase for the greeting. */
export function dailyEncouragement() {
    return phraseOfTheDay(GENERAL);
}

/**
 * Phrase for the progress view, based on how much of the plan is done.
 *
 * @param {number} pct - Percentage of required credits approved.
 * @returns {string} Phrase.
 */
export function progressEncouragement(pct) {
    if (pct >= 100) return "¡Completaste los créditos del plan! Todo ese esfuerzo valió la pena.";
    if (pct >= 85) return "Ya ves la meta de cerca: este último tramo es tuyo.";
    if (pct >= 50) return "Ya pasaste la mitad del camino; lo que falta es menos de lo que ya hiciste.";
    if (pct >= 25) return "Llevas una buena parte recorrida: cada semestre suma, aunque no siempre se sienta.";
    return "Todo gran avance empieza así: un semestre a la vez.";
}

/**
 * Phrase for a semester that had failed subjects.
 *
 * @param {number} recovered - How many of those subjects were later approved.
 * @param {number} failed - Failed subjects in the semester.
 * @returns {string} Phrase.
 */
export function failedSemesterEncouragement(recovered, failed) {
    if (recovered > 0 && recovered >= failed) {
        return "Después las aprobaste todas: eso es constancia.";
    }
    if (recovered > 0) {
        return `Ya recuperaste ${recovered} de ${failed}: vas por buen camino.`;
    }
    return "Perder una materia le pasa a muchos; volver a intentarlo es lo que cuenta.";
}
