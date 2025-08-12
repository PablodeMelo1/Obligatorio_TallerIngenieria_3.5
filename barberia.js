// INICIALIZACIÓN
let miSistema = new Sistema();
ocultarReservas();
ocultarLogin();
miSistema.precargarReservas();

// EVENTOS
document.querySelector("#submit-reserva").addEventListener("click", validarReserva);
document.querySelector("#admin").addEventListener("click", mostrarLoginAdmin);
document.querySelector("#volver").addEventListener("click", volverInicio);
document.querySelector("#quien").onchange = actualizarHorarios;
document.querySelector("#fecha").onchange = actualizarHorarios;

document.addEventListener("DOMContentLoaded", () => {
  // Cargar reservas del día y preparar login
  cargarReservasDelDia();

  const form = document.querySelector("#login form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const usuario = document.getElementById("usuario").value;
      const clave = document.getElementById("clave").value;
      login(usuario, clave);
    });
  }
});

// FUNCIONES PRINCIPALES


function validarReserva() {

  let nombre = document.querySelector("#nombre").value;
  let celular = document.querySelector("#celular").value;
  let barbero = document.querySelector("#quien").value;
  let fecha = document.querySelector("#fecha").value;
  let servicio = document.querySelector("#servicio").value;
  let hora = document.querySelector("#hora").value;
  let mail = document.querySelector("#mail").value;
  let mensaje = document.querySelector("#mensajeReserva");

  if (nombre == null || celular == null || barbero == "" || servicio == "" || fecha == "" || hora == "" || mail == null) {
    mensaje.innerHTML = "Debe completar todos los campos.";
    return;
  }

  if (!mail.includes("@") || !mail.includes(".")) {
    mensaje.innerHTML = "Debe ingresar un correo válido (con @ y .).";
    return;
  }

  if (isNaN(celular) || celular.length !== 9) {
    mensaje.innerHTML = "El número de celular debe tener 9 dígitos y ser numérico.";
    return;
  }

  if (hora < "09:00" || hora > "18:00") {
    mensaje.innerHTML = "La hora debe estar entre 09:00 y 18:00.";
    return;
  }

  const [yy, mm, dd] = fecha.split("-").map(Number);
  let fechaSeleccionada = new Date(yy, mm - 1, dd);
  fechaSeleccionada.setHours(0, 0, 0, 0);

  let hoy = new Date();
  hoy.setDate(hoy.getDate() + 1);
  hoy.setHours(0, 0, 0, 0);

  let fechaMaxima = new Date(hoy);
  fechaMaxima.setDate(hoy.getDate() + 30); // hasta un mes más

  // Solo lunes a viernes
  const dia = fechaSeleccionada.getDay(); // 0=Dom, 1=Lun, ... 6=Sab
  if (dia === 0 || dia === 6) {
    mensaje.innerHTML = "Solo se permiten reservas de lunes a viernes.";
    return;
  }

  if (fechaSeleccionada < hoy || fechaSeleccionada > fechaMaxima) {
    mensaje.innerHTML = "La fecha debe ser entre mañana y dentro de un mes.";
    return;
  }

  // Verificar si ese turno ya fue reservado
  let ocupados = miSistema.obtenerHorariosOcupados(barbero, fecha);
  if (ocupados.includes(hora)) {
    mensaje.innerHTML = "Ese turno ya está ocupado. Por favor elegí otro.";
    return;
  }

  // Guardar la nueva reserva en el sistema
  miSistema.reservas.push({
        nombre: nombre,
        celular: celular,
        mail: mail,
        barbero: barbero,
        servicio: servicio,
        fecha: fecha,
        hora: hora
    });

  // Agregar a la tabla
  //agregarReservaATabla(miSistema.reservas[miSistema.reservas.length - 1]);
  cargarReservasDelDia();

  // Limpiar campos del formulario
  document.querySelector("#nombre").value = "";
  document.querySelector("#celular").value = "";
  document.querySelector("#mail").value = "";
  document.querySelector("#quien").value = "";
  document.querySelector("#servicio").value = "";
  document.querySelector("#fecha").value = "";
  document.querySelector("#hora").innerHTML = '<option value="">--Seleccioná una hora--</option>';
  
  mensaje.innerHTML = "Reserva registrada correctamente.";
}

// Versión usada por tests (no incluye servicio)
function camposValidos() {
  let nombre = document.querySelector("#nombre").value;
  let celular = document.querySelector("#celular").value;
  let mail = document.querySelector("#mail").value;
  let barbero = document.querySelector("#quien").value;
  let fecha = document.querySelector("#fecha").value;
  let hora = document.querySelector("#hora").value;
  let mensaje = document.querySelector("#mensajeReserva");

  if (!nombre || !celular || !barbero || !fecha || !hora || !mail) {
    mensaje.innerHTML = "Debe completar todos los campos.";
    return false;
  }

  if (!mail.includes("@") || !mail.includes(".")) {
    mensaje.innerHTML = "Debe ingresar un correo válido (con @ y .).";
    return false;
  }

  if (isNaN(celular) || celular.length !== 9) {
    mensaje.innerHTML = "El número de celular debe tener 9 dígitos y ser numérico.";
    return false;
  }

  if (hora < "09:00" || hora > "18:00") {
    mensaje.innerHTML = "La hora debe estar entre 09:00 y 18:00.";
    return false;
  }

  let partes = fecha.split("-"); // "YYYY-MM-DD"
  let hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  let seleccionada = new Date(partes[0], partes[1] - 1, partes[2]); seleccionada.setHours(0, 0, 0, 0);
  let max = new Date(hoy); max.setDate(hoy.getDate() + 30);

  let diaSemana = seleccionada.getDay();
  if (diaSemana === 0 || diaSemana === 6) {
    mensaje.innerHTML = "Solo se permiten reservas de lunes a viernes.";
    return false;
  }

  if (seleccionada < hoy || seleccionada > max) {
    mensaje.innerHTML = "La fecha debe ser entre hoy y dentro de un mes.";
    return false;
  }

  return true;
}

function obtenerDatosReserva() {
  return {
    nombre: document.querySelector("#nombre").value,
    celular: document.querySelector("#celular").value,
    mail: document.querySelector("#mail").value,
    barbero: document.querySelector("#quien").value,
    fecha: document.querySelector("#fecha").value,
    hora: document.querySelector("#hora").value
  };
}

function limpiarFormulario() {
  document.querySelector("#nombre").value = "";
  document.querySelector("#celular").value = "";
  document.querySelector("#mail").value = "";
  document.querySelector("#quien").value = "";
  document.querySelector("#fecha").value = "";
  document.querySelector("#hora").innerHTML = '<option value="">--Seleccioná una hora--</option>';
}

function mostrarMensaje(msg) {
  document.querySelector("#mensajeReserva").innerHTML = msg;
}

// HORARIOS DISPONIBLES
let todosLosHorarios = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
];

function actualizarHorarios() {
  let barbero = document.querySelector("#quien").value;
  let fecha = document.querySelector("#fecha").value;
  let selectHora = document.querySelector("#hora");

  if (barbero && fecha) {
    let ocupados = miSistema.obtenerHorariosOcupados(barbero, fecha);
    selectHora.innerHTML = '<option value="">--Seleccioná una hora--</option>';

    for (let hora of todosLosHorarios) {
      if (!ocupados.includes(hora)) {
        let opcion = document.createElement("option");
        opcion.value = hora;
        opcion.textContent = hora;
        selectHora.appendChild(opcion);
      }
    }
  }
}

// MOSTRAR EN TABLA
function agregarReservaATabla(reserva) {
  const reservasBody = document.getElementById("tablaReservas");
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${reserva.nombre}</td>
    <td class="ocultar-en-mobile">${reserva.mail}</td>
    <td class="ocultar-en-mobile">${reserva.celular}</td>
    <td>${reserva.barbero}</td>
    <td>${reserva.servicio || ""}</td>
    <td>${reserva.fecha}</td>
    <td>${reserva.hora}</td>
  `;
  reservasBody.appendChild(row);
}

function cargarReservasDelDia() {
  const reservasBody = document.getElementById("tablaReservas");
  // Limpiamos la tabla antes de cargar los datos
  reservasBody.innerHTML = ""; 

  //const hoy = new Date().toISOString().split("T")[0];
  const hoy = "2025-08-14";
  //const hoy = "2025-08-18";

  const reservasHoy = miSistema.reservas.filter(r => r.fecha === hoy);

  if (reservasHoy.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="7" style="text-align:center;">Sin reservas para el día</td>`;
    reservasBody.appendChild(row);
  } else {
    // Aquí puedes usar reservasHoy en lugar de recorrer todo el array miSistema.reservas
    reservasHoy.forEach(reserva => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${reserva.nombre}</td>
        <td class="ocultar-en-mobile">${reserva.mail}</td>
        <td class="ocultar-en-mobile">${reserva.celular}</td>
        <td>${reserva.barbero}</td>
        <td>${reserva.servicio || ""}</td>
        <td>${reserva.fecha}</td>
        <td>${reserva.hora}</td>
      `;
      reservasBody.appendChild(row);
    });
  }
}

// LOGIN
function login(usuario, clave) {
  if (usuario === "admin" && clave === "barberia") {
    mostrarReservas();
  } else {
    alert("Usuario o clave incorrectos");
  }
}

// PANTALLAS
function ocultarPantallas() {
  const secciones = [
    "#login", "#reservas", "#contacto", "#PrimeraImagen",
    "#footer", "#personal", "#servicios", "#listadoReservas", "#volver"
  ];
  secciones.forEach(id => {
    const el = document.querySelector(id);
    if (el) el.style.display = "none";
  });
}

function ocultarReservas() {
  const el = document.querySelector("#listadoReservas");
  if (el) el.style.display = "none";
}

function ocultarLogin() {
  const el = document.querySelector("#login");
  if (el) el.style.display = "none";
}

function mostrarFormularioReservas() {
  ocultarPantallas();
  document.querySelector("#reservas").style.display = "block";
  document.querySelector("#footer").style.display = "block";
}

function mostrarPersonal() {
  ocultarPantallas();
  document.querySelector("#personal").style.display = "block";
  document.querySelector("#footer").style.display = "block";
}

function mostrarContacto() {
  ocultarPantallas();
  document.querySelector("#contacto").style.display = "block";
  document.querySelector("#footer").style.display = "block";
}

function mostrarReservas() {
  ocultarPantallas();
  document.querySelector("#listadoReservas").style.display = "block";
  document.querySelector("#volver").style.display = "block";
}

function mostrarLoginAdmin() {
  ocultarPantallas();
  document.querySelector("#login").style.display = "block";
  document.querySelector("#volver").style.display = "block";
}

function volverInicio() {
  ocultarPantallas();
  document.querySelector("#reservas").style.display = "block";
  document.querySelector("#contacto").style.display = "block";
  document.querySelector("#PrimeraImagen").style.display = "block";
  document.querySelector("#footer").style.display = "block";
  document.querySelector("#personal").style.display = "block";
  document.querySelector("#servicios").style.display = "block";
}




// === Helpers para tests / validaciones simples ===
function esHorarioValido(hora) {
  return hora >= "09:00" && hora <= "18:00";
}

function camposCompletos(reserva) {
  return reserva.nombre && reserva.celular && reserva.mail &&
         reserva.barbero && reserva.fecha && reserva.hora;
}

function mailValido(mail) {
  return mail.includes("@") && mail.includes(".");
}

//EXPORTAR FUNCIONES
if (typeof module !== "undefined") {
    module.exports = { validarReserva, Sistema, camposValidos, ocultarReservas, esHorarioValido, camposCompletos, mailValido };
}


/*// EXPORTS (para Jest, sin romper en navegador)
if (typeof module !== "undefined") {
  const exp = { validarReserva, camposValidos, esHorarioValido, camposCompletos, mailValido };
  // Algunos tests tuyos importaban Sistema desde barberia.js; lo expongo si existe
  if (typeof Sistema !== "undefined") exp.Sistema = Sistema;
  module.exports = exp;
}*/