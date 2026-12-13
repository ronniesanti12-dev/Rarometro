# 20 PIEZAS — MVP experimental

**Nadie crea solo.** Un producto web experimental: cada proyecto tiene un límite de 20 piezas y cada participante puede aportar una idea.

## Ver la demo

En este repositorio, abre la carpeta `20-piezas` y ejecuta `index.html` en un navegador moderno. También puedes usar un servidor local como Live Server. No hay dependencias ni proceso de compilación.

Cuando GitHub Pages esté activado para el repositorio, la ruta prevista será:

`https://ronniesanti12-dev.github.io/Rarometro/20-piezas/`

## Incluido en esta versión

- Landing page responsive con estética experimental.
- Catálogo de experimentos de ejemplo.
- Filtros por categoría y por proyectos creados en el navegador.
- Creación de proyectos públicos y privados (visibilidad local).
- Detalle del proyecto y progreso hasta 20 aportaciones.
- Una aportación por navegador y por proyecto.
- Compartir mediante el menú nativo cuando el navegador lo permite.
- Guardado en `localStorage`.

## Limitación importante de la demo

Esta entrega es un **prototipo frontend funcional**, no todavía una plataforma multiusuario. Los proyectos y las aportaciones se guardan en el navegador de cada visitante. Por tanto:

- Dos personas en dispositivos distintos no ven todavía las mismas aportaciones.
- El modo privado oculta el proyecto del catálogo y lo muestra en el navegador de su creador; aún no existe invitación privada real.
- El límite de 20 se comprueba en el navegador, no en un servidor, y no constituye una protección contra abuso.
- No hay todavía cuentas, sincronización en tiempo real, moderación en servidor ni generación con IA.

No presentes los datos de ejemplo como actividad real de usuarios.

## Próxima fase para convertirlo en startup

La siguiente versión debe conectar Supabase y una API de IA del lado servidor:

1. **Auth:** cuentas y sesiones con Supabase Auth.
2. **Datos:** tablas `projects`, `contributions` y `profiles`.
3. **Regla de veinte:** transacción o función RPC en base de datos que bloquee la aportación número 21 y limite a una aportación por usuario.
4. **Privacidad real:** proyectos públicos legibles por todos; proyectos privados accesibles al propietario y a usuarios con invitación validada en una Edge Function. Guardar hashes de invitación, nunca códigos en texto plano.
5. **Tiempo real:** Supabase Realtime para refrescar el progreso y el mural.
6. **IA:** una Edge Function que envíe las aportaciones a OpenAI y devuelva una síntesis/resultado. La clave de OpenAI debe vivir en secretos del servidor; nunca en JavaScript del navegador.
7. **Seguridad:** Row Level Security, límites de frecuencia, validación de entradas, reporte y moderación de contenido antes de permitir que la comunidad publique libremente.

## Arquitectura sugerida

- Frontend estático: HTML, CSS y JavaScript en esta primera entrega.
- Backend siguiente: Supabase Auth, Postgres, Realtime y Edge Functions.
- IA siguiente: API de OpenAI invocada desde Edge Functions.
- Repositorio y control de versiones: GitHub.
- Hosting sugerido: GitHub Pages para esta demo; Vercel o Netlify si luego necesitamos funciones backend del frontend.

## Estructura

```
20-piezas/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Validación antes de escalar

Primero prueba el concepto con 10–20 personas reales. Mide cuántas personas empiezan un proyecto, cuántas aportan una pieza, cuántos proyectos llegan a 20 y cuántos usuarios comparten o invitan a alguien. Esa evidencia dirá si la mecánica merece convertirse en producto.

“20 PIEZAS” es un nombre provisional: antes de invertir en la marca, comprueba disponibilidad de dominio, marca registrada y perfiles sociales.
