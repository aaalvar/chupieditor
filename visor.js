/* Visor de capturas a pantalla completa, solo en PC:
   ratón fino + hover + ventana ancha. En móvil, pulsar una
   imagen no hace nada. */
(function () {
  "use strict";
  var esPC = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 821px)");
  var imagenes = document.querySelectorAll(".captura img");
  if (!imagenes.length) return;

  var visor = null, fotoGrande = null, pie = null, cerrar = null, ultimoFoco = null;

  function crearVisor() {
    visor = document.createElement("div");
    visor.className = "visor-foto";
    visor.setAttribute("role", "dialog");
    visor.setAttribute("aria-modal", "true");
    visor.setAttribute("aria-label", "Imagen ampliada");
    visor.hidden = true;
    visor.innerHTML =
      '<figure class="visor-foto-marco">' +
      '<img class="visor-foto-img" alt="">' +
      '<figcaption class="visor-foto-pie"></figcaption>' +
      "</figure>" +
      '<button type="button" class="visor-foto-cerrar" aria-label="Cerrar imagen ampliada">✕</button>' +
      '<p class="visor-foto-ayuda">Clic o Escape para cerrar</p>';
    document.body.appendChild(visor);
    fotoGrande = visor.querySelector(".visor-foto-img");
    pie = visor.querySelector(".visor-foto-pie");
    cerrar = visor.querySelector(".visor-foto-cerrar");
    visor.addEventListener("click", cerrarVisor);
    document.addEventListener("keydown", function (e) {
      if (!visor.hidden && (e.key === "Escape" || e.key === "Esc")) cerrarVisor();
    });
  }

  function abrirVisor(img) {
    if (!visor) crearVisor();
    ultimoFoco = document.activeElement;
    fotoGrande.src = img.currentSrc || img.src;
    fotoGrande.alt = img.alt || "";
    var figura = img.closest("figure");
    var leyenda = figura ? figura.querySelector("figcaption") : null;
    pie.textContent = leyenda ? leyenda.textContent.trim() : (img.alt || "");
    pie.hidden = !pie.textContent;
    visor.hidden = false;
    document.body.classList.add("visor-abierto");
    requestAnimationFrame(function () { visor.classList.add("visible"); });
    cerrar.focus();
  }

  function cerrarVisor() {
    if (!visor || visor.hidden) return;
    visor.classList.remove("visible");
    visor.hidden = true;
    document.body.classList.remove("visor-abierto");
    fotoGrande.removeAttribute("src");
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  imagenes.forEach(function (img) {
    img.title = "Pulsa para verla grande";
    img.addEventListener("click", function () {
      if (!esPC.matches) return; /* en móvil no se abre */
      abrirVisor(img);
    });
  });

  /* Si la ventana pasa a tamaño móvil con el visor abierto, se cierra. */
  if (esPC.addEventListener) {
    esPC.addEventListener("change", function (e) { if (!e.matches) cerrarVisor(); });
  }
})();
