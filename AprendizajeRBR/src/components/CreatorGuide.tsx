import Icon from './Icon'
import { fractionExample, orderingExample } from './creatorExamples'
import { MAX_CHALLENGES, MAX_CUSTOM_LESSONS } from './customLessons'
import styles from './CreatorGuide.module.css'

const fields: [field: string, description: string][] = [
  ['id', 'Identificador único: minúsculas, números y guiones (p. ej. "fases-de-la-luna").'],
  ['subject', 'Materia: "matematicas", "ingles", "ciencias" o "programacion".'],
  ['title', 'Título que verá el alumno (máximo 80 caracteres).'],
  ['engine', 'Siempre "universal".'],
  ['hook', 'Gancho: un problema cotidiano en una o dos líneas.'],
  ['explore', '{ "instructions", "data" }: la exploración libre, sin calificación.'],
  ['challenges', `Lista de retos (de 1 a ${MAX_CHALLENGES}; recomendamos 3). Cada uno: "id", "prompt", "hint", "feedback_correct", "feedback_wrong" y "data".`],
  ['summary', '{ "rule", "tomorrow" }: la regla en una frase y una lista de usos cotidianos.'],
]

interface CreatorGuideProps {
  onDownloadTemplate: (kind: 'ordering' | 'fraction') => void
}

/** Guía para crear lecciones propias siguiendo el formato del motor universal. */
function CreatorGuide({ onDownloadTemplate }: CreatorGuideProps) {
  return (
    <article className={styles.guide} aria-labelledby="guia-titulo">
      <h2 id="guia-titulo" className={styles.title}>
        Guía para crear tu lección
      </h2>

      <section className={styles.section}>
        <h3 className={styles.heading}>Cómo funciona</h3>
        <ol className={styles.steps}>
          <li>Descarga una plantilla y ábrela con cualquier editor de texto.</li>
          <li>Cambia los textos y las piezas por los de tu tema.</li>
          <li>Sube el archivo o pega su contenido en «Sube tu lección».</li>
          <li>Si algo no cumple las reglas, te decimos qué y dónde corregirlo.</li>
          <li>Guárdala: aparecerá en su materia con la etiqueta «Creada por ti».</li>
        </ol>
        <div className={styles.templates}>
          <button type="button" className="button" onClick={() => onDownloadTemplate('ordering')}>
            <Icon name="download" />
            Plantilla de ordenar
          </button>
          <button type="button" className="button" onClick={() => onDownloadTemplate('fraction')}>
            <Icon name="download" />
            Plantilla de fracciones
          </button>
        </div>
        <p className={styles.note}>
          <Icon name="hint" size={18} />
          <span>
            Tus lecciones se guardan solo en este navegador: nadie más las ve y se pierden si borras los datos del
            sitio. Descarga una copia de cada una. Puedes guardar hasta {MAX_CUSTOM_LESSONS}.
          </span>
        </p>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Estructura de una lección</h3>
        <p>Una lección es un archivo JSON con estos campos:</p>
        <dl className={styles.fields}>
          {fields.map(([field, description]) => (
            <div key={field} className={styles.field}>
              <dt>
                <code>{field}</code>
              </dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        <p>
          La exploración y cada reto tienen un <code>data</code>: la actividad que se juega. Todas deben ser del mismo
          tipo.
        </p>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Actividad «ordenar»</h3>
        <p>
          El alumno coloca piezas de texto en ranuras. <code>answer</code> lista los <code>id</code> en el orden
          correcto, y su largo es el número de ranuras. Las piezas que no están en <code>answer</code> sobran: úsalas
          como distractores.
        </p>
        <pre className={styles.code}>
          <code>{orderingExample}</code>
        </pre>
        <ul className={styles.rules}>
          <li>
            <code>direction</code>: <code>"stacked"</code> para listas o pasos, <code>"inline"</code> para frases.
          </li>
          <li>
            Si las piezas están en inglés, agrega <code>"lang": "en"</code>.
          </li>
          <li>Al menos 2 ranuras y textos de 80 caracteres como máximo.</li>
          <li>Asegúrate de que solo exista un orden correcto.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Actividad «fracciones»</h3>
        <p>
          El alumno junta piezas de fracción hasta igualar <code>target</code>. Puede haber varias combinaciones
          correctas: escribe un <code>feedback_correct</code> que sirva para todas.
        </p>
        <pre className={styles.code}>
          <code>{fractionExample}</code>
        </pre>
        <ul className={styles.rules}>
          <li>Denominadores permitidos: 1, 2, 3, 4, 6, 8 y 12.</li>
          <li>La meta vale como máximo 2 y todas las piezas juntas, como máximo 3.</li>
          <li>Cada reto debe tener al menos una combinación de piezas que sume la meta.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Reglas que revisamos</h3>
        <ul className={styles.rules}>
          <li>
            De 1 a 12 piezas por actividad, cada una con un <code>id</code> distinto (minúsculas, números y guiones).
          </li>
          <li>El id de la lección no puede ser el de una lección de Conceptia.</li>
          <li>Textos largos (gancho, instrucciones, pistas y feedback) de 300 caracteres como máximo.</li>
          <li>Si subes una lección con el mismo id que otra tuya, la reemplaza.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.heading}>Consejos para una buena lección</h3>
        <ul className={styles.rules}>
          <li>Un solo concepto por lección, con un ejemplo de la vida diaria.</li>
          <li>Tres retos de dificultad creciente; en el último, agrega piezas que sobren.</li>
          <li>Feedback que explique por qué: nunca solo «incorrecto».</li>
          <li>Una pista que ayude a pensar sin dar la respuesta.</li>
        </ul>
      </section>
    </article>
  )
}

export default CreatorGuide
