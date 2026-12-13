(() => {
  "use strict";

  const STORE = "20piezas.mvp.v1";
  const CLIENT = "20piezas.client-id";
  const TYPES = {
    world: { label: "MUNDO", symbol: "✳", className: "art-world" },
    story: { label: "HISTORIA", symbol: "◈", className: "art-story" },
    object: { label: "OBJETO", symbol: "⌁", className: "art-object" }
  };

  const seed = [
    {
      id: "sample-world", title: "Inventemos una ciudad imposible",
      description: "Una ciudad que solo aparece cuando llueve. Decide cómo funciona, quién vive allí y qué secretos esconde.",
      type: "world", visibility: "public", owner: "demo",
      pieces: [
        ["Nora", "Las calles cambian de sitio cada medianoche."],
        ["Leo", "Los edificios crecen alrededor de los árboles, no al revés."],
        ["Mika", "La moneda oficial son los recuerdos felices."],
        ["Sol", "Hay una biblioteca donde los libros sueñan con sus lectores."],
        ["Alex", "Nadie tiene sombra cuando deja de llover."],
        ["Kai", "El transporte público son pequeños barcos por canales del cielo."],
        ["Vera", "La plaza central solo existe durante siete minutos."],
        ["Dani", "Los gatos son quienes cuidan los mapas."],
        ["Uma", "La luz de las farolas cambia según el ánimo de la ciudad."],
        ["Izan", "Las puertas se abren con una pregunta."],
        ["Noa", "Cada barrio tiene su propia estación del año."],
        ["Rai", "El reloj más antiguo mide las veces que alguien se ha reído."]
      ],
      createdAt: Date.now() - 172800000
    },
    {
      id: "sample-story", title: "Una historia escrita por desconocidos",
      description: "Cada participante añade una frase sin conocer el final. ¿Puede una historia encontrar su propio camino?",
      type: "story", visibility: "public", owner: "demo",
      pieces: [
        ["Luz", "El ascensor llevaba años detenido en una planta que no existía."],
        ["Teo", "Aquella mañana, alguien pulsó el botón por primera vez."],
        ["Ari", "Desde el otro lado llegó olor a pan recién hecho."],
        ["Mara", "Y una voz preguntó si habíamos traído la llave."]
      ],
      createdAt: Date.now() - 86400000
    },
    {
      id: "sample-object", title: "Diseñemos un objeto del futuro",
      description: "Imagina un objeto que todavía no existe y haría la vida más interesante. Cada pieza define una función o detalle.",
      type: "object", visibility: "public", owner: "demo",
      pieces: [
        ["Cris", "Tiene que caber en el bolsillo de una chaqueta."],
        ["Yun", "No necesita pantalla: se comunica con pequeñas vibraciones."],
        ["Biel", "Se alimenta con luz natural."]
      ],
      createdAt: Date.now() - 28800000
    }
  ];

  const $ = (selector) => document.querySelector(selector);
  const grid = $("#project-grid");
  const createDialog = $("#create-modal");
  const detailDialog = $("#detail-modal");
  const pieceDialog = $("#piece-modal");
  let clientId = getClientId();
  let activeProject = null;
  let filter = "all";
  let toastTimer;
  let projects = loadProjects();

  function getClientId() {
    try {
      let id = localStorage.getItem(CLIENT);
      if (!id) {
        id = crypto.randomUUID ? crypto.randomUUID() : "visitor-" + Date.now() + "-" + Math.random().toString(16).slice(2);
        localStorage.setItem(CLIENT, id);
      }
      return id;
    } catch (error) {
      return "session-" + Math.random().toString(16).slice(2);
    }
  }

  function loadProjects() {
    try {
      const raw = localStorage.getItem(STORE);
      return raw ? JSON.parse(raw) : structuredClone(seed);
    } catch (error) {
      console.warn("No se pudieron leer los proyectos guardados.", error);
      return structuredClone(seed);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(projects));
      return true;
    } catch (error) {
      showToast("No se pudo guardar. Puede que el navegador esté sin espacio.");
      return false;
    }
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function count(project) { return Math.min(20, project.pieces.length); }
  function isOwner(project) { return project.owner === clientId; }
  function canSee(project) { return project.visibility === "public" || isOwner(project); }

  function render() {
    const visible = projects.filter((project) => {
      if (!canSee(project)) return false;
      if (filter === "mine") return isOwner(project);
      return filter === "all" || project.type === filter;
    });
    grid.innerHTML = visible.map((project, index) => {
      const type = TYPES[project.type] || TYPES.world;
      const total = count(project);
      return '<article class="project-card">' +
        '<div class="card-art ' + type.className + '">' +
          '<span class="art-index">EXPERIMENTO / ' + String(index + 1).padStart(3, "0") + '</span>' +
          '<span class="art-tag">' + type.label + '</span>' +
          '<span class="art-symbol">' + type.symbol + '</span>' +
        '</div><div class="card-body">' +
          '<div class="card-meta"><i class="' + (project.visibility === "private" ? "private-pill" : "") + '">' + (project.visibility === "private" ? "⌑ PRIVADO" : '<span class="pulse"></span> PÚBLICO') + '</i><span>·</span><span>20 PLAZAS</span></div>' +
          '<h3>' + esc(project.title) + '</h3>' +
          '<p>' + esc(project.description) + '</p>' +
          '<div class="progress-head"><span>Progreso colectivo</span><strong>' + total + '/20</strong></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + total * 5 + '%"></div></div>' +
          '<div class="card-bottom"><div class="faces"><i>✳</i><i>◈</i><i>⌁</i><span>' + total + ' piezas</span></div>' +
          '<button class="card-open" data-open="' + esc(project.id) + '">Ver proyecto ↗</button></div>' +
        '</div></article>';
    }).join("");

    $("#empty-state").classList.toggle("hidden", visible.length !== 0);
    grid.classList.toggle("hidden", visible.length === 0);
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function openCreate() {
    $("#create-error").textContent = "";
    createDialog.showModal();
  }

  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && dialog.open) dialog.close();
  }

  async function shareProject(project) {
    const message = 'Mira este experimento de 20 PIEZAS: "' + project.title + '". Cada persona aporta una pieza.';
    try {
      if (navigator.share) {
        await navigator.share({ title: "20 PIEZAS — " + project.title, text: message, url: location.href.split("#")[0] + "#experimentos" });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message + " " + location.href.split("#")[0] + "#experimentos");
        showToast("Texto copiado. Compártelo con tu gente.");
      } else {
        showToast("Comparte el nombre del proyecto: " + project.title);
      }
    } catch (error) {
      if (error.name !== "AbortError") showToast("No se pudo abrir la opción de compartir.");
    }
  }

  function openDetail(id) {
    const project = projects.find((item) => item.id === id);
    if (!project || !canSee(project)) {
      showToast("Este proyecto privado no está disponible en este navegador.");
      return;
    }
    activeProject = id;
    const type = TYPES[project.type] || TYPES.world;
    const total = count(project);
    const piecesHTML = project.pieces.map((piece, i) =>
      '<div class="piece-row"><span class="piece-index">' + String(i + 1).padStart(2, "0") + '</span><div><strong>' + esc(piece[0]) + '</strong><p>' + esc(piece[1]) + '</p></div></div>'
    ).join("");
    $("#detail-content").innerHTML =
      '<div class="detail-category">' + type.label + ' / EXPERIMENTO COLECTIVO</div>' +
      '<h2 class="detail-title">' + esc(project.title) + '</h2>' +
      '<p class="detail-description">' + esc(project.description) + '</p>' +
      '<div class="detail-progress"><div class="progress-head"><span>PIEZAS APORTADAS</span><strong>' + total + ' / 20</strong></div><div class="progress-track"><div class="progress-fill" style="width:' + total * 5 + '%"></div></div></div>' +
      '<div class="detail-list-head"><strong>El mural de ideas</strong><span>' + total + ' de 20</span></div>' +
      '<div class="piece-list">' + (piecesHTML || '<p class="detail-description">Todavía no hay piezas. Puedes aportar la primera.</p>') + '</div>' +
      '<div class="detail-actions"><button class="btn btn-lime" id="add-piece" ' + (total >= 20 ? "disabled" : "") + '>' + (total >= 20 ? "Experimento completo" : "Aportar mi pieza ↗") + '</button><button class="btn btn-outline" id="share-piece">Compartir ↗</button></div>' +
      '<p class="detail-footnote">' + (project.visibility === "private" ? "Proyecto privado: solo aparece en el espacio de quien lo creó en esta demo." : "Proyecto público: visible en el catálogo de esta demo.") + ' Los cambios se guardan en este navegador; todavía no se sincronizan con otros usuarios.</p>';
    detailDialog.showModal();

    $("#add-piece")?.addEventListener("click", () => {
      if (total >= 20) return;
      if (project.pieces.some((piece) => piece[2] === clientId)) {
        showToast("Ya has aportado una pieza a este proyecto.");
        return;
      }
      $("#piece-error").textContent = "";
      detailDialog.close();
      pieceDialog.showModal();
    });
    $("#share-piece")?.addEventListener("click", () => shareProject(project));
  }

  $("#create-top").addEventListener("click", openCreate);
  $("#create-main").addEventListener("click", openCreate);
  $("#create-bottom").addEventListener("click", openCreate);
  $("#empty-create").addEventListener("click", openCreate);

  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.dataset.close));
  });
  document.querySelectorAll(".modal").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      filter = button.dataset.filter;
      render();
    });
  });

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open]");
    if (button) openDetail(button.dataset.open);
  });

  $("#create-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const description = String(data.get("description") || "").trim();
    const type = String(data.get("type") || "world");
    const visibility = String(data.get("visibility") || "public");
    if (title.length < 5 || description.length < 12) {
      $("#create-error").textContent = "Añade un nombre y una descripción un poco más completos.";
      return;
    }
    const project = {
      id: crypto.randomUUID ? crypto.randomUUID() : "p-" + Date.now(),
      title, description,
      type: TYPES[type] ? type : "world",
      visibility: visibility === "private" ? "private" : "public",
      owner: clientId,
      pieces: [],
      createdAt: Date.now()
    };
    projects.unshift(project);
    save();
    event.currentTarget.reset();
    createDialog.close();
    filter = project.visibility === "private" ? "mine" : "all";
    document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item.dataset.filter === filter));
    render();
    showToast(project.visibility === "private" ? "Proyecto privado creado en este navegador." : "Experimento creado. Que empiece la colaboración.");
    openDetail(project.id);
  });

  $("#piece-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const project = projects.find((item) => item.id === activeProject);
    if (!project) return;
    if (count(project) >= 20) {
      $("#piece-error").textContent = "Este experimento ya tiene sus 20 piezas.";
      return;
    }
    if (project.pieces.some((piece) => piece[2] === clientId)) {
      $("#piece-error").textContent = "Este navegador ya ha aportado una pieza.";
      return;
    }
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const text = String(data.get("piece") || "").trim();
    if (name.length < 2 || text.length < 4) {
      $("#piece-error").textContent = "Escribe un apodo y una aportación antes de enviarla.";
      return;
    }
    project.pieces.push([name, text, clientId]);
    save();
    event.currentTarget.reset();
    pieceDialog.close();
    render();
    showToast("Tu pieza ya forma parte del experimento.");
    openDetail(project.id);
  });

  render();
})();