class Paciente {
    constructor(dni, nombre, apellido, fechaNacimiento = "", telefono = "", correo = "") {
        this.dni = String(dni).trim();
        this.nombre = nombre;
        this.apellido = apellido;
        this.fechaNacimiento = fechaNacimiento;
        this.telefono = telefono;
        this.correo = correo;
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
        this.dni = String(nuevoDni).trim();
    }

    toString() {
        return this.nombre + " " + this.apellido;
    }
}

class Turno {
    constructor(id, dniPaciente, tipoAtencion, especialidad, fecha, hora = "") {
        this.id = id;
        this.dniPaciente = String(dniPaciente).trim();
        this.tipoAtencion = tipoAtencion || "Consulta";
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


class SistemaTurnos {
    constructor() {
        this.pacientes = [];
        this.turnos = [];
        this.empleados = [];
        this.cargarDatos();
    }

    cargarDatos() {
        const pacientesGuardados = localStorage.getItem("pacientes");
        const turnosGuardados = localStorage.getItem("turnos");
        const empleadosGuardados = localStorage.getItem("empleados");

        if (pacientesGuardados != null) {
            this.pacientes = JSON.parse(pacientesGuardados);
        }
        if (turnosGuardados != null) {
            this.turnos = JSON.parse(turnosGuardados);
        }
        if (empleadosGuardados != null) {
            this.empleados = JSON.parse(empleadosGuardados);
        }
    }

    guardarDatos() {
        localStorage.setItem("pacientes", JSON.stringify(this.pacientes));
        localStorage.setItem("turnos", JSON.stringify(this.turnos));
        localStorage.setItem("empleados", JSON.stringify(this.empleados));
    }

    buscarPaciente(dni) {
        const dniBuscado = String(dni).trim();
        for (let i = 0; i < this.pacientes.length; i++) {
            if (String(this.pacientes[i].dni).trim() === dniBuscado) {
                return this.pacientes[i];
            }
        }
        return null;
    }

    registrarPaciente(paciente) {
        if (this.buscarPaciente(paciente.dni) != null) {
            return false;
        }
        this.pacientes.push(paciente);
        this.guardarDatos();
        return true;
    }

    registrarEmpleado(empleado) {
        this.empleados.push(empleado);
        this.guardarDatos();
    }

    buscarTurno(id) {
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].id == id) {
                return this.turnos[i];
            }
        }
        return null;
    }

    listarTurnos() {
        return this.turnos;
    }

    listarTurnosPorDNI(dni) {
        const dniBuscado = String(dni).trim();
        const resultado = [];
        for (let i = 0; i < this.turnos.length; i++) {
            if (String(this.turnos[i].dniPaciente).trim() === dniBuscado) {
                resultado.push(this.turnos[i]);
            }
        }
        return resultado;
    }

    horarioDisponible(especialidad, fecha, hora = "", idExcluir = null) {
        for (let i = 0; i < this.turnos.length; i++) {
            const turnoActual = this.turnos[i];
            if (
                turnoActual.id != idExcluir &&
                turnoActual.especialidad === especialidad &&
                turnoActual.fecha === fecha &&
                (turnoActual.hora || "") === (hora || "") &&
                turnoActual.estado !== "Cancelado"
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

    cancelarTurno(id) {
        const turno = this.buscarTurno(id);
        if (turno == null || turno.estado === "Cancelado") {
            return false;
        }
        turno.estado = "Cancelado";
        this.guardarDatos();
        return true;
    }

    modificarTurno(id, nuevosDatos) {
        const turno = this.buscarTurno(id);
        if (turno == null) {
            return false;
        }
        if (!this.horarioDisponible(nuevosDatos.especialidad, nuevosDatos.fecha, nuevosDatos.hora, id)) {
            return false;
        }
        if (nuevosDatos.tipoAtencion !== undefined) {
            turno.tipoAtencion = nuevosDatos.tipoAtencion;
        }
        turno.especialidad = nuevosDatos.especialidad;
        turno.fecha = nuevosDatos.fecha;
        if (nuevosDatos.hora !== undefined) {
            turno.hora = nuevosDatos.hora;
        }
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

    generarID() {
        let mayorID = 0;
        for (let i = 0; i < this.turnos.length; i++) {
            if (this.turnos[i].id > mayorID) {
                mayorID = this.turnos[i].id;
            }
        }
        return mayorID + 1;
    }

    generarIdTurno() {
        return this.generarID();
    }
}

const SistemaTurno = SistemaTurnos;
const sistema = new SistemaTurnos();


function mostrarTurnos(listaTurnos) {
    const cuerpoTabla = document.getElementById("tablaTurnos");
    if (cuerpoTabla) {
        cuerpoTabla.replaceChildren();
        for (let i = 0; i < listaTurnos.length; i++) {
            const turno = listaTurnos[i];
            const fila = document.createElement("tr");
            const paciente = sistema.buscarPaciente(turno.dniPaciente);
            const nombrePaciente = paciente ? paciente.nombre + " " + paciente.apellido : "Paciente no encontrado";

            const datos = [
                turno.id,
                turno.dniPaciente,
                nombrePaciente,
                turno.tipoAtencion || "Consulta",
                turno.especialidad,
                turno.fecha,
                turno.hora || "-",
                turno.estado
            ];

            for (let j = 0; j < datos.length; j++) {
                const celda = document.createElement("td");
                celda.textContent = datos[j];
                fila.appendChild(celda);
            }

            const celdaAcciones = document.createElement("td");

            const btnModificar = document.createElement("button");
            btnModificar.type = "button";
            btnModificar.className = "btn btn-sm btn-outline-primary me-1";
            btnModificar.textContent = "Modificar";
            btnModificar.addEventListener("click", function () {
                cargarFormularioGestion(turno);
            });
            celdaAcciones.appendChild(btnModificar);

            if (turno.estado !== "Cancelado") {
                const btnCancelar = document.createElement("button");
                btnCancelar.type = "button";
                btnCancelar.className = "btn btn-sm btn-warning me-1";
                btnCancelar.textContent = "Cancelar";
                btnCancelar.addEventListener("click", function () {
                    if (confirm("¿Desea cancelar este turno?")) {
                        sistema.cancelarTurno(turno.id);
                        mostrarTurnos(sistema.listarTurnos());
                    }
                });
                celdaAcciones.appendChild(btnCancelar);
            }

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "btn btn-sm btn-danger";
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", function () {
                if (confirm("¿Desea eliminar definitivamente este turno?")) {
                    sistema.eliminarTurno(turno.id);
                    mostrarTurnos(sistema.listarTurnos());
                }
            });
            celdaAcciones.appendChild(btnEliminar);

            fila.appendChild(celdaAcciones);
            cuerpoTabla.appendChild(fila);
        }
    }

    const resultadoTurno = document.getElementById("resultadoTurno");
    if (resultadoTurno) {
        if (listaTurnos.length === 0) {
            resultadoTurno.textContent = "No hay turnos para mostrar.";
        } else {
            let texto = "";
            for (let i = 0; i < listaTurnos.length; i++) {
                const t = listaTurnos[i];
                texto += "ID " + t.id + " (DNI " + t.dniPaciente + ", " + t.especialidad + ", " + t.fecha + ", " + t.estado + ") | ";
            }
            resultadoTurno.textContent = texto;
        }
    }
}

function cargarFormularioGestion(turno) {
    const formularioGestion = document.getElementById("formularioGestion");
    const tituloFormulario = document.getElementById("tituloFormulario");
    if (!formularioGestion) return;

    const inputId = document.getElementById("idTurno");
    const inputDni = document.getElementById("dniGestion");
    const selectTipo = document.getElementById("tipoGestion");
    const selectEsp = document.getElementById("especialidadGestion");
    const inputFecha = document.getElementById("fechaGestion");
    const selectHora = document.getElementById("horaGestion");

    if (inputId) inputId.value = turno.id;
    if (inputDni) inputDni.value = turno.dniPaciente;
    if (selectTipo) selectTipo.value = turno.tipoAtencion || "Consulta";
    if (selectEsp) selectEsp.value = turno.especialidad;
    if (inputFecha) inputFecha.value = turno.fecha;
    if (selectHora) selectHora.value = turno.hora || "";
    if (tituloFormulario) tituloFormulario.textContent = "Modificar turno";

    formularioGestion.hidden = false;
}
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

        const nuevoPaciente = new Paciente(dni, nombre, apellido, fechaNac);
        if (!sistema.registrarPaciente(nuevoPaciente)) {
            alert("Ya existe un paciente con ese DNI.");
            return;
        }

        alert("Paciente registrado en Plantitas Verdes.");
        formPaciente.reset();
    });
}

const formEmpleado = document.querySelector("#empleados form");
if (formEmpleado) {
    formEmpleado.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const nombre = document.getElementById("emp_nombre").value.trim();
        const apellido = document.getElementById("emp_apellido").value.trim();
        const especialidad = document.getElementById("emp_especialidad").value;
        const codigo = document.getElementById("emp_codigo").value;

        if (!nombre || !apellido || !especialidad || !codigo) {
            alert("Completá todos los datos del empleado.");
            return;
        }

        sistema.registrarEmpleado({ nombre, apellido, especialidad, codigo });
        alert("Empleado registrado correctamente.");
        formEmpleado.reset();
    });
}

const formTurno = document.querySelector("#turnos form");
if (formTurno) {
    formTurno.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const dni = document.getElementById("T_paciente").value.trim();
        const especialidad = document.getElementById("T_especialidad").value;
        const fecha = document.getElementById("T_fecha").value;
        const horaEl = document.getElementById("T_hora");
        const tipoEl = document.getElementById("T_tipo");
        const hora = horaEl ? horaEl.value : "";
        const tipoAtencion = tipoEl && tipoEl.value ? tipoEl.value : "Consulta";

        if (!dni || !especialidad || !fecha) {
            alert("Completá DNI, especialidad y fecha.");
            return;
        }

        const nuevoTurno = new Turno(sistema.generarID(), dni, tipoAtencion, especialidad, fecha, hora);
        if (sistema.registrarTurno(nuevoTurno)) {
            alert("Turno agendado con éxito.");
            mostrarTurnos(sistema.listarTurnos());
            formTurno.reset();
        } else {
            alert("Ese horario y especialidad ya están ocupados.");
        }
    });
}

const formGestionTurno = document.getElementById("formGestionTurno");
if (formGestionTurno) {
    formGestionTurno.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const id = document.getElementById("idTurno").value;
        const dni = document.getElementById("dniGestion").value.trim();
        const tipoAtencion = document.getElementById("tipoGestion").value;
        const especialidad = document.getElementById("especialidadGestion").value;
        const fecha = document.getElementById("fechaGestion").value;
        const hora = document.getElementById("horaGestion").value;

        if (!dni || !tipoAtencion || !especialidad || !fecha || !hora) {
            alert("Complete todos los campos.");
            return;
        }

        const fechaSeleccionada = new Date(fecha + "T00:00:00");
        const fechaActual = new Date();
        fechaActual.setHours(0, 0, 0, 0);
        if (fechaSeleccionada < fechaActual) {
            alert("No puede seleccionar una fecha pasada.");
            return;
        }

        const nuevosDatos = { tipoAtencion, especialidad, fecha, hora };

        if (id === "") {
            const nuevoTurno = new Turno(sistema.generarID(), dni, tipoAtencion, especialidad, fecha, hora);
            if (sistema.registrarTurno(nuevoTurno)) {
                alert("Turno registrado correctamente.");
            } else {
                alert("El horario seleccionado ya está ocupado.");
                return;
            }
        } else {
            const turno = sistema.buscarTurno(Number(id));
            if (turno == null) {
                alert("No se encontró el turno.");
                return;
            }
            if (turno.estado === "Cancelado") {
                alert("No se puede modificar un turno cancelado.");
                return;
            }
            if (String(turno.dniPaciente).trim() !== dni) {
                alert("No se puede cambiar el paciente de un turno existente.");
                return;
            }
            if (sistema.modificarTurno(Number(id), nuevosDatos)) {
                alert("Turno modificado correctamente.");
            } else {
                alert("El nuevo horario seleccionado ya está ocupado.");
                return;
            }
        }

        const formularioGestion = document.getElementById("formularioGestion");
        if (formularioGestion) formularioGestion.hidden = true;
        formGestionTurno.reset();
        mostrarTurnos(sistema.listarTurnos());
    });
}

const btnNuevoTurno = document.getElementById("btnNuevoTurno");
if (btnNuevoTurno && formGestionTurno) {
    btnNuevoTurno.addEventListener("click", function () {
        formGestionTurno.reset();
        const inputId = document.getElementById("idTurno");
        const tituloFormulario = document.getElementById("tituloFormulario");
        const formularioGestion = document.getElementById("formularioGestion");
        if (inputId) inputId.value = "";
        if (tituloFormulario) tituloFormulario.textContent = "Registrar nuevo turno";
        if (formularioGestion) formularioGestion.hidden = false;
    });
}

const btnCancelarFormulario = document.getElementById("btnCancelarFormulario");
if (btnCancelarFormulario && formGestionTurno) {
    btnCancelarFormulario.addEventListener("click", function () {
        const formularioGestion = document.getElementById("formularioGestion");
        if (formularioGestion) formularioGestion.hidden = true;
        formGestionTurno.reset();
    });
}

const btnVerPacientes = document.getElementById("btnVerPacientes");
const resultadoTurno = document.getElementById("resultadoTurno");
if (btnVerPacientes && resultadoTurno) {
    btnVerPacientes.addEventListener("click", function () {
        if (sistema.pacientes.length === 0) {
            resultadoTurno.textContent = "No hay pacientes registrados todavía.";
            return;
        }
        let texto = "";
        for (let i = 0; i < sistema.pacientes.length; i++) {
            const p = sistema.pacientes[i];
            texto += p.nombre + " " + p.apellido + " - DNI: " + p.dni + " | ";
        }
        resultadoTurno.textContent = texto;
    });
}

const btnVerTurnos = document.getElementById("btnVerTurnos");
if (btnVerTurnos) {
    btnVerTurnos.addEventListener("click", function () {
        mostrarTurnos(sistema.listarTurnos());
    });
}

const btnBuscar = document.getElementById("btnBuscar");
if (btnBuscar) {
    btnBuscar.addEventListener("click", function () {
        const dni = document.getElementById("buscarDNI").value.trim();
        if (dni === "") {
            alert("Ingresá un DNI para buscar.");
            return;
        }
        mostrarTurnos(sistema.listarTurnosPorDNI(dni));
    });
}

const btnMostrarTodos = document.getElementById("btnMostrarTodos");
if (btnMostrarTodos) {
    btnMostrarTodos.addEventListener("click", function () {
        const inputBuscar = document.getElementById("buscarDNI");
        if (inputBuscar) inputBuscar.value = "";
        mostrarTurnos(sistema.listarTurnos());
    });
}

const btnCancelarTurno = document.getElementById("btnCancelarTurno");
if (btnCancelarTurno) {
    btnCancelarTurno.addEventListener("click", function () {
        const id = prompt("Ingresá el ID del turno a cancelar:");
        if (id == null || id.trim() === "") return;

        if (sistema.cancelarTurno(Number(id))) {
            alert("Turno cancelado.");
            mostrarTurnos(sistema.listarTurnos());
        } else {
            alert("No se pudo cancelar el turno.");
        }
    });
}

const btnEliminarTurno = document.getElementById("btnEliminarTurno");
if (btnEliminarTurno) {
    btnEliminarTurno.addEventListener("click", function () {
        const id = prompt("Ingresá el ID del turno a eliminar:");
        if (id == null || id.trim() === "") return;

        if (sistema.eliminarTurno(Number(id))) {
            alert("Turno eliminado.");
            mostrarTurnos(sistema.listarTurnos());
        } else {
            alert("No se pudo eliminar el turno.");
        }
    });
}

mostrarTurnos(sistema.listarTurnos());