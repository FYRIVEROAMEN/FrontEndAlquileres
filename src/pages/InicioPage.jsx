import KpiRow from '../components/KpiRow';
import CalendarioOcupacion from '../components/CalendarioOcupacion';
import ReservaCard from '../components/ReservaCard';
import AlertaLimpieza from '../components/AlertaLimpieza';
import './InicioPage.css';

export default function InicioPage({
  mesSeleccionado,
  onCambiarMes,
  reservas,
  movimientos,
  limpiezas,
  onCambiarVista,
  onCambiarEstadoPago,
  onReservarRango,
})  {
  const reservasDelMes = reservas.filter((r) =>
    r.fecha_ingreso.startsWith(mesSeleccionado)
  );

  const nochesReservadas = reservasDelMes.reduce(
    (acc, r) => acc + (Number(r.noches) || 0),
    0
  );

  const movimientosDelMes = movimientos.filter((m) =>
    m.fecha.startsWith(mesSeleccionado)
  );

  const ingresosMov = movimientosDelMes
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

  // Si todavía no cargaron movimientos en caja, toma como referencia lo facturado en reservas del mes
  const ingresosMes =
    ingresosMov > 0
      ? ingresosMov
      : reservasDelMes.reduce((acc, r) => acc + (Number(r.monto_total) || 0), 0);

  const gastosMes = movimientosDelMes
    .filter((m) => m.tipo === 'egreso')
    .reduce((acc, m) => acc + (Number(m.monto) || 0), 0);

  const balanceNeto = ingresosMes - gastosMes;

  const limpiezasPendientes = limpiezas.filter(
    (l) => l.estado !== 'hecha'
  );

  return (
    <div className="inicio-layout">
      <KpiRow
        nochesReservadas={nochesReservadas}
        ingresosMes={ingresosMes}
        gastosMes={gastosMes}
        balanceNeto={balanceNeto}
      />

      <AlertaLimpieza
        limpiezasPendientes={limpiezasPendientes}
        onIrALimpieza={() => onCambiarVista('limpieza')}
      />

      <div className="inicio-desktop-grid">
        <CalendarioOcupacion
  mesSeleccionado={mesSeleccionado}
  onCambiarMes={onCambiarMes}
  reservas={reservas}
  limpiezas={limpiezas}
  onReservarRango={onReservarRango}
/>

        <section className="proximas-card">
          <div className="proximas-header" >
            <h2>🛏️ Próximas Reservas</h2>
            <button
              type="button"
              className="link-ver-todas"
              onClick={() => onCambiarVista('reservas')}
            >
              Ver todas →
            </button>
          </div>

          {reservas.length === 0 ? (
            <p className="empty-text">
              Todavía no hay reservas cargadas. Tocá &ldquo;+ Nueva reserva&rdquo; para empezar.
            </p>
          ) : (
            reservas.slice(0, 4).map((reserva) => (
              <ReservaCard
                key={reserva.id}
                reserva={reserva}
                onCambiarEstadoPago={onCambiarEstadoPago}
              />
            ))
          )}
        </section>
      </div>
    </div>
  );
}