import { request, showDialog, setBusy } from './common.js';

const albumDeleteForm = document.getElementById('delete-album');
const confirmDelete = document.getElementById('confirm-delete');

// Show the confirmation only on the first visit after saving the album.
try {
    if (sessionStorage.getItem('savedAlbum') === window.location.pathname) {
        sessionStorage.removeItem('savedAlbum');
        showDialog('Álbum guardado', 'Los datos del álbum se han guardado correctamente.');
    }
} catch (error) {
    console.log('Confirmation unavailable');
}

async function sendDeleteRequest(url, button, errorTitle) {
    setBusy(button, true);
    try {
        await request(url, { method: 'POST' });
        return true;
    } catch (error) {
        showDialog(errorTitle, error.message);
        return false;
    } finally {
        setBusy(button, false);
    }
}

albumDeleteForm.onsubmit = function (event) {
    event.preventDefault();
    showDialog('Borrar álbum', '¿Quieres borrar este álbum y todas sus reseñas?', true);
};

confirmDelete.onclick = async function () {
    const deleted = await sendDeleteRequest(albumDeleteForm.action, confirmDelete, 'No se pudo borrar el álbum');
    if (deleted) {
        window.location.href = '/';
    }
};

