---
title: "Un panda en LINE para vigilar la web de Ishinomaki"
description: "Cómo automaticé los avisos de empleo del ayuntamiento con Changedetection.io, n8n, Tailscale y un panda un poco cabezota."
slug: /es/panda-line-ishinomaki
date: 2026-12-31T02:33:00.000Z
featuredImage: /assets/images/posts/ishinomaki-hiyoriyama.webp
tags:
  - Automatización
  - n8n
  - Homelab
  - LINE
  - Japón
category: web
---

*Ishinomaki y el río Kyū-Kitakami, vistos desde Hiyoriyama. Foto: [石巻敎祖 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Northview_from_Mt.Hiyoriyama,_Ishinomaki,_Sep_2025,_ver.2.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Redimensionada y convertida a WebP.*

Todo empezó con una cosa bastante menos interesante que un panda: no quería seguir entrando en la misma web para comprobar si habían publicado algo nuevo.

En la web del Ayuntamiento de Ishinomaki, en la prefectura de Miyagi (Japón), hay una [página de convocatorias de empleo](https://www.city.ishinomaki.lg.jp/d0030/d0220/020/index.html). La idea era sencilla: si esa página cambia, que llegue un aviso a LINE. Y que no me llegue solo a mí, sino también a quien añada el bot y decida que quiere recibirlo.

Lo que en principio parecía «vigila esta URL y mándame un mensaje» terminó siendo un proyecto con suscripciones, un webhook público, un menú en japonés y un panda que se mete contigo si cambias de opinión cuatro veces seguidas. Vamos por partes.

## ¿Qué página estamos vigilando exactamente?

Para detectar cambios usé Changedetection.io. La herramienta mira la página periódicamente y, cuando encuentra una diferencia, avisa a n8n. A partir de ahí, n8n consulta quién está suscrito y envía el mensaje por LINE.

Había otra opción que en principio pintaba mejor: el ayuntamiento publica RSS. Y un RSS suena más cómodo que vigilar HTML, claro. El problema es que el primero que encontré era [el de novedades para empresas](https://www.city.ishinomaki.lg.jp/d0020/news01.html). En las 20 entradas que revisé no había ninguna convocatoria del tipo que buscaba. En [el de información municipal](https://www.city.ishinomaki.lg.jp/d0030/news01.html) sí encontré una, pero también había avisos de otros temas y no pude comprobar que salieran *todas* las convocatorias.

Así que me quedé con la página concreta. El bot tampoco intenta adivinar qué puesto es nuevo: avisa de que **la página se ha actualizado** y enlaza al sitio oficial. Si eso hace que el aviso sea algo menos espectacular, pues bien. Prefiero eso a que el panda se invente una vacante.

## Desde casa sí. ¿Y desde fuera?

Aquí hubo un malentendido bastante fácil de tener. Que yo pudiera abrir n8n desde casa no significaba que LINE pudiera enviarle un evento. Y tampoco hacía falta que mi familia entrara en mi red: al pulsar un botón, es LINE quien llama al webhook del bot.

Acabé usando [Tailscale Funnel](https://tailscale.com/kb/1223/funnel) en el servidor de casa, con una entrada dedicada al bot. Dejé pública solo la ruta que necesita LINE. Los paneles de n8n y Changedetection.io siguieron siendo privados. El flujo comprueba la firma que manda LINE antes de procesar el evento, así que conocer la URL por sí sola no debería permitir dar de alta a nadie.

El esquema quedó más o menos así:

~~~text
Web municipal → Changedetection.io → n8n → LINE
Botón en LINE → webhook público → n8n
                                      ↳ Alta
                                      ↳ Baja
                                      ↳ Ejemplo
~~~

Otra cosa que no quería era que un reintento se tradujera en dos avisos. Para eso se reutiliza la [misma clave de reintento](https://developers.line.biz/en/docs/messaging-api/retrying-api-request/) (`X-Line-Retry-Key`) para el mismo cambio y destinatario, dentro de las condiciones que admite la API. En una prueba provoqué el mismo evento dos veces y vi **un solo mensaje** en LINE.

Ojo: eso demuestra lo que pasó en ese ensayo. No es lo mismo que esperar a que el ayuntamiento publique algo y observar todo el recorrido sin tocar nada.

## El panda, o por qué no quiero que nadie escriba «avisos»

La primera versión tenía una palabra que podías escribir para abrir las opciones. Funcionaba. Pero ¿qué sentido tiene pedirle a alguien que se acuerde de un comando si ya está dentro de un chat que puede tener botones?

Ahora hay tres botones fijos en japonés:

- **Recibir avisos.** Activa la suscripción.
- **Dejar de recibirlos.** La desactiva.
- **Ver un aviso de ejemplo.** Enseña la misma tarjeta que usaría un aviso real, marcada como `サンプル` («ejemplo»), con el enlace oficial. No te suscribe.

Añadir el bot solo hace que el panda te salude. Tampoco tienes que esperar a que cambie la web para saber qué vas a recibir.

![Un panda gigante comiendo bambú](/assets/images/posts/panda-bambu.webp)

*Foto ilustrativa: [Chen Wu / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Giant_Panda_Eating.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Redimensionada y convertida a WebP.*

Al principio la mascota era un shiba. Acabó siendo un panda con pañuelo azul, campanita y bambú. Si vuelves a suscribirte, se alegra y se pone a buscar la campanita. Si activas y desactivas los avisos cuatro veces en dos minutos, te dice que hasta su bambú está empezando a dudar si quiere que se lo coma. Pulsar dos veces el mismo botón no cuenta como cambiar de opinión.

Y, por supuesto, cuando publiqué el menú nuevo seguía viendo los dos botones antiguos en español. Cerré el chat, cerré LINE y nada. Resulta que mi cuenta tenía un menú individual de la prueba, y en LINE [ese menú tiene prioridad sobre el general](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/). En cuanto desvinculé el menú de prueba, apareció el que correspondía. Me habría ahorrado unos cuantos intentos mirando primero cuál estaba asignado a mi cuenta.

## Lo que me llevo

Si volviera a empezar, haría antes el botón de ejemplo. Sirve para enseñar lo que hace el bot, volver a la página oficial y probar algo visible sin mandar un aviso falso a los suscriptores. No se me ocurrió hasta que ya teníamos el resto funcionando.

También separaría antes los textos de la lógica. Ya tengo en n8n un catálogo con 20 textos japoneses, cada uno con su idioma y su clave. Queda terminar de conectar esa tabla a los flujos en producción. Cuando quiera meter otro idioma tendré dónde ponerlo, pero todavía habrá que decidir cómo lo elige cada persona. Y el texto dibujado en el menú sigue siendo parte de una imagen: cambiar una frase en una tabla no va a repintar los botones por arte de magia.

Al final, lo que me gusta de este proyecto no es que vigile una URL. Es que ahora alguien puede abrir LINE, pulsar un botón y olvidarse de volver a comprobar la web. Y si se arrepiente, tiene al lado el botón para parar.

El panda se irá a comer bambú y ya está.
