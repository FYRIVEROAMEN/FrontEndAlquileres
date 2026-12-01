import './ReservaCard.css';

const formatoARS = (valor) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor || 0);

export default function ReservaCard({
  reserva,
  onCambiarEstadoPago,
  onEliminarReserva,
}) {
  const estado = (reserva.estado_pago || 'pendiente').toLowerCase();

  let badgeClass = 'badge-pendiente';
  if (estado.includes('pag')) badgeClass = 'badge-pagado';
  else if (estado.includes('se')) badgeClass = 'badge-senado';

  return (
    <article className="reserva-item">
      <div className="reserva-thumb" aria-hidden="true">
        🏖️
      </div>

      <div className="reserva-info">
        <div className="reserva-top-row">
          <h3 className="reserva-guest">{reserva.inquilino_nombre}</h3>
          <span className={`estado-badge ${badgeClass}`}>
            {reserva.estado_pago}
          </span>
        </div>

        <p className="reserva-dates">
          📅 {reserva.fecha_ingreso} al {reserva.fecha_egreso} •{' '}
          <strong>{reserva.noches} noches</strong>
        </p>

        <div className="reserva-meta-row">
          <span className="hermano-tag">
            👤 {reserva.hermano_responsable} • {reserva.medio_pago}
          </span>
          <span className="reserva-amount">
            {formatoARS(reserva.monto_total)}
          </span>
        </div>

        {reserva.descuento > 0 && (
          <p className="reserva-discount">
            🏷️ Descuento: -{formatoARS(reserva.descuento)}
            {reserva.motivo_descuento ? ` (${reserva.motivo_descuento})` : ''}
          </p>
        )}

        {(onCambiarEstadoPago || onEliminarReserva) && (
          <div className="reserva-quick-actions">
            {onCambiarEstadoPago && !estado.includes('pag') && (
              <button
                type="button"
                className="btn-marcar-pagado"
                onClick={() => onCambiarEstadoPago(reserva.id, 'Pagado')}
              >
                ✓ Marcar como Pagado
              </button>
            )}

            {onEliminarReserva && (
              <button
                type="button"
                className="btn-eliminar-reserva"
                onClick={() => onEliminarReserva(reserva.id)}
              >
                🗑️ Eliminar
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}