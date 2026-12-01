import { useEffect, useState } from 'react';
import './ModalNuevaReserva.css';

const formatoARS = (valor) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor || 0);

function calcularNoches(inicio, fin) {
  if (!inicio || !fin) return 0;
  const d1 = new Date(`${inicio}T00:00:00`);
  const d2 = new Date(`${fin}T00:00:00`);
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export default function ModalNuevaReserva({
  rangoInicial,
  onClose,
  onCrearReserva,
}) {
  const [form, setForm] = useState({
    inquilino_nombre: '',
    fecha_ingreso: rangoInicial?.fecha_ingreso || '2026-12-01',
    fecha_egreso: rangoInicial?.fecha_egreso || '2026-12-05',
    tarifa_diaria: 70000,
    descuento: 0,
    motivo_descuento: '',
    medio_pago: 'Transferencia',
    estado_pago: 'Señado',
    monto_abonado: 0,
    hermano_responsable: 'Yamil',
  });

  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (rangoInicial?.fecha_ingreso && rangoInicial?.fecha_egreso) {
      setForm((prev) => ({
        ...prev,
        fecha_ingreso: rangoInicial.fecha_ingreso,
        fecha_egreso: rangoInicial.fecha_egreso,
      }));
    }
  }, [rangoInicial]);

  const noches = calcularNoches(form.fecha_ingreso, form.fecha_egreso);
  const subtotal = noches * Number(form.tarifa_diaria || 0);
  const totalReserva = Math.max(0, subtotal - Number(form.descuento || 0));

  const abonadoEfectivo =
    form.estado_pago === 'Pagado'
      ? totalReserva
      : form.estado_pago === 'Pendiente'
      ? 0
      : Math.min(totalReserva, Math.max(0, Number(form.monto_abonado || 0)));

  const saldoPendiente = Math.max(0, totalReserva - abonadoEfectivo);

  const handleEstadoPagoChange = (nuevoEstado) => {
    setForm((prev) => ({
      ...prev,
      estado_pago: nuevoEstado,
      monto_abonado:
        nuevoEstado === 'Pagado'
          ? totalReserva
          : nuevoEstado === 'Pendiente'
          ? 0
          : prev.monto_abonado,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.inquilino_nombre.trim() || noches <= 0) return;

    setGuardando(true);
    try {
      await onCrearReserva({
        inquilino_nombre: form.inquilino_nombre.trim(),
        fecha_ingreso: form.fecha_ingreso,
        fecha_egreso: form.fecha_egreso,
        noches,
        tarifa_diaria: Number(form.tarifa_diaria || 0),
        descuento: Number(form.descuento || 0),
        motivo_descuento: form.motivo_descuento.trim(),
        medio_pago: form.medio_pago,
        estado_pago: form.estado_pago,
        monto_total: totalReserva,
        monto_abonado: abonadoEfectivo,
        saldo_pendiente: saldoPendiente,
        hermano_responsable: form.hermano_responsable,
      });
      onClose();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>+ Nueva Reserva</h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Inquilino / Huésped
            <input
              type="text"
              placeholder="Ej. Juan Pérez"
              required
              value={form.inquilino_nombre}
              onChange={(e) =>
                setForm({ ...form, inquilino_nombre: e.target.value })
              }
            />
          </label>

          <div className="form-row-2">
            <label>
              Ingreso (14:00)
              <input
                type="date"
                required
                value={form.fecha_ingreso}
                onChange={(e) =>
                  setForm({ ...form, fecha_ingreso: e.target.value })
                }
              />
            </label>

            <label>
              Egreso (10:00)
              <input
                type="date"
                required
                value={form.fecha_egreso}
                onChange={(e) =>
                  setForm({ ...form, fecha_egreso: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-row-2">
            <label>
              Tarifa diaria ($ ARS)
              <input
                type="number"
                min="0"
                step="1000"
                value={form.tarifa_diaria}
                onChange={(e) =>
                  setForm({ ...form, tarifa_diaria: e.target.value })
                }
              />
            </label>

            <label>
              Descuento ($ ARS)
              <input
                type="number"
                min="0"
                step="1000"
                value={form.descuento}
                onChange={(e) =>
                  setForm({ ...form, descuento: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-row-2">
            <label>
              Medio de pago
              <select
                value={form.medio_pago}
                onChange={(e) =>
                  setForm({ ...form, medio_pago: e.target.value })
                }
              >
                <option value="Transferencia">Transferencia</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Mixto">Mixto</option>
              </select>
            </label>

            <label>
              Estado de pago
              <select
                value={form.estado_pago}
                onChange={(e) => handleEstadoPagoChange(e.target.value)}
              >
                <option value="Señado">Señado</option>
                <option value="Pagado">Pagado</option>
                <option value="Pendiente">Pendiente</option>
              </select>
            </label>
          </div>

          {form.estado_pago === 'Señado' && (
            <label>
              Monto abonado / seña hoy ($ ARS)
              <input
                type="number"
                min="0"
                max={totalReserva}
                step="1000"
                placeholder="Ej. 100000"
                value={form.monto_abonado}
                onChange={(e) =>
                  setForm({ ...form, monto_abonado: e.target.value })
                }
              />
            </label>
          )}

          <label>
            Hermano responsable
            <select
              value={form.hermano_responsable}
              onChange={(e) =>
                setForm({ ...form, hermano_responsable: e.target.value })
              }
            >
              <option value="Yamil">Yamil</option>
              <option value="Walter">Walter</option>
              <option value="Miriam">Miriam</option>
              <option value="Emilce">Emilce</option>
              <option value="Elías">Elías</option>
              <option value="Carolina">Carolina</option>
              <option value="Ivana">Ivana</option>
            </select>
          </label>

          <div className="modal-resumen-box">
            <div>
              <span>
                {noches} {noches === 1 ? 'noche' : 'noches'} • Abonado:{' '}
                <strong>{formatoARS(abonadoEfectivo)}</strong>
              </span>
              <small>Falta cobrar: {formatoARS(saldoPendiente)}</small>
            </div>
            <strong>Total: {formatoARS(totalReserva)}</strong>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={guardando || noches <= 0}
            >
              {guardando ? 'Guardando...' : 'Guardar reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}