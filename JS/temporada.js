// =========================================================
// Efectos de temporada · Lavandería Spring
//   24 y 25 de diciembre  -> cae nieve
//   31 de diciembre y 1 de enero -> fuegos artificiales
//
// Para probarlos cualquier día, agrega al final del enlace:
//   ?efecto=nieve   o   ?efecto=fuegos
// =========================================================

(function () {
  // Respeta a quien tiene activado "reducir movimiento" en su teléfono o computadora
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Fecha de hoy en Guatemala, sin importar dónde esté el visitante
  const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Guatemala' }));
  const mes = hoy.getMonth() + 1; // 1 = enero, 12 = diciembre
  const dia = hoy.getDate();

  let efecto = null;
  if (mes === 12 && (dia === 24 || dia === 25)) efecto = 'nieve';
  if ((mes === 12 && dia === 31) || (mes === 1 && dia === 1)) efecto = 'fuegos';

  // Modo prueba: ?efecto=nieve o ?efecto=fuegos
  const prueba = new URLSearchParams(location.search).get('efecto');
  if (prueba === 'nieve' || prueba === 'fuegos') efecto = prueba;

  if (!efecto) return;

  // ---------- Lienzo que cubre la pantalla sin estorbar los clics ----------
  const lienzo = document.createElement('canvas');
  lienzo.setAttribute('aria-hidden', 'true');
  lienzo.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60;';
  document.body.appendChild(lienzo);
  const ctx = lienzo.getContext('2d');

  let ancho = 0, alto = 0, escala = 1;
  function ajustar() {
    escala = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth;
    alto = window.innerHeight;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
  }
  ajustar();
  window.addEventListener('resize', ajustar);

  const azar = (min, max) => min + Math.random() * (max - min);

  // ======================= NIEVE =======================
  function nieve() {
    // Menos copos en celular para que no pese
    const cantidad = Math.round(Math.min(110, Math.max(40, ancho / 12)));
    const copos = [];
    for (let i = 0; i < cantidad; i++) copos.push(nuevoCopo(true));

    function nuevoCopo(alInicio) {
      return {
        x: azar(0, ancho),
        y: alInicio ? azar(-alto, alto) : azar(-40, -10),
        r: azar(3, 7),
        vel: azar(0.4, 1.3),
        vaiven: azar(0, Math.PI * 2),
        giro: azar(0.005, 0.02),
        alfa: azar(0.55, 0.95)
      };
    }

    function cuadro() {
      ctx.clearRect(0, 0, ancho, alto);
      for (let i = 0; i < copos.length; i++) {
        const c = copos[i];
        c.y += c.vel;
        c.vaiven += c.giro;
        c.x += Math.sin(c.vaiven) * 0.6;
        if (c.y > alto + 10 || c.x < -20 || c.x > ancho + 20) copos[i] = nuevoCopo(false);

        // Copo suave color celeste muy claro, para que se vea
        // tanto en el fondo claro como sobre las fotos
        const halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        halo.addColorStop(0, `rgba(196,222,246,${c.alfa})`);
        halo.addColorStop(0.55, `rgba(178,210,240,${c.alfa * 0.8})`);
        halo.addColorStop(1, 'rgba(178,210,240,0)');
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();
      }
      pedirCuadro(cuadro);
    }
    pedirCuadro(cuadro);
  }

  // ================== FUEGOS ARTIFICIALES ==================
  function fuegos() {
    // Colores del logo + dorado y blanco
    const colores = ['#E2312D', '#1D3FAF', '#29A8E0', '#F2B632', '#FF6FA8', '#3DB57B'];
    const cohetes = [];
    const chispas = [];
    const duracion = 20000;            // 20 segundos de show al abrir la página
    const inicio = performance.now();
    let siguiente = 0;

    function lanzar() {
      cohetes.push({
        x: azar(ancho * 0.15, ancho * 0.85),
        y: alto + 10,
        vy: -azar(9, 13) * Math.min(1, alto / 800 + 0.35),
        meta: azar(alto * 0.15, alto * 0.45),
        color: colores[Math.floor(Math.random() * colores.length)]
      });
    }

    function explotar(x, y, color) {
      const n = Math.round(azar(70, 110));
      const fuerza = azar(4, 6.5);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + azar(-0.05, 0.05);
        const v = fuerza * azar(0.55, 1);
        chispas.push({
          x, y,
          vx: Math.cos(ang) * v,
          vy: Math.sin(ang) * v,
          vida: 1,
          baja: azar(0.009, 0.014),
          color: Math.random() < 0.15 ? '#FFFFFF' : color,
          r: azar(2.2, 3.6)
        });
      }
    }

    function cuadro(t) {
      const pasado = t - inicio;
      ctx.clearRect(0, 0, ancho, alto);

      // Lanza cohetes mientras dure el show
      if (pasado < duracion && t > siguiente) {
        lanzar();
        if (Math.random() < 0.35) lanzar();
        siguiente = t + azar(450, 1100);
      }

      // Cohetes subiendo
      for (let i = cohetes.length - 1; i >= 0; i--) {
        const c = cohetes[i];
        c.y += c.vy;
        c.vy *= 0.985;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x, c.y + 14);
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.8;
        ctx.stroke();
        if (c.y <= c.meta || c.vy > -1.5) {
          explotar(c.x, c.y, c.color);
          cohetes.splice(i, 1);
        }
      }

      // Chispas cayendo
      for (let i = chispas.length - 1; i >= 0; i--) {
        const s = chispas[i];
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 + 0.06; // gravedad
        s.x += s.vx;
        s.y += s.vy;
        s.vida -= s.baja;
        if (s.vida <= 0) { chispas.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.vida);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.6 + s.vida * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Al terminar el show y apagarse las chispas, se quita el lienzo
      if (pasado >= duracion && !cohetes.length && !chispas.length) {
        lienzo.remove();
        return;
      }
      pedirCuadro(cuadro);
    }
    pedirCuadro(cuadro);
  }

  // Pausa la animación cuando la pestaña no está visible (ahorra batería)
  function pedirCuadro(fn) {
    if (document.hidden) {
      document.addEventListener('visibilitychange', function volver() {
        if (!document.hidden) {
          document.removeEventListener('visibilitychange', volver);
          requestAnimationFrame(fn);
        }
      });
    } else {
      requestAnimationFrame(fn);
    }
  }

  if (efecto === 'nieve') nieve();
  else fuegos();
})();
