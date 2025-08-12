document.body.innerHTML = `
  <div id="listadoReservas" style="display: block;"></div>
  <div id="login" style="display: block;"></div>
  <div id="footer"></div>
  <div id="PrimeraImagen"></div>
  <div id="contacto"></div>
  <div id="personal"></div>
  <div id="servicios"></div>
  <div id="volver"></div>

  <button id="submit-reserva"></button>
  <button id="admin"></button>
  <button id="volver"></button>

  <select id="quien"><option value="JUAN">JUAN</option></select>
  <input id="fecha" type="date" />
  <select id="hora"><option value="10:00">10:00</option></select>
  <input id="nombre" value="Juan" />
  <input id="celular" value="099123456" />
  <input id="mail" value="juan@mail.com" />
  <div id="mensajeReserva"></div>
  <table><tbody id="tablaReservas"></tbody></table>
  <form id="form"></form>
`;

global.Sistema = require('./sistema.js').Sistema;

const { camposValidos, esHorarioValido, camposCompletos, mailValido } = require('./barberia.js');


//require('./barberia.js')



//validar nombre

describe('Test de la función camposValidos desde barberia.js', () => {
  beforeEach(() => {
    // Simulamos el DOM necesario
    document.body.innerHTML = `
      <div id="listadoReservas" style="display: block;"></div>

      <input id="nombre" value="Juan">
      <input id="celular" value="099123456">
      <input id="mail" value="juan@mail.com">
      <select id="quien"><option value="JUAN" selected>JUAN</option></select>

      <select id="servicio"><option value="Corte" selected>Corte</option></select>
      <input id="fecha" type="date">
      <select id="hora"><option value="10:00" selected>10:00</option></select>
      <div id="mensajeReserva"></div>
    `;



    // Establecemos una fecha válida: mañana (día hábil)
    const d = new Date();
    d.setHours(12, 0, 0, 0); // hora neutra para evitar desfases
    do {
      d.setDate(d.getDate() + 1);
    } while (d.getDay() === 0 || d.getDay() === 6); // 0=domingo, 6=sábado

    const fechaValida = d.toISOString().slice(0, 10); // YYYY-MM-DD
    document.querySelector("#fecha").value = fechaValida;
  });

  test('Devuelve true si todos los campos son válidos', () => {
    expect(camposValidos()).toBe(true);
  });

  test(' Devuelve false si falta el nombre', () => {
    document.querySelector("#nombre").value = "";
    expect(camposValidos()).toBe(false);
    expect(document.querySelector("#mensajeReserva").innerHTML)
      .toBe("Debe completar todos los campos.");
  });

  test(' Devuelve false si el email no es válido', () => {
    document.querySelector("#mail").value = "juanmail.com";
    expect(camposValidos()).toBe(false);
    expect(document.querySelector("#mensajeReserva").innerHTML)
      .toBe("Debe ingresar un correo válido (con @ y .).");
  });

  test('Devuelve false si el celular es inválido', () => {
    document.querySelector("#celular").value = "abc123";
    expect(camposValidos()).toBe(false);
    expect(document.querySelector("#mensajeReserva").innerHTML)
      .toBe("El número de celular debe tener 9 dígitos y ser numérico.");
  });
});


//VALIDAR QUE AGREGA RESERVA
test('agrega una reserva correctamente', function () {
  const sistema = new Sistema();
  sistema.precargarReservas();
  const largoAntes = sistema.reservas.length;

  const nuevaReserva = {
    nombre: "Pedro",
    celular: "099123123",
    mail: "pedro@mail.com",
    barbero: "JUAN",
    fecha: "2025-08-21",
    hora: "10:00"
  };

  sistema.agregarReserva(nuevaReserva);
  expect(sistema.reservas.length).toBe(largoAntes + 1);
});



// VALIDAR AGENDA POR BARBERO Y FECHA
test('devuelve los horarios ocupados del barbero JUAN el 10 de agosto', function () {
  const sistema = new Sistema();
  sistema.reservas = [
    { barbero: "JUAN", fecha: "2025-08-10", hora: "10:00" },
    { barbero: "JUAN", fecha: "2025-08-10", hora: "10:30" },
    { barbero: "PEDRO", fecha: "2025-08-10", hora: "11:00" },
    { barbero: "JUAN", fecha: "2025-08-15", hora: "12:00" }
  ];

  const horarios = sistema.obtenerHorariosOcupados("JUAN", "2025-08-10");

  expect(horarios.length).toBe(2);
});


// //QUE LA LISTA NO ESTE VACIA

test('después de agregar una reserva, la lista no está vacía', function () {
  const sistema = new Sistema();

  sistema.agregarReserva({
    nombre: "Ana",
    celular: "099999999",
    mail: "ana@mail.com",
    barbero: "PEDRO",
    servicio: "Corte moderno",
    fecha: "2025-08-03",
    hora: "12:00"
  });

  expect(sistema.reservas.length > 0).toBeTruthy();
});

test('valida que el horario esté entre 09:00 y 18:00', function () {
  expect(esHorarioValido("08:59")).toBe(false);
  expect(esHorarioValido("09:00")).toBe(true);
  expect(esHorarioValido("18:00")).toBe(true);
  expect(esHorarioValido("18:01")).toBe(false);
});

test('valida que todos los campos estén completos', function () {
  const reservaValida = {
    nombre: "Pedro",
    celular: "099123456",
    mail: "pedro@mail.com",
    barbero: "JUAN",
    fecha: "2025-08-15",
    hora: "10:00"
  };

  const reservaIncompleta = {
    nombre: "Pedro",
    celular: "",
    mail: "pedro@mail.com",
    barbero: "JUAN",
    fecha: "2025-08-15",
    hora: "10:00"
  };

  expect(camposCompletos(reservaValida)).toBeTruthy();
  expect(camposCompletos(reservaIncompleta)).toBeFalsy();
});


test('valida formato de mail', () => {
  expect(mailValido("usuario@mail.com")).toBe(true);
  expect(mailValido("usuariomail.com")).toBe(false);
  expect(mailValido("usuario@dominio")).toBe(false);
});
