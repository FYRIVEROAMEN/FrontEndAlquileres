import './KpiRow.css';

const formatoARS = (valor) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor || 0);

export default function KpiRow({ nochesReservadas, ingresosMes, gastosMes, balanceNeto }) {
  return (
    <section className="kpi-grid" aria-label="Resumen del mes">
      <article className="kpi-card kpi-blue">
        <span className="kpi-icon">🛏️</span>
        <strong className="kpi-value">{nochesReservadas}</strong>
        <span className="kpi-label">Noches reservadas</span>
      </article>

      <article className="kpi-card kpi-green">
        <span className="kpi-icon">💵</span>
        <strong className="kpi-value">{formatoARS(ingresosMes)}</strong>
        <span className="kpi-label">Ingresos del mes</span>
      </article>

      <article className="kpi-card kpi-sand">
        <span className="kpi-icon">🧾</span>
        <strong className="kpi-value">{formatoARS(gastosMes)}</strong>
        <span className="kpi-label">Gastos del mes</span>
      </article>

      <article className="kpi-card kpi-green-soft">
        <span className="kpi-icon">📈</span>
        <strong className="kpi-value">{formatoARS(balanceNeto)}</strong>
        <span className="kpi-label">Balance neto</span>
      </article>
    </section>
  );
} 