# HANDOFF — cierre de sesión (23-dic-2026)

Léelo después de `CLAUDE.md` y `docs/ROADMAP.md`. Las prioridades de este
archivo **prevalecen sobre el ROADMAP**.

## Prioridades vigentes
1. **Ahora:** solo el efecto de nieve (rama `feat/nieve-navidad`, componente
   `src/components/Snowfall/Snowfall.jsx`). Falta la validación del usuario,
   el push y el merge.
2. **Enero:**
   - Quitar los tags de cada sección.
   - Migrar a Next.js. **Reemplaza el Sprint 7** (pre-renderizado en Vite).
   - Optimizar SEO y GEO.
   - Cambiar el video del Hero por uno con audio comprimido (excepción a la
     regla "sin audio" de CLAUDE.md).

No adelantar nada de enero.

## Estado de git (verificado, solo lectura)
- Rama: `main` en `8f497f5` (merge del PR #1, FAQ). Igual a `origin/main`.
- `git status` limpio · sin stashes · sin commits sin subir.
- Sin ramas locales ni remotas pendientes de merge (solo `main`, `gh-pages`
  y el remoto `upstream`, que es el repo original ajeno: no tocar).
- Calidad: `npm run lint` = **71 errores** (todos `react/prop-types`,
  deuda a propósito) · `npm run build` = **OK**.

## Terminado
- Sprints 0-6 (ver ROADMAP). FAQ nuevo: `src/data/faqData.js` (18 preguntas,
  4 categorías) + `whitespace-pre-line` en `src/components/Faq/FAQAccordion.jsx`.
- Google Search Console: el usuario lo verificó por DNS (propiedad de dominio).
- Prompt-resumen para Claude Web: se entregó en el chat, **no** se guardó en repo.

## A medias / pendiente
- **Eliminar `react-snowfall`** de `package.json`: no se usa (la nieve es un
  componente propio). No se desinstaló en el sprint de la nieve.
- **GA4**: el usuario lo continúa en otro chat. Código ya listo
  (`src/analytics/`). Falta en la UI de Google: confirmar Tiempo real, marcar
  el evento de WhatsApp (`contact_click`) como evento clave, vincular Search
  Console con GA4.
- **Video del Hero** (enero): `src/assets/videos/mapapets-hero.mp4`; layout en
  `src/components/Hero/Hero.jsx`.
- **2 H2 con espacio faltante** (mismo bug que el H1 ya corregido): "viajar|donde"
  y "equipaje.|Es". Buscar el texto + `<span>` multilínea, sin `{" "}`. No está
  en el ROADMAP.
- **Desborde horizontal de 4 px a 375 px** en la portada ("complicaciones" no
  cabe en el H1). Ocurre igual con la nieve oculta. Sin corregir.

## Decisiones de este chat que no están en ROADMAP/CLAUDE.md
- **Verificación de GSC por DNS, no por archivo**: `vercel.json` reescribe todo a
  `/index.html`, así que un `googleXXXX.html` en `public/` quedaría tapado.
- **Cierre del FAQ**: la línea "Mapapets Travels S.A.S. Dejando huella por el
  mundo" del .docx se dejó fuera (no es pregunta). La frase "Estamos en
  Bogotá, pero nuestras huellas llegan mucho más lejos" va al final de la
  última respuesta. Los emojis de categoría los quitó el usuario a mano; los de
  dos respuestas (🐾✈️, 🐾) se conservan.
- **PR por GitHub solo para contenido**: el usuario quiso revisar y mergear el
  PR #1 él mismo. Es excepción; el resto sigue `docs/git-workflow.md`
  (merge local + push). Tras su merge: `git checkout main && git pull &&
  git branch -d <rama>`.
- `.claude/launch.json` **quedó comiteado** (decisión tomada; el backlog del
  ROADMAP lo da por indeciso: actualizarlo).
- JSON-LD: solo `Organization` en `index.html`. `FAQPage` se pospuso al
  pre-renderizado (ahora, la migración a Next.js), porque `index.html` lo
  comparten todas las rutas.

## Trampas conocidas (ya se intentó y falló)
- `react-helmet-async` v3 no escribe al DOM aquí. No reintroducir.
- **Mayúsculas en imports**: en Windows funciona, en Vercel (Linux) rompe el
  build. Ya pasó con `components/Faq` vs `FAQ` y `Paola.png` vs `paola.png`.
- `vercel.json` devuelve **200 con HTML** para cualquier ruta/archivo que no
  exista (soft-404). Aún sin corregir y fuera del ROADMAP.
- `gh` (CLI de GitHub) no está instalado y requiere login interactivo: los PR se
  abren con el link `.../compare/main...<rama>?quick_pull=1`.
- `npm run deploy` (gh-pages) está roto a propósito (`base: '/'`). No usar.
- ffmpeg se instaló con `winget` pero no está en el PATH del shell de Claude: llamar
  `.../WinGet/Packages/Gyan.FFmpeg_*/ffmpeg-*/bin/ffmpeg.exe` por ruta completa.
- Nunca commitear el video original de ~156 MB (1080x1920): ya se comprimió a 10 MB.
- Shell Bash de Claude: `node -e "..."` no imprime nada (usar un `.mjs`); rutas con
  `\` final fallan (usar `/`); `/tmp` de Git Bash ≠ `/tmp` de Node.
- Puerto 5173 ocupado por un `node` huérfano: matar **solo por PID**, nunca por
  nombre (`taskkill /IM node.exe` mató procesos ajenos una vez).
- Navegador de pruebas: capturas en blanco y `window.scrollTo` sin efecto.
  Verificar por DOM (`javascript_tool`), no por imagen.
- `npm run dev` no ejecuta `api/flickr.js`: el error de Flickr en consola es
  esperado en local; para la galería usar `vercel dev`.
- Avisos `LF will be replaced by CRLF` en git: inocuos.
