import { useEffect, useRef, useState } from "react";

// Temporada (fecha local del visitante, ambos días incluidos; se repite cada año).
const INICIO_TEMPORADA = { mes: 12, dia: 1 };
const FIN_TEMPORADA = { mes: 1, dia: 6 };

const AREA_POR_COPO = 13000;
const MIN_COPOS = 28;
const MAX_COPOS = 110;
const MAX_DPR = 2;
const PROPORCION_PUNTOS = 0.65;
const TAM_PUNTO = [5, 10];
const TAM_CRISTAL = [13, 22];
const VELOCIDAD = [30, 65]; // px por segundo
const DURACION_APARICION = 2; // segundos
const SALTO_MAXIMO = 0.05; // segundos
const COLOR_RELLENO = "#FFFFFF";
const COLOR_BORDE = "#8B5CF6";
const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

const esTemporada = (fecha) => {
  const clave = ({ mes, dia }) => mes * 100 + dia;
  const hoy = clave({ mes: fecha.getMonth() + 1, dia: fecha.getDate() });

  // La temporada cruza el cambio de año.
  return hoy >= clave(INICIO_TEMPORADA) || hoy <= clave(FIN_TEMPORADA);
};

const azar = (min, max) => min + Math.random() * (max - min);

const crearLienzo = (lado) => {
  const lienzo = document.createElement("canvas");
  lienzo.width = lado;
  lienzo.height = lado;
  return lienzo;
};

const crearPunto = () => {
  const lienzo = crearLienzo(32);
  const ctx = lienzo.getContext("2d");

  ctx.fillStyle = COLOR_RELLENO;
  ctx.strokeStyle = COLOR_BORDE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(16, 16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  return lienzo;
};

const crearCristal = () => {
  const lienzo = crearLienzo(64);
  const ctx = lienzo.getContext("2d");

  ctx.translate(32, 32);
  ctx.lineCap = "round";
  ctx.beginPath();

  for (let brazo = 0; brazo < 6; brazo += 1) {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -27);
    ctx.moveTo(-8, -24);
    ctx.lineTo(0, -16);
    ctx.lineTo(8, -24);
    ctx.rotate(Math.PI / 3);
  }

  // Trazo violeta ancho y blanco angosto encima: queda blanco con borde.
  ctx.strokeStyle = COLOR_BORDE;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = COLOR_RELLENO;
  ctx.lineWidth = 4;
  ctx.stroke();

  return lienzo;
};

const crearCopo = (ancho, alto) => {
  const esPunto = Math.random() < PROPORCION_PUNTOS;
  const tam = azar(...(esPunto ? TAM_PUNTO : TAM_CRISTAL));
  // Los copos grandes caen más rápido.
  const proporcion = (tam - TAM_PUNTO[0]) / (TAM_CRISTAL[1] - TAM_PUNTO[0]);

  return {
    esPunto,
    tam,
    x: azar(0, ancho),
    y: azar(0, alto),
    velocidad: VELOCIDAD[0] + proporcion * (VELOCIDAD[1] - VELOCIDAD[0]),
    opacidad: azar(0.6, 0.95),
    amplitud: azar(8, 22),
    frecuencia: azar(0.4, 1),
    fase: azar(0, Math.PI * 2),
    angulo: azar(0, Math.PI * 2),
    giro: esPunto ? 0 : azar(0.15, 0.5) * (Math.random() < 0.5 ? -1 : 1),
  };
};

const iniciarNevada = (canvas) => {
  const ctx = canvas.getContext("2d");
  const punto = crearPunto();
  const cristal = crearCristal();
  const copos = [];

  let ancho = 0;
  let alto = 0;
  let dpr = 1;
  let cuadro = 0;
  let ultimo = null;
  let transcurrido = 0;
  let cargada = false;

  const ajustar = () => {
    const nuevoAncho = canvas.clientWidth;
    const nuevoAlto = canvas.clientHeight;

    // Al girar o cambiar el ancho se reubican los copos existentes. Si solo
    // cambia el alto (barra del navegador móvil) no se mueven, para evitar saltos.
    if (ancho && nuevoAncho !== ancho) {
      copos.forEach((copo) => {
        copo.x *= nuevoAncho / ancho;
        copo.y *= nuevoAlto / alto;
      });
    }

    ancho = nuevoAncho;
    alto = nuevoAlto;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);

    const cantidad = Math.min(
      MAX_COPOS,
      Math.max(MIN_COPOS, Math.round((ancho * alto) / AREA_POR_COPO))
    );
    while (copos.length < cantidad) copos.push(crearCopo(ancho, alto));
    copos.length = cantidad;
  };

  const dibujar = (ahora) => {
    const delta =
      ultimo === null ? 0 : Math.min((ahora - ultimo) / 1000, SALTO_MAXIMO);
    ultimo = ahora;
    transcurrido += delta;

    const aparicion = Math.min(transcurrido / DURACION_APARICION, 1);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    copos.forEach((copo) => {
      copo.y += copo.velocidad * delta;
      copo.angulo += copo.giro * delta;

      if (copo.y - copo.tam > alto) {
        copo.y = -copo.tam;
        copo.x = azar(0, ancho);
      }

      const x =
        copo.x +
        Math.sin(transcurrido * copo.frecuencia + copo.fase) * copo.amplitud;

      ctx.globalAlpha = copo.opacidad * aparicion;
      ctx.setTransform(dpr, 0, 0, dpr, x * dpr, copo.y * dpr);
      if (!copo.esPunto) ctx.rotate(copo.angulo);
      ctx.drawImage(
        copo.esPunto ? punto : cristal,
        -copo.tam / 2,
        -copo.tam / 2,
        copo.tam,
        copo.tam
      );
    });

    cuadro = requestAnimationFrame(dibujar);
  };

  const pausar = () => {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
    ultimo = null;
  };

  const reanudar = () => {
    if (cargada && !document.hidden && !cuadro) {
      cuadro = requestAnimationFrame(dibujar);
    }
  };

  const alCambiarVisibilidad = () => {
    if (document.hidden) pausar();
    else reanudar();
  };

  const alCargar = () => {
    cargada = true;
    reanudar();
  };

  ajustar();
  const observador = new ResizeObserver(ajustar);
  observador.observe(canvas);
  document.addEventListener("visibilitychange", alCambiarVisibilidad);

  if (document.readyState === "complete") alCargar();
  else window.addEventListener("load", alCargar);

  return () => {
    pausar();
    observador.disconnect();
    document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    window.removeEventListener("load", alCargar);
  };
};

export default function Snowfall() {
  const canvasRef = useRef(null);
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    const preferencia = window.matchMedia(MOVIMIENTO_REDUCIDO);
    const evaluar = () =>
      setActiva(esTemporada(new Date()) && !preferencia.matches);

    evaluar();
    preferencia.addEventListener("change", evaluar);
    return () => preferencia.removeEventListener("change", evaluar);
  }, []);

  useEffect(() => {
    if (!activa) return undefined;
    return iniciarNevada(canvasRef.current);
  }, [activa]);

  if (!activa) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
