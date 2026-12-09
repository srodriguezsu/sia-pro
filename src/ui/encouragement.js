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

/**
 * Phrases tied to the student's situation. Each group is picked only when it applies;
 * inside a group the phrase still rotates by day.
 */
const BY_SITUATION = {
    // PAPA below 3.0: calm, focused on the way back
    papaRiesgo: [
        "Tu PAPA se puede recuperar: cada materia que apruebes ahora pesa a tu favor.",
        "Un semestre bien enfocado cambia mucho el promedio. Vamos paso a paso.",
        "No tienes que hacerlo sin ayuda: Bienestar y tus profes pueden ayudarte a armar un plan."
    ],
    // PAPA between 3.0 and 3.3: close to the line
    papaMargen: [
        "Ya estás por encima de 3.0; cada décima que sumes te da más tranquilidad.",
        "Vas bien: un buen semestre te deja con un margen cómodo.",
        "Tu promedio está en zona segura y con margen para seguir subiendo."
    ],
    // PAPA 4.3 or more
    papaAlto: [
        "Tu PAPA habla de tu constancia. Sigue así, pero sin olvidarte de descansar.",
        "Mantener ese promedio no es suerte: es trabajo tuyo.",
        "Vas excelente. Recuerda que también vale disfrutar el camino."
    ],
    // One semester (or less) left
    ultimoSemestre: [
        "¡Te queda aproximadamente un semestre! Ya casi lo tienes.",
        "Último tramo: todo lo que construiste te trajo hasta aquí.",
        "La meta está a la vuelta de la esquina. ¡Tú puedes cerrar con fuerza!"
    ],
    // Two or three semesters left
    pocosSemestres: (n) => [
        `Te quedan unos ${n} semestres: ya se ve la línea de llegada.`,
        `Unos ${n} semestres más y lo logras. Ya hiciste la parte más larga.`,
        `Cada semestre que pasa te acerca: faltan unos ${n}.`
    ],
    // Plan complete
    graduando: [
        "Completaste los créditos del plan: ¡felicitaciones, lo lograste!",
        "Todo ese esfuerzo valió la pena. ¡A celebrar!"
    ],
    // Starting out (less than 25% of the plan)
    inicio: [
        "Estás empezando: cada semestre es una base para lo que viene.",
        "Los primeros semestres son los más retadores; date tiempo para adaptarte.",
        "Te damos la bienvenida a esta etapa: aprende a tu ritmo y pide ayuda cuando la necesites."
    ]
};

/**
 * Picks the most relevant group of phrases for the student. PAPA at risk comes first
 * (it is what matters most), then how close graduation is, then the PAPA level.
 *
 * @param {{papa?: number|null, pct?: number|null, remainingSemesters?: number|null}} ctx - Student data (any may be missing).
 * @returns {string[]|null} Phrases, or null when nothing specific applies.
 */
function situationalPhrases({ papa, pct, remainingSemesters } = {}) {
    const hasPapa = Number.isFinite(papa) && papa > 0;
    if (hasPapa && papa < 3.0) return BY_SITUATION.papaRiesgo;
    if (Number.isFinite(pct) && pct >= 100) return BY_SITUATION.graduando;
    if (Number.isFinite(remainingSemesters) && remainingSemesters > 0) {
        if (remainingSemesters <= 1) return BY_SITUATION.ultimoSemestre;
        if (remainingSemesters <= 3) return BY_SITUATION.pocosSemestres(remainingSemesters);
    }
    if (hasPapa && papa < 3.3) return BY_SITUATION.papaMargen;
    if (hasPapa && papa >= 4.3) return BY_SITUATION.papaAlto;
    if (Number.isFinite(pct) && pct < 25) return BY_SITUATION.inicio;
    return null;
}

/**
 * Phrase for the greeting: about the student's situation when there is data,
 * otherwise a general one. On alternate days a general phrase is shown anyway,
 * so the greeting does not feel repetitive.
 *
 * @param {{papa?: number|null, pct?: number|null, remainingSemesters?: number|null}} [ctx] - Student data.
 * @returns {string} Phrase.
 */
export function dailyEncouragement(ctx) {
    const specific = situationalPhrases(ctx);
    const day = Math.floor(Date.now() / 86400000);
    // Always personal when the PAPA is at risk; otherwise alternate with general phrases
    if (specific && (specific === BY_SITUATION.papaRiesgo || day % 2 === 0)) return phraseOfTheDay(specific);
    return phraseOfTheDay(GENERAL);
}

/**
 * Phrase for the progress view, based on how much of the plan is done, the semesters left
 * and the PAPA.
 *
 * @param {number} pct - Percentage of required credits approved.
 * @param {{remainingSemesters?: number|null, papa?: number|null}} [ctx] - Extra data.
 * @returns {string} Phrase.
 */
export function progressEncouragement(pct, { remainingSemesters, papa } = {}) {
    if (pct >= 100) return "¡Completaste los créditos del plan! Todo ese esfuerzo valió la pena.";
    if (remainingSemesters === 1) return "Según la proyección te queda un semestre: ¡ya casi!";
    if (remainingSemesters > 1 && remainingSemesters <= 3) {
        return `Unos ${remainingSemesters} semestres más y terminas: ya hiciste la parte más larga.`;
    }
    if (Number.isFinite(papa) && papa > 0 && papa < 3.0) {
        return "Cada materia que apruebes suma créditos y sube tu PAPA: un paso a la vez.";
    }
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
