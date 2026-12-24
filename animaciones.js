/* Entradas al hacer scroll para la web de Chupieditor.
   Sin librerías: IntersectionObserver y a correr.
   Si el sistema pide menos movimiento, o el navegador es antiguo,
   no se esconde nada y la web se ve como siempre. */
(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  /* Qué se anima y cómo. La captura interactiva y el lienzo del editor
     van solo con desvanecido, para no desplazar sus zonas ni controles. */
  var grupos = [
    ["main .hero, .editor-cabecera", "entrar"],
    [".hero-texto", "izquierda"],
    [".hero-explicacion", "pegar"],
    [".apartado-texto", null], /* el lado depende de si el apartado va invertido */
    [".captura", "foto"],
    [".tarjeta", "pegar"],
    [".nota", "pegar-nota"],
    [".version", "entrar"],
    [".explicacion-foto", "derecha"],
    [".foto-interactiva", "suave"],
    ["main .seccion > h2, .apartados-intro", "entrar"],
    ["ul.lista li", "izquierda"],
    [".bloque", "pegar"],
    [".lienzo-zona", "suave"],
    ["footer", "entrar"]
  ];

  var vistos = new Set();
  var elementos = [];

  grupos.forEach(function (grupo) {
    document.querySelectorAll(grupo[0]).forEach(function (el) {
      if (vistos.has(el)) return;
      vistos.add(el);

      var tipo = grupo[1];
      if (!tipo) {
        var apartado = el.closest(".apartado");
        tipo = apartado && apartado.classList.contains("invertido") ? "derecha" : "izquierda";
      }
      el.classList.add("revelar", "revelar-" + tipo);

      /* Cascada suave entre hermanos: tarjetas, puntos de lista y
         bloques del editor entran uno tras otro, sin pasarse. */
      if (el.matches(".tarjeta, ul.lista li, .bloque")) {
        var hermanos = Array.prototype.filter.call(
          el.parentElement.children,
          function (h) { return h.tagName === el.tagName; }
        );
        var indice = hermanos.indexOf(el);
        if (indice > 0) {
          el.style.setProperty("--retraso", Math.min(indice * 0.08, 0.4) + "s");
        }
      }
      if (el.matches(".apartado .captura, .hero-dos .captura")) {
        el.style.setProperty("--retraso", "0.15s");
      }
      elementos.push(el);
    });
  });

  /* Los apartados no se esconden: solo dibujan su línea de puntos. */
  var apartados = document.querySelectorAll(".apartado");

  if (!elementos.length && !apartados.length) return;

  /* A partir de aquí, el CSS puede esconder lo que aún no ha entrado. */
  document.documentElement.classList.add("animaciones-listas");

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add("visible");
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  elementos.forEach(function (el) { observador.observe(el); });
  apartados.forEach(function (el) { observador.observe(el); });

  /* Red de seguridad: si algo dentro de la pantalla se quedara sin
     revelar (scroll raro, ventana diminuta...), se muestra. Lo que está
     más abajo sigue esperando a su turno al hacer scroll. */
  window.setTimeout(function () {
    elementos.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("visible");
        observador.unobserve(el);
      }
    });
  }, 2500);
})();
