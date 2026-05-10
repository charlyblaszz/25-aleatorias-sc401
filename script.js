let preguntas = [];
let preguntaActual = 0;
let puntaje = 0;
let respondida = false;

// ✅ Función para mezclar y tomar 25 preguntas
function seleccionarPreguntasAleatorias(lista, cantidad) {
    let copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia.slice(0, cantidad);
}

// ✅ Cargar preguntas (con anti-caché)
function cargarExamen() {
    fetch("preguntas.json?v=" + new Date().getTime())
        .then(r => r.json())
        .then(data => {
            if (!Array.isArray(data) || data.length < 25) {
                alert("⚠️ Necesitas al menos 25 preguntas en el JSON");
                return;
            }

            preguntas = seleccionarPreguntasAleatorias(data, 25);
            preguntaActual = 0;
            puntaje = 0;
            respondida = false;

            mostrarPregunta();
        });
}

// ✅ Ejecutar al cargar la página
cargarExamen();

function mostrarPregunta() {
    respondida = false;

    const p = preguntas[preguntaActual];

    document.getElementById("numeroPregunta").innerText =
        `Pregunta ${preguntaActual + 1} de ${preguntas.length}`;

    document.getElementById("textoPregunta").innerText = p.pregunta;

    const opcionesDiv = document.getElementById("opciones");
    opcionesDiv.innerHTML = "";

    // ✅ YES / NO
    if (p.tipo === "yesno") {
        p.afirmaciones.forEach((af, index) => {
            opcionesDiv.innerHTML += `
                <div style="margin-bottom: 12px;">
                    <strong>${af.texto}</strong><br>
                    <label>
                        <input type="radio" name="af_${index}" value="Sí">
                        Sí
                    </label>
                    <label style="margin-left:15px;">
                        <input type="radio" name="af_${index}" value="No">
                        No
                    </label>
                </div>
            `;
        });
    } else {
        // ✅ OPCIÓN MÚLTIPLE
        for (let key in p.opciones) {
            opcionesDiv.innerHTML += `
                <label>
                    <input type="radio" name="respuesta" value="${key}">
                    ${key}. ${p.opciones[key]}
                </label><br>
            `;
        }
    }

    document.getElementById("resultado").innerText = "";
}

function verificarRespuesta() {
    if (respondida) return;

    const p = preguntas[preguntaActual];

    // ✅ YES / NO
    if (p.tipo === "yesno") {
        let todoCorrecto = true;

        for (let i = 0; i < p.afirmaciones.length; i++) {
            const radios = document.getElementsByName(`af_${i}`);
            let seleccion = "";

            for (let r of radios) {
                if (r.checked) {
                    seleccion = r.value;
                    break;
                }
            }

            if (seleccion === "") {
                document.getElementById("resultado").innerText =
                    "⚠️ Responde todas las afirmaciones.";
                return;
            }

            if (seleccion !== p.afirmaciones[i].respuestaCorrecta) {
                todoCorrecto = false;
            }
        }

        respondida = true;

        document.getElementById("resultado").innerText =
            todoCorrecto
                ? "✅ Todas las afirmaciones son correctas."
                : "❌ Hay una o más afirmaciones incorrectas.";

        if (todoCorrecto) puntaje++;
        return;
    }

    // ✅ OPCIÓN MÚLTIPLE
    const opciones = document.getElementsByName("respuesta");
    let respuestaUsuario = "";

    for (let opcion of opciones) {
        if (opcion.checked) {
            respuestaUsuario = opcion.value;
            break;
        }
    }

    if (respuestaUsuario === "") {
        document.getElementById("resultado").innerText =
            "⚠️ Selecciona una respuesta.";
        return;
    }

    respondida = true;

    if (respuestaUsuario === p.respuestaCorrecta) {
        puntaje++;
        document.getElementById("resultado").innerText =
            `✅ Correcto\n\n${p.explicacion}`;
    } else {
        document.getElementById("resultado").innerText =
            `❌ Incorrecto\n\n${p.explicacion}`;
    }
}

function siguientePregunta() {
    if (!respondida) {
        document.getElementById("resultado").innerText =
            "⚠️ Debes responder la pregunta antes de continuar.";
        return;
    }

    if (preguntaActual < preguntas.length - 1) {
        preguntaActual++;
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}

function saltarPregunta() {
    respondida = true;

    if (preguntaActual < preguntas.length - 1) {
        preguntaActual++;
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}

function mostrarResultadoFinal() {
    document.getElementById("numeroPregunta").innerText = "Examen finalizado";
    document.getElementById("textoPregunta").innerText =
        `Tu calificación final es: ${puntaje} de ${preguntas.length}`;

    document.getElementById("opciones").innerHTML = "";

    const porcentaje = Math.round((puntaje / preguntas.length) * 100);

    document.getElementById("resultado").innerText =
        `Resultado: ${porcentaje}%\n` +
        (porcentaje >= 70 ? "🎉 APROBADO" : "❌ NO APROBADO");

    document.getElementById("btnReiniciar").style.display = "inline-block";
}

// ✅ Reiniciar con nuevo examen aleatorio
function reiniciarExamen() {
    document.getElementById("btnReiniciar").style.display = "none";
    document.getElementById("resultado").innerText = "";

    cargarExamen();
}