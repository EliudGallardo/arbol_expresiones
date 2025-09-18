const btn1 = document.getElementById("btn_generar");
const arbol = document.getElementById("contenido_arbol");

const estilos = {
    color: "blue",
    endPlug: "behind",
    startPlug: "behind"
};

let contadorID = 0;

// Crear nodo para números
const nodo = (valor, id) => {
    return "<span id='" + id + "' class='btn btn-success rounded-circle'>" + valor + "</span>";
};

// Crear nodo para operadores
const nodoOp = (valor, id) => {
    return "<span id='" + id + "' class='btn btn-primary rounded-circle'>" + valor + "</span>";
};

// Verifica que los paréntesis estén balanceados
const parentesisBalanceados = (cadena) => {
    cadena = cadena.replace(/\s+/g, "");
    let contador = 0;
    for (let i = 0; i < cadena.length; i++) {
        if (cadena[i] === "(") {
            contador++;
        } else if (cadena[i] === ")") {
            contador--;
            if (contador < 0) {
                return false;
            }
        }
    }
    return contador === 0;
};

// Verifica que la expresión sea válida (sin errores como ++ o terminar en -)
const expresionValida = (expr) => {
    expr = expr.replace(/\s+/g, "");

    const operadoresRepetidos = /[+\-*/]{2,}/;
    if (operadoresRepetidos.test(expr)) {
        return false;
    }

    if (/^[+\*/]/.test(expr)) {
        return false;
    }

    let exprSinPar = expr;
    while (exprSinPar.endsWith(")")) {
        exprSinPar = exprSinPar.slice(0, -1);
    }
    if (/[+\-*/]$/.test(exprSinPar)) {
        return false;
    }

    const errorOperadorAntesDeCerrar = /\([+\/*]/;
    if (errorOperadorAntesDeCerrar.test(expr)) {
        return false;
    }

    return true;
};

// 🔍 NUEVA VALIDACIÓN: estructura correcta de subexpresiones
const estructuraValida = (expr) => {
    expr = expr.replace(/\s+/g, "");

    if (!parentesisBalanceados(expr)) {
        return false;
    }

    const esSubexpresionValida = (subexpr) => {
        if (subexpr === "") return false;

        while (
            subexpr[0] === "(" &&
            subexpr[subexpr.length - 1] === ")" &&
            parentesisBalanceados(subexpr.substring(1, subexpr.length - 1))
        ) {
            subexpr = subexpr.substring(1, subexpr.length - 1);
        }

        let nivel = 0;
        let operadores = 0;

        for (let i = 0; i < subexpr.length; i++) {
            const c = subexpr[i];
            if (c === "(") nivel++;
            else if (c === ")") nivel--;
            else if ((c === "+" || c === "-" || c === "*" || c === "/") && nivel === 0) {
                operadores++;
            }
        }

        return operadores <= 1;
    };

    const stack = [];
    let nivel = 0;
    let lastIndex = 0;

    for (let i = 0; i < expr.length; i++) {
        const c = expr[i];
        if (c === "(") nivel++;
        else if (c === ")") nivel--;
        else if ((c === "+" || c === "-" || c === "*" || c === "/") && nivel === 0) {
            stack.push(expr.substring(lastIndex, i));
            lastIndex = i + 1;
        }
    }

    stack.push(expr.substring(lastIndex));

    for (const sub of stack) {
        if (!esSubexpresionValida(sub)) {
            return false;
        }
    }

    return true;
};

// Calcula cuántos nodos hay
const calcularAnchura = (expr) => {
    if (expr === "") {
        return 1;
    }

    if (
        expr[0] === "(" &&
        expr[expr.length - 1] === ")" &&
        parentesisBalanceados(expr.substring(1, expr.length - 1))
    ) {
        expr = expr.substring(1, expr.length - 1);
    }

    let nivelPar = 0;
    let opIndex = -1;
    let op = "";

    for (let i = 0; i < expr.length; i++) {
        const c = expr[i];
        if (c === "(") {
            nivelPar++;
        } else if (c === ")") {
            nivelPar--;
        } else if (nivelPar === 0) {
            if (c === "+" || c === "-") {
                opIndex = i;
                op = c;
                break;
            } else if ((c === "*" || c === "/") && opIndex === -1) {
                opIndex = i;
                op = c;
            }
        }
    }

    if (opIndex !== -1) {
        const izquierda = expr.substring(0, opIndex);
        const derecha = expr.substring(opIndex + 1);
        return calcularAnchura(izquierda) + calcularAnchura(derecha);
    }

    return 1;
};

const dibujar = (expr, parentID, nivel, offsetX) => {
    if (
        expr[0] === "(" &&
        expr[expr.length - 1] === ")" &&
        parentesisBalanceados(expr.substring(1, expr.length - 1))
    ) {
        expr = expr.substring(1, expr.length - 1);
    }

    let nivelPar = 0;
    let opIndex = -1;
    let op = "";

    for (let i = 0; i < expr.length; i++) {
        const c = expr[i];
        if (c === "(") {
            nivelPar++;
        } else if (c === ")") {
            nivelPar--;
        } else if (nivelPar === 0) {
            if (c === "+" || c === "-") {
                opIndex = i;
                op = c;
                break;
            } else if ((c === "*" || c === "/") && opIndex === -1) {
                opIndex = i;
                op = c;
            }
        }
    }

    const currentID = "n" + contadorID;
    contadorID++;

    let nodoHTML = "";
    if (opIndex !== -1) {
        nodoHTML = nodoOp(op, currentID);
    } else {
        nodoHTML = nodo(expr, currentID);
    }

    const ancho = calcularAnchura(expr);
    const nodoX = offsetX + (ancho * 100) / 2;
    const nodoY = nivel * 100;

    const div = document.createElement("div");
    div.style.position = "absolute";
    div.style.top = nodoY + "px";
    div.style.left = nodoX + "px";
    div.innerHTML = nodoHTML;

    arbol.appendChild(div);

    if (parentID !== null) {
        new LeaderLine(
            document.getElementById(parentID),
            document.getElementById(currentID),
            estilos
        );
    }

    if (opIndex !== -1) {
        const izquierda = expr.substring(0, opIndex);
        const derecha = expr.substring(opIndex + 1);

        const izquierdaAnchura = calcularAnchura(izquierda);

        dibujar(izquierda, currentID, nivel + 1, offsetX);
        dibujar(derecha, currentID, nivel + 1, offsetX + izquierdaAnchura * 100);
    }
};

// botón para generar árbol
btn1.addEventListener("click", () => {
    const expresion = document.getElementById("expresion").value;

    const regex = /^[0-9+\-*/() ]+$/;
    if (!regex.test(expresion)) {
        alert("Solo números, operadores y paréntesis");
        return;
    }

    if (!expresionValida(expresion)) {
        alert("La expresión no es válida. Revisa los operadores.");
        return;
    }

    if (!parentesisBalanceados(expresion)) {
        alert("Paréntesis mal balanceados");
        return;
    }

    //  validación de estructura()
    if (!estructuraValida(expresion)) {
        alert("La estructura de la expresión no es válida. Asegúrate de agrupar correctamente con paréntesis.");
        return;
    }

    arbol.innerHTML = "";
    contadorID = 0;

    dibujar(expresion, null, 0, 0);
});
