import { getPlannedCredits } from "./scheduleManager.js";
import { detectOngoingSemester } from "./historySummary.js";
import { buildProgressData, proyectarSemestres } from "./historiaAcademica.js";
import { loadAllGpaCachedSubjects, loadAllGpaSubjectMeta } from "./historyManager.js";

/**
 * Builds the progress of the plan and its projection to graduation. Shared by the "Avance"
 * tab and the greeting, so both always show the same remaining semesters.
 *
 * Ongoing semester, deduced from the calculator (see detectOngoingSemester): if it already
 * appears in the history (subjects that finished early), it is taken out of the real data so its
 * partial credits do not lower the average, and projected as one row with those credits plus the
 * enrolled ones. Then the plan in Horario is used for the next semester.
 *
 * @param {Object} asignaturas - History grouped by semester.
 * @param {Array.<Object>} creditos - Credits by typology (must include the TOTAL row).
 * @returns {{error: "sin-total"|"sin-datos"} | {
 *   totalData: Object, totalExigidos: number, progressData: Array.<Object>, proyeccion: Array.<Object>,
 *   pct: number, remainingSemesters: number, papa: number|null
 * }} Projection, or the reason it could not be built.
 */
export function computeProgressProjection(asignaturas, creditos) {
    const totalData = creditos?.find((c) => c.componente?.toUpperCase() === "TOTAL");
    if (!totalData) return { error: "sin-total" };
    const totalExigidos = totalData.exigidos;

    const progressData = buildProgressData(asignaturas);
    if (progressData.length === 0) return { error: "sin-datos" };

    const upcoming = [];
    const meta = loadAllGpaSubjectMeta();
    const calculatorSubjects = Object.keys(loadAllGpaCachedSubjects()).map((name) => ({ name, period: meta[name]?.period || null }));
    const ongoing = (totalData.inscritos || 0) > 0 ? detectOngoingSemester(asignaturas, calculatorSubjects) : null;
    if (ongoing) {
        let earlyCredits = 0;
        const last = progressData.at(-1);
        if (ongoing.historyKey && last && last.semestre === ongoing.historyKey && progressData.length > 1) {
            progressData.pop();
            earlyCredits = last.creditosDelSemestre;
        }
        upcoming.push({
            label: "en curso",
            semestre: `${(ongoing.historyKey || ongoing.period).replace(" Ordinaria", "")} (en curso)`,
            credits: earlyCredits + totalData.inscritos
        });
    }
    upcoming.push({ label: "Horario", credits: getPlannedCredits().total });
    const proyeccion = proyectarSemestres(progressData, totalExigidos, upcoming);

    const lastReal = progressData.at(-1);
    return {
        totalData,
        totalExigidos,
        progressData,
        proyeccion,
        pct: Math.round((lastReal.acumulado / totalExigidos) * 100),
        remainingSemesters: proyeccion.length,
        papa: lastReal.papaAcumulado ?? null
    };
}
