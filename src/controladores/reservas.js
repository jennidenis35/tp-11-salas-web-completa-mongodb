const { salasPermitidas, turnosPermitidos } = require("../middleware/reservas");

function crearControladorReservas(servicio) {
  // Validar el formato del identificador de MongoDB.
  function idValido(id) {
    return /^[a-fA-F0-9]{24}$/.test(id);
  }

  // Mostrar la página de inicio.
  function mostrarInicio(req, res) {
    return res.status(200).render("inicio", {
      titulo: "Inicio",
    });
  }

  // Consultar el estado del servicio.
  async function mostrarEstado(req, res, next) {
    try {
      const cantidad = await servicio.contar();

      return res.status(200).json({
        servicio: "activo",
        reservas: cantidad,
        solicitudId: res.locals.solicitudId,
      });
    } catch (error) {
      return next(error);
    }
  }

  // Mostrar todas las reservas.
  async function listarReservas(req, res, next) {
    try {
      const reservas = await servicio.listar();

      return res.status(200).render("reservas/lista", {
        titulo: "Reservas de salas",
        reservas,
      });
    } catch (error) {
      return next(error);
    }
  }

  // Mostrar el formulario para crear una reserva.
  function mostrarFormulario(req, res) {
    return res.status(200).render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: null,
      datos: {},
      salasPermitidas,
      turnosPermitidos,
    });
  }

  // Mostrar el detalle de una reserva.
  async function mostrarDetalle(req, res, next) {
    try {
      const id = req.params.id;

      if (!idValido(id)) {
        return res.status(400).render("no-encontrado", {
          codigo: 400,
          titulo: "Identificador inválido",
          mensaje: "El identificador de la reserva no tiene un formato válido.",
        });
      }

      const reserva = await servicio.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          codigo: 404,
          titulo: "Reserva no encontrada",
          mensaje: "La reserva solicitada no existe.",
        });
      }

      return res.status(200).render("reservas/detalle", {
        titulo: `Reserva ${reserva._id}`,
        reserva,
      });
    } catch (error) {
      return next(error);
    }
  }

  // Mostrar el formulario de edición con los datos actuales.
  async function mostrarFormularioEdicion(req, res, next) {
    try {
      const id = req.params.id;

      if (!idValido(id)) {
        return res.status(400).render("no-encontrado", {
          codigo: 400,
          titulo: "Identificador inválido",
          mensaje: "El identificador de la reserva no tiene un formato válido.",
        });
      }

      const reserva = await servicio.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          codigo: 404,
          titulo: "Reserva no encontrada",
          mensaje: "La reserva que intentás editar no existe.",
        });
      }

      return res.status(200).render("reservas/editar", {
        titulo: "Editar reserva",
        error: null,
        datos: reserva,
        reserva,
        salasPermitidas,
        turnosPermitidos,
      });
    } catch (error) {
      return next(error);
    }
  }

  // Reemplazar completamente una reserva desde el formulario web.
  async function reemplazarReserva(req, res, next) {
    const id = req.params.id;

    // Comprobar que el identificador tenga un formato válido.
    if (!idValido(id)) {
      return res.status(400).render("no-encontrado", {
        codigo: 400,
        titulo: "Identificador inválido",
        mensaje: "El identificador de la reserva no tiene un formato válido.",
      });
    }

    // Si hay errores de validación, conservar los datos ingresados.
    if (req.errorValidacion) {
      return res.status(400).render("reservas/editar", {
        titulo: "Editar reserva",
        error: req.errorValidacion,
        datos: req.datosFormulario || {},
        reserva: { _id: id },
        salasPermitidas,
        turnosPermitidos,
      });
    }

    try {
      // Guardar el contexto para poder recuperar el formulario
      // si ocurre un error durante el reemplazo.
      res.locals.contextoEdicion = {
        id,
        datos: req.datosFormulario || req.reservaValidada,
      };

      // Reemplazar todos los campos de la reserva.
      const reserva = await servicio.reemplazar(id, req.reservaValidada);

      // Comprobar si la reserva existe.
      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          codigo: 404,
          titulo: "Reserva no encontrada",
          mensaje: "La reserva que intentás editar no existe.",
        });
      }

      // Redirigir al detalle después de guardar.
      return res.redirect(303, `/reservas/${id}`);
    } catch (error) {
      return next(error);
    }
  }

  // Crear una nueva reserva.
  async function crearReserva(req, res, next) {
    try {
      await servicio.crear(req.reservaValidada);

      return res.redirect(302, "/reservas");
    } catch (error) {
      return next(error);
    }
  }

  // Exportar las funciones utilizadas por las rutas.
  return {
    mostrarInicio,
    mostrarEstado,
    listarReservas,
    mostrarFormulario,
    mostrarDetalle,
    mostrarFormularioEdicion,
    reemplazarReserva,
    crearReserva,
  };
}

module.exports = crearControladorReservas;
