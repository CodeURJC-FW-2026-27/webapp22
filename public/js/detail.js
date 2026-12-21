import { request, showDialog, setBusy } from './common.js';
import { watchFields, saveForm, clearErrors } from './forms.js';

const albumDeleteForm = document.getElementById('delete-album');
const confirmDelete = document.getElementById('confirm-delete');
const reviews = document.getElementById('reviews');
const empty = document.getElementById('empty');
const newReview = document.getElementById('new-review');

// Show the confirmation only on the first visit after saving the album.
try {
    if (sessionStorage.getItem('savedAlbum') === window.location.pathname) {
        sessionStorage.removeItem('savedAlbum');
        showDialog('Álbum guardado', 'Los datos del álbum se han guardado correctamente.');
    }
} catch (error) {
    console.log('Confirmation unavailable');
}

// [P3-18] Album and review deletion share the same request, spinner and error handling.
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

// [P3-22] Ask for confirmation before deleting the album and its reviews.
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

// [P3-15] Delete the review with AJAX and remove its card without reloading the page.
async function deleteReview(item, form) {
    const button = form.getElementsByTagName('button')[0];
    const deleted = await sendDeleteRequest(form.action, button, 'No se pudo borrar la reseña');
    if (deleted) {
        item.remove();
        empty.hidden = reviews.getElementsByClassName('review').length > 0;
    }
}

async function saveReview(form, item) {
    const html = await saveForm(form);
    if (!html) {
        return;
    }
    if (!item) {
        item = document.createElement('div');
        item.classList.add('col-lg-6', 'col-12', 'review');
        // [P3-13] Append the new review to the list and automatically clear its form.
        reviews.appendChild(item);
        form.reset();
        clearErrors(form);
        empty.hidden = true;
    }
    // Only this card changes. Other open editors keep their unsaved text.
    // [P3-13] [P3-16] Display the saved review and reconnect the updated card controls.
    item.innerHTML = html;
    connectReview(item);
    showDialog('Reseña guardada', 'La lista de reseñas se ha actualizado.');
}

// New and existing cards use the same controls.
function connectReview(item) {
    const article = item.getElementsByTagName('article')[0];
    const editor = item.getElementsByClassName('editor')[0];
    const form = item.getElementsByClassName('review-form')[0];
    const deleteForm = item.getElementsByClassName('delete-review')[0];
    watchFields(form);

    // [P3-16] Switch the review card to its prefilled edit form.
    item.getElementsByClassName('edit-review')[0].onclick = function () {
        article.hidden = true;
        editor.hidden = false;
    };
    item.getElementsByClassName('cancel')[0].onclick = function () {
        form.reset();
        clearErrors(form);
        editor.hidden = true;
        article.hidden = false;
    };
    // [P3-16] [P3-17] Submit the edited review without reloading and reuse the creation checks.
    form.onsubmit = function (event) {
        event.preventDefault();
        saveReview(form, item);
    };
    deleteForm.onsubmit = function (event) {
        event.preventDefault();
        deleteReview(item, deleteForm);
    };
}

watchFields(newReview);
// [P3-11] Create a review without reloading the album detail page.
newReview.onsubmit = function (event) {
    event.preventDefault();
    saveReview(newReview);
};
for (const item of reviews.getElementsByClassName('review')) {
    connectReview(item);
}
