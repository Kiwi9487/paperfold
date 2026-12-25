[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Sitio web](https://kiwi9487.github.io/paperfold/es/) · [Descargas](https://kiwi9487.github.io/paperfold/es/download/)

![Paperfold — early access](docs/assets/og-es.png)

# Paperfold

**Una herramienta local-first para PDF, fotos y libros digitales: la app Paperfold para Android y Paperfold PC para Windows.**

Paperfold convierte PDF en JPG, compone PDF con fotos, pasa libros de EPUB a PDF y de PDF a libro digital, comprime archivos, abre PDF con contraseña y reúne todo en una colección de Trabajos tranquila en tu móvil. Paperfold PC es una app de escritorio independiente para Windows que mueve archivos en ambos sentidos por tu propia Wi-Fi.

> **Early access · pruebas públicas**  
> Es una versión pública de prueba; las funciones, la interfaz y la instalación seguirán cambiando. La APK de Android y el instalador de Paperfold PC están disponibles en la [página de descargas](https://kiwi9487.github.io/paperfold/es/download/). El instalador de Paperfold PC aún no está firmado; al ejecutarlo, Windows puede mostrar «Windows protegió tu PC»: elige «Más información» → «Ejecutar de todas formas». Descarga solo desde esa página o el [canal de actualizaciones](https://github.com/Kiwi9487/paperfold-updates).

**Web:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Descargas:** [APK de Android e instalador de Paperfold PC](https://kiwi9487.github.io/paperfold/es/download/)  
**Sugerencias:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**Canal de actualizaciones:** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## Un primer vistazo

<p align="center">
  <img src="docs/assets/overview-es.jpg" alt="Paperfold en un móvil y Paperfold PC en un portátil, con tres páginas recién enviadas" width="92%">
</p>

## Cómo empezar

**Paperfold para Android**

1. Descarga la APK desde la página de descargas.
2. Instálala y abre Paperfold; la guía «Cómo funciona Paperfold» de la primera apertura explica PDF → JPG, JPG → PDF, los libros digitales, la pestaña PC y la importación de archivos.
3. Puedes volver a abrir la guía en Ajustes → Cómo funciona Paperfold y buscar versiones nuevas en Ajustes → Actualizar la app.

**Paperfold PC para Windows**

1. Descarga y ejecuta el instalador de Paperfold PC. Si Windows muestra «Windows protegió tu PC», elige «Más información» → «Ejecutar de todas formas».
2. Paperfold PC arranca con Windows y permanece en la esquina inferior derecha de la barra de tareas (la bandeja del sistema).
3. Haz doble clic en el icono de Paperfold PC en la esquina inferior derecha de la barra de tareas (puede estar bajo `^`) para abrir la **página de estado de Paperfold PC** (`http://127.0.0.1:8787/`). El código de emparejamiento, las carpetas compartidas y la bandeja de entrada se gestionan en esta página; el código y los ajustes solo se muestran en este PC.

La carpeta compartida predeterminada es `Documentos\Paperfold` y la bandeja de entrada es `Documentos\Paperfold\Inbox`; puedes cambiarlas en la página de estado de Paperfold PC. Para evitar que Paperfold PC se inicie con Windows, desactívalo en Configuración de Windows → Aplicaciones → Inicio. Si no ves el icono, pulsa `^` en la barra de tareas para mostrar los iconos ocultos.

**Conectar los dos (opcional)**

1. Conecta el móvil y el PC a la misma Wi-Fi (la misma red local).
2. Abre Paperfold en el móvil y entra en la pestaña PC.
3. Lee el código de emparejamiento de 6 cifras en la página de estado de Paperfold PC e introdúcelo en el móvil.
4. Empareja una vez y el móvil se reconectará automáticamente la próxima vez. Actualizar ejecutando el instalador nuevo (sin desinstalar antes) conserva el emparejamiento; si desinstalas y reinstalas Paperfold PC o cambias de PC, el emparejamiento cambia y Paperfold pide el nuevo código.

- **Enviar al PC**: elige un archivo en el móvil y envíalo a la bandeja de entrada del PC.
- **Guardar en el móvil**: explora o busca archivos de Paperfold PC en la pestaña PC del móvil y guárdalos en el móvil.
- **Desinstalar Paperfold PC**: consulta la sección de desinstalación en «Actualizar y desinstalar» → «Desinstalar Paperfold PC» de la página de estado (o usa el enlace «Desinstalar Paperfold PC» del pie de página), o abre Configuración de Windows → Aplicaciones y desinstala Paperfold PC allí (en Windows 10 se llama «Aplicaciones y características»; en Windows 11, «Aplicaciones instaladas»). Desinstalar elimina el programa y su configuración local (incluidos el emparejamiento y los registros), pero no borra las carpetas compartidas ni los archivos de la bandeja de entrada.

## Qué hace

**Paperfold para Android**

- **PDF → JPG**: exporta una imagen de alta calidad por página, conservando el orden; elige páginas y 150/200/300 ppp.
- **JPG → PDF**: combina fotos en un PDF con orden, tamaño de papel, orientación y márgenes explícitos.
- **EPUB ↔ PDF**: encuaderna un libro digital en PDF (índice como marcadores, encabezados y números de página) o refluye un PDF en un EPUB con búsqueda y tamaño ajustable; los escaneos pueden conservar sus páginas y los PDF cifrados admiten contraseña.
- **Comprimir archivos**: comprime PDF y fotos; en PDF puedes elegir **Conservar texto** o **Rasterizar** de forma explícita, sin emborronar a escondidas.
- **PDF con contraseña**: previsualiza, convierte y comprime PDF con contraseña en el móvil; la contraseña nunca se sube ni se guarda en borradores.
- **Trabajos**: busca por título, origen o carpeta; filtra imágenes, PDF o libros; ordena por fecha o título; los libros se muestran como portadas y se abren o comparten directo en el lector; lo eliminado espera 30 días en la papelera.
- **Conversión en segundo plano y colas**: el progreso sigue al minimizar; los borradores de cola se recuperan si el proceso se cierra.
- **Cómo funciona Paperfold**: la guía inicial explica los flujos principales, la importación y el permiso de notificaciones; se puede reabrir desde Ajustes.
- **Exportar diagnóstico**: crea un informe que se queda en el móvil y se comparte solo si tú lo decides; los nombres y rutas de archivos están desactivados por defecto.

**Paperfold PC para Windows**

- App de escritorio independiente: permanece en la esquina inferior derecha de la barra de tareas y arranca con Windows; desde ese icono puedes abrir la página de estado de Paperfold PC, buscar actualizaciones o salir.
- La página de estado muestra el código de emparejamiento y permite elegir carpetas compartidas y la bandeja de entrada; el móvil y el PC deben estar en la misma Wi-Fi.
- Los archivos enviados desde el móvil se guardan en la bandeja de entrada; si está fuera de las carpetas compartidas, Paperfold PC la comparte aparte con el móvil.
- Windows 10 / 11 x64. El instalador aún no está firmado y Windows puede mostrar un aviso de seguridad al ejecutarlo.

## Diseño

- Una **familia de iconos** nacida del icono de la app: los mismos trazos redondeados, hoja doblada y sello naranja recorren Paperfold, el sitio web y la página de estado de Paperfold PC.
- Las cuatro páginas principales comparten cabecera, márgenes, esquinas y margen inferior. El sello de Trabajos, la tarjeta de la pestaña PC y los controles de Ajustes conservan su carácter.
- Papel cálido, sombras suaves, titulares con serifa y movimiento contenido; **Reducir movimiento** está disponible.
- El sitio web es HTML/CSS estática, con un pequeño script local de movimiento y fuentes propias; respeta Reducir movimiento y no usa scripts de seguimiento.
- La página de estado de Paperfold PC sigue el mismo lenguaje visual de papel, en lugar de parecer otra herramienta de administración.

## Local primero

- Sin cuentas, sin anuncios, sin analíticas automáticas y sin SDK de analíticas ni de informes de fallos.
- La conversión, la vista previa, el reconocimiento de texto y la exportación ocurren en el móvil.
- La app de Android solo se conecta para buscar y descargar actualizaciones. Al abrirla, mira como máximo una vez al día si hay una versión nueva, y puedes desactivarlo en Ajustes. Paperfold PC revisa su manifiesto de actualización al arrancar y desde el menú del botón derecho.
- El móvil y Paperfold PC solo se comunican por tu red local Wi-Fi. Úsalo solo en tu casa o en una Wi-Fi de confianza; no reenvíes el puerto 8787 a Internet.
- Los informes de diagnóstico se generan en el dispositivo y solo salen cuando los exportas y compartes tú.

## Estado actual

- [x] Conversión local, compresión de archivos y PDF con contraseña;
- [x] Trabajos con búsqueda, filtros, orden, selección múltiple y papelera;
- [x] Conversión en segundo plano, notificaciones y borradores de cola;
- [x] Familia de iconos y estructura coherente de las páginas principales;
- [x] Cómo funciona Paperfold, entrada de ayuda y Exportar diagnóstico;
- [x] Paperfold PC: icono de la barra de tareas, inicio automático, página de estado, carpetas compartidas, bandeja de entrada, actualización y desinstalación limpia;
- [x] Página pública de descargas early access (Android + Paperfold PC);
- [ ] Versión final (fecha por confirmar).

## Tecnología

- **Android** 10+ (API 29+), Kotlin + Jetpack Compose, PdfBox-Android
- **Paperfold PC**: Windows 10 / 11 x64; app de escritorio para Windows con un servicio local incluido
- El sitio web aloja sus propias fuentes Manrope y Noto Serif SC (OFL)

---

**Early access · pruébalo y cuéntanos qué hay que mejorar.**

[![Licencia: Todos los derechos reservados](.github/badges/license-es.svg)](LICENSE)

© 2026 Wenzhe Qiu. **Todos los derechos reservados**; el texto completo está en [LICENSE](LICENSE). Los componentes de terceros mantienen sus propias licencias; consulta [NOTICE.md](NOTICE.md).
