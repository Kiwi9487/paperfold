[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Sitio web](https://kiwi9487.github.io/paperfold/es/)

![Paperfold — en desarrollo, muy pronto](docs/assets/banner-es.png)

# Paperfold

**Devuelve el orden a tus PDF y fotos.**

Paperfold es una herramienta **local-first** para Android. Convierte, comprime, desbloquea y organiza PDF e imágenes — con calma, en tu propio móvil.

> ## En desarrollo · Muy pronto
>
> Paperfold se sigue puliendo. **Todavía no hay una versión pública ni descargas públicas.**  
> Cuando esté listo, lo anunciaremos aquí y en la web de presentación. Puedes dar Star o Watch al repositorio para seguir las novedades.

**Web:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Sugerencias:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## Un vistazo

<p align="center">
  <img src="docs/assets/home-light.jpg" width="30%" alt="Inicio de Paperfold en tema claro">
  <img src="docs/assets/home-dark.jpg" width="30%" alt="Inicio de Paperfold en tema oscuro">
  <img src="docs/assets/pc.jpg" width="30%" alt="Página de PC con archivos locales, subida, búsqueda y actualización">
</p>

<p align="center">
  <img src="docs/assets/compress.jpg" width="30%" alt="Compresión PDF: conservar texto o rasterizar">
  <img src="docs/assets/password.jpg" width="30%" alt="Entrada de contraseña para un PDF protegido">
  <img src="docs/assets/works.jpg" width="30%" alt="Biblioteca de obras con búsqueda, orden, selección múltiple y papelera">
</p>

## Qué hace

- **PDF → JPG**: exporta imágenes de alta calidad página a página, conservando el orden original.
- **JPG → PDF**: combina fotos en un PDF; ajusta orden, tamaño de papel, orientación y márgenes.
- **Compresión PDF**: elige **Conservar texto** o **Rasterizar** de forma explícita, sin emborronar a escondidas.
- **PDF con contraseña**: previsualiza, convierte y comprime tras desbloquear en el móvil; la contraseña nunca se sube.
- **Obras**: busca por título, origen o carpeta, filtra imágenes o PDF, ordena por fecha o título; comparte en lote y recupera lo eliminado en la papelera durante 30 días.
- **Conversión en segundo plano y colas**: al minimizar el progreso el trabajo sigue; los borradores de cola se recuperan si el proceso se cierra.
- **Conexión opcional con PC**: explora un ordenador en la misma Wi-Fi y envía archivos desde el móvil sin nube.
- **Tres idiomas**: chino, English (UK) y español; la web también está en los tres.

> Las funciones se siguen puliendo; la interfaz y los detalles pueden cambiar antes del lanzamiento.

## Diseñado para la calma

- Papel cálido, titulares con serifa y trazos a mano, como un libro de consulta tranquilo.
- Una familia de iconos lineales dibujada a partir del icono de la aplicación, compartida por la app, la web, los recursos de GitHub y la página de PC, con movimiento contenido y un tema oscuro completo.
- **Reducir movimiento** y referencias de maquetación para texto grande, horizontal, tableta y textos largos en español.
- En chino se llama 纸间; en inglés y español, **Paperfold**.

## Local primero

- Sin cuentas, sin anuncios y sin analíticas.
- La conversión, la vista previa y la exportación ocurren en el móvil.
- La fuente de actualización solo se consulta cuando tú lo pides.
- La conexión con el PC es opcional y solo funciona cuando la inicias en tu red local.

## Estado actual

- [x] Conversión local, compresión, PDF con contraseña y Obras con búsqueda, filtros, orden, selección múltiple y papelera;
- [x] Conversión en segundo plano, notificaciones y borradores de cola;
- [x] Tema oscuro, Reducir movimiento y referencias de texto al 150%;
- [ ] Experiencia de instalación y actualización antes del lanzamiento;
- [ ] Ayuda más completa y notas de lanzamiento;
- [ ] Lanzamiento público (fecha por confirmar).

## Preguntas frecuentes

**¿Se puede descargar ya?**  
Todavía no. Paperfold sigue en desarrollo y no hay versión ni enlace de descarga pública.

**¿Se suben mis PDF o fotos?**  
No. La conversión, la compresión, la vista previa y la exportación ocurren en el móvil. Solo se consulta la fuente de actualización cuando lo pides. La conexión con el PC es una conexión opcional de red local que inicias y emparejas tú.

**¿Hay versión para iPhone?**  
Por ahora solo Android 10 o superior. No hay planes actuales de iOS ni de aplicación web.

## Tecnología

- **Android** 10+ (API 29+)
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** para PDF con contraseña y compresión que conserva el texto
- Servicio opcional de **PC con Windows** en red local
- La web es HTML/CSS estática, sin fuentes externas ni scripts de seguimiento

---

**En desarrollo · Muy pronto.**

© 2026 Wenzhe Qiu. Todos los derechos reservados. Paperfold aún no es código abierto; consulta [LICENSE](LICENSE).
