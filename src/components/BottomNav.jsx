import './BottomNav.css';

const ITEMS = [
  { id: 'inicio', label: 'Inicio', icon: '🏠' },
  { id: 'reservas', label: 'Reservas', icon: '📅' },
  { id: 'caja', label: 'Caja', icon: '💰' },
  { id: 'limpieza', label: 'Limpieza', icon: '🧹' },
];

export default function BottomNav({ vistaActiva, onCambiarVista }) {
  return (
    <nav className="app-nav" aria-label="Navegación principal">
      <div className="nav-desktop-brand">
        <span>🌊 Mar del Tuyú</span>
        <small>7 Hermanos • Admin</small>
      </div>
      <div className="nav-items">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${vistaActiva === item.id ? 'active' : ''}`}
            onClick={() => onCambiarVista(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}