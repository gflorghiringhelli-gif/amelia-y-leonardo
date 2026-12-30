const STORAGE_DESEOS = "amelia_leo_deseos_v1";
const RUTAS_MUSICA = [
  "assets/musica.mp3",
  "assets/Musica.mp3",
  "musica.mp3",
  "img/musica.mp3"
];

let countdownIntervalId = null;

function leerStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function guardarStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {
    // Ignorar si el almacenamiento local no está disponible
  }
}

function resolverAudio() {
  let musica = document.getElementById("musicaInvitacion");
  if (!musica) {
    musica = document.createElement("audio");
    musica.id = "musicaInvitacion";
    musica.loop = true;
    musica.playsInline = true;
    musica.preload = "auto";
    document.body.appendChild(musica);
  }
  return musica;
}

function sincronizarBotonMusica() {
  const musica = document.getElementById("musicaInvitacion");
  const btn = document.getElementById("music-toggle");
  if (!musica || !btn) return;
  const suena = !musica.paused && !musica.ended;
  btn.classList.toggle("is-playing", suena);
  btn.innerHTML = suena
    ? '<i class="fa-solid fa-pause"></i>'
    : '<i class="fa-solid fa-music"></i>';
}

async function reproducirMusicaSegura() {
  const musica = resolverAudio();
  attachAudioFallback();
  musica.volume = 0.85;

  const sourceEl = musica.querySelector("source");
  const srcInicial = (sourceEl && sourceEl.getAttribute("src")) || musica.getAttribute("src") || "";
  const candidatos = [...new Set([srcInicial, ...RUTAS_MUSICA].filter(Boolean))];

  for (const ruta of candidatos) {
    try {
      if (musica.getAttribute("src") !== ruta) {
        musica.removeAttribute("src");
        while (musica.firstChild) musica.removeChild(musica.firstChild);
        musica.src = ruta;
        musica.load();
      }
      await musica.play();
      sincronizarBotonMusica();
      return;
    } catch (err) {
      if (err && err.name === "NotAllowedError") {
        sincronizarBotonMusica();
        mostrarToast("TOCÁ EL BOTÓN DE MÚSICA");
        return;
      }
    }
  }

  sincronizarBotonMusica();
  mostrarToast("ERROR CARGANDO MP3");
}

function attachAudioFallback() {
  const musica = resolverAudio();
  if (musica.dataset.fallbackReady === "1") return;
  musica.dataset.fallbackReady = "1";

  musica.addEventListener("error", () => {
    const code = musica.error ? musica.error.code : 0;
    console.warn("Error audio musicaInvitacion, code:", code);
    sincronizarBotonMusica();
  });

  const reintentarEnGesto = () => {
    if (!musica.paused) return;
    musica.play().then(sincronizarBotonMusica).catch(() => {});
  };

  document.addEventListener("pointerdown", reintentarEnGesto, { once: true, passive: true });
  document.addEventListener("keydown", reintentarEnGesto, { once: true });
}

function activarInvitacion() {
  const intro = document.getElementById("contenedor-principal");
  const imgSobre = document.getElementById("imgSobreEstetica");
  const capaBtn = document.getElementById("capa-boton");
  const videoSobre = document.getElementById("videoSobre");
  const seccionFinal = document.getElementById("seccion-final");
  const videoMensaje = document.getElementById("videoMensaje");
  const musicBtn = document.getElementById("music-toggle");

  if (!intro || intro.dataset.abriendo === "1") return;
  intro.dataset.abriendo = "1";

  if (imgSobre) imgSobre.style.opacity = "0";
  if (capaBtn) capaBtn.style.display = "none";
  if (videoSobre) {
    videoSobre.style.display = "block";
    videoSobre.play().catch(() => {});
  }
  if (musicBtn) musicBtn.style.display = "flex";
  reproducirMusicaSegura();

  setTimeout(() => {
    intro.style.display = "none";
    if (seccionFinal) seccionFinal.classList.remove("oculto");
    if (videoMensaje && videoMensaje.dataset.reproducido !== "1") {
      videoMensaje.dataset.reproducido = "1";
      videoMensaje.play().catch(() => {});
    }
    iniciarCirculosSaveTheDate();
    iniciarCuentaRegresiva();
    iniciarParticulasJardin();
    iniciarPaletaInteractiva();
    iniciarTiltGlass();
    activarAnimaciones();
    inicializarMuroDeseos();
    inicializarRsvp();
    sincronizarBotonMusica();
  }, 2400);
}

function iniciarTiltGlass() {
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".card-editorial, .footer-glass").forEach((card) => {
    if (card.dataset.tiltReady === "1") return;
    card.dataset.tiltReady = "1";
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 3.5).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function iniciarParticulasJardin() {
  const cont = document.getElementById("capaParticulas");
  if (!cont || cont.dataset.ready === "1") return;
  cont.dataset.ready = "1";

  const colores = ["#C5C69A", "#E8A184", "#E8C568", "#777D43"];
  for (let i = 0; i < 12; i++) {
    const p = document.createElement("span");
    p.className = "petalo";
    const size = 8 + Math.random() * 9;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colores[i % colores.length];
    p.style.animationDuration = `${10 + Math.random() * 9}s`;
    p.style.animationDelay = `${Math.random() * 8}s`;
    cont.appendChild(p);
  }
}

function iniciarCuentaRegresiva() {
  const elDias = document.getElementById("cdDias");
  const elHoras = document.getElementById("cdHoras");
  const elMin = document.getElementById("cdMin");
  const elSeg = document.getElementById("cdSeg");
  if (!elDias || !elHoras || !elMin || !elSeg) return;

  if (countdownIntervalId) clearInterval(countdownIntervalId);
  const target = new Date("February 6, 2027 17:30:00").getTime();
  const actualizar = () => {
    const diff = Math.max(0, target - Date.now());
    elDias.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
    elHoras.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    elMin.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    elSeg.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  };
  actualizar();
  countdownIntervalId = setInterval(actualizar, 1000);
}

function iniciarPaletaInteractiva() {
  const buttons = document.querySelectorAll(".swatch-btn");
  const info = document.getElementById("swatchInfo");
  if (!buttons.length || !info) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const nombre = btn.dataset.nombre || "";
      const tip = btn.dataset.tip || "";
      info.innerHTML = `<strong>${escapeHtml(nombre)}</strong><span>${escapeHtml(tip)}</span>`;
    });
  });
}

function iniciarCirculosSaveTheDate() {
  const canvases = Array.from(document.querySelectorAll("canvas[data-std-scratch]"));
  const revealBox = document.getElementById("stdRevealBox");
  const stdSub = document.getElementById("stdSub");
  let descubiertos = 0;

  const marcarDescubierto = (canvas) => {
    if (canvas.dataset.done === "1") return;
    canvas.dataset.done = "1";
    canvas.classList.add("cleared");
    descubiertos += 1;

    if (descubiertos >= canvases.length) {
      if (revealBox) revealBox.classList.add("is-open");
      if (stdSub) stdSub.textContent = "¡Fecha descubierta! Te esperamos.";
      mostrarToast("¡FECHA DESCUBIERTA!");
    }
  };

  canvases.forEach((canvas) => {
    if (canvas.dataset.ready === "1") return;
    canvas.dataset.ready = "1";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#777D43";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "600 13px Montserrat, sans-serif";
    ctx.fillText(canvas.dataset.labelTop || "TOCAR", canvas.width / 2, canvas.height / 2 - 2);
    ctx.font = "400 10px Montserrat, sans-serif";
    ctx.fillText(canvas.dataset.labelSub || "FECHA", canvas.width / 2, canvas.height / 2 + 16);

    canvas.addEventListener("click", () => marcarDescubierto(canvas));
  });
}

function inicializarMuroDeseos() {
  const form = document.getElementById("formDeseo");
  const lista = document.getElementById("listaDeseos");
  if (!form || !lista || form.dataset.ready === "1") return;
  form.dataset.ready = "1";

  const pintar = () => {
    lista.innerHTML = "";
    leerStorage(STORAGE_DESEOS).forEach((d) => {
      const card = document.createElement("div");
      card.className = "deseo-card";
      card.innerHTML = `<strong>${escapeHtml(String(d.autor || ""))}</strong><p>${escapeHtml(String(d.texto || ""))}</p>`;
      lista.appendChild(card);
    });
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const autor = (document.getElementById("deseoAutor")?.value || "").trim();
    const texto = (document.getElementById("deseoTexto")?.value || "").trim();
    if (!autor || !texto) return;

    const actual = leerStorage(STORAGE_DESEOS);
    actual.unshift({ autor, texto });
    guardarStorage(STORAGE_DESEOS, actual.slice(0, 30));
    pintar();
    form.reset();
    mostrarToast("¡DESEO PUBLICADO!");
  });

  pintar();
}

function inicializarRsvp() {
  const form = document.getElementById("formRsvp");
  if (!form || form.dataset.ready === "1") return;
  form.dataset.ready = "1";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = (document.getElementById("rsvpNombre")?.value || "").trim();
    const asiste = document.getElementById("rsvpAsiste")?.value || "";
    const invitados = document.getElementById("rsvpInvitados")?.value || "1";
    const nota = (document.getElementById("rsvpNota")?.value || "").trim();
    if (!nombre) return;

    const mensaje = `¡Hola! Soy ${nombre}. Asistencia: ${asiste}. Personas: ${invitados}.${nota ? " Nota: " + nota : ""}`;
    const url = `https://wa.me/595981228720?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank", "noopener");
    mostrarToast("ABRIENDO WHATSAPP...");
    form.reset();
  });
}

function toggleMusic() {
  const musica = resolverAudio();
  attachAudioFallback();
  if (musica.paused) {
    reproducirMusicaSegura();
  } else {
    musica.pause();
    sincronizarBotonMusica();
  }
}

function copiarAlias(texto) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).catch(() => {});
  }
  mostrarToast("¡ALIAS COPIADO!");
}

function mostrarToast(mensaje) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = mensaje;
  toast.classList.add("show");
  clearTimeout(mostrarToast._timer);
  mostrarToast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => {
    switch (m) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return m;
    }
  });
}

function activarAnimaciones() {
  const items = document.querySelectorAll(".anim-item");
  if (!items.length) return;

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => {
      obs.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) el.classList.add("visible");
    });
  } else {
    items.forEach((el) => el.classList.add("visible"));
  }
}

window.addEventListener("scroll", () => {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
}, { passive: true });

document.addEventListener("DOMContentLoaded", () => {
  const musica = resolverAudio();
  musica.addEventListener("play", sincronizarBotonMusica);
  musica.addEventListener("pause", sincronizarBotonMusica);
  attachAudioFallback();

  const intro = document.getElementById("contenedor-principal");
  if (intro) {
    intro.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activarInvitacion();
      }
    });
  }
});