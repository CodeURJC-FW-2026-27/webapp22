import { showDialog } from './common.js';

// Show the confirmation only on the first visit after saving the album.
try {
    if (sessionStorage.getItem('savedAlbum') === window.location.pathname) {
        sessionStorage.removeItem('savedAlbum');
        showDialog('Álbum guardado', 'Los datos del álbum se han guardado correctamente.');
    }
} catch (error) {
    console.log('Confirmation unavailable');
}

