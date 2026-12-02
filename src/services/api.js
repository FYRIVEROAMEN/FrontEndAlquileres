import { supabase } from './supabase';

// Helper para lanzar un error claro si Supabase devuelve algo mal
const throwIfError = (error) => {
  if (error) {
    throw new Error(error.message || 'Error en la operación con Supabase');
  }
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
    reservaData.noches ??
    (() => {
      const d1 = new Date(`${reservaData.fecha_ingreso}T00:00:00`);
      const d2 = new Date(`${reservaData.fecha_egreso}T00:00:00`);
      const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    })();

  const subtotal = noches * Number(reservaData.tarifa_diaria || 0);
  const montoTotal =
    reservaData.monto_total ??
    Math.max(0, subtotal - Number(reservaData.descuento || 0));
  const montoAbonado = Number(reservaData.monto_abonado || 0);
  const saldoPendiente =
    reservaData.saldo_pendiente ?? Math.max(0, montoTotal - montoAbonado);

  const payload = {
    ...reservaData,
    noches,
    monto_total: montoTotal,
    monto_abonado: montoAbonado,
    saldo_pendiente: saldoPendiente,
  };

  const { data, error } = await supabase
    .from('reservas')
    .insert([payload])
    .select()
    .single();

  throwIfError(error);
  return data;
};

export const updatePagoReserva = async (id, pagoData) => {
  const updates = { ...pagoData };

  if (
    pagoData.monto_abonado !== undefined &&
    pagoData.monto_total !== undefined &&
    pagoData.saldo_pendiente === undefined
  ) {
    updates.saldo_pendiente = Math.max(
      0,
      Number(pagoData.monto_total) - Number(pagoData.monto_abonado)
    );
  }

  const { data, error } = await supabase
    .from('reservas')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  throwIfError(error);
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
    .order('id', { ascending: false });

  throwIfError(error);
  return data || [];
};

export const createMovimiento = async (movimientoData) => {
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
    .order('id', { ascending: true });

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