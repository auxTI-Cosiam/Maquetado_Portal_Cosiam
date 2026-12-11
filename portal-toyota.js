// Pega aquí arriba todo tu bloque const datosCalendarioComedores = { ... };
// (Omitido aquí para ahorrar espacio, pero usa el tuyo exacto)

// ---------------------------------------------------------
// 1. LÓGICA DEL FORMULARIO DINÁMICO (CUESTIONARIO)
// ---------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    const selectComedor = document.getElementById('select-comedor');
    const selectEquipo = document.getElementById('select-equipo');

    if(selectComedor && selectEquipo) {
        selectComedor.addEventListener('change', function() {
            const comedorElegido = this.value; // 'central', 'prensas', 'ensamble'
            
            // Limpiar opciones anteriores
            selectEquipo.innerHTML = '<option value="">Seleccione una máquina específica...</option>';
            
            if (comedorElegido && datosCalendarioComedores[comedorElegido]) {
                const equipos = datosCalendarioComedores[comedorElegido];
                
                // Opción para mantenimiento general
                selectEquipo.innerHTML += `<option value="general" style="font-weight:bold;">🛠️ REVISIÓN GENERAL DEL COMEDOR (${equipos.length} Equipos)</option>`;
                
                // Llenar con el inventario real
                equipos.forEach(eq => {
                    selectEquipo.innerHTML += `<option value="${eq.id}">${eq.equipo}</option>`;
                });
            }
        });
    }
});

// ---------------------------------------------------------
// 2. LÓGICA DEL MODAL DEL CALENDARIO
// ---------------------------------------------------------
let comedorActual = 'central';

function abrirCalendarioModal() {
    const modal = document.getElementById('modal-calendario');
    if(modal) {
        modal.style.display = 'flex';
        cargarTablaModal('central'); // Carga por defecto el central
    }
}

function cerrarCalendarioModal() {
    document.getElementById('modal-calendario').style.display = 'none';
}

function cambiarComedorModal(comedor, event) {
    comedorActual = comedor;
    // Quitar clase active de todas las pestañas
    const botones = document.querySelectorAll('.tab-btn');
    botones.forEach(btn => btn.classList.remove('active'));
    // Activar la pestaña clickeada
    if(event) event.target.classList.add('active');
    
    cargarTablaModal(comedor);
}

function cargarTablaModal(comedor) {
    const tbody = document.getElementById('cuerpo-tabla-calendario');
    if(!tbody) return;
    
    tbody.innerHTML = '';
    const items = datosCalendarioComedores[comedor] || [];
    
    items.forEach(row => {
        let tr = document.createElement('tr');
        // Pintar "X" en azul/rojo para que resalte
        let celdasMeses = row.meses.map(m => {
            let color = m === 'X' ? 'var(--brand-blue)' : '#ccc';
            return `<td style="text-align:center; color:${color}; font-weight:bold;">${m}</td>`;
        }).join('');
        
        tr.innerHTML = `
            <td>${row.id}</td>
            <td style="text-align:left; font-size:12px;">${row.equipo}</td>
            <td style="font-size:12px;">${row.frecuencia}</td>
            ${celdasMeses}
        `;
        tbody.appendChild(tr);
    });
}

// --- NUEVO SISTEMA DE NOTIFICACIONES TOAST ---
function mostrarToast(mensaje, tipo = 'success') {
    const contenedor = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    
    let icon = tipo === 'success' ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-triangle-exclamation"></i>';
    
    toast.innerHTML = `${icon} <span>${mensaje}</span>`;
    contenedor.appendChild(toast);

    // Eliminar del código después de 4.5 segundos
    setTimeout(() => { toast.remove(); }, 4500);
}

// --- REEMPLAZA TU ALERTA DE ERROR POR ESTA ---
function reportarError() {
    let reporte = prompt("Describa el hallazgo o equipo faltante en el sistema:");
    if(reporte && reporte.trim() !== "") {
        mostrarToast(`Alerta interna enviada a Operaciones. Ticket Generado.`, 'error');
    }
}

// --- ACTUALIZAR BOTONES DE LAS FILAS DE LA TABLA ---
// Dentro de tu tr.innerHTML donde estaban los botones de la tabla, cambia el alert() por mostrarToast()
// Ejemplo de cómo debe quedar tu <td class="row-actions"> en la función renderizarTabla:
/*
<td class="row-actions">
    <button class="btn-row" title="Ver Historial" onclick="mostrarToast('Abriendo expediente del equipo ${row.id}...', 'success')"><i class="fa-solid fa-clock-rotate-left"></i></button>
    <button class="btn-row" title="Ver QR" onclick="mostrarToast('Descargando Ficha Técnica QR...', 'success')"><i class="fa-solid fa-qrcode"></i></button>
</td>
*/

// --- EFECTO DE CARGA PARA LOS FILTROS ---
// Reemplaza tu función aplicarFiltros() con esta para añadir el spinner de carga:
function aplicarFiltros() {
    const texto = document.getElementById('searchInput').value.toLowerCase();
    const zona = document.getElementById('zonaFilter').value;
    const estado = document.getElementById('estadoFilter').value;
    const tbody = document.getElementById('tabla-body');

    // 1. Mostrar Spinner de carga
    tbody.innerHTML = `<tr><td colspan="19">
        <div class="loader-container" style="display: block;">
            <div class="spinner"></div>
            <strong style="font-size: 14px;">Consultando base de datos segura...</strong>
        </div>
    </td></tr>`;

    // 2. Simular tiempo de respuesta de servidor (400ms)
    setTimeout(() => {
        const filtrados = todosLosEquipos.filter(eq => {
            const checkTexto = eq.equipo.toLowerCase().includes(texto) || eq.tipo.toLowerCase().includes(texto);
            const checkZona = zona === 'todos' || eq.zonaFiltro === zona;
            const checkEstado = estado === 'todos' || eq.estado === estado;
            return checkTexto && checkZona && checkEstado;
        });
        
        procesarVista(filtrados);
    }, 400); // 400ms de retraso para dar sensación de procesamiento masivo
}