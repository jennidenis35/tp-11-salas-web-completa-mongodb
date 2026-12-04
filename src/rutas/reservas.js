const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
  validarReemplazoReserva,
} = require("../middleware/reservas");

function crearRouterReservas(controlador) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controlador.listarReservas);

  router.get("/nueva", controlador.mostrarFormulario);

  router.get("/:id/editar", (req, res, next) => {
    console.log("ENTRÓ A LA RUTA DE EDICIÓN:", req.params.id);
    controlador.mostrarFormularioEdicion(req, res, next);
  });

  router.post(
    "/:id/editar",
    validarReemplazoReserva,
    controlador.reemplazarReserva,
  );

  router.get("/:id", controlador.mostrarDetalle);

  router.post("/", validarReserva, controlador.crearReserva);

  return router;
}

module.exports = crearRouterReservas;
