# Amigo Secreto

Aplicación web estática para organizar sorteos de amigo secreto por grupos. Permite crear varios juegos, definir reglas, generar las asignaciones y compartir un enlace por grupo donde cada participante consulta su amigo secreto con un PIN privado.

**Demo:** https://vitalinomatias.github.io/amigo-secreto/

## Características

- Varios juegos por navegador, cada uno con múltiples grupos.
- Participantes por grupo con carga rápida: uno por línea o separados por coma.
- Reglas opcionales:
  - Una persona debe dar a otra.
  - Una persona no debe dar a otra.
  - Dos personas no pueden darse entre sí.
- Sorteo aleatorio que evita que alguien se saque a sí mismo y respeta las reglas.
- Un enlace independiente por grupo con las asignaciones cifradas.
- PIN privado de 6 dígitos para cada participante.
- Página de participante que descifra la asignación en el navegador.
- Tabla de PINs y asignaciones para el organizador.
- Copia del enlace y de los PINs, y descarga de CSV.
- Respaldo exportable e importable en JSON.
- Migración automática de datos antiguos.
- PWA instalable y funcionamiento offline mediante service worker.
- Diseño responsive, pensado para móvil.
- Confirmaciones con modal propio, sin diálogos nativos del navegador.

## Cómo funciona

1. Crea un juego e indica cuántos grupos tendrá.
2. Agrega participantes a cada grupo y, si quieres, define reglas.
3. Genera el sorteo.
4. Comparte el enlace del grupo y entrega cada PIN en privado.
5. Cada participante elige su nombre, introduce su PIN y ve su amigo secreto.

Los juegos se guardan en `localStorage`. No hay backend ni cuentas de usuario.

## Privacidad y seguridad

- Las asignaciones se cifran con **AES-GCM de 256 bits**.
- La clave se deriva del PIN con **PBKDF2-SHA256** y **210.000 iteraciones**.
- Cada asignación usa sal e IV aleatorios.
- Los PINs no viajan dentro del enlace; el organizador los ve en la pantalla de resultados.
- El enlace contiene los nombres de los participantes y el título del grupo para que cada persona pueda elegir su nombre. Esa información no está cifrada.
- Quien tenga el enlace puede intentar probar PINs, así que compártelo solo con el grupo.
- Los respaldos incluyen PINs y asignaciones: trátalos como información sensible.
- La app debe abrirse con HTTPS o en `localhost`; el cifrado requiere Web Crypto.

## Tecnologías

- HTML5, CSS3 y JavaScript moderno.
- Módulos ES nativos, sin framework ni build.
- Web Crypto API para PBKDF2 y AES-GCM.
- `localStorage` para persistencia.
- Service Worker y Web App Manifest para PWA/offline.
- GitHub Pages para el despliegue.

## Estructura del proyecto

```text
.
├── index.html
├── manifest.webmanifest
├── sw.js
├── .nojekyll
├── .gitignore
├── LICENSE
├── assets
│   ├── css
│   │   └── styles.css
│   └── icons
│       ├── icon.svg
│       ├── icon-192.png
│       └── icon-512.png
└── js
    ├── main.js
    ├── config.js
    ├── router.js
    ├── lib
    │   ├── clipboard.js
    │   ├── crypto.js
    │   ├── rules.js
    │   ├── storage.js
    │   └── utils.js
    ├── services
    │   └── generator.js
    ├── ui
    │   ├── dialogs.js
    │   ├── feedback.js
    │   ├── icons.js
    │   └── view-state.js
    └── views
        ├── editor.js
        ├── event.js
        ├── home.js
        ├── new-game.js
        ├── play.js
        └── result.js
```

- `js/main.js`: punto de entrada y registro de rutas.
- `js/router.js`: enrutado por hash.
- `js/lib/`: utilidades, almacenamiento, cifrado y reglas.
- `js/services/generator.js`: lógica del sorteo y generación de enlaces.
- `js/ui/`: feedback, dialogos, iconos y estado compartido de interfaz.
- `js/views/`: una vista por pantalla.
- `sw.js`: precache y estrategia offline.

## Desarrollo local

No hay dependencias ni paso de compilación. Solo necesitas servir la carpeta por HTTP:

```bash
python3 -m http.server 8765
```

Luego abre:

```text
http://localhost:8765/
```

No abras `index.html` directamente con `file://`: los módulos ES y Web Crypto requieren un origen HTTP/HTTPS.

## Despliegue en GitHub Pages

El proyecto ya está preparado para publicarse desde la raíz de `main`:

1. Entra en **Settings → Pages** del repositorio.
2. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama **main** y la carpeta **/ (root)**.
4. Guarda los cambios y espera la publicación.

URL esperada:

```text
https://vitalinomatias.github.io/amigo-secreto/
```

El archivo `.nojekyll` evita que GitHub Pages procese el sitio con Jekyll.

## Actualizaciones

Al modificar archivos:

```bash
git add -A
git commit -m "Descripción del cambio"
git push
```

Si cambias archivos que estén en la caché del service worker, actualiza la constante `CACHE` en `sw.js` para forzar la renovación en los navegadores.

## Compatibilidad

Navegadores modernos con soporte para:

- Módulos ES.
- Web Crypto API.
- Service Worker.
- `localStorage`.

## Licencia

Este proyecto se distribuye bajo la **Apache License 2.0**. Consulta [LICENSE](LICENSE) para más información.

## Autor

**Vitalino Matías**

- GitHub: [@vitalinomatias](https://github.com/vitalinomatias)
- Proyecto: [amigo-secreto](https://github.com/vitalinomatias/amigo-secreto)

© 2026 Vitalino Matías. Derechos de autor reservados.
