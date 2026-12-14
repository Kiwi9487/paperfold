[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Sitio web](https://kiwi9487.github.io/paperfold/es/)

![Paperfold — en desarrollo, muy pronto](docs/assets/og-es.png)

# Paperfold

**Una herramienta tranquila para poner en orden tus PDF y tus fotos.**

Paperfold es una app Android **local-first**. Convierte PDF, combina fotos, comprime y desbloquea archivos protegidos y guarda todo en una sola biblioteca serena, en tu propio móvil.

> **En desarrollo · Muy pronto**  
> Paperfold se sigue puliendo. **Todavía no hay versión pública ni enlace de descarga.** Las novedades aparecerán primero aquí y en el sitio web. Puedes dar Star o Watch al repositorio para seguir el avance.

**Web:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Sugerencias:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## Un primer vistazo

<p align="center">
  <img src="docs/assets/overview-es.jpg" alt="Pantallas de Paperfold: Obras, compresión PDF y PDF con contraseña" width="92%">
</p>

## Qué hace

- **PDF → JPG**: exporta una imagen de alta calidad por página, conservando el orden; elige páginas y 150/200/300 ppp.
- **JPG → PDF**: combina fotos en un PDF con orden, tamaño de papel, orientación y márgenes explícitos.
- **Compresión PDF**: elige **Conservar texto** o **Rasterizar** de forma explícita, sin emborronar a escondidas.
- **PDF con contraseña**: previsualiza, convierte y comprime tras desbloquearlo en el móvil; la contraseña nunca se sube ni se guarda en borradores.
- **Obras**: busca por título, origen o carpeta; filtra imágenes o PDF; ordena por fecha o título; comparte en lote; lo eliminado espera 30 días en la papelera.
- **Conversión en segundo plano y colas**: el progreso sigue al minimizar; los borradores de cola se recuperan si el proceso se cierra.
- **Conexión opcional con PC**: conéctate a tu ordenador en la misma Wi-Fi para explorar carpetas compartidas, traer archivos al móvil o enviarlos al PC, sin nube.
- **Tres idiomas**: chino, English (UK) y español; temas de papel cálido claro y oscuro completos.

## Diseño

- Una **familia de iconos** nacida del icono de la app: los mismos trazos redondeados, hoja doblada y sello naranja recorren la app, la web, GitHub y la página de PC.
- Las cuatro páginas principales comparten cabecera, márgenes, esquinas y margen inferior. El sello de Obras, la tarjeta del PC y los controles de Ajustes conservan su carácter.
- Papel cálido, sombras suaves, titulares con serifa y movimiento contenido; **Reducir movimiento** está disponible.
- La web de presentación es HTML/CSS estática, con un pequeño script local de movimiento y fuentes propias; respeta Reducir movimiento y no usa scripts de seguimiento.

## Local primero

- Sin cuentas, sin anuncios y sin analíticas.
- La conversión, la vista previa y la exportación ocurren en el móvil.
- La fuente de actualización solo se consulta cuando tú lo pides.
- La conexión con el PC es opcional y solo funciona en tu red local cuando la inicias.

## Estado actual

- [x] Conversión local, compresión y PDF con contraseña;
- [x] Obras con búsqueda, filtros, orden, selección múltiple y papelera;
- [x] Conversión en segundo plano, notificaciones y borradores de cola;
- [x] Familia de iconos y estructura coherente de las páginas principales;
- [ ] Experiencia de instalación y actualización antes del lanzamiento;
- [ ] Ayuda más completa e información pública del lanzamiento;
- [ ] Lanzamiento público (fecha por confirmar).

## Tecnología

- **Android** 10+ (API 29+)
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** para PDF con contraseña y compresión que conserva el texto
- Servicio opcional de **PC con Windows** en red local
- La web aloja sus propias fuentes Manrope y Noto Serif SC (OFL)

---

**En desarrollo · Muy pronto.**

© 2026 Wenzhe Qiu. Todos los derechos reservados. Paperfold aún no es código abierto; consulta [LICENSE](LICENSE).
