import { useState } from 'react';
import './CalendarioOcupacion.css';

const DIAS_SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

const MESES_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function diffNoches(inicio, fin) {
  if (!inicio || !fin) return 0;
  const d1 = new Date(`${inicio}T00:00:00`);
  const d2 = new Date(`${fin}T00:00:00`);
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

function moverMes(mesStrActual, deltaMeses) {
  const [anioStr, mesStr] = (mesStrActual || '2026-11').split('-');
  const anioBase = Number(anioStr) || 2026;
  const mesBase = (Number(mesStr) || 11) - 1;
  const fecha = new Date(anioBase, mesBase + deltaMeses, 1);
  return `${fecha.getFullYear()}-${pad2(fecha.getMonth() + 1)}`;
}

export default function CalendarioOcupacion({
  mesSeleccionado,
  onCambiarMes,
  reservas,
  limpiezas,
  onReservarRango,
}) {
  const [modoRango, setModoRango] = useState(true);
  const [rangoInicio, setRangoInicio] = useState('');
  const [rangoFin, setRangoFin] = useState('');
  const [diaInspeccionado, setDiaInspeccionado] = useState(null);

  const [anioStr, mesStr] = (mesSeleccionado || '2026-11').split('-');
  const anio = Number(anioStr) || 2026;
  const mesIndex = (Number(mesStr) || 11) - 1;
  const etiquetaMes = `${MESES_ES[mesIndex] || 'mes'} de ${anio}`;

  const primerDiaSemana = (new Date(anio, mesIndex, 1).getDay() + 6) % 7;
  const totalDiasMes = new Date(anio, mesIndex + 1, 0).getDate();

  const celdas = [];
  for (let i = 0; i < primerDiaSemana; i += 1) {
    celdas.push(null);
  }
  for (let dia = 1; dia <= totalDiasMes; dia += 1) {
    celdas.push(`${anio}-${pad2(mesIndex + 1)}-${pad2(dia)}`);
  }

  const reservasDelDia = (fechaStr) =>
    reservas.filter(
      (r) => fechaStr >= r.fecha_ingreso && fechaStr < r.fecha_egreso
    );

  const limpiezasDelDia = (fechaStr) =>
    limpiezas.filter((l) => l.fecha_programada === fechaStr);

  const handleCambiarMes = (delta) => {
    if (!onCambiarMes) return;
    onCambiarMes(moverMes(mesSeleccionado, delta));
  };

  const handleClickDia = (fechaStr) => {
    setDiaInspeccionado(fechaStr);

    if (!modoRango) return;

    if (!rangoInicio || (rangoInicio && rangoFin)) {
      setRangoInicio(fechaStr);
      setRangoFin('');
      return;
    }

    if (fechaStr <= rangoInicio) {
      setRangoInicio(fechaStr);
      setRangoFin('');
    } else {
      setRangoFin(fechaStr);
    }
  };

  const limpiarRango = () => {
    setRangoInicio('');
    setRangoFin('');
  };

  const noches = diffNoches(rangoInicio, rangoFin);
  const estimado = noches * 70000;

  return (
    <section className="cal-card">
      <div className="cal-header">
        <div>
          <h3>🗓️ Calendario de Ocupación</h3>
          <p className="cal-hint">
            {modoRango
              ? 'Tocá día de entrada y luego día de salida • Check-in 14:00 / Check-out 10:00'
              : 'Tocá un día para ver su detalle • Check-in 14:00 / Check-out 10:00'}
          </p>
        </div>

        <div className="cal-header-controls">
          <div className="cal-month-nav" aria-label="Cambiar mes">
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => handleCambiarMes(-1)}
              title="Mes anterior"
              aria-label="Mes anterior"
            >
              ‹
            </button>
            <span className="cal-month-label">{etiquetaMes}</span>
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => handleCambiarMes(1)}
              title="Mes siguiente"
              aria-label="Mes siguiente"
            >
              ›
            </button>
          </div>

          <button
            type="button"
            className={`cal-modo-btn ${modoRango ? 'activo' : ''}`}
            onClick={() => setModoRango((prev) => !prev)}
          >
            {modoRango ? '✓ Modo rango' : 'Elegir rango'}
          </button>
        </div>
      </div>

      {modoRango && (rangoInicio || rangoFin) && (
        <div className="cal-rango-bar">
          <div className="cal-rango-info">
            <span>
              Ingreso (14:00): <strong>{rangoInicio || '—'}</strong> → Egreso
              (10:00): <strong>{rangoFin || 'elegí salida'}</strong>
            </span>
            {noches > 0 && (
              <small>
                {noches} {noches === 1 ? 'noche' : 'noches'} • Ref: $
                {estimado.toLocaleString('es-AR')}
              </small>
            )}
          </div>

          <div className="cal-rango-actions">
            <button
              type="button"
              className="cal-limpiar-btn"
              onClick={limpiarRango}
            >
              Limpiar
            </button>
            {rangoInicio && rangoFin && noches > 0 && (
              <button
                type="button"
                className="cal-reservar-btn"
                onClick={() =>
                  onReservarRango && onReservarRango(rangoInicio, rangoFin)
                }
              >
                Reservar rango →
              </button>
            )}
          </div>
        </div>
      )}

      <div className="cal-weekdays">
        {DIAS_SEMANA.map((d) => (
          <span key={d} className="cal-weekday">
            {d}
          </span>
        ))}
      </div>

      <div className="cal-grid">
        {celdas.map((fechaStr, idx) => {
          if (!fechaStr) {
            return <div key={`empty-${idx}`} className="cal-cell empty" />;
          }

          const diaNum = Number(fechaStr.slice(-2));
          const ocupadas = reservasDelDia(fechaStr);
          const tieneLimpieza = limpiezasDelDia(fechaStr).length > 0;
          const esInicio = fechaStr === rangoInicio;
          const esFin = fechaStr === rangoFin;
          const enRango =
            rangoInicio &&
            rangoFin &&
            fechaStr > rangoInicio &&
            fechaStr < rangoFin;

          const clases = ['cal-cell'];
          if (ocupadas.length > 0) clases.push('ocupado');
          if (enRango) clases.push('en-rango');
          if (esInicio || esFin) clases.push('extremo-rango');
          if (diaInspeccionado === fechaStr) clases.push('seleccionado');

          return (
            <button
              key={fechaStr}
              type="button"
              className={clases.join(' ')}
              onClick={() => handleClickDia(fechaStr)}
            >
              <span>{diaNum}</span>
              {tieneLimpieza && <span className="cal-dot-limpieza" />}
            </button>
          );
        })}
      </div>

      <div className="cal-legend">
        <span>
          <i className="dot ocupado" /> Reservado
        </span>
        <span>
          <i className="dot rango" /> Rango elegido
        </span>
        <span>
          <i className="dot limpieza" /> Limpieza
        </span>
      </div>

      {diaInspeccionado && (
        <div className="cal-detalle">
          <strong>Detalle del {diaInspeccionado}</strong>
          {reservasDelDia(diaInspeccionado).length === 0 ? (
            <p>
              Día disponible (Ref. $70.000/noche • Check-in 14:00 / Check-out
              10:00).
            </p>
          ) : (
            reservasDelDia(diaInspeccionado).map((r) => (
              <p key={r.id}>
                Ocupada por <strong>{r.inquilino_nombre}</strong> ({r.estado_pago})
              </p>
            ))
          )}
        </div>
      )}
    </section>
  );
}