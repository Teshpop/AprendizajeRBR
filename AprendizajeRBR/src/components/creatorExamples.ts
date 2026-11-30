// Ejemplos de actividades que muestra la guía para crear lecciones. Se prueban con el
// validador del motor universal, así la guía no queda desactualizada.

export const orderingExample = `{
  "schemaVersion": 1,
  "type": "ordering",
  "elements": [
    { "id": "boca", "kind": "text", "text": "Boca" },
    { "id": "estomago", "kind": "text", "text": "Estómago" },
    { "id": "pulmon", "kind": "text", "text": "Pulmón" }
  ],
  "layout": { "direction": "stacked", "answerLabel": "Tu recorrido" },
  "validation": {
    "rule": "ordered-match",
    "answer": ["boca", "estomago"]
  }
}`

export const fractionExample = `{
  "schemaVersion": 1,
  "type": "fraction-composition",
  "elements": [
    { "id": "medio", "kind": "fraction", "fraction": { "num": 1, "den": 2 } },
    { "id": "cuarto", "kind": "fraction", "fraction": { "num": 1, "den": 4 } }
  ],
  "validation": {
    "rule": "fraction-sum-equals",
    "target": { "num": 3, "den": 4 }
  }
}`
