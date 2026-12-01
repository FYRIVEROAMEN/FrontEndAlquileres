import { useEffect, useState } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import ModalNuevaReserva from './components/ModalNuevaReserva';
import InicioPage from './pages/InicioPage';
import ReservasPage from './pages/ReservasPage';
import CajaPage from './pages/CajaPage';
import LimpiezaPage from './pages/LimpiezaPage';
import {
  getReservas,
  createReserva,
  updatePagoReserva,
  deleteReserva,
  getMovimientos,
  createMovimiento,
  deleteMovimiento,
  getLimpiezas,
  createLimpieza,
  updateLimpieza,
} from './services/api';

const obtenerMesActual = () => {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
};

export default function App() {
  const [vistaActiva, setVistaActiva] = useState('inicio');
  const [mesSeleccionado, setMesSeleccionado] = useState(obtenerMesActual);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [rangoInicial, setRangoInicial] = useState(null);

  const [reservas, setReservas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [limpiezas, setLimpiezas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarTodo = async () => {
    try {
      const [resData, movData, limpData] = await Promise.all([
        getReservas(),
        getMovimientos(),
        getLimpiezas(),
      ]);
      setReservas(resData);
      setMovimientos(movData);
      setLimpiezas(limpData);
    } catch (err) {
      console.error('Error conectando con la API:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleAbrirNuevaReserva = () => {
    setRangoInicial(null);
    setModalAbierto(true);
  };

  const handleAbrirReservaConRango = (fechaIngreso, fechaEgreso) => {
    setRangoInicial({
      fecha_ingreso: fechaIngreso,
      fecha_egreso: fechaEgreso,
    });
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setRangoInicial(null);
  };

  const handleCrearReserva = async (payload) => {
    await createReserva(payload);
    await cargarTodo();
  };

  const handleCambiarEstadoPago = async (id, estadoPago) => {
    await updatePagoReserva(id, { estado_pago: estadoPago });
    await cargarTodo();
  };

  const handleEliminarReserva = async (id) => {
    await deleteReserva(id);
    await cargarTodo();
  };

  const handleCrearMovimiento = async (payload) => {
    await createMovimiento(payload);
    await cargarTodo();
  };

  const handleEliminarMovimiento = async (id) => {
    await deleteMovimiento(id);
    await cargarTodo();
  };

  const handleCrearLimpieza = async (payload) => {
    await createLimpieza(payload);
    await cargarTodo();
  };

  const handleCambiarEstadoLimpieza = async (id, payload) => {
    await updateLimpieza(id, payload);
    await cargarTodo();
  };

  return (
    <div className="app-shell">
      <BottomNav
        vistaActiva={vistaActiva}
        onCambiarVista={setVistaActiva}
      />

      <div className="app-content-wrapper">
        <Header
          mesSeleccionado={mesSeleccionado}
          onCambiarMes={setMesSeleccionado}
          onAbrirNuevaReserva={handleAbrirNuevaReserva}
        />

        <main className="app-main">
          {cargando ? (
            <p className="empty-text">Cargando datos de Mar del Tuyú...</p>
          ) : (
            <>
              {vistaActiva === 'inicio' && (
  <InicioPage
    mesSeleccionado={mesSeleccionado}
    onCambiarMes={setMesSeleccionado}
    reservas={reservas}
    movimientos={movimientos}
    limpiezas={limpiezas}
    onCambiarVista={setVistaActiva}
    onCambiarEstadoPago={handleCambiarEstadoPago}
    onReservarRango={handleAbrirReservaConRango}
  />
)}

              {vistaActiva === 'reservas' && (
                <ReservasPage
                  reservas={reservas}
                  onAbrirNuevaReserva={handleAbrirNuevaReserva}
                  onCambiarEstadoPago={handleCambiarEstadoPago}
                  onEliminarReserva={handleEliminarReserva}
                />
              )}

              {vistaActiva === 'caja' && (
                <CajaPage
    movimientos={movimientos}
    reservas={reservas}
    onCrearMovimiento={handleCrearMovimiento}
    onEliminarMovimiento={handleEliminarMovimiento}
  />
              )}

              {vistaActiva === 'limpieza' && (
                <LimpiezaPage
                  limpiezas={limpiezas}
                  reservas={reservas}
                  onCrearLimpieza={handleCrearLimpieza}
                  onCambiarEstadoLimpieza={handleCambiarEstadoLimpieza}
                />
              )}
            </>
          )}
        </main>
      </div>

      

      {modalAbierto && (
        <ModalNuevaReserva
          key={
            rangoInicial
              ? `${rangoInicial.fecha_ingreso}-${rangoInicial.fecha_egreso}`
              : 'nueva-reserva-libre'
          }
          rangoInicial={rangoInicial}
          onClose={handleCerrarModal}
          onCrearReserva={handleCrearReserva}
        />
      )}
    </div>
  );
}