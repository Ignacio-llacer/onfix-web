"use client";

/**
 * Despiece del aparato.
 *
 * Tres capas apiladas en 3D —trasera, interior y frontal— que orbitan muy
 * despacio. Al elegir una reparación, la capa donde vive la pieza sube al
 * frente, el conjunto se acerca y los rectángulos de esa pieza se iluminan con
 * un halo discontinuo.
 *
 * Es un ESQUEMA, no un iPhone. Silueta genérica de smartphone: un render
 * reconocible del producto de Apple es imagen comercial suya y esta es la web
 * de un taller independiente. Además pesa unos kilobytes y no necesita
 * ninguna librería 3D.
 *
 * Todo el movimiento es CSS. Con prefers-reduced-motion, la órbita se para y
 * los cambios de capa y zoom son instantáneos: se sigue viendo qué pieza es,
 * que es lo que el componente tiene que comunicar.
 */

import { focoDe, getVista, type Capa, type Forma } from "./piezas";

const ORDEN: Record<Capa, number> = { dorso: 0, interior: 1, frente: 2 };

function Resalte({ formas }: { formas: Forma[] }) {
  if (!formas.length) return null;
  return (
    <g>
      {formas.map(([x, y, w, h, rx], i) => (
        <g key={i}>
          <rect
            x={x} y={y} width={w} height={h} rx={rx}
            fill="rgba(255,255,255,.14)" stroke="#ffffff" strokeWidth="2"
            className="despiece-entra"
          />
          <rect
            x={x} y={y} width={w} height={h} rx={rx}
            fill="none" stroke="#ffffff" strokeWidth="1.4"
            strokeDasharray="9 13" className="despiece-halo"
          />
        </g>
      ))}
    </g>
  );
}

export function Despiece({ reparacion }: { reparacion: string | null }) {
  const vista = getVista(reparacion);
  const foco = focoDe(vista);

  const capa = (nombre: Capa) => {
    const alFrente = nombre === vista.capa;
    const z = ORDEN[nombre];
    return {
      position: "absolute" as const,
      inset: 0,
      transformStyle: "preserve-3d" as const,
      // La capa señalada se adelanta y las otras se retiran y se apagan: es lo
      // que hace legible un apilado de tres siluetas del mismo tamaño.
      transform: `translateZ(${alFrente ? 46 : z * 15 - 30}px)`,
      opacity: alFrente ? 1 : 0.24,
      transition: "transform .8s cubic-bezier(.4,.02,.2,1), opacity .6s ease",
    };
  };

  return (
    <div className="despiece-marco">
      <div
        className="despiece-zoom"
        style={{
          /**
           * Acerca la vista Y lleva la pieza señalada al centro del visor.
           *
           * El desplazamiento va primero —en CSS se aplica de derecha a
           * izquierda— así que la pieza queda en el centro y luego se escala
           * todo alrededor.
           *
           * Anclar el origen en la pieza no bastaba: eso la deja donde estaba,
           * y las piezas interesantes están en los bordes. La cámara acababa
           * cortada por arriba.
           */
          transform: `scale(${vista.zoom}) translate(${50 - foco.x}%, ${50 - foco.y}%)`,
        }}
      >
        <div className="despiece-orbita">
          {/* ------------------------------------------------------- trasera */}
          <div style={capa("dorso")}>
            <svg viewBox="0 0 150 340" role="img" aria-label="Chasis y tapa trasera">
              <rect x="0" y="0" width="150" height="340" rx="26" fill="none" stroke="#5c6167" strokeWidth="1.6" />
              <rect x="4" y="4" width="142" height="332" rx="23" fill="#040404" stroke="#2a2e33" strokeWidth="1" />
              {/* módulo de cámara */}
              <rect x="18" y="16" width="66" height="66" rx="20" fill="#0d0f11" stroke="#3d4248" strokeWidth="1" />
              <circle cx="38" cy="36" r="11" fill="none" stroke="#5c6167" strokeWidth="1.4" />
              <circle cx="38" cy="36" r="5" fill="none" stroke="#3d4248" strokeWidth="1" />
              <circle cx="64" cy="62" r="11" fill="none" stroke="#5c6167" strokeWidth="1.4" />
              <circle cx="64" cy="62" r="5" fill="none" stroke="#3d4248" strokeWidth="1" />
              <circle cx="64" cy="36" r="5" fill="none" stroke="#3d4248" strokeWidth="1" />
              {/* líneas de antena */}
              <path d="M4 96h-4M146 96h4M4 268h-4M146 268h4" stroke="#3d4248" strokeWidth="1.4" />
              {/* grabado: la marca del taller, no la de nadie más */}
              <text x="75" y="252" textAnchor="middle" fill="#43484e" fontSize="15" letterSpacing="1.6" fontFamily="var(--font-display)">ONFIX</text>
              <text x="75" y="264" textAnchor="middle" fill="#33383d" fontSize="5" letterSpacing="1.1" fontFamily="var(--font-mono)">SERVICE UNIT · MAD · GRX</text>
              {vista.capa === "dorso" && <Resalte formas={vista.formas} />}
            </svg>
          </div>

          {/* ------------------------------------------------------ interior */}
          <div style={capa("interior")}>
            <svg viewBox="0 0 150 340" role="img" aria-label="Componentes internos">
              <rect x="2" y="2" width="146" height="336" rx="24" fill="rgba(8,9,10,.55)" stroke="#2a2e33" strokeWidth="1" strokeDasharray="4 7" />
              {/* cámara por dentro */}
              <rect x="18" y="16" width="66" height="66" rx="20" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              {/* batería */}
              <rect x="22" y="104" width="106" height="160" rx="10" fill="none" stroke="#4a4f55" strokeWidth="1.4" />
              <path d="M48 104v160M75 104v160M102 104v160" stroke="#2a2e33" strokeWidth="1" />
              {/* taptic */}
              <rect x="28" y="276" width="56" height="22" rx="7" fill="none" stroke="#4a4f55" strokeWidth="1.4" />
              {/* puerto de carga */}
              <rect x="52" y="304" width="46" height="20" rx="9" fill="none" stroke="#4a4f55" strokeWidth="1.4" />
              {/* rejillas */}
              <rect x="12" y="302" width="38" height="28" rx="9" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              <rect x="100" y="302" width="38" height="28" rx="9" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              {/* botones y bandeja */}
              <rect x="-2" y="84" width="10" height="30" rx="4" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              <rect x="-2" y="120" width="10" height="44" rx="4" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              <rect x="142" y="108" width="10" height="50" rx="4" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              <rect x="-2" y="194" width="16" height="34" rx="5" fill="none" stroke="#3d4248" strokeWidth="1.2" />
              {vista.capa === "interior" && <Resalte formas={vista.formas} />}
            </svg>
          </div>

          {/* ------------------------------------------------------- frontal */}
          <div style={capa("frente")}>
            <svg viewBox="0 0 150 340" role="img" aria-label="Pantalla y cara frontal">
              <rect x="0" y="0" width="150" height="340" rx="26" fill="none" stroke="#5c6167" strokeWidth="1.6" />
              <rect x="7" y="7" width="136" height="326" rx="20" fill="#040404" stroke="#2a2e33" strokeWidth="1" />
              {/* auricular */}
              <rect x="57" y="17" width="22" height="13" rx="6" fill="none" stroke="#4a4f55" strokeWidth="1.4" />
              {/* sensor frontal */}
              <rect x="78" y="15" width="17" height="17" rx="8" fill="none" stroke="#4a4f55" strokeWidth="1.4" />
              {vista.capa === "frente" && <Resalte formas={vista.formas} />}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
