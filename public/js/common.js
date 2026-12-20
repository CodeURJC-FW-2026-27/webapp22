// Bootstrap opens and closes this dialog without leaving the current page.
const dialog = new bootstrap.Modal(document.getElementById('dialog'));
const confirmDelete = document.getElementById('confirm-delete');

function showDialog(title, message, askDelete = false) {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('message').textContent = message;
    document.getElementById('close-dialog').textContent = askDelete ? 'Cancelar' : 'Cerrar';
    confirmDelete.hidden = !askDelete;
    dialog.show();
}

// Fetch resolves even on HTTP errors, so check the status before using the text.
async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        throw new Error('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    }
    const text = await response.text();
    if (!response.ok) throw new Error(text);
    return text;
}

// Keep the button label visible and prevent a second click while waiting.
function setBusy(button, busy) {
    button.disabled = busy;
    if (busy) {
        button.insertAdjacentHTML('beforeend',
            ' <span class="spinner-border spinner-border-sm" role="status" aria-label="Procesando"></span>');
    } else {
        button.querySelector('.spinner-border').remove();
    }
}
