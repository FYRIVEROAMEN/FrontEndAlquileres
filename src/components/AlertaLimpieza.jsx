import './AlertaLimpieza.css';

export default function AlertaLimpieza({ limpiezasPendientes = [], onIrALimpieza }) {
  if (limpiezasPendientes.length === 0) return null;

  const proxima = limpiezasPendientes[0];

  return (
    <section className="alerta-limpieza" role="region" aria-label="Alerta de limpieza">
      <div className="alerta-left">
        <div className="alerta-icon">🧹</div>
        <div>
          <strong className="alerta-title">
            {limpiezasPendientes.length}{' '}
            {limpiezasPendientes.length === 1
              ? 'tarea pendiente de limpieza'
              : 'tareas pendientes de limpieza'}
          </strong>
          <p className="alerta-sub">
            Fecha {proxima.fecha_programada} •{' '}
            {proxima.encargado ? `Encargado: ${proxima.encargado}` : 'Coordinar servicio'}
          </p>
        </div>
      </div>

      <button type="button" className="btn-alerta" onClick={onIrALimpieza}>
        Ver detalles →
      </button>
    </section>
  );
}