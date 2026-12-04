const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];

const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

// Identifica el área de reservas.
function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

// Valida los datos antes de registrar una reserva.
function validarReserva(req, res, next) {
  const estudiante = String(req.body.estudiante || "").trim();
  const email = String(req.body.email || "").trim();
  const sala = String(req.body.sala || "").trim();
  const fecha = String(req.body.fecha || "").trim();
  const turno = String(req.body.turno || "").trim();
  const personas = Number(req.body.personas);

  const datos = {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas: req.body.personas,
  };

  let error = null;

  if (
    !estudiante ||
    !email ||
    !sala ||
    !fecha ||
    !turno ||
    req.body.personas === undefined ||
    req.body.personas === ""
  ) {
    error = "Todos los campos son obligatorios.";
  } else if (!email.includes("@")) {
    error = "Ingresá un email válido.";
  } else if (!salasPermitidas.includes(sala)) {
    error = "La sala seleccionada no está permitida.";
  } else if (!turnosPermitidos.includes(turno)) {
    error = "El turno seleccionado no está permitido.";
  } else if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
    error = "La cantidad de personas debe ser un entero entre 1 y 6.";
  }

  if (error) {
    return res.status(400).render("reservas/nueva", {
      titulo: "Nueva reserva",
      error,
      datos,
      salasPermitidas,
      turnosPermitidos,
    });
  }

  req.reservaValidada = {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas,
  };

  next();
}

// Valida los siete campos antes de reemplazar una reserva.
function validarReemplazoReserva(req, res, next) {
  const camposPermitidos = [
    "estudiante",
    "email",
    "sala",
    "fecha",
    "turno",
    "personas",
    "estado",
  ];

  const cuerpo = req.body || {};

  // Conservar los valores ingresados en el formulario.
  const datos = {
    estudiante:
      typeof cuerpo.estudiante === "string" ? cuerpo.estudiante.trim() : "",
    email: typeof cuerpo.email === "string" ? cuerpo.email.trim() : "",
    sala: typeof cuerpo.sala === "string" ? cuerpo.sala.trim() : "",
    fecha: typeof cuerpo.fecha === "string" ? cuerpo.fecha.trim() : "",
    turno: typeof cuerpo.turno === "string" ? cuerpo.turno.trim() : "",
    personas: cuerpo.personas ?? "",
    estado: typeof cuerpo.estado === "string" ? cuerpo.estado.trim() : "",
  };

  // Guardar los datos siempre, incluso si son válidos.
  req.datosFormulario = datos;

  const camposRecibidos = Object.keys(cuerpo);

  const camposExtra = camposRecibidos.some(
    (campo) => !camposPermitidos.includes(campo),
  );

  const camposFaltantes = camposPermitidos.some(
    (campo) => !Object.prototype.hasOwnProperty.call(cuerpo, campo),
  );

  let error = null;

  if (camposExtra || camposFaltantes) {
    error = "Debés enviar únicamente los siete campos obligatorios.";
  } else if (
    !datos.estudiante ||
    !datos.email ||
    !datos.sala ||
    !datos.fecha ||
    !datos.turno ||
    datos.personas === "" ||
    datos.personas === null ||
    datos.personas === undefined ||
    !datos.estado
  ) {
    error = "Todos los campos son obligatorios.";
  } else if (!datos.email.includes("@")) {
    error = "Ingresá un email válido.";
  } else if (!salasPermitidas.includes(datos.sala)) {
    error = "La sala seleccionada no está permitida.";
  } else if (!turnosPermitidos.includes(datos.turno)) {
    error = "El turno seleccionado no está permitido.";
  } else if (!["pendiente", "confirmada"].includes(datos.estado)) {
    error = "El estado seleccionado no está permitido.";
  } else if (
    typeof datos.personas !== "string" ||
    !/^\d+$/.test(datos.personas.trim())
  ) {
    error = "La cantidad de personas debe ser un número entero.";
  } else {
    const cantidadPersonas = Number(datos.personas);

    if (
      !Number.isFinite(cantidadPersonas) ||
      !Number.isInteger(cantidadPersonas) ||
      cantidadPersonas < 1 ||
      cantidadPersonas > 6
    ) {
      error = "La cantidad de personas debe ser un entero entre 1 y 6.";
    } else {
      req.reservaValidada = {
        ...datos,
        personas: cantidadPersonas,
      };
    }
  }

  if (error) {
    req.errorValidacion = error;
    return next();
  }

  next();
}

module.exports = {
  prepararAreaReservas,
  validarReserva,
  validarReemplazoReserva,
  salasPermitidas,
  turnosPermitidos,
};
