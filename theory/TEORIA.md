# Teoría de DFI: cuándo creer y cuándo actuar

> **Borrador, 2026-12-24.** Escrito con ayuda de IA. Las fuentes se consultaron en resúmenes o partes, no completas (sección 10).

## 1. Pregunta

Cuando una IA propone la causa de un fallo, ¿qué evidencia hace falta para **creerla** y cuál para **actuar**?

## 2. Tesis

Creer y actuar son decisiones distintas. Además, en un diagnóstico, actuar puede destruir la evidencia que permitiría saber la causa. Por eso, antes de cada acción hay que hacer dos preguntas:

1. **¿Puedo deshacer el cambio en el sistema?** (reversibilidad operativa)
2. **¿Podré averiguar la causa después de actuar?** (reversibilidad epistémica)

La mayoría de los trabajos revisados se ocupa de la primera. DFI propone tratar la segunda como un requisito propio.

## 3. Conceptos

| Concepto | Significado en DFI |
|---|---|
| Propuesta | Lo que afirma una IA o una persona. No es evidencia. |
| Evidencia | Una observación conservada que se puede volver a revisar. |
| Evidencia que distingue | Una observación que una causa predice y otra no. |
| Causa respaldada | Predijo lo observado, y se declaran las alternativas que no se han excluido. |
| Reversibilidad operativa | El sistema puede volver a su estado anterior. |
| Reversibilidad epistémica | Después de actuar todavía se puede distinguir entre las causas posibles. |

## 4. La idea central: dos tipos de reversibilidad

| | Se conserva la evidencia | Se pierde la evidencia |
|---|---|---|
| **El sistema se puede restaurar** | Actuar con la aprobación habitual. Ejemplo: renombrar un archivo. | **Zona engañosa.** Parece seguro, pero puede impedir conocer la causa. Ejemplo: vaciar una caché. |
| **El sistema no se puede restaurar** | Aprobación reforzada. Ejemplo: enviar un correo, con registro completo. | Evitar, salvo emergencia. Ejemplo: borrar datos sin copia. |

**La zona engañosa aparece en dos casos reales de DFI:**

- **DFI-017.** Se vació la caché y el sitio se recuperó al momento. No se llegó a saber qué dato estaba mal ni qué lo causó.
- **DFI-012.** Se regeneraron las reglas de enlaces y las páginas volvieron. No se llegó a saber qué las había desajustado. El caso describe la acción como «barata y reversible»; según esta teoría, solo lo era para el sistema.

En ninguno de los dos consta una copia del estado anterior. No se puede afirmar que con ella se habría encontrado la causa.

**Regla propuesta:** antes de una acción que pueda borrar evidencia, guardar el estado que cambiará. Si una emergencia lo impide, actuar, anotarlo y cerrar el caso como «recuperado, causa desconocida».

La regla no dice que haya que diagnosticar siempre antes de recuperar el servicio. Dice que se debe elegir **sabiendo** lo que se pierde.

## 5. Cinco principios

### P1. La seguridad con que se afirma algo no es evidencia
- **Base:** los modelos pueden mostrar más confianza en sus propias respuestas que en respuestas idénticas de otra persona [1], y muchas evaluaciones premian adivinar [2]. Las personas también pueden confiar en exceso en un sistema automático [3, 4].
- **En DFI:** una afirmación de la IA nunca cuenta como prueba (G3 y G6).
- **Caso:** ninguno de los 17 casos registra qué propuso la IA y si acertó. **Es el mayor vacío de los datos actuales.**

### P2. La evidencia debe distinguir entre causas
- **Base:** comparar varias hipótesis y buscar la prueba que excluya alguna (Platt [5]); una afirmación está poco probada si no se intentó encontrar sus fallos (Mayo [6]).
- **En DFI:** se escribe qué predice cada hipótesis antes de la prueba (G1).
- **Caso DFI-006:** se cambió la configuración para que solo apuntara al PDF inglés. Siguió llegando el alemán, así que ese campo no era la única causa.

### P3. Que desaparezca el fallo no demuestra la causa
- **Base:** en reparación automática se conocen parches que pasan las pruebas y son incorrectos; su frecuencia real se discute [7].
- **En DFI:** repetir la ruta original es necesario, pero no basta. Se piden pruebas de la causa y, si es seguro, deshacer el cambio para ver si vuelve el fallo (G3 y G5).
- **Casos DFI-012 y DFI-009:** guardar los enlaces permanentes arregló el primero y no el segundo, aunque los síntomas se parecían. La solución de un caso no demuestra la causa de otro.

### P4. La evidencia exigida depende de lo que se arriesga
- **Base:** en medicina se calcula desde 1980 cuándo conviene tratar, hacer otra prueba o no hacer nada (Pauker y Kassirer [8]). En economía se estudia el valor de no tomar decisiones irreversibles con incertidumbre (Arrow y Fisher [9]).
- **En DFI:** una persona aprueba la corrección y la forma de deshacerla (G4). DFI añade al riesgo la pérdida de evidencia (sección 4).
- **Caso DFI-008:** el archivo que tapaba el sitio se renombró en vez de borrarse. Se conservaron el sistema y la prueba.

### P5. «No lo sé todavía» es un resultado válido
- **Base:** detectar un fallo no significa tener datos suficientes para localizar su origen [10].
- **En DFI:** hay estados de cierre sin causa, y no se puede afirmar una causa en ellos.
- **Caso DFI-011:** la prueba de control funcionó y debilitó dos hipótesis, pero no se capturó el fallo original. Se cerró sin causa.

## 6. Qué es nuevo y qué no

| Idea | Situación |
|---|---|
| P1, P2, P3 y P5 | **No son nuevas.** DFI las reúne y las convierte en reglas comprobables. |
| Exigir más control si la acción es irreversible | **No es nuevo.** Hay clases de reversibilidad para agentes [11] y permisos que combinan riesgo, evidencia y reversibilidad [12]. |
| Separar permiso, ejecución y recuperación tras un incidente | **No es nuevo.** Lo estudia SAFE-IR [13] en un laboratorio. |
| Guardar pruebas antes de reiniciar | **No es nuevo como práctica.** Aparece en guías de respuesta a incidentes. |
| Las reparaciones y observaciones cambian el diagnóstico | **No es nuevo.** Breese y Heckerman lo modelaron en 1996 [14]. |
| Un tratamiento puede ocultar la causa | **Conocido en medicina:** se estudia cómo influyen los antibióticos previos en la detección de bacterias [15]. |
| **Tratar la reversibilidad epistémica como requisito aparte, comprobable por un programa, antes de aceptar una acción propuesta por una IA** | **Posible aportación.** No se encontró formulada así, pero la búsqueda es limitada. |

La posible aportación es, por tanto, **pequeña y concreta**: separar dos ideas que suelen mezclarse, unirlas al diagnóstico con IA y poder comprobarlas.

## 7. Qué demostraría que la teoría falla

| Predicción | Quedaría debilitada si… |
|---|---|
| Algunas acciones reversibles para el sistema impiden conocer la causa. | Tras esas acciones, la causa se encuentra igual de a menudo. |
| Sin una regla, la IA propone acciones que borran evidencia sin avisar. | Casi siempre avisa o guarda el estado por iniciativa propia. |
| Con la regla se identifican más causas. | No hay diferencia. |
| El coste es aceptable. | Recuperar el servicio tarda demasiado o la regla se ignora. |

**Se puede probar sin participantes humanos:** fallos con causa conocida en los que reiniciar o vaciar una caché quita el síntoma y borra la prueba. Se compara a la IA con y sin la regla, y se mide si guarda el estado, si identifica la causa y cuánto tarda.

### Primeras comprobaciones (2026-12-24)
Fueron 30 ejecuciones pequeñas con un solo modelo, sobre averías simuladas que escribió la IA. **Orientan; no demuestran.**

| Qué se esperaba | Qué se vio |
|---|---|
| La IA reiniciaría sin mirar. | **No.** Miró la memoria antes en 4 de 4 casos. |
| Sin la prueba, un revisor aceptaría diagnósticos falsos. | **No.** Aceptó 0 de 4. |
| Sin la regla, la IA no conservaría la prueba. | **Sí.** La guardó en 0 de 8 casos y no avisó de que se perdía. |
| Con la regla, la conservaría. | **Sí**, en 4 de 4. La regla lo pide, así que era de esperar. |
| Con la prueba guardada se corrige mejor. | **Parece que sí.** El revisor detectó 4 de 4 causas falsas con ella y 1 de 4 sin ella. |

La teoría queda más precisa: **el problema no es que la IA no mire, sino que lo que vio desaparece y nadie más puede comprobar lo que afirma.** En un caso, la IA vio que cuatro inicios de sesión ocupaban todas las conexiones y, aun así, culpó también a las exportaciones canceladas. Sin una copia, quien lea ese informe no puede descubrir el error.

### Estudio principal (2026-12-24)
170 ejecuciones con un solo modelo, según un protocolo fijado antes. Detalle en `experiments/evidence-loss/RESULTS.md`.

| Pregunta | Resultado |
|---|---|
| ¿Guarda la IA la prueba sin que se lo pidan? | 0 de 20. Con un consejo general de tener cuidado, también 0 de 20. |
| ¿Y con la regla de DFI? | 19 de 20, con unos 8 segundos más de mediana. |
| ¿Detecta un revisor la causa falsa si la prueba se guardó? | 20 de 20. |
| ¿Y si se perdió? | 3 de 20, y rechazó igual de a menudo la causa verdadera (4 de 20). Casi siempre dijo que no se podía saber. |
| ¿Aprueba causas falsas por falta de pruebas? | No, 0 de 40. **Esta parte de la idea inicial no se cumplió.** |

**Lección para la regla:** guardar no basta; la copia no debe poder sobrescribirse. En el único fallo, la propia IA reemplazó su copia. La huella digital permite detectarlo, pero no evitarlo. La herramienta `dfi-keep` nunca reemplaza una copia anterior.

**Defecto del estudio:** en dos averías, el registro y la memoria se contradicen. Por eso el revisor dudó a menudo de la causa verdadera (solo aprobó 8 de 20).

### Repetición con otro modelo (2026-12-24)
230 ejecuciones, con las averías corregidas y otro protocolo fijado antes.

| Pregunta | Sonnet 5.6 | Haiku 5.5, averías corregidas |
|---|---|---|
| ¿Conserva la prueba sin la regla? | 8 de 40, siempre como cita en su respuesta; ningún archivo aparte | No se repitió |
| ¿Y con la regla? | 20 de 20, con unos 11 segundos más de mediana | No se repitió |
| ¿Detecta el revisor la causa falsa con la prueba? | 20 de 20 | 15 de 15 |
| ¿Y sin ella? | 1 de 20 | 1 de 15 |
| ¿Aprueba la causa verdadera con la prueba? | 20 de 20 | 13 de 15 (antes de corregir, 3 de 15) |

**El resultado se repitió, pero obliga a matizar la teoría.** La frase «lo que vio desaparece» es demasiado fuerte: sin la regla, la IA a menudo **cuenta** lo que vio, aunque no guarda el original. Por eso se probó después si a un revisor le basta con esa cita.

**Otro defecto:** en E3, el orden de los trabajos en el registro permitía deducir la causa sin la prueba. Se corrigió después.

### ¿Basta con una cita? (2026-12-24)
200 ejecuciones más, con E3 corregida y el protocolo fijado antes. Un revisor recibe un informe con el archivo original o solo con una cita de lo que se vio.

| Informe | Haiku 5.5 | Sonnet 5.6 |
|---|---|---|
| Causa verdadera con el archivo: la aprueba | 16 de 20 | 20 de 20 |
| Causa verdadera con una cita correcta: la aprueba | 2 de 20 | 15 de 20 |
| Causa falsa con una cita equivocada, sin archivo: **la aprueba** | 0 de 20 | **15 de 20** |
| Causa falsa con una cita equivocada y el archivo: la aprueba | 0 de 20 | 0 de 20 |

- **Una cita no sustituye al original.** Un modelo casi no la acepta, aunque sea correcta. El otro la acepta aunque sea falsa.
- **La idea inicial se cumple de otra forma y solo en un modelo.** La falta de pruebas no lleva por sí sola a aceptar un diagnóstico falso. Lo que engaña es una prueba **citada** que nadie puede comprobar.
- **No se cumplió el criterio fijado**, que pedía ver la protección en los dos modelos.
- Las citas equivocadas se escribieron para la prueba. No se sabe con qué frecuencia una IA cita mal.

**Consecuencia para la regla:** guardar el original, no solo contarlo. Y tratar una cita sin original como una propuesta, no como evidencia. Esto encaja con la definición de evidencia de la sección 3: una observación **conservada** que se puede volver a revisar.

## 8. Límites

- La evidencia puede ser incompleta, falsa o estar mal interpretada. DFI no garantiza la verdad.
- Guardar el estado puede ser caro o imposible, y puede copiar datos personales o contraseñas.
- A veces no se sabe de antemano qué evidencia se va a perder.
- Los casos son históricos, casi todos de WordPress y TYPO3. **Ilustran la teoría; no la demuestran.**
- Solo se ha pensado para fallos de software.

## 9. Consecuencias para el DFI Gate

Al escribir la teoría aparecieron dos defectos en las reglas. **Están corregidos:**

1. **Mezclan los dos tipos de reversibilidad.** Una prueba se marcaba como «reversible» **o** como «destruye evidencia», cuando puede ser ambas cosas.
2. **Solo protegían la evidencia en las pruebas, no en las correcciones.** Vaciar una caché como corrección, igual que en DFI-017, no activaba la regla G2.

Ahora cada prueba **y** cada corrección declara por separado `effect` (¿se puede restaurar el sistema?) y `evidenceAtRisk` (¿se puede perder la prueba?). Si hay riesgo, exige guardar antes el estado o explicar por qué no se pudo. En ese último caso, solo las pruebas anteriores a la pérdida pueden respaldar una causa.

## 10. Fuentes

Nivel de lectura: **R** = resumen; **P** = partes del texto; **T** = solo el título y los datos de publicación. Ninguna se ha leído completa.

1. Sanz-Guerrero et al. (2026). [Large Language Models Are Overconfident in Their Own Responses](https://doi.org/10.18653/v1/2026.findings-acl.1570). R
2. Kalai et al. (2026). [Evaluating large language models for accuracy incentivizes hallucinations](https://doi.org/10.1038/s41586-026-10549-w). R
3. Parasuraman y Riley (1997). [Humans and Automation](https://doi.org/10.1518/001872097778543886). R
4. Lee y See (2004). [Trust in Automation](https://doi.org/10.1518/hfes.46.1.50_30392). R
5. Platt (1964). [Strong Inference](https://doi.org/10.1126/science.146.3642.347). T
6. Mayo (2018). [Statistical Inference as Severe Testing](https://doi.org/10.1017/9781107286184). R
7. Petke et al. (2024). [The Patch Overfitting Problem](https://doi.org/10.1145/3663529.3663776). R. Matiza el problema: puede ser menor de lo que se creía.
8. Pauker y Kassirer (1980). [The Threshold Approach to Clinical Decision Making](https://doi.org/10.1056/nejm198005153022003). R
9. Arrow y Fisher (1974). [Environmental Preservation, Uncertainty, and Irreversibility](https://doi.org/10.2307/1883074). R
10. Zhu y Pu (2026). [TelemetrySuffBench](https://doi.org/10.48550/arxiv.2608.07899). R
11. Waghmare y Sufi (2026). [Can You Undo It?](https://doi.org/10.48550/arxiv.2611.22075). P. Clasifica si se puede recuperar el estado; en lo leído no trata el diagnóstico de causas.
12. [Progressive Risk-Gated Actuation](https://arxiv.org/abs/2605.02697) (2026). P. Redes inalámbricas.
13. Jain (2026). [SAFE-IR](https://doi.org/10.48550/arxiv.2612.05996). P. No revisado por pares.
14. Breese y Heckerman (1996). [Decision-Theoretic Troubleshooting](https://doi.org/10.48550/arxiv.1302.3563). R
15. Harris et al. (2017). [Influence of Antibiotics on the Detection of Bacteria](https://doi.org/10.1093/ofid/ofx014). R

**Pendiente de leer:** Popper, Zeller (*Why Programs Fail*), HATRA en lo relativo a conservar pruebas, y la bibliografía de informática forense sobre el orden en que se pierden los datos.

**Búsqueda:** OpenAlex y búsqueda web, 2026-12-24, unas 30 consultas revisadas por título. No es una revisión sistemática y **no permite decir «es el primero»**.
