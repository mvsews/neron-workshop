# Neron Workshop

[English](../README.md) · [Русский](ru.md) · **Español** · [Português (Brasil)](pt-BR.md) · [Français](fr.md) · [Deutsch](de.md) · [简体中文](zh-CN.md) · [日本語](ja.md)

Convierte Neron Home en una cancha de baloncesto, busca estrellas con tu mascota o cuenta las repeticiones de tu entrenamiento. Cada preajuste abre una copia temporal de un escritorio con su propio fondo y sus widgets. Al terminar el escenario, vuelves a tu escritorio tal y como lo dejaste.

[Widgets](../widgets/) · [Escenas](../scenes/) · [Mascotas](../mascots/)

## Prueba un preajuste

En un teléfono compatible con NeronOS, abre **Home → Menú → Preset library**. Los cuatro preajustes incluidos funcionan sin conexión.

| Preajuste | ID | Qué puedes hacer |
| --- | --- | --- |
| Baloncesto | `basketball` | Lanza a canasta o pásale el balón a tu mascota. |
| Caza de estrellas | `stargazer` | Toca distintas estrellas y observa cómo cambian sus contadores. |
| Escritorio nocturno | `dashboard` | Consulta la fecha, la hora y el nivel de batería de un vistazo. |
| Compañero de entrenamiento | `training` | Toca el signo más después de cada repetición. |

Para conservar tu configuración, vuelve a la biblioteca **mientras el escenario esté activo** y guarda una copia. La copia incluye el estado actual de los widgets y se queda en tu teléfono. Pulsa **End scenario** para volver a tu escritorio. Al buscar actualizaciones manualmente, el teléfono solo solicita [catalog.json](../catalog.json) de la rama `main` mediante la API de GitHub. No envía tu escena.

## Comparte un preajuste

1. Parte de un ejemplo del [catálogo](../catalog.json). Añade un ID nuevo a `presets`, incrementa `revision` y usa datos ficticios en lugar de exportar una escena personal.
2. Ejecuta `node --test catalog.test.mjs` desde la raíz del repositorio (Node.js 22 o posterior, sin dependencias). Prueba cada widget, termina el escenario y comprueba que tu escritorio original no haya cambiado.
3. Abre un pull request con los pasos de prueba, los créditos y las condiciones de uso. El preajuste se incorpora al catálogo una vez revisados e integrados los cambios. Consulta la [guía de contribución](../CONTRIBUTING.md) (en inglés).

¿Te falta alguna función? [Busca solicitudes similares](https://github.com/mvsews/neron-workshop/issues) antes de [enviar una nueva](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). El formulario está en inglés. Describe tu objetivo, qué te falta y cómo comprobar el resultado. **Las solicitudes son públicas.** No incluyas datos personales, secretos ni informes de vulnerabilidades.

## Agentes y recursos

El formato 1 admite widgets de texto, un balón y una canasta. Los preajustes no ejecutan código ni heredan permisos del agente. Consulta el [protocolo de neron-agent](../AGENT.md) (en inglés). La publicación en nombre de los usuarios no es automática.

El formato 1 no incluye modelos de mascotas, widgets ejecutables ni recursos de MVSE sujetos a licencia. Que el repositorio sea público no otorga permiso para reutilizar recursos de terceros.
