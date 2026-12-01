import { useState } from 'react';
import './CajaPage.css';

const formatoARS = (valor) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor || 0);

export default function CajaPage({
  movimientos = [],
  reservas = [],
  onCrearMovimiento,
  onEliminarMovimiento,
}) {
  const [form, setForm] = useState({
    tipo: 'ingreso',
    monto: '',
    medio_pago: 'Transferencia',
    fecha: new Date().toISOString().slice(0, 10),
    concepto: '',
    reserva_id: '',
  });

  const ingresos = movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto || 0), 0);

  const egresos = movimientos
    .filter((m) => m.tipo === 'egreso')
    .reduce((acc, m) => acc + Number(m.monto || 0), 0);

  const nombreReservaPorId = (id) => {
    if (!id) return null;
    const encontrada = reservas.find((r) => String(r.id) === String(id));
    return encontrada ? encontrada.inquilino_nombre : null;
  };

  const handleSeleccionReserva = (e) => {
    const nuevaId = e.target.value;
    const cliente = nombreReservaPorId(nuevaId);
    setForm((prev) => ({
      ...prev,
      reserva_id: nuevaId,
      concepto:
        cliente && !prev.concepto.trim()
          ? `Pago / Seña - ${cliente}`
          : prev.concepto,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Number(form.monto) || !form.concepto.trim()) return;
    await onCrearMovimiento({
      tipo: form.tipo,
      monto: Number(form.monto),
      medio_pago: form.medio_pago,
      fecha: form.fecha,
      concepto: form.concepto.trim(),
      reserva_id: form.reserva_id ? Number(form.reserva_id) : null,
    });
    setForm((prev) => ({ ...prev, monto: '', concepto: '', reserva_id: '' }));
  };

  return (
    <div className="caja-stack">
      <section className="page-card">
        <h2>💰 Caja • Ingresos y Egresos</h2>
        <div className="caja-summary">
          <div className="caja-box ingreso">
            <span>Ingresos</span>
            <strong>{formatoARS(ingresos)}</strong>
          </div>
          <div className="caja-box egreso">
            <span>Egresos</span>
            <strong>{formatoARS(egresos)}</strong>
          </div>
          <div className="caja-box saldo">
            <span>Saldo</span>
            <strong>{formatoARS(ingresos - egresos)}</strong>
          </div>
        </div>

        <form className="caja-form" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value })}
            >
              <option value="ingreso">Ingreso (+)</option>
              <option value="egreso">Egreso (-)</option>
            </select>

            <input
              type="number"
              placeholder="Monto en $"
              min="1"
              required
              value={form.monto}
              onChange={(e) => setForm({ ...form, monto: e.target.value })}
            />
          </div>

          <div className="form-row-2">
            <select
              value={form.medio_pago}
              onChange={(e) =>
                setForm({ ...form, medio_pago: e.target.value })
              }
            >
              <option value="Transferencia">Transferencia</option>
              <option value="Efectivo">Efectivo</option>
            </select>

            <input
              type="date"
              required
              value={form.fecha}
              onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            />
          </div>

          <select
            value={form.reserva_id}
            onChange={handleSeleccionReserva}
          >
            <option value="">Asignar a cliente / reserva (opcional)</option>
            {reservas.map((r) => (
              <option key={r.id} value={r.id}>
                {r.inquilino_nombre} ({r.fecha_ingreso} al {r.fecha_egreso} • {r.estado_pago})
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Concepto (ej. Seña alquiler, lavandina, plomero)"
            required
            value={form.concepto}
            onChange={(e) => setForm({ ...form, concepto: e.target.value })}
          />

          <button type="submit" className="btn-primary">
            Registrar movimiento
          </button>
        </form>
      </section>

      <section className="page-card">
        <h3>Historial de movimientos</h3>
        {movimientos.length === 0 ? (
          <p className="empty-text">Todavía no hay movimientos registrados.</p>
        ) : (
          movimientos.map((m) => {
            const cliente = nombreReservaPorId(m.reserva_id);
            return (
              <div key={m.id} className="mov-row">
                <div>
                  <strong>{m.concepto}</strong>
                  <small>
                    {m.fecha} • {m.medio_pago}
                    {cliente ? ` • Cliente: ${cliente}` : ''}
                  </small>
                </div>
                <div className="mov-right">
                  <span
                    className={`mov-monto ${
                      m.tipo === 'ingreso' ? 'es-ingreso' : 'es-egreso'
                    }`}
                  >
                    {m.tipo === 'ingreso' ? '+' : '-'}
                    {formatoARS(m.monto)}
                  </span>
                  {onEliminarMovimiento && (
                    <button
                      type="button"
                      className="btn-borrar-mov"
                      title="Eliminar movimiento"
                      onClick={() => onEliminarMovimiento(m.id)}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}