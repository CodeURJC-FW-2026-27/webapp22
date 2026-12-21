// [P3-22] Create one Bootstrap modal for confirmation and error dialogs.
const dialog = new bootstrap.Modal(document.getElementById('dialog'));

// [P3-08] [P3-14] [P3-22] Display errors in a Bootstrap dialog that the user can close.
export function showDialog(title, message, askDelete = false) {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('message').textContent = message;
    document.getElementById('close-dialog').textContent = askDelete ? 'Cancelar' : 'Cerrar';
    document.getElementById('confirm-delete').hidden = !askDelete;
    dialog.show();
}

// Fetch also returns a response for HTTP errors.
export async function sendAjaxRequest(url, options = {}) {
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

// [P3-18] Show the spinner and disable the button during AJAX submissions and deletions.
export function setButtonLoading(button, busy) {
    button.disabled = busy;
    button.getElementsByClassName('spinner-border')[0].hidden = !busy;
}
