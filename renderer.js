const codigo = document.getElementById('codigo');
const producto = document.getElementById('producto');
const cantidad = document.getElementById('cantidad');
const precio = document.getElementById('precio');
const categoria = document.getElementById('categoria'); 

const btnGuardar = document.getElementById('btnGuardar');
const btnLimpiar = document.getElementById('btnLimpiar');

const tablaProductos = document.getElementById('tablaProductos');
const totalInventario = document.getElementById('totalInventario');

let productos = [];
let indiceEditar = null;

// Evento para Guardar / Editar
btnGuardar.addEventListener('click', function(){
    if(codigo.value === '' || producto.value === '' || cantidad.value === '' || precio.value === '' || categoria.value === ''){
        alert('Por favor, complete todos los campos');
        return;
    }

    if(Number(precio.value) <= 0 || Number(cantidad.value) <= 0){
        alert('El precio y la cantidad deben ser mayores a cero');
        return;
    }

    let nuevoProducto = {
        codigo: codigo.value,
        producto: producto.value,
        cantidad: Number(cantidad.value),
        precio: Number(precio.value),
        categoria: categoria.value
    };

    if(indiceEditar === null){ 
        productos.push(nuevoProducto);     
    }else{
        productos[indiceEditar] = nuevoProducto;
        indiceEditar = null; 
        btnGuardar.textContent = 'Guardar producto';
    }

    mostrarProductos(); 
    limpiarFormulario(); 
});

btnLimpiar.addEventListener('click', limpiarFormulario);

function mostrarProductos() {
    tablaProductos.innerHTML = "";
    let sumaInventario = 0;

    productos.forEach(function(item, index){
        let totalProducto = item.precio * item.cantidad;
        sumaInventario += totalProducto;
    
        let fila = document.createElement("tr");
        fila.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.codigo}</td>
        <td>${item.producto}</td>
        <td>${item.categoria}</td>
        <td>L. ${item.precio.toFixed(2)}</td>
        <td>${item.cantidad}</td>
        <td>L. ${totalProducto.toFixed(2)}</td>
        <td>
            <button class="btnEditar" data-index="${index}">Editar</button>
            <button class="btnEliminar" data-index="${index}">Eliminar</button>
        </td>`;

        tablaProductos.appendChild(fila);
    });
    
    totalInventario.textContent = sumaInventario.toFixed(2);
}

tablaProductos.addEventListener('click', function(e) {
    if (e.target.classList.contains('btnEditar')) {
        const index = e.target.getAttribute('data-index');
        editarProducto(index);
    }
    if (e.target.classList.contains('btnEliminar')) {
        const index = e.target.getAttribute('data-index');
        eliminarProducto(index);
    }
});

function editarProducto(index) {
    let item = productos[index];
    codigo.value = item.codigo;
    producto.value = item.producto; 
    categoria.value = item.categoria; 
    precio.value = item.precio;
    cantidad.value = item.cantidad;

    indiceEditar = index;
    btnGuardar.textContent = "Actualizar producto";
}

function eliminarProducto(index) {
    let confirmar = confirm("¿Está seguro de eliminar este producto?");
    if(confirmar){
        productos.splice(index, 1);
        mostrarProductos();
        limpiarFormulario(); 
    }
}

function limpiarFormulario() {
    codigo.value = "";
    producto.value = "";
    categoria.value = "";
    precio.value = "";
    cantidad.value = "";
    indiceEditar = null;
    btnGuardar.textContent = "Guardar producto";
}

const btnPDF = document.getElementById('btnPDF');

btnPDF.addEventListener('click', function() {
    if (productos.length === 0) {
        alert("No hay productos en el inventario para generar un reporte.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SISTEMA DE INVENTARIO", 14, 20);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Reporte General de Existencias", 14, 26);
    
    const fechaActual = new Date().toLocaleString();
    doc.text(`Fecha de generación: ${fechaActual}`, 14, 32);

    const columnas = ["No.", "Código", "Producto", "Categoría", "Precio", "Cantidad", "Total"];
    
    let sumaInventario = 0;
    const filas = productos.map(function(item, index) {
        let totalProducto = item.precio * item.cantidad;
        sumaInventario += totalProducto;
        
        return [
            index + 1,
            item.codigo,
            item.producto,
            item.categoria,
            `L. ${item.precio.toFixed(2)}`,
            item.cantidad,
            `L. ${totalProducto.toFixed(2)}`
        ];
    });

    filas.push([
        "", "", "", "", "", 
        "TOTAL INVENTARIO:", 
        `L. ${sumaInventario.toFixed(2)}`
    ]);

    doc.autoTable({
        head: [columnas],
        body: filas,
        startY: 38, 
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] },
        didParseCell: function(data) {
            if (data.row.index === filas.length - 1) {
                data.cell.styles.fontStyle = 'bold';
                if(data.column.index === 5 || data.column.index === 6) {
                    data.cell.styles.fillColor = [235, 245, 251]; 
                }
            }
        }
    });

    const fechaNombre = new Date().toISOString().slice(0,10);
    doc.save(`Reporte_Inventario_${fechaNombre}.pdf`);
});