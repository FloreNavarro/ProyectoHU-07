(() => {
    'use strict'

    let carrito = [];

    // Elementos del DOM
    const contadorCarrito = document.getElementById('carrito-contador');
    const contenedorItems = document.getElementById('carrito-items');
    const totalCarrito = document.getElementById('carrito-total');
    const formulario = document.querySelector('.needs-validation');
    const textareaDetalles = document.getElementById('pedido-detalles');

    // 1. Escuchar clicks globales para agregar productos
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-agregar') || e.target.closest('.btn-agregar')) {
            const boton = e.target.classList.contains('btn-agregar') ? e.target : e.target.closest('.btn-agregar');
            
            const producto = {
                id: boton.dataset.id,
                nombre: boton.dataset.nombre,
                precio: parseInt(boton.dataset.precio),
                cantidad: 1
            };

            agregarAlCarrito(producto);
        }
    });

    // 2. Añadir o incrementar cantidad
    function agregarAlCarrito(productoNuevo) {
        const existe = carrito.find(item => item.id === productoNuevo.id);

        if (existe) {
            existe.cantidad++;
        } else {
            carrito.push(productoNuevo);
        }
        actualizarInterfaz();
    }

    // 3. Eliminar un producto por completo del carrito
    window.eliminarDelCarrito = (id) => {
        carrito = carrito.filter(item => item.id !== id.toString());
        actualizarInterfaz();
    };

    // 4. Actualizar toda la interfaz de forma limpia
    function actualizarInterfaz() {
        const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        if (contadorCarrito) contadorCarrito.textContent = totalItems;

        if (carrito.length === 0) {
            if (contenedorItems) contenedorItems.innerHTML = '<p class="text-muted text-center m-3">El carrito está vacío.</p>';
            if (totalCarrito) totalCarrito.textContent = '$0';
            if (textareaDetalles) textareaDetalles.value = '';
            return;
        }

        let sumaTotal = 0;
        let textoPedidoFormulario = 'Hola, me gustaría pedir:\n';
        let htmlAcumulado = ''; // ✔️ Creamos un acumulador vacío

        carrito.forEach(item => {
            const subtotal = item.precio * item.cantidad;
            sumaTotal += subtotal;

            textoPedidoFormulario += `- ${item.cantidad}x ${item.nombre} ($${subtotal})\n`;

            // ✔️ Acumulamos el string de HTML sin tocar el DOM todavía
            htmlAcumulado += `
                <div class="list-group-item d-flex justify-content-between align-items-center py-2 text-dark bg-light rounded mb-2">
                    <div>
                        <h6 class="mb-0 fw-bold">${item.nombre}</h6>
                        <small class="text-muted">${item.cantidad} x $${item.precio}</small>
                    </div>
                    <div class="d-flex align-items-center gap-2">
                        <span class="fw-bold text-primary">$${subtotal}</span>
                        <button class="btn btn-sm btn-link text-danger p-0" onclick="eliminarDelCarrito(${item.id})">
                            <i class="bi bi-trash fs-5"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        // ✔️ Modificamos el DOM una única vez al terminar el bucle
        if (contenedorItems) {
            contenedorItems.innerHTML = htmlAcumulado;
        }

        if (totalCarrito) totalCarrito.textContent = `$${sumaTotal}`;
        textoPedidoFormulario += `\nTotal estimado: $${sumaTotal}`;

        if (textareaDetalles) {
            textareaDetalles.value = textoPedidoFormulario;
        }
    }

    // 5. Validación y envío final a WhatsApp
    if (formulario) {
        formulario.addEventListener('submit', event => {
            event.preventDefault();
            event.stopPropagation();

            if (!formulario.checkValidity()) {
                formulario.classList.add('was-validated');
                return;
            }

            if (carrito.length === 0) {
                alert('⚠️ Tu carrito está vacío. Añade algunas empanadas primero.');
                return;
            }

            const nombre = document.getElementById('nombre').value;
            const telefono = document.getElementById('telefono').value;
            const detallesDelTexto = textareaDetalles.value;

            let mensaje = `*NUEVO PEDIDO - DOÑA CARMEN* 🥟\n\n`;
            mensaje += `👤 *Cliente:* ${nombre}\n`;
            mensaje += `📞 *Contacto:* ${telefono}\n\n`;
            mensaje += `🛒 *Detalle del Pedido:*\n${detallesDelTexto}\n`;

            const numeroWhatsApp = "542613837315"; 
            const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
            window.open(url, '_blank');
            
            carrito = [];
            actualizarInterfaz();
            formulario.reset();
            formulario.classList.remove('was-validated');
        }, false);
    }

})();