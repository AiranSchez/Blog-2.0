# Design — Airán Sánchez

## Sistema activo: Dos orillas

Portafolio editorial para lectores del blog y gente interesada en el software que
construye Airán. **Energía 3 / ritmo 3 / movimiento 2**. La referencia aprobada
combina apertura editorial, catálogo en filas y fichas técnicas con pruebas del
producto. El avatar es el retrato real de la referencia, no una ilustración del autor.

### Tipografía y color

- **Georgia** romana en titulares latinos: mantiene la proporción y el contraste
  editorial de la maqueta. Mincho en japonés, con la puntuación y el interlineado
  propios del idioma. **Archivo** para lectura y controles; IBM Plex Mono se reserva
  para metadatos técnicos y el fragmento del perfil.
- Ancho editorial del 90% hasta 1720 px. Hero de unos 88 px en 1536 px, con la
  frase a la izquierda y el dibujo al ras de la regla inferior. En móvil, dibujo
  completo bajo la frase. Las tarjetas se apilan sin reducir su contenido.
- Papel cálido y tinta marina para mantener continuidad con el recorte de la
  ilustración. El cobalto (menta en modo oscuro) destaca Tokio, los enlaces de
  acción y el foco. Reglas finas separan bloques; no se añaden sombras, filtros
  ni insignias decorativas.
- **Señales de clic en portada**: botón relleno para la acción principal,
  subrayado para los enlaces y flecha solo para abrir un índice completo
  (catálogo, blog, podcast o CV). Un texto sin enlace no imita esos estilos.

| Rol | Claro | Oscuro |
|---|---|---|
| Papel | `#faf8f1` | `#10151d` |
| Tinta | `#101f38` | `#f6f4eb` |
| Secundaria | `#414f64` | `#b8c0cd` |
| Señal y foco | `#133fa3` | `#89dfcb` |

Los roles activos del shell se definen en `src/styles/kinetic-theme.css`. Los
tokens de Carbon / Citron en `tokens.css` siguen disponibles para componentes
anteriores que los importan. El shell mantiene automático, claro, oscuro y alto
contraste, con `theme` como preferencia persistida. El modo automático sigue al
sistema; la preferencia se aplica antes de pintar el documento.

### Composición y movimiento

- **Portada**: identidad entre Tenerife y Tokio → LogLens y JaponesApp →
  cuaderno con una lectura destacada y dos recientes → franja compacta de La
  Techtulia, en pausa → perfil breve con idiomas → tres puestos recientes junto
  a la recomendación → contacto. La apertura ofrece contacto y CV. El resto de
  puestos, las capacidades y la actividad de GitHub viven en el CV.
  El arranque y las aplicaciones siguen la referencia inicial; el resto no
  conserva la composición cinética anterior.
- **Catálogo**: una fila por aplicación publicada, con portada, resumen, estado,
  tecnologías y enlaces separados a la ficha y al producto.
- **Ficha**: problema, decisiones, tecnologías y límites junto a una captura
  ampliable o vídeo real controlado por el visitante. La grabación de JaponesApp
  conserva `#recording`, la galería y las opciones de compartir. La captura de
  LogLens se identifica como una demo con registros sintéticos.
- **Blog**: apertura editorial para el último artículo y un índice lineal con
  fecha, tema y tiempo de lectura. Siguen disponibles categoría, año, filtro
  por tema, paginación y RSS. En los artículos, los temas llevan al índice
  filtrado; el cuerpo y los comentarios no cambian.
- **Podcast**: una portada con el aviso de que está en pausa y el episodio más
  reciente, seguidos de un archivo cronológico agrupado por año. El reproductor
  se abre a petición; el enlace también lleva a iVoox si JavaScript no está
  disponible.
- **CV**: expediente compacto con descargas a mano, índice de secciones,
  experiencia en orden cronológico inverso y actividad pública de GitHub. Las
  descargas se regeneran con `scripts/generate-cv-artifacts.py` cuando cambia la
  experiencia.

- **Cabecera y pie**: retrato, nombre, navegación y herramientas; el pie conserva
  contacto, redes, legales y RSS. Drawer móvil, selector de idioma en la misma ruta
  y buscador con ⌘/Ctrl+K. Las funciones externas no cambian.
- **Movimiento**: el tren cruza el viaducto una vez (3,3 s tras 160 ms); une las
  dos ciudades y queda sobre la vía. Una sola capa móvil incluye ambos trenes. El
  cambio de tema funde el paisaje y sus ventanillas en 450 ms sin reiniciar el
  viaje. No hay pinning ni carrusel de aplicaciones. Con movimiento reducido o
  sin scripts se ve directamente la posición final. La proporción 800/401 se
  reserva antes de cargar las capas SVG originales.
- **Accesibilidad**: un h1, salto a contenido, foco visible, controles táctiles,
  ilustración decorativa, vídeo sin autoplay y navegación principal accesible
  sin JavaScript. En ese caso, el contacto directo por correo sigue disponible.

### Implementación

`KineticLayout.astro` proporciona el shell; `dos-orillas.css` da forma a la
portada, al catálogo y a las fichas; `dos-editorial.css` da forma al tramo
inferior de portada, al blog, al podcast y al CV. `portfolio-content.ts` ofrece el catálogo
tipado de publicaciones en ES/EN/JA; `japonesapp.ts` conserva sus datos
específicos. Las vistas consumen el mismo origen. Los recursos aprobados son
locales en `public/dos-orillas/`, y las pruebas reales de JaponesApp se mantienen
en `public/kinetic/`.

Blog, comentarios, podcast, CV, legal, RSS, 404 y redirecciones conservan sus
rutas, contenido y proveedores. Las aplicaciones publicadas en `/loglens/` y `/japonesapp/` no
forman parte del rediseño de la ficha.

## Historia

**Kinetic Type / Cobalto editorial** precedió a Dos orillas: DM Serif Display,
Archivo e IBM Plex Mono; portada con texto dinámico, panel de práctica fijado,
rail horizontal y vídeo de JaponesApp en bucle. Conservamos el contenido, las
funciones y las rutas, no esa coreografía. Su especificación completa permanece
en la revisión de `design.md` en `1429c8d`.

**Carbon / Citron** precedió a Kinetic Type: Space Grotesk, Manrope, JetBrains
Mono y verdes minerales. Su ficha anterior se conservó en
`output/design-archive/design-carbon-citron.md`. El registro de Hallmark
conserva las decisiones de los sistemas anteriores.
