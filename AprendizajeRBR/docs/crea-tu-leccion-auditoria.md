# «Crea tu lección»: auditoría y cuestionario de testeo

Rama: `feture/updateContent` · Fecha: 2026-11-29

## 1. Qué hace la función

- Pantalla nueva **«Crea tu lección»**, accesible desde la Home (tarjeta «¿Quieres enseñar algo?»).
- **Guía** para crear contenido: pasos, campos de una lección, los dos tipos de actividad (ordenar y fracciones) con ejemplos, reglas que se revisan y consejos.
- **Plantillas descargables** (ordenar y fracciones), válidas desde el primer momento.
- **Subida** de una lección por archivo `.json` (selector o arrastrar) o pegando el JSON.
- **Validación** con las mismas comprobaciones que las lecciones del repositorio: estructura, esquema del motor universal, retos con solución y reglas pedagógicas. Los errores se muestran en español y con su ubicación.
- **Guardado** en `localStorage` (`conceptia:custom-lessons`), solo en ese navegador. Máximo 30 lecciones.
- Las lecciones propias aparecen en su materia con la etiqueta **«Creada por ti»**, se juegan con el **motor universal** y registran progreso como las demás.
- **Tus lecciones**: abrir, descargar y eliminar (con confirmación). Subir otra con el mismo `id` la reemplaza.

## 2. Auditoría automática

### 2.1 Pruebas y análisis

| Comprobación | Resultado |
|---|---|
| `npm run lint` | ✅ Sin errores |
| `npm test` | ✅ 737/737 (29 archivos) |
| `npm run build` | ✅ Sin errores |

Pruebas nuevas:
- `customLessons.test.ts` (22): plantillas válidas; las 20 lecciones del repositorio pasan la validación con otro `id`; rechazo de ids reservados o mal escritos, listas, `engine` distinto de `universal`, campos faltantes, errores del esquema con ubicación, retos de fracciones sin solución, reglas pedagógicas, límites de retos y de texto; JSON roto; lectura tolerante de lo guardado.
- `useCustomLessons.test.ts` (5): agregar, reemplazar y quitar; lectura de `conceptia:custom-lessons`; funciona sin `localStorage`.
- `creatorExamples.test.ts` (4): los ejemplos de la guía son actividades válidas.
- `Home.test.ts` (+3): etiqueta «Creada por ti», cuentan en el total y las del repositorio no la llevan.

### 2.2 Recorrido en navegador (Chrome, build de producción)

Resultado final: **37/37 correctas**, en escritorio (1280×800) y móvil (375 px).

| # | Comprobación | Resultado |
|---|---|---|
| 1 | La Home muestra el acceso «Crea tu lección» | ✅ |
| 2 | Abre la pantalla nueva con el foco en su título | ✅ |
| 3 | La guía explica estructura, actividades y reglas | ✅ |
| 4 | Avisa que todo se guarda solo en este navegador | ✅ |
| 5 | Descarga las dos plantillas como JSON válido | ✅ |
| 6 | Rechaza un archivo que no es `.json` | ✅ |
| 7 | Rechaza un archivo de más de 100 KB | ✅ |
| 8 | Explica un JSON mal escrito | ✅ |
| 9 | Rechaza un `id` de una lección de Conceptia | ✅ |
| 10 | Señala reto y ubicación de un error del esquema | ✅ |
| 11 | Un archivo válido muestra «Lista para guardar» | ✅ |
| 12 | Guarda y confirma «¡Lección guardada!» | ✅ |
| 13 | Aparece en «Tus lecciones» (1 de 30) | ✅ |
| 14 | La lección subida se juega completa con el motor universal | ✅ |
| 15 | Al salir de la lección vuelve a «Crea tu lección» | ✅ |
| 16 | Aparece en su materia con «Creada por ti» | ✅ |
| 17 | Cuenta en el total de lecciones (21) | ✅ |
| 18 | Persiste al recargar, con su progreso | ✅ |
| 19 | Valida JSON pegado en el área de texto | ✅ |
| 20 | Guarda una segunda lección (2 de 30) | ✅ |
| 21 | Detecta un `id` propio repetido y ofrece reemplazar | ✅ |
| 22 | Reemplaza sin duplicar | ✅ |
| 23 | Descarga una lección propia | ✅ |
| 24 | Eliminar pide confirmación | ✅ |
| 25 | Cancelar no elimina | ✅ |
| 26 | Elimina tras confirmar | ✅ |
| 27 | Desaparece de la Home al eliminarla | ✅ |
| 28 | Sin desborde horizontal en escritorio | ✅ |
| 29 | Consola limpia en escritorio | ✅ |
| 30 | Móvil: el enlace salta a «Sube tu lección» | ✅ |
| 31 | Móvil: guarda una lección | ✅ |
| 32 | Móvil: sin desborde horizontal (bloques de código incluidos) | ✅ |
| 33 | Móvil: controles de al menos 44 px de alto | ✅ |
| 34 | Consola limpia en móvil | ✅ |
| 35 | Datos guardados corruptos: la app carga igual | ✅ |
| 36 | Sin poder guardar (cuota llena): avisa y no finge que guardó | ✅ |
| 37 | Con 30 lecciones no deja guardar otra y explica por qué | ✅ |

### 2.3 Problemas encontrados y corregidos durante la auditoría

1. **Aviso desactualizado tras eliminar.** Si se eliminaba la lección recién guardada, seguía el aviso «¡Lección guardada! … ya está en Ciencias». Ahora el aviso desaparece cuando la lección ya no existe.
2. **Descargas frágiles en otros navegadores.** La URL del archivo se revocaba en el mismo instante del clic, lo que en Firefox y Safari puede cancelar la descarga. Ahora se revoca un segundo después.

### 2.4 Seguridad y límites conocidos

- El contenido subido se muestra siempre como texto (React escapa todo): no se ejecuta HTML ni scripts de un JSON.
- Sin backend: las lecciones solo existen en el navegador donde se subieron, no se comparten y se pierden si se borran los datos del sitio. La guía lo advierte y permite descargar una copia.
- Límites: 30 lecciones, archivos de hasta 100 KB, de 1 a 10 retos y textos largos de hasta 300 caracteres.
- Si en el futuro una lección del repositorio usa el mismo `id` que una lección guardada por un usuario, la del usuario deja de cargarse (la del repositorio tiene prioridad).
- Al eliminar una lección propia no se borra su entrada de progreso; no afecta a los contadores porque solo cuentan lecciones existentes.

## 3. Cuestionario de testeo

Marca cada punto. **Si alguno falla, anota qué pasó y lo corregimos antes de aprobar.**

Preparación: `npm run dev` y abre la URL que aparece en la terminal. Para empezar desde cero, en las herramientas del navegador borra `conceptia:custom-lessons` de Local Storage.

### A. Acceso y guía
- [ ] A1. En la Home, debajo de las materias, aparece «¿Quieres enseñar algo?» con el botón «Crea tu lección».
- [ ] A2. Al pulsarlo se abre «Crea tu lección», arriba de la página.
- [ ] A3. La guía se entiende: pasos, campos, actividad «ordenar», actividad «fracciones», reglas y consejos.
- [ ] A4. «Plantilla de ordenar» y «Plantilla de fracciones» descargan `mi-leccion-ordenar.json` y `mi-leccion-fracciones.json`.
- [ ] A5. «Inicio» regresa a la Home.

### B. Subir una lección válida
- [ ] B1. Sube `mi-leccion-ordenar.json` con «Elige un archivo». Aparece «Lista para guardar» con título, materia y número de retos.
- [ ] B2. Pulsa «Guardar en este navegador»: aparece «¡Lección guardada!» y la lección en «Tus lecciones» (1 de 30).
- [ ] B3. «Abrir lección» la abre: Gancho → Explorar → Reto → Resumen funcionan y las piezas se mueven con clic y arrastre.
- [ ] B4. Al salir de la lección vuelves a «Crea tu lección».
- [ ] B5. En la Home, Ciencias muestra la lección con la etiqueta «Creada por ti» y el total de lecciones subió en 1.
- [ ] B6. Recarga la página: la lección sigue ahí y su progreso también.
- [ ] B7. Arrastra el archivo de fracciones sobre la zona punteada: se resalta y se carga igual que con el selector.

### C. Pegar JSON
- [ ] C1. Abre una plantilla en un editor, cambia el `id` (p. ej. `"mi-prueba"`) y el `title`, copia todo y pégalo en «O pega el JSON». Pulsa «Revisar lección»: queda «Lista para guardar».
- [ ] C2. Guárdala y comprueba que aparece en la materia correcta.

### D. Errores (cada uno debe explicar qué corregir)
- [ ] D1. Sube un archivo que no sea `.json` (p. ej. un `.txt`): «no es un archivo .json».
- [ ] D2. Pega `{ "id": "x", }`: «no es JSON válido».
- [ ] D3. Cambia el `id` de una plantilla a `water-cycle`: «ya lo usa una lección de Conceptia».
- [ ] D4. Cambia el `id` a `Mi Lección`: explica que solo admite minúsculas, números y guiones.
- [ ] D5. En un reto, pon en `answer` un id que no exista: el error dice el número de reto y `validation.answer[…]`.
- [ ] D6. En la plantilla de fracciones, cambia la meta del reto a `{ "num": 1, "den": 3 }`: «ninguna combinación de piezas suma 1/3».
- [ ] D7. Cambia `"engine"` a otro valor: pide que sea `"universal"`.
- [ ] D8. Borra el campo `"title"`: «falta "title"».
- [ ] D9. Pon un texto de pieza de más de 80 caracteres: «Regla de calidad: hay textos de más de 80 caracteres».
- [ ] D10. Con un error, la lección no se puede guardar; al corregirla y revisar de nuevo, sí.

### E. Gestionar tus lecciones
- [ ] E1. Sube de nuevo un archivo con el mismo `id` que una lección tuya y otro `title`: dice «se reemplazará» y el botón es «Reemplazar en este navegador».
- [ ] E2. Al reemplazar aparece «¡Lección actualizada!», el contador no sube y se ve el título nuevo.
- [ ] E3. El botón de descarga de una lección descarga `<id>.json` con su contenido.
- [ ] E4. El botón de eliminar pregunta «¿Eliminarla?»; «Cancelar» no borra nada.
- [ ] E5. «Sí, eliminar» la quita de la lista y de la Home.

### F. Móvil y accesibilidad
- [ ] F1. En el móvil (o con el modo responsive del navegador a 375 px), la página no se desplaza horizontalmente; los bloques de código se desplazan dentro de su caja.
- [ ] F2. «Ir a «Sube tu lección»» lleva al formulario.
- [ ] F3. Con el teclado (Tab) se llega a todos los botones, la zona de archivo muestra un contorno de foco y Enter la abre.
- [ ] F4. Los errores y confirmaciones aparecen en el mismo lugar, sin saltos raros de la página.

### G. Que nada más se rompa
- [ ] G1. Las 20 lecciones de Conceptia siguen apareciendo y se pueden jugar.
- [ ] G2. El acordeón de lecciones de la Home sigue funcionando.
- [ ] G3. La consola del navegador no muestra errores ni warnings durante todo el recorrido.

**Aprobación:** _______ (todo marcado) · Problemas anotados: _______________________
