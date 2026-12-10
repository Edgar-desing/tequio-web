// =======================================================
// 1. CARGAR DATOS INICIALES (CON RESPALDO AUTOMÁTICO)
// =======================================================

var respaldoCuentas = [
    { nombre: "Administrador General", correo: "admin@tequio.org", clave: "admin123", rol: "admin" },
    { nombre: "Carlos López", correo: "carlos@gmail.com", clave: "123", rol: "vecino" }
];

function inicializarBaseDatos() {
    fetch("datos/base_datos.json")
        .then(function(respuesta) {
            if (!respuesta.ok) throw new Error("No se encontró base_datos.json");
            return respuesta.json();
        })
        .then(function(datos) {
            if (!localStorage.getItem("bd_cuentas") || JSON.parse(localStorage.getItem("bd_cuentas")).length === 0) {
                localStorage.setItem("bd_cuentas", JSON.stringify(datos.cuentas));
            }
            if (!localStorage.getItem("bd_reportes")) {
                localStorage.setItem("bd_reportes", JSON.stringify(datos.reportes));
            }
            if (!localStorage.getItem("bd_mensajes")) {
                localStorage.setItem("bd_mensajes", JSON.stringify(datos.mensajes));
            }
            actualizarPantallaActual();
        })
        .catch(function() {
            if (!localStorage.getItem("bd_cuentas") || JSON.parse(localStorage.getItem("bd_cuentas")).length === 0) {
                localStorage.setItem("bd_cuentas", JSON.stringify(respaldoCuentas));
            }
        });
}

function actualizarPantallaActual() {
    if (document.getElementById("tablaReportesAdmin")) cargarAdminReportes();
    if (document.getElementById("tablaDudasAdmin")) cargarAdminDudas();
    if (document.getElementById("tablaCuentasAdmin")) cargarAdminCuentas();
    if (document.getElementById("listaTrabajos")) cargarCooperacion();
    if (document.getElementById("chatRespuestas")) cargarChatContacto();
}

inicializarBaseDatos();


// =======================================================
// 2. CREAR CUENTA E INICIAR SESIÓN
// =======================================================

function crearCuenta(event) {
    event.preventDefault();
    var nombre = document.getElementById("regNombre").value.trim();
    var correo = document.getElementById("regCorreo").value.trim();
    var clave = document.getElementById("regClave").value.trim();

    var listaCuentas = JSON.parse(localStorage.getItem("bd_cuentas")) || respaldoCuentas;

    var nuevaCuenta = {
        nombre: nombre,
        correo: correo,
        clave: clave,
        rol: "vecino"
    };

    listaCuentas.push(nuevaCuenta);
    localStorage.setItem("bd_cuentas", JSON.stringify(listaCuentas));
    localStorage.setItem("sesion_activa", JSON.stringify(nuevaCuenta));

    alert("¡Bienvenido a TEQUIO, " + nombre + "! Tu cuenta ha sido guardada.");
    window.location.href = "inicio.html";
}

function iniciarSesion(event) {
    event.preventDefault();
    var correo = document.getElementById("logCorreo").value.trim().toLowerCase();
    var clave = document.getElementById("logClave").value.trim();

    var listaCuentas = JSON.parse(localStorage.getItem("bd_cuentas"));
    
    if (!listaCuentas || listaCuentas.length === 0) {
        listaCuentas = respaldoCuentas;
        localStorage.setItem("bd_cuentas", JSON.stringify(listaCuentas));
    }

    var usuarioEncontrado = null;

    for (var i = 0; i < listaCuentas.length; i++) {
        if (listaCuentas[i].correo.toLowerCase() === correo && listaCuentas[i].clave === clave) {
            usuarioEncontrado = listaCuentas[i];
            break;
        }
    }

    if (usuarioEncontrado !== null) {
        localStorage.setItem("sesion_activa", JSON.stringify(usuarioEncontrado));

        if (usuarioEncontrado.rol === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "inicio.html";
        }
    } else {
        alert("Correo o contraseña incorrectos.");
    }
}

function cerrarSesion() {
    localStorage.removeItem("sesion_activa");
    window.location.href = "index.html";
}


// =======================================================
// 3. REPORTES VECINALES
// =======================================================

function guardarReporte(event) {
    event.preventDefault();
    var vecino = document.getElementById("repNombre").value;
    var categoria = document.getElementById("repCategoria").value;
    var descripcion = document.getElementById("repDescripcion").value;
    var ubicacion = document.getElementById("repUbicacion").value;

    var listaReportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];
    
    listaReportes.push({
        id: Date.now(),
        vecino: vecino,
        categoria: categoria,
        descripcion: descripcion,
        ubicacion: ubicacion,
        estado: "Por hacer",
        trabajador: "Sin asignar aún",
        reunido: 0
    });

    localStorage.setItem("bd_reportes", JSON.stringify(listaReportes));
    alert("¡Reporte enviado! Ya aparece en Cooperación Vecinal y en el panel del Administrador.");
    document.getElementById("formReporte").reset();
}


// =======================================================
// 4. CONTACTO Y CHAT DE RESPUESTAS PARA VECINOS
// =======================================================

function enviarContacto(event) {
    event.preventDefault();
    var nombre = document.getElementById("conNombre").value;
    var correo = document.getElementById("conCorreo").value;
    var motivo = document.getElementById("conMotivo").value;
    var mensaje = document.getElementById("conMensaje").value;

    var listaMensajes = JSON.parse(localStorage.getItem("bd_mensajes")) || [];

    listaMensajes.push({
        id: Date.now(),
        nombre: nombre,
        correo: correo,
        motivo: motivo,
        mensaje: mensaje,
        respuesta: ""
    });

    localStorage.setItem("bd_mensajes", JSON.stringify(listaMensajes));
    alert("¡Tu duda ha sido enviada! Cuando el administrador responda aparecerá en el chat.");
    document.getElementById("formContacto").reset();
    cargarChatContacto();
}

function cargarChatContacto() {
    var contenedorChat = document.getElementById("chatRespuestas");
    if (!contenedorChat) return;

    var mensajes = JSON.parse(localStorage.getItem("bd_mensajes")) || [];
    var sesion = JSON.parse(localStorage.getItem("sesion_activa"));
    contenedorChat.innerHTML = "";

    var hayMensajes = false;

    for (var i = 0; i < mensajes.length; i++) {
        var m = mensajes[i];
        if (!sesion || m.correo === sesion.correo || m.nombre === sesion.nombre) {
            hayMensajes = true;
            var bloqueRespuesta = "";

            if (m.respuesta && m.respuesta !== "") {
                bloqueRespuesta = "<div class='msg-admin'><strong>🛡️ Administrador:</strong><br>" + m.respuesta + "</div>";
            } else {
                bloqueRespuesta = "<div class='msg-pendiente'>⏳ Esperando respuesta del administrador...</div>";
            }

            contenedorChat.innerHTML += 
                "<div class='chat-item'>" +
                    "<div class='msg-vecino'><strong>👤 " + m.nombre + " (" + m.motivo + "):</strong><br>" + m.mensaje + "</div>" +
                    bloqueRespuesta +
                "</div>";
        }
    }

    if (!hayMensajes) {
        contenedorChat.innerHTML = "<p style='color:#777; text-align:center;'>Aún no has enviado preguntas. Escribe una duda arriba para iniciar el chat.</p>";
    }
}


// =======================================================
// 5. PANTALLAS INDIVIDUALES DEL ADMINISTRADOR
// =======================================================

function cargarAdminReportes() {
    var tablaReportes = document.getElementById("tablaReportesAdmin");
    if (!tablaReportes) return;

    var reportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];
    tablaReportes.innerHTML = "";

    for (var i = 0; i < reportes.length; i++) {
        var r = reportes[i];
        var estadoActual = r.estado ? r.estado : "Por hacer";

        tablaReportes.innerHTML += 
            "<tr>" +
                "<td>" + r.vecino + "</td>" +
                "<td>" + r.categoria + "</td>" +
                "<td>" + r.descripcion + " (" + r.ubicacion + ")</td>" +
                "<td>" +
                    "<select class='status-select' onchange='cambiarEstadoReporte(" + i + ", this)'>" +
                        "<option value='Por hacer' " + (estadoActual === "Por hacer" ? "selected" : "") + ">Por hacer</option>" +
                        "<option value='En curso' " + (estadoActual === "En curso" ? "selected" : "") + ">En curso</option>" +
                        "<option value='En revisión' " + (estadoActual === "En revisión" ? "selected" : "") + ">En revisión</option>" +
                        "<option value='Finalizados' " + (estadoActual === "Finalizados" ? "selected" : "") + ">Finalizados</option>" +
                    "</select>" +
                "</td>" +
            "</tr>";
    }
}

function cambiarEstadoReporte(indice, elementoSelect) {
    var nuevoEstado = elementoSelect.value.trim();
    var reportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];

    if (!reportes[indice]) return;

    if (nuevoEstado === "Finalizados") {
        reportes.splice(indice, 1);
        localStorage.setItem("bd_reportes", JSON.stringify(reportes));
        alert("¡Reporte finalizado! Se ha borrado de todas las pantallas.");
        cargarAdminReportes();
    } else {
        reportes[indice].estado = nuevoEstado;
        localStorage.setItem("bd_reportes", JSON.stringify(reportes));
        alert("Clasificación actualizada a: " + nuevoEstado);
        cargarAdminReportes();
    }
}

function cargarAdminDudas() {
    var tablaDudas = document.getElementById("tablaDudasAdmin");
    if (!tablaDudas) return;

    var mensajes = JSON.parse(localStorage.getItem("bd_mensajes")) || [];
    tablaDudas.innerHTML = "";

    for (var k = 0; k < mensajes.length; k++) {
        var m = mensajes[k];
        var estadoTexto = (m.respuesta && m.respuesta !== "") ? "✅ Respondida: " + m.respuesta : "⏳ Pendiente";

        tablaDudas.innerHTML += 
            "<tr>" +
                "<td>" + m.nombre + "<br><small style='color:#666;'>" + m.correo + "</small></td>" +
                "<td>" + m.motivo + "</td>" +
                "<td>" + m.mensaje + "</td>" +
                "<td><strong>" + estadoTexto + "</strong></td>" +
                "<td>" +
                    "<button type='button' class='btn btn-green' style='padding:0.4rem 0.7rem; font-size:0.85rem; margin-right:5px;' onclick='responderDuda(" + k + ")'>Responder</button>" +
                    "<button type='button' class='btn btn-danger' onclick='eliminarDuda(" + k + ")'>Borrar</button>" +
                "</td>" +
            "</tr>";
    }
}

function responderDuda(indice) {
    var mensajes = JSON.parse(localStorage.getItem("bd_mensajes")) || [];
    var respuesta = prompt("Escribe tu respuesta para " + mensajes[indice].nombre + ":");
    
    if (respuesta !== null && respuesta !== "") {
        mensajes[indice].respuesta = respuesta;
        localStorage.setItem("bd_mensajes", JSON.stringify(mensajes));
        alert("Respuesta enviada. El vecino ya puede verla en su chat de Contacto.");
        cargarAdminDudas();
    }
}

function eliminarDuda(indice) {
    var mensajes = JSON.parse(localStorage.getItem("bd_mensajes")) || [];
    mensajes.splice(indice, 1);
    localStorage.setItem("bd_mensajes", JSON.stringify(mensajes));
    alert("Mensaje eliminado.");
    cargarAdminDudas();
}

function cargarAdminCuentas() {
    var tablaCuentas = document.getElementById("tablaCuentasAdmin");
    if (!tablaCuentas) return;

    var cuentas = JSON.parse(localStorage.getItem("bd_cuentas")) || [];
    tablaCuentas.innerHTML = "";

    for (var j = 0; j < cuentas.length; j++) {
        var c = cuentas[j];
        tablaCuentas.innerHTML += 
            "<tr>" +
                "<td>" + c.nombre + "</td>" +
                "<td>" + c.correo + "</td>" +
                "<td>" + c.rol.toUpperCase() + "</td>" +
            "</tr>";
    }
}


// =======================================================
// 6. COOPERACIÓN VECINAL (DONAR SE ACTIVA AL SOLICITAR TRABAJO)
// =======================================================

function cargarCooperacion() {
    var contenedor = document.getElementById("listaTrabajos");
    if (!contenedor) return;

    var reportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];
    contenedor.innerHTML = "";

    for (var i = 0; i < reportes.length; i++) {
        var r = reportes[i];
        var dineroReunido = r.reunido ? r.reunido : 0;
        var encargado = r.trabajador ? r.trabajador : "Sin asignar aún";
        var botonesAccion = "";

        if (encargado === "Sin asignar aún") {
            botonesAccion = 
                "<p style='font-size: 0.85rem; color: #E07A5F; text-align: center;'>⚠️ Se necesita un vecino voluntario para activar las donaciones.</p>" +
                "<button type='button' class='btn btn-orange btn-block' onclick='solicitarTrabajo(" + i + ")'>🛠️ Solicitar hacer este trabajo</button>";
        } else {
            botonesAccion = 
                "<div class='coop-input-row'>" +
                    "<input type='number' id='montoCoop" + i + "' class='coop-input' placeholder='$ MXN' min='1'>" +
                    "<button type='button' class='btn btn-green' style='flex:1;' onclick='cooperarCantidad(" + i + ")'>💰 Cooperar</button>" +
                "</div>" +
                "<p style='font-size: 0.8rem; color: #2E7D32; text-align: center;'>✅ Trabajo asignado a " + encargado + "</p>";
        }

        contenedor.innerHTML += 
            "<article class='card card-cyan'>" +
                "<div class='card-body'>" +
                    "<span class='card-badge badge-cyan'>" + r.categoria + " (" + r.estado + ")</span>" +
                    "<h3>" + r.descripcion + "</h3>" +
                    "<p><strong>Ubicación:</strong> " + r.ubicacion + "</p>" +
                    "<p><strong>Reportado por:</strong> " + r.vecino + "</p>" +
                    "<p><strong>Encargado de repararlo:</strong> " + encargado + "</p>" +
                    "<div class='coop-box'>" +
                        "<p><strong>Bonificación reunida entre vecinos:</strong> $" + dineroReunido + " MXN</p>" +
                    "</div>" +
                "</div>" +
                "<div class='card-footer' style='display:flex; flex-direction:column; gap:0.6rem;'>" +
                    botonesAccion +
                "</div>" +
            "</article>";
    }
}

function cooperarCantidad(indice) {
    var cajaMonto = document.getElementById("montoCoop" + indice);
    var cantidad = parseInt(cajaMonto.value);

    if (isNaN(cantidad) || cantidad <= 0) {
        alert("Por favor, escribe una cantidad válida para cooperar.");
        return;
    }

    var reportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];
    var actual = reportes[indice].reunido ? reportes[indice].reunido : 0;
    reportes[indice].reunido = actual + cantidad;
    localStorage.setItem("bd_reportes", JSON.stringify(reportes));

    alert("¡Gracias! Has cooperado con $" + cantidad + " MXN para la bonificación.");
    cargarCooperacion();
}

function solicitarTrabajo(indice) {
    var sesion = JSON.parse(localStorage.getItem("sesion_activa"));
    var nombreUsuario = sesion ? sesion.nombre : "Vecino Voluntario";

    var reportes = JSON.parse(localStorage.getItem("bd_reportes")) || [];
    reportes[indice].trabajador = nombreUsuario;
    localStorage.setItem("bd_reportes", JSON.stringify(reportes));

    alert("¡Te has postulado para resolver este reporte! Las donaciones ya están activadas.");
    cargarCooperacion();
}


// =======================================================
// 7. MODALES DE PROYECTOS
// =======================================================

function abrirModal(id) {
    document.getElementById(id).style.display = "flex";
}

function cerrarModal(id) {
    document.getElementById(id).style.display = "none";
}


// =======================================================
// 8. OCULTAR / MOSTRAR MENÚ DE NAVEGACIÓN
// =======================================================

function toggleMenu(boton) {
    var menu = document.getElementById("navMenu");
    if (!menu) return;

    menu.classList.toggle("oculto");

    if (menu.classList.contains("oculto")) {
        boton.textContent = "Menú";
    } else {
        boton.textContent = "Ocultar";
    }
}
