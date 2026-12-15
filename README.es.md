[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Sitio web](https://kiwi9487.github.io/paperfold/es/) · [Descargas](https://kiwi9487.github.io/paperfold/es/download/)

![Paperfold — early access](docs/assets/og-es.png)

# Paperfold

**Una herramienta local-first para PDF y fotos en Android y PC Windows.**

Paperfold convierte PDF en JPG, compone PDF con fotos, comprime y desbloquea archivos protegidos y reúne todo en una biblioteca Works tranquila en tu móvil. Un compañero independiente para Windows mueve archivos en ambos sentidos por tu propia red local.

> **Early access · pruebas públicas**  
> Es una versión pública de prueba; las funciones, la interfaz y la instalación seguirán cambiando. La APK de Android y el instalador de Windows están disponibles en la [página de descargas](https://kiwi9487.github.io/paperfold/es/download/). El instalador de Windows aún no está firmado y SmartScreen puede avisar en el primer inicio. Descarga solo desde esa página o el [canal de actualizaciones](https://github.com/Kiwi9487/paperfold-updates).

**Descargas:** [APK de Android e instalador de Windows](https://kiwi9487.github.io/paperfold/es/download/)  
**Web:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Sugerencias:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**Canal de actualizaciones:** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## Un primer vistazo

<p align="center">
  <img src="docs/assets/overview-es.jpg" alt="Pantallas de Paperfold: Obras, compresión PDF y PDF con contraseña" width="92%">
</p>

## Qué hace

**App Android**

- **PDF → JPG**: exporta una imagen de alta calidad por página, conservando el orden; elige páginas y 150/200/300 ppp.
- **JPG → PDF**: combina fotos en un PDF con orden, tamaño de papel, orientación y márgenes explícitos.
- **Compresión PDF**: elige **Conservar texto** o **Rasterizar** de forma explícita, sin emborronar a escondidas.
- **PDF con contraseña**: previsualiza, convierte y comprime tras desbloquearlo en el móvil; la contraseña nunca se sube ni se guarda en borradores.
- **Works**: busca por título, origen o carpeta; filtra imágenes o PDF; ordena por fecha o título; comparte en lote; lo eliminado espera 30 días en la papelera.
- **Conversión en segundo plano y colas**: el progreso sigue al minimizar; los borradores de cola se recuperan si el proceso se cierra.
- **Guía inicial**: una introducción breve a los tres flujos principales, la importación y el permiso de notificaciones; se puede abrir de nuevo desde Ajustes.
- **Diagnóstico manual**: crea un informe que se queda en el móvil y se comparte solo si tú lo decides; los nombres y rutas de archivos están desactivados por defecto.

**Compañero para Windows**

- **Paperfold PC**: app independiente para la bandeja del sistema, con inicio opcional junto a Windows; reabre su página de estado en el navegador desde la bandeja.
- **Emparejamiento y carpetas**: consulta el código, elige carpetas compartidas y la bandeja de entrada en la página del navegador; el móvil y el PC deben estar en la misma Wi-Fi.
- **Actualizaciones y desinstalación**: busca actualizaciones desde la bandeja; al desinstalar se detiene el servicio y se borra la configuración propia de la app, sin tocar las carpetas compartidas.
- **Requisitos**: Windows 10 / 11 x64. El instalador aún no está firmado y puede mostrar un aviso de SmartScreen al abrirlo por primera vez.

## Diseño

- Una **familia de iconos** nacida del icono de la app: los mismos trazos redondeados, hoja doblada y sello naranja recorren la app, la web, GitHub y la página de PC.
- Las cuatro páginas principales comparten cabecera, márgenes, esquinas y margen inferior. El sello de Works, la tarjeta del PC y los controles de Ajustes conservan su carácter.
- Papel cálido, sombras suaves, titulares con serifa y movimiento contenido; **Reducir movimiento** está disponible.
- La web de presentación es HTML/CSS estática, con un pequeño script local de movimiento y fuentes propias; respeta Reducir movimiento y no usa scripts de seguimiento.
- La página de estado del PC sigue el mismo lenguaje visual de papel, en lugar de parecer otra herramienta de administración.

## Local primero

- Sin cuentas, sin anuncios, sin analíticas automáticas y sin SDK de analíticas ni de informes de fallos.
- La conversión, la vista previa y la exportación ocurren en el móvil.
- Android solo consulta la fuente de actualización cuando lo pides. Paperfold PC revisa su manifiesto de actualización al arrancar y desde la bandeja.
- La conexión con el PC se queda en tu red local y solo se inicia cuando emparejas y la activas.
- Los informes de diagnóstico se generan en el dispositivo y solo salen cuando los exportas y compartes tú.

## Estado actual

- [x] Conversión local, compresión y PDF con contraseña;
- [x] Works con búsqueda, filtros, orden, selección múltiple y papelera;
- [x] Conversión en segundo plano, notificaciones y borradores de cola;
- [x] Familia de iconos y estructura coherente de las páginas principales;
- [x] Guía inicial, entrada de ayuda y exportación manual de diagnóstico;
- [x] Compañero para Windows: bandeja, inicio automático, página de estado, gestión de carpetas, actualización y desinstalación limpia;
- [x] Página pública de descargas early access (Android + Windows);
- [ ] Versión final (fecha por confirmar).

## Tecnología

- **Android** 10+ (API 29+), Kotlin + Jetpack Compose, PdfBox-Android
- **Paperfold PC**: Windows 10 / 11 x64; app de bandeja con un servicio local incluido
- La web aloja sus propias fuentes Manrope y Noto Serif SC (OFL)

---

**Early access · pruébalo y cuéntanos qué hay que mejorar.**

© 2026 Wenzhe Qiu. Todos los derechos reservados. Paperfold aún no es código abierto; consulta [LICENSE](LICENSE).
