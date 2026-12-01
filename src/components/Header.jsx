import './Header.css';

export default function Header({ onAbrirNuevaReserva }) {
  return (
    <header className="app-header">
      <div className="app-header-left">
        <h1>Casa Mar del Tuyú</h1>
        <p className="app-subtitle">
          Gestión de Alquileres • Ref. $70.000/día • Check-in 14:00 / Check-out 10:00
        </p>
      </div>

      <button
        type="button"
        className="btn-primary header-btn-reserva"
        onClick={onAbrirNuevaReserva}
      >
        + Nueva reserva
      </button>
    </header>
  );
}