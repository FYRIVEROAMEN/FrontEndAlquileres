import { supabase } from './supabase';

// Helper para lanzar un error claro si Supabase devuelve algo mal
const throwIfError = (error) => {
  if (error) {
    throw new Error(error.message || 'Error en la operación con Supabase');
  }
};

// Calcula noches entre dos fechas YYYY-MM-DD
const calcularNoches = (fechaIngreso, fechaEgreso) => {
  if (!fechaIngreso || !fechaEgreso) return 0;
  const d1 = new Date(`${fechaIngreso}T00:00:00`);
  const d2 = new Date(`${fechaEgreso}T00:00:00`);
  const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

// Calcula total, abonado y pendiente igual que en main.py
const calcularMontosReserva = ({
  noches,
  tarifaDiaria,
  descuento,
  estadoPago,
  montoAbonado,
}) => {
  const montoTotal = Math.max(
    0,
    Number(noches || 0) * Number(tarifaDiaria || 0) - Number(descuento || 0)
  );
  const estadoNorm = String(estadoPago || '').trim().toLowerCase();

  let abonado = 0;
  if (estadoNorm === 'pagado') {
    abonado = montoTotal;
  } else if (estadoNorm === 'pendiente') {
    abonado = 0;
  } else {
    abonado = Math.max(
      0,
      Math.min(montoTotal, Number(montoAbonado || 0))
    );
  }

  const saldoPendiente = Math.max(0, montoTotal - abonado);
  return { montoTotal, abonado, saldoPendiente };
};

// Registra un ingreso en caja vinculado a la reserva
const registrarIngresoReserva = async ({
  reservaId,
  inquilino,
  monto,
  medioPago,
  fecha,
  etiqueta,
}) => {
  const montoNum = Number(monto || 0);
  if (montoNum <= 0) return;

  const { error } = await supabase.from('movimientos_caja').insert([
    {
      tipo: 'ingreso',
      monto: montoNum,
      medio_pago: medioPago,
      fecha,
      concepto: `${etiqueta} - ${inquilino}`,
      reserva_id: reservaId,
    },
  ]);

  throwIfError(error);
};

// Reservas
export const getReservas = async () => {
  const { data, error } = await supabase
    .from('reservas')
    .select('*')
    .order('fecha_ingreso', { ascending: true });

  throwIfError(error);
  return data || [];
};

export const createReserva = async (reservaData) => {
  const noches =
    reservaData.noches !== undefined && reservaData.noches !== null
      ? Number(reservaData.noches)
      : calcularNoches(reservaData.fecha_ingreso, reservaData.fecha_egreso);

  if (noches <= 0) {
    throw new Error('La fecha de egreso debe ser posterior a la de ingreso');
  }

  // Control de solapamiento: permite entrar el mismo día que sale otra reserva
  const { data: existentes, error: errorConsulta } = await supabase
    .from('reservas')
    .select('id, inquilino_nombre, fecha_ingreso, fecha_egreso')
    .lt('fecha_ingreso', reservaData.fecha_egreso)
    .gt('fecha_egreso', reservaData.fecha_ingreso);

  throwIfError(errorConsulta);

  if (existentes && existentes.length > 0) {
    const choque = existentes[0];
    throw new Error(
      `Fechas ocupadas por ${choque.inquilino_nombre} (${choque.fecha_ingreso} al ${choque.fecha_egreso})`
    );
  }

  const { montoTotal, abonado, saldoPendiente } = calcularMontosReserva({
    noches,
    tarifaDiaria: reservaData.tarifa_diaria ?? 70000,
    descuento: reservaData.descuento ?? 0,
    estadoPago: reservaData.estado_pago,
    montoAbonado: reservaData.monto_abonado ?? 0,
  });

  const payload = {
    inquilino_nombre: reservaData.inquilino_nombre,
    fecha_ingreso: reservaData.fecha_ingreso,
    fecha_egreso: reservaData.fecha_egreso,
    noches,
    tarifa_diaria: Number(reservaData.tarifa_diaria ?? 70000),
    descuento: Number(reservaData.descuento ?? 0),
    motivo_descuento: reservaData.motivo_descuento ?? null,
    monto_total: montoTotal,
    monto_abonado: abonado,
    saldo_pendiente: saldoPendiente,
    medio_pago: reservaData.medio_pago,
    estado_pago: reservaData.estado_pago,
    hermano_responsable: reservaData.hermano_responsable,
  };

  const { data, error } = await supabase
    .from('reservas')
    .insert([payload])
    .select()
    .single();

  throwIfError(error);

  if (abonado > 0) {
    const etiqueta =
      String(reservaData.estado_pago || '').trim().toLowerCase() === 'pagado'
        ? 'Pago reserva'
        : 'Seña reserva';

    await registrarIngresoReserva({
      reservaId: data.id,
      inquilino: data.inquilino_nombre,
      monto: abonado,
      medioPago: data.medio_pago,
      fecha: data.fecha_ingreso,
      etiqueta,
    });
  }

  return data;
};

export const updatePagoReserva = async (id, pagoData) => {
  const { data: reservaActual, error: errorLeer } = await supabase
    .from('reservas')
    .select('*')
    .eq('id', id)
    .single();

  throwIfError(errorLeer);

  const nuevoEstado = pagoData.estado_pago ?? reservaActual.estado_pago;
  const medioPago = pagoData.medio_pago || reservaActual.medio_pago;
  const montoTotal = Number(reservaActual.monto_total || 0);

  let abonadoActual = Number(reservaActual.monto_abonado || 0);
  if (pagoData.monto_abonado !== undefined && pagoData.monto_abonado !== null) {
    abonadoActual = Number(pagoData.monto_abonado);
  } else if (String(nuevoEstado).trim().toLowerCase() === 'pagado') {
    abonadoActual = montoTotal;
  }

  const saldoPendiente = Math.max(0, montoTotal - abonadoActual);

  const updates = {
    estado_pago: nuevoEstado,
    medio_pago: medioPago,
    monto_abonado: abonadoActual,
    saldo_pendiente: saldoPendiente,
  };

  const { data, error } = await supabase
    .from('reservas')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  throwIfError(error);

  if (String(nuevoEstado).trim().toLowerCase() === 'pagado') {
    const { data: cobros, error: errorCobros } = await supabase
      .from('movimientos_caja')
      .select('monto')
      .eq('reserva_id', id)
      .eq('tipo', 'ingreso');

    throwIfError(errorCobros);

    const yaCobrado = (cobros || []).reduce(
      (acc, item) => acc + Number(item.monto || 0),
      0
    );
    const restante = Math.max(0, montoTotal - yaCobrado);

    if (restante > 0) {
      const hoy = new Date().toISOString().slice(0, 10);
      await registrarIngresoReserva({
        reservaId: id,
        inquilino: reservaActual.inquilino_nombre,
        monto: restante,
        medioPago,
        fecha: hoy,
        etiqueta: 'Saldo pago reserva',
      });
    }
  }

  return data;
};

export const deleteReserva = async (id) => {
  const { error } = await supabase.from('reservas').delete().eq('id', id);
  throwIfError(error);
  return { ok: true, id };
};

// Caja (Ingresos y Egresos)
export const getMovimientos = async () => {
  const { data, error } = await supabase
    .from('movimientos_caja')
    .select('*')
    .order('fecha', { ascending: false })
    .order('id', { ascending: false });

  throwIfError(error);
  return data || [];
};

export const createMovimiento = async (movimientoData) => {
  if (!['ingreso', 'egreso'].includes(movimientoData.tipo)) {
    throw new Error("El tipo debe ser 'ingreso' o 'egreso'");
  }

  const { data, error } = await supabase
    .from('movimientos_caja')
    .insert([movimientoData])
    .select()
    .single();

  throwIfError(error);
  return data;
};

export const deleteMovimiento = async (id) => {
  const { error } = await supabase.from('movimientos_caja').delete().eq('id', id);
  throwIfError(error);
  return { ok: true, id };
};

// Limpiezas
export const getLimpiezas = async () => {
  const { data, error } = await supabase
    .from('limpiezas')
    .select('*')
    .order('fecha_programada', { ascending: true });

  throwIfError(error);
  return data || [];
};

export const createLimpieza = async (limpiezaData) => {
  const { data, error } = await supabase
    .from('limpiezas')
    .insert([limpiezaData])
    .select()
    .single();

  throwIfError(error);
  return data;
};

export const updateLimpieza = async (id, limpiezaData) => {
  const { data, error } = await supabase
    .from('limpiezas')
    .update(limpiezaData)
    .eq('id', id)
    .select()
    .single();

  throwIfError(error);
  return data;
};

export default supabase;