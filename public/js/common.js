const dialog = new bootstrap.Modal(document.getElementById('dialog'));

export function showDialog(title, message, askDelete = false) {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('message').textContent = message;
    document.getElementById('close-dialog').textContent = askDelete ? 'Cancelar' : 'Cerrar';
    document.getElementById('confirm-delete').hidden = !askDelete;
    dialog.show();
}

// Fetch also returns a response for HTTP errors.
export async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        throw new Error('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    }
    if (!response.ok) {
        throw new Error(await response.text());
    }
    return response;
}

export function setBusy(button, busy) {
    button.disabled = busy;
    button.getElementsByClassName('spinner-border')[0].hidden = !busy;
}
