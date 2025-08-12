class Sistema {
  constructor() {
    this.reservas = [];
  } 

    // Este método simula reservas ya existentes
  precargarReservas() {
    this.reservas.push(
      { nombre: "Juan Pérez", celular:"099123456", mail: "juan.perez@mail.com", barbero: "JAVIER", servicio: "Color",fecha: "2025-08-14", hora: "09:00" },
      { nombre: "Adrian García", celular:"099435678", mail: "adrian.garcia@mail.com", barbero: "JUAN", servicio: "Color", fecha: "2025-08-14", hora: "09:00" },
      { nombre: "Eduardo Soto", celular:"099435678", mail: "eduardo.soto@mail.com", barbero: "JAVIER", servicio: "Color",fecha: "2025-08-14", hora: "09:30" },
      { nombre: "Javier Magallanes", celular:"099123456", mail: "javier.magallanes@mail.com", barbero: "JAVIER", servicio: "Color", fecha: "2025-08-14", hora: "11:30" },
      { nombre: "Fabricio Leal", celular:"099123456", mail: "fabricio.leal@mail.com", barbero: "JAVIER", servicio: "Color",fecha: "2025-08-14", hora: "10:30" },
      { nombre: "Francisco Ruiz", celular:"099123456", mail: "fransisco.ruiz@mail.com", barbero: "JAVIER", servicio: "Color", fecha: "2025-08-14", hora: "12:30" },
      { nombre: "Martin Ferreira", celular:"099123456", mail: "martin.ferreira@mail.com", barbero: "NICO",  servicio: "Color",fecha: "2025-08-14", hora: "09:30" },
      { nombre: "Arturo Vidal", celular:"099123456", mail: "arturito@mail.com", barbero: "NICO", servicio: "Color", fecha: "2025-08-18", hora: "10:30" },
      { nombre: "Cristian Rodriguez", celular:"091432765", mail: "Cristian.Rodriguez@mail.com", barbero: "NICO",  servicio: "Color",fecha: "2025-08-18", hora: "09:30" }
    );
  }
  

  // Método para obtener los horarios ocupados de un barbero en una fecha
  obtenerHorariosOcupados(barbero, fecha) {
    return this.reservas
      .filter(r => r.barbero === barbero && r.fecha === fecha)
      .map(r => r.hora);
  }

  // Método para agregar una nueva reserva
  agregarReserva(reserva) {
    this.reservas.push(reserva);
  }
}
global.Sistema = Sistema;
module.exports = { Sistema };