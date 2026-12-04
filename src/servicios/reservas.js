const Reserva = require("../modelos/reserva");

// Servicio encargado de trabajar con las reservas en MongoDB.
function crearServicioReservas() {
  // Obtener todas las reservas para las vistas HTML.
  async function listar(filtros = {}) {
    return await Reserva.find(filtros).sort({ _id: 1 }).lean();
  }

  // Consultar reservas de la API con filtro, ordenamiento y paginación.
  async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
    const filtro = {};

    if (sala) {
      filtro.sala = sala.trim();
    }

    const ordenamientos = {
      estudiante: { estudiante: 1, _id: 1 },
      "personas-asc": { personas: 1, _id: 1 },
      "personas-desc": { personas: -1, _id: 1 },
    };

    const criterioOrden = ordenamientos[orden];

    // Contar todas las reservas que cumplen el filtro.
    const total = await Reserva.countDocuments(filtro);

    // Calcular cuántos registros se deben saltear.
    const saltar = (pagina - 1) * limite;

    // Consultar solamente los registros de la página solicitada.
    const reservas = await Reserva.find(filtro)
      .select("estudiante email sala fecha turno personas estado")
      .sort(criterioOrden)
      .skip(saltar)
      .limit(limite)
      .lean();

    // Convertir _id en id para la respuesta pública.
    const datos = reservas.map((reserva) => ({
      id: reserva._id.toString(),
      estudiante: reserva.estudiante,
      email: reserva.email,
      sala: reserva.sala,
      fecha: reserva.fecha,
      turno: reserva.turno,
      personas: reserva.personas,
      estado: reserva.estado,
    }));

    return {
      datos,
      pagina,
      limite,
      total,
      paginas: Math.ceil(total / limite),
    };
  }

  // Buscar una reserva por su identificador de MongoDB.
  async function buscarPorId(id) {
    return await Reserva.findById(id).lean();
  }

  // Contar la cantidad total de reservas.
  async function contar() {
    return await Reserva.countDocuments();
  }

  // Crear y guardar una nueva reserva.
  async function crear(datosReserva) {
    const nuevaReserva = await Reserva.create(datosReserva);

    return nuevaReserva.toObject();
  }

  // Reemplazar todos los campos editables de una reserva.
  async function reemplazar(id, datosReserva) {
    return await Reserva.findOneAndReplace({ _id: id }, datosReserva, {
      returnDocument: "after",
      runValidators: true,
      upsert: false,
    }).lean();
  }

  // Modificar parcialmente una reserva.
  async function actualizarParcial(id, cambios) {
    return await Reserva.findByIdAndUpdate(
      id,
      { $set: cambios },
      {
        returnDocument: "after",
        runValidators: true,
        upsert: false,
      },
    ).lean();
  }

  // Eliminar físicamente una reserva.
  async function eliminar(id) {
    return await Reserva.findByIdAndDelete(id).lean();
  }

  return {
    listar,
    consultar,
    buscarPorId,
    contar,
    crear,
    reemplazar,
    actualizarParcial,
    eliminar,
  };
}

module.exports = crearServicioReservas;
