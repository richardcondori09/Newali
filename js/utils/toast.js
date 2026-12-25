function mostrarNotificacion(mensaje, tipo = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast-box ${tipo === 'error' ? 'delete' : ''}`;
    const icon = tipo === 'error'
        ? '<i class="bi bi-exclamation-circle-fill"></i>'
        : '<i class="bi bi-check-circle-fill"></i>';
    toast.innerHTML = `${icon} <span>${mensaje}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, CONFIG.TOAST_DURATION);
}
