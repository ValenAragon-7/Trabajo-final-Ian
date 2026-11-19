class turno {
    constructor(id, dniPaciente, especialidad, fecha, hora = "") {
        this.id = id;
        this.dniPaciente = dniPaciente;
        this.especialidad = especialidad;
        this.fecha = fecha;
        this.hora = hora;
    }
    getId() {
        return this.id;
    }
    getDniPaciente() {
        return this.dniPaciente;
    }
    getEspecialidad() {
        return this.especialidad;
    }
    getFecha() {
        return this.fecha;
    }
    setEspecialidad(nuevaEspecialidad) {
        this.especialidad = nuevaEspecialidad;
    }
}

class Paciente {
    constructor(nombre, apellido, fechaNacimiento, dni) {
        this.nombre = nombre;
        this.apellido = apellido;
        this.fechaNacimiento = fechaNacimiento;
        this.dni = dni;
    }
    getNombre() {
        return this.nombre;
    }
    getApellido() {
        return this.apellido;
    }
    getDni() {
        return this.dni;
    }
    setNombre(nuevoNombre) {
        this.nombre = nuevoNombre;
    }
    setDni(nuevoDni) {
        this.dni = nuevoDni;
    }
}

class SistemaTurno {
    constructor() {
        this.pacientes = [];
        this.turnos = [];
        this.cargarDatos();
    }

    cargarDatos() {
        let pacientes = localStorage.getItem("pacientes");
        let turnosData = localStorage.getItem("turnos");
        if (pacientes != null) {
            this.pacientes = JSON.parse(pacientes);
        }
        if (turnosData != null) {
            this.turnos = JSON.parse(turnosData);
        }
    }

    guardarDatos() {
        localStorage.setItem("pacientes", JSON.stringify(this.pacientes));
        localStorage.setItem("turnos", JSON.stringify(this.turnos));
    }

    buscarPaciente(dni) {
        for (let i = 0; i < this.pacientes.length; i++) {
            if (this.pacientes[i].dni == dni) {
                return this.pacientes[i];
            }
        }
        return null;
    }

    buscarTurno(id) {
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].id == id) {
                return this.turnos[i];
            }
        }
        return null;
    }

    horarioDisponible(especialidad, fecha, hora = "", idExcluir = null) {
        for (let i = 0; i < this.turnos.length; i++) {
            let tActual = this.turnos[i];
            if (
                tActual.id != idExcluir &&
                tActual.especialidad === especialidad &&
                tActual.fecha === fecha &&
                (tActual.hora || "") === hora
            ) {
                return false;
            }
        }
        return true;
    }

    registrarTurno(turnoNuevo) {
        if (!this.horarioDisponible(turnoNuevo.especialidad, turnoNuevo.fecha, turnoNuevo.hora)) {
            return false;
        }
        this.turnos.push(turnoNuevo);
        this.guardarDatos();
        return true;
    }

    generarIdTurno() {
        let mayor = 0;
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].id > mayor) {
                mayor = this.turnos[i].id;
            }
        }
        return mayor + 1;
    }
}

const sistema = new SistemaTurno();

const formPaciente = document.querySelector("#pacientes form");
if (formPaciente) {
    formPaciente.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const nombre = document.getElementById("nom_paci").value.trim();
        const apellido = document.getElementById("apell_paci").value.trim();
        const fechaNac = document.getElementById("fec_naci_paci").value;
        const dni = document.getElementById("dni_paci").value.trim();

        if (!nombre || !apellido || !fechaNac || !dni) {
            alert("Completá todos los datos del paciente.");
            return;
        }
        if (sistema.buscarPaciente(dni) != null) {
            alert("Ya existe un paciente con ese DNI.");
            return;
        }

        sistema.pacientes.push(new Paciente(nombre, apellido, fechaNac, dni));
        sistema.guardarDatos();
        alert("Paciente registrado en Plantitas Verdes.");
        formPaciente.reset();
    });
}

const formTurno = document.querySelector("#turnos form");
if (formTurno) {
    formTurno.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const dni = document.getElementById("T_paciente").value.trim();
        const especialidad = document.getElementById("T_especialidad").value;
        const fecha = document.getElementById("T_fecha").value;

        if (!dni || !especialidad || !fecha) {
            alert("Completá DNI, especialidad y fecha.");
            return;
        }

        const nuevoTurno = new turno(sistema.generarIdTurno(), dni, especialidad, fecha);
        if (sistema.registrarTurno(nuevoTurno)) {
            alert("Turno agendado con éxito.");
            formTurno.reset();
        } else {
            alert("Ese horario y especialidad ya están ocupados.");
        }
    });
}