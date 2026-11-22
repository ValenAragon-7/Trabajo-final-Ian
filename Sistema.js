class Turno {
    constructor(id, dniPaciente, especialidad, fecha, hora = "") {
        this.id = id;
        this.dniPaciente = dniPaciente;
        this.especialidad = especialidad;
        this.fecha = fecha;
        this.hora = hora;
        this.estado = "Pendiente";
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

    listarTurnos() {
        return this.turnos;
    }

    listarTurnosPorDNI(dni) {
        let resultado = [];
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].dniPaciente == dni) {
                resultado.push(this.turnos[i]);
            }
        }
        return resultado;
    }

    cancelarTurno(id) {
        let turno = this.buscarTurno(id);
        if (turno == null || turno.estado === "Cancelado") {
            return false;
        }
        turno.estado = "Cancelado";
        this.guardarDatos();
        return true;
    }

    eliminarTurno(id) {
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].id == id) {
                this.turnos.splice(i, 1);
                this.guardarDatos();
                return true;
            }
        }
        return false;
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

        const nuevoTurno = new Turno(sistema.generarIdTurno(), dni, especialidad, fecha);
        if (sistema.registrarTurno(nuevoTurno)) {
            alert("Turno agendado con éxito.");
            mostrarTurnos(sistema.listarTurnos());
            formTurno.reset();
        } else {
            alert("Ese horario y especialidad ya están ocupados.");
        }
    });
}

const btnVerPacientes = document.getElementById("btnVerPacientes");
const listaPacientes = document.getElementById("listaPacientes");

if (btnVerPacientes && listaPacientes) {
    btnVerPacientes.addEventListener("click", function () {
        if (sistema.pacientes.length === 0) {
            listaPacientes.innerHTML = "<p class='text-muted'>No hay pacientes registrados todavía.</p>";
            return;
        }

        let html = "<ul class='list-group'>";
        for (let i = 0; i < sistema.pacientes.length; i++) {
            let p = sistema.pacientes[i];
            html += `<li class="list-group-item">
                <strong>${p.nombre} ${p.apellido}</strong> — DNI: ${p.dni} (Nac.: ${p.fechaNacimiento})
            </li>`;
        }
        html += "</ul>";
        listaPacientes.innerHTML = html;
    });
}

const btnVerTurnos = document.getElementById("btnVerTurnos");
const listaTurnos = document.getElementById("listaTurnos");

if (btnVerTurnos && listaTurnos) {
    btnVerTurnos.addEventListener("click", function () {
        if (sistema.turnos.length === 0) {
            listaTurnos.innerHTML = "<p class='text-muted'>No hay turnos agendados todavía.</p>";
            return;
        }

        let html = "<ul class='list-group'>";
        for (let i = 0; i < sistema.turnos.length; i++) {
            let t = sistema.turnos[i];
            let pac = sistema.buscarPaciente(t.dniPaciente);
            let nombrePac = pac ? `${pac.nombre} ${pac.apellido}` : "DNI no registrado";

            html += `<li class="list-group-item">
                <strong>Turno #${t.id}</strong> — ${nombrePac} (DNI: ${t.dniPaciente}) |
                ${t.especialidad} | Fecha: ${t.fecha}
            </li>`;
        }
        html += "</ul>";
        listaTurnos.innerHTML = html;
    });
}

const tablaTurnos = document.getElementById("tablaTurnos");
const buscarDNI = document.getElementById("buscarDNI");
const btnBuscar = document.getElementById("btnBuscar");
const btnMostrarTodos = document.getElementById("btnMostrarTodos");

function mostrarTurnos(listaTurnos) {
    if (!tablaTurnos) return;

    tablaTurnos.replaceChildren();

    for (let i = 0; i < listaTurnos.length; i++) {
        let turno = listaTurnos[i];
        let fila = document.createElement("tr");

        let paciente = sistema.buscarPaciente(turno.dniPaciente);
        let nombrePaciente = "Paciente no encontrado";
        if (paciente != null) {
            nombrePaciente = paciente.nombre + " " + paciente.apellido;
        }

        let datos = [
            turno.id,
            turno.dniPaciente,
            nombrePaciente,
            turno.especialidad,
            turno.fecha,
            turno.hora || "",
            turno.estado || "Pendiente"
        ];

        for (let j = 0; j < datos.length; j++) {
            let celda = document.createElement("td");
            celda.textContent = datos[j];
            fila.appendChild(celda);
        }

        let celdaAcciones = document.createElement("td");

        if (turno.estado !== "Cancelado") {
            let btnCancelar = document.createElement("button");
            btnCancelar.type = "button";
            btnCancelar.textContent = "Cancelar";
            btnCancelar.className = "btn btn-warning btn-sm me-1";
            btnCancelar.addEventListener("click", function () {
                if (confirm("¿Desea cancelar este turno?")) {
                    sistema.cancelarTurno(turno.id);
                    mostrarTurnos(sistema.listarTurnos());
                }
            });
            celdaAcciones.appendChild(btnCancelar);
        }

        let btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.className = "btn btn-danger btn-sm";
        btnEliminar.addEventListener("click", function () {
            if (confirm("¿Desea eliminar definitivamente este turno?")) {
                sistema.eliminarTurno(turno.id);
                mostrarTurnos(sistema.listarTurnos());
            }
        });
        celdaAcciones.appendChild(btnEliminar);

        fila.appendChild(celdaAcciones);
        tablaTurnos.appendChild(fila);
    }
}

if (btnBuscar && buscarDNI) {
    btnBuscar.addEventListener("click", function () {
        let dni = buscarDNI.value.trim();
        if (dni === "") {
            alert("Ingrese un DNI para realizar la búsqueda.");
            return;
        }
        let resultado = sistema.listarTurnosPorDNI(dni);
        mostrarTurnos(resultado);
    });
}

if (btnMostrarTodos && buscarDNI) {
    btnMostrarTodos.addEventListener("click", function () {
        buscarDNI.value = "";
        mostrarTurnos(sistema.listarTurnos());
    });
}

mostrarTurnos(sistema.listarTurnos());