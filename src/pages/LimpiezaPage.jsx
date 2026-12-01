import { useState } from 'react';
import './LimpiezaPage.css';

export default function LimpiezaPage({
  limpiezas,
  reservas,
  onCrearLimpieza,
  onCambiarEstadoLimpieza,
}) {
  const [form, setForm] = useState({
    reserva_id: reservas[0]?.id || '',
    fecha_programada: new Date().toISOString().slice(0, 10),
    encargado: '',
    notas: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reserva_id) return;
    await onCrearLimpieza({
      reserva_id: Number(form.reserva_id),
      fecha_programada: form.fecha_programada,
      estado: 'pendiente',
      encargado: form.encargado.trim() || null,
      notas: form.notas.trim() || null,
    });
    setForm((prev) => ({ ...prev, encargado: '', notas: '' }));
  };

  return (
    <div className="limpieza-stack">
      <section className="page-card">
        <h2>🧹 Coordinación de Limpieza</h2>
        <form className="limpieza-form" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <label>
              Reserva vinculada
              <select
                value={form.reserva_id}
                onChange={(e) =>
                  setForm({ ...form, reserva_id: e.target.value })
                }
              >
                {reservas.length === 0 && (
                  <option value="">Cargá una reserva primero</option>
                )}
                {reservas.map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.id} - {r.inquilino_nombre} ({r.fecha_egreso})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Fecha programada
              <input
                type="date"
                required
                value={form.fecha_programada}
                onChange={(e) =>
                  setForm({ ...form, fecha_programada: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-row-2">
            <input
              type="text"
              placeholder="Encargado/a"
              value={form.encargado}
              onChange={(e) => setForm({ ...form, encargado: e.target.value })}
            />
            <input
              type="text"
              placeholder="Notas (ej. recambio mismo día)"
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-primary">
            Agendar limpieza
          </button>
        </form>
      </section>

      <section className="page-card">
        <h3>Agenda de limpiezas</h3>
        {limpiezas.length === 0 ? (
          <p className="empty-text">No hay limpiezas agendadas.</p>
        ) : (
          limpiezas.map((l) => (
            <div key={l.id} className="limp-row">
              <div>
                <strong>
                  {l.fecha_programada} • Reserva #{l.reserva_id}
                </strong>
                <p>
                  {l.encargado ? `Encargado: ${l.encargado}` : 'Sin asignar'}
                  {l.notas ? ` — ${l.notas}` : ''}
                </p>
              </div>
              <select
                className="limp-select"
                value={l.estado}
                onChange={(e) =>
                  onCambiarEstadoLimpieza(l.id, {
                    estado: e.target.value,
                    encargado: l.encargado,
                    notas: l.notas,
                  })
                }
              >
                <option value="pendiente">Pendiente</option>
                <option value="coordinada">Coordinada</option>
                <option value="hecha">Hecha</option>
              </select>
            </div>
          ))
        )}
      </section>
    </div>
  );
}