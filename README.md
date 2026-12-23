# umh8698 · Química orgánica: teoría y práctica

Laboratorios interactivos de **Química orgánica: teoría y práctica** (UMH 8698, obligatoria, 6 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8698/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `formula`, `acidez`, `cinetica`, `rendim`, `cromato` o `extrac`).

> *English summary.* Six interactive labs supporting Organic chemistry: theory and practice (molecular formula, molar mass and degrees of unsaturation; acidity, pKa and ionisation according to pH; first-order kinetics and temperature; moles, limiting reagent and yield; thin-layer and column chromatography; liquid-liquid extraction and recrystallisation). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. Formulas are teaching models; the app does not replace the lectures, the laboratory, a synthesis protocol or the safety rules, and it is not a safety manual.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Fórmula | Calcular masa, composición e insaturación de una fórmula | Masa molar, % en masa de cada elemento, grados de insaturación y efecto de la hidrogenación |
| Acidez | Ver cuánto se ioniza un ácido o una amina según el pH | Curvas de ionización, cociente [A⁻]/[HA] y porcentaje neutro que se extrae en la fase orgánica |
| Cinética | Seguir una reacción de primer orden y el efecto de la temperatura | Constante de velocidad, vida media, reactivo que queda, tiempo al 90 % y factor de Arrhenius |
| Rendimiento | Preparar la reacción y calcular el rendimiento | Milimoles, reactivo limitante, producto teórico, equivalentes y porcentaje de rendimiento |
| Cromatografía | Leer una placa y preparar el eluyente | Rf de cada mancha, criterio ΔRf, volumen de cada disolvente y sílice de la columna |
| Purificar | Comparar extracciones y calcular la recristalización | Porcentaje extraído según el número de porciones y producto recuperado al recristalizar |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

El resultado de aprendizaje de la ficha UMH (RA 2) y los tres resultados del programa de la Università del Piemonte Orientale (FA0519; texto en italiano) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8698, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el resultado 2 de la ficha UMH (propiedades y reactividad de los grupos funcionales), el resultado 1 del programa UPO (prever la reactividad) y el resultado 3 (preparar la reacción, seguirla y purificar el producto), solo en su parte de cálculo y criterio.
- **No cubre** el reconocimiento de grupos funcionales sobre estructuras, los mecanismos ni la interconversión de grupos funcionales (resultado 2 del programa UPO), el diseño de compuestos para el cuidado de la piel, el trabajo real en el laboratorio, la síntesis del principio activo dermatológico ni las normas de seguridad. La evaluación del curso no consta en las fuentes y la app no la sustituye.
- **No hay** datos reales de compuestos, reacciones ni placas: todo es ficticio. Los pKa, las constantes, el criterio ΔRf ≥ 0,1 y los factores de sílice son **modelos docentes**. **Esta app no es un manual de seguridad ni de síntesis**: el trabajo práctico se hace siempre con supervisión y siguiendo las normas del laboratorio.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y un resultado de aprendizaje, sin objetivos, unidades, profesorado asignado, horas ni evaluación, y figura como no validada; el programa UPO describe seis créditos con 24 horas de clase, teoría y práctica, sin detallar la evaluación.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para sustituir el laboratorio, el protocolo de una síntesis ni las normas de seguridad.
- Las masas atómicas están redondeadas, la cinética es de una sola etapa y de primer orden y la extracción supone un reparto ideal con un coeficiente constante.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (masa molar e insaturación, Henderson-Hasselbalch, cinética de primer orden y Arrhenius, moles, limitante y rendimiento, Rf y eluyentes, extracción y recristalización, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Po y Senozan (2001) doi:10.1021/ed078p1499 · Laidler (1984) doi:10.1021/ed061p494 · Still et al. (1978) doi:10.1021/jo00408a041 · Fair y Kormos (2008) doi:10.1016/j.chroma.2008.09.085 · National Research Council (2011) doi:10.17226/12654 · Keese et al. y Smith (bibliografía del programa UPO, sin DOI) · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Tracey Pirali ([0000-0003-3936-4787](https://orcid.org/0000-0003-3936-4787), responsable de la asignatura, Università del Piemonte Orientale), Alberto Minassi ([0000-0002-3640-2912](https://orcid.org/0000-0002-3640-2912), Università del Piemonte Orientale) y Ubaldina Galli ([0000-0003-1126-0142](https://orcid.org/0000-0003-1126-0142), Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. Los ORCID de Tracey Pirali y Ubaldina Galli proceden del registro de la asignatura con confianza media: conviene que los confirmen. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25575652.svg)](https://doi.org/10.5281/zenodo.25575652)

Borrás Rocher, F., Pirali, T., Minassi, A. y Galli, U. (2026). *umh8698: interactive labs for organic chemistry: theory and practice (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25575652 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25575653. Los metadatos de cita están en `CITATION.cff`.
