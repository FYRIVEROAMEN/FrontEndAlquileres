import { useState } from 'react';
import ReservaCard from '../components/ReservaCard';
import './ReservasPage.css';

export default function ReservasPage({
  reservas,
  onAbrirNuevaReserva,
  onCambiarEstadoPago,
  onEliminarReserva,
}) {
  const [filtroHermano, setFiltroHermano] = useState('Todos');

  const hermanosUnicos = [
    'Todos',
    ...Array.from(
      new Set(reservas.map((r) => r.hermano_responsable).filter(Boolean))
    ),
  ];

  const filtradas =
    filtroHermano === 'Todos'
      ? reservas
      : reservas.filter((r) => r.hermano_responsable === filtroHermano);

  return (
    <section className="page-card">
      <div className="page-header-row">
        <div>
          <h2>📅 Reservas</h2>
          <p className="page-subtitle">
            {filtradas.length} {filtradas.length === 1 ? 'estadía' : 'estadías'}
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={onAbrirNuevaReserva}
        >
          + Nueva reserva
        </button>
      </div>

      <div className="filter-pills">
        {hermanosUnicos.map((h) => (
          <button
            key={h}
            type="button"
            className={`pill-btn ${filtroHermano === h ? 'active' : ''}`}
            onClick={() => setFiltroHermano(h)}
          >
            {h}
          </button>
        ))}
      </div>

      {filtradas.length === 0 ? (
        <p className="empty-text">No hay reservas para este filtro.</p>
      ) : (
        filtradas.map((r) => (
          <ReservaCard
            key={r.id}
            reserva={r}
            onCambiarEstadoPago={onCambiarEstadoPago}
            onEliminarReserva={onEliminarReserva}
          />
        ))
      )}
    </section>
  );
}