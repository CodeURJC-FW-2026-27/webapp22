import { sendAjaxRequest, showDialog, setButtonLoading } from './common.js';
import { enableLiveValidation, validateAndSubmitForm, clearErrors } from './forms.js';

const albumDeleteForm = document.getElementById('delete-album');
const confirmDelete = document.getElementById('confirm-delete');
const reviews = document.getElementById('reviews');
const emptyReviewsMessage = document.getElementById('empty');
const newReviewForm = document.getElementById('new-review');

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
    setButtonLoading(button, true);
    try {
        await sendAjaxRequest(url, { method: 'POST' });
        return true;
    } catch (error) {
        showDialog(errorTitle, error.message);
        return false;
    } finally {
        setButtonLoading(button, false);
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
async function submitReviewDeletion(reviewCard, form) {
    const button = form.getElementsByTagName('button')[0];
    const deleted = await sendDeleteRequest(form.action, button, 'No se pudo borrar la reseña');
    if (deleted) {
        reviewCard.remove();
        emptyReviewsMessage.hidden = reviews.getElementsByClassName('review').length > 0;
    }
}

async function submitReviewForm(form, reviewCard) {
    const html = await validateAndSubmitForm(form);
    if (!html) {
        return;
    }
    if (!reviewCard) {
        reviewCard = document.createElement('div');
        reviewCard.classList.add('col-lg-6', 'col-12', 'review');
        // [P3-13] Append the new review to the list and automatically clear its form.
        reviews.appendChild(reviewCard);
        form.reset();
        clearErrors(form);
        emptyReviewsMessage.hidden = true;
    }
    // Only this card changes. Other open editors keep their unsaved text.
    // [P3-13] [P3-16] Display the saved review and reconnect the updated card controls.
    reviewCard.innerHTML = html;
    setupReviewEvents(reviewCard);
    showDialog('Reseña guardada', 'La lista de reseñas se ha actualizado.');
}

function setupReviewEditButtons(reviewCard, form) {
    const reviewContent = reviewCard.getElementsByTagName('article')[0];
    const reviewEditor = reviewCard.getElementsByClassName('editor')[0];

    // [P3-16] Switch the review card to its prefilled edit form.
    reviewCard.getElementsByClassName('edit-review')[0].onclick = function () {
        reviewContent.hidden = true;
        reviewEditor.hidden = false;
    };
    reviewCard.getElementsByClassName('cancel')[0].onclick = function () {
        form.reset();
        clearErrors(form);
        reviewEditor.hidden = true;
        reviewContent.hidden = false;
    };
}

// New and existing cards use the same controls.
function setupReviewEvents(reviewCard) {
    const form = reviewCard.getElementsByClassName('review-form')[0];
    const deleteForm = reviewCard.getElementsByClassName('delete-review')[0];
    enableLiveValidation(form);
    setupReviewEditButtons(reviewCard, form);

    // [P3-16] [P3-17] Submit the edited review without reloading and reuse the creation checks.
    form.onsubmit = function (event) {
        event.preventDefault();
        submitReviewForm(form, reviewCard);
    };
    deleteForm.onsubmit = function (event) {
        event.preventDefault();
        submitReviewDeletion(reviewCard, deleteForm);
    };
}

enableLiveValidation(newReviewForm);
// [P3-11] Create a review without reloading the album detail page.
newReviewForm.onsubmit = function (event) {
    event.preventDefault();
    submitReviewForm(newReviewForm);
};
for (const reviewCard of reviews.getElementsByClassName('review')) {
    setupReviewEvents(reviewCard);
}
