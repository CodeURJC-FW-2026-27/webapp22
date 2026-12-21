import { albumFormats } from './formats.js';
import express from 'express';
import * as albums from './albums.js';
import * as views from './viewModels.js';
import { readText } from '../public/js/rules.js';
import { getAlbum, deleteAlbum, deleteReview } from './albums.js';

import { validateAlbum, validateReview } from './validation.js';
import { albumRules, dateRules } from '../public/js/rules.js';

import { receiveCover, validateCover, removeCover } from './uploads.js';
import { storeAlbum } from './albumStorage.js';
import { redirectToError, getLastError } from './errors.js';

// Group catalogue, album and review endpoints in one Express router.
const router = express.Router();
export default router;

let lastConfirmation = null;

// Store confirmation details in memory and redirect cleanly to /confirmacion.
function redirectToConfirmation(res, confirmationData) {
    lastConfirmation = confirmationData;
    return res.redirect('/confirmacion');
}

// Render the shared error view at /error with clean URL.
router.get('/error', (req, res) => {
    const errorData = getLastError() || {
        pageTitle: 'Error',
        messages: ['Ha ocurrido un error inesperado.'],
        returnUrl: '/',
        returnLabel: 'Volver al catálogo'
    };
    res.render('error', errorData);
});

// Render the shared confirmation view at /confirmacion with clean URL.
router.get('/confirmacion', (req, res) => {
    const confirmationData = lastConfirmation || {
        pageTitle: 'Operación completada',
        messages: ['La operación se ha realizado correctamente.'],
        returnUrl: '/',
        returnLabel: 'Volver al catálogo'
    };
    res.render('confirmation', confirmationData);
});

// Catalogue. Send a full page first and just the cards on later requests.
function firstPage(req, res) {
    return showCatalogue(res, 1, true);
}

router.get('/', firstPage);
router.get('/detail', firstPage);

router.get('/catalogue', (req, res) => {
    const page = readText(req.query.page);
    if (!/^[1-9][0-9]{0,8}$/.test(page)) {
        return res.status(400).send('Página no válida.');
    }
    return showCatalogue(res, Number(page), false);
});

async function showCatalogue(res, page, fullPage) {
    const filter = albums.createAlbumFilter(res.locals.searchTitle, res.locals.selectedFormat);
    const records = await albums.getAlbumsPage(page, filter);
    for (const album of records) {
        views.prepareCard(album);
    }
    if (fullPage) {
        const total = await albums.countAlbums(filter);
        res.render('index', { albums: records, total: total });
    } else {
        res.render('album-cards', { albums: records });
    }
}

// Load one album and prepare its reviews for the detail page.
router.get('/albums/:id', async (req, res) => {
    const album = await getAlbum(req.params.id);

    if (!album) return showMissingAlbum(res);

    views.prepareCard(album);
    album.displayFormat = albumFormats.find(format => format.value === album.format)?.label || album.format;
    album.displayReleaseDate = formatDate(album.release_date);

    for (const review of album.reviews) {
        review.displayDate = formatDate(review.review_date);
        review.albumId = album._id;
    }

    res.render('detail', {
        pageTitle: album.album_title,
        reviewForm: makeReviewForm(album._id),
        album: album
    });
});

// Delete a review and distinguish a missing album from a missing review.
router.post('/albums/:id/reviews/:reviewId/delete', async (req, res) => {
    const deleted = await deleteReview(req.params.id, req.params.reviewId);
    if (!deleted) {
        if (!await getAlbum(req.params.id)) return showMissingAlbum(res);
        return showMissingReview(res, req.params.id);
    }
    return redirectToConfirmation(res, {
        pageTitle: 'Reseña eliminada',
        messages: ['La reseña se ha eliminado correctamente.'],
        returnUrl: '/albums/' + req.params.id,
        returnLabel: 'Volver al álbum'
    });
});

// Load the selected review into the shared editing form.
router.get('/albums/:id/reviews/:reviewId/edit', async (req, res) => {
    const album = await getAlbum(req.params.id);
    if (!album) return showMissingAlbum(res);
    const review = album.reviews.find(item => String(item._id) === req.params.reviewId);
    if (!review) return showMissingReview(res, req.params.id);
    res.render('edit-review', {
        pageTitle: 'Editar reseña',
        albumTitle: album.album_title,
        reviewForm: makeReviewForm(album._id, review)
    });
});

// Build the shared review form model for creation or editing.
function makeReviewForm(albumId, review = {}) {
    const isEditing = Boolean(review._id);
    // Provide rating choices with the current value marked as selected.
    const ratings = [];
    for (let value = 1; value <= 5; value++) {
        ratings.push({ value: value, selected: value === review.rating });
    }
    return {
        review: review, ratings: ratings, dateRules: dateRules, isEditing: isEditing,
        action: '/albums/' + albumId + '/reviews' + (isEditing ? '/' + review._id + '/edit' : ''),
        heading: isEditing ? 'Modifica tu reseña' : '¡Deja tu reseña!',
        submitLabel: isEditing ? 'Guardar' : 'Crear',
        cancelUrl: '/albums/' + albumId
    };
}

// Both review operations use the same validation and saving function.
router.post('/albums/:id/reviews', saveReview);
router.post('/albums/:id/reviews/:reviewId/edit', saveReview);

// Validate and save a review belonging to the requested album.
async function saveReview(req, res) {
    const album = await getAlbum(req.params.id);
    if (!album) return showMissingAlbum(res);
    // An empty ID means creation; an existing ID means editing.
    const reviewId = req.params.reviewId || '';
    if (reviewId && !album.reviews.some(item => String(item._id) === reviewId)) {
        return showMissingReview(res, req.params.id);
    }
    const { review, errors } = validateReview(req.body || {}, album.reviews, reviewId);
    if (errors.length > 0) return showReviewErrors(req, res, errors);

    const saved = await albums.saveReview(album, review, reviewId);
    if (!saved) {
        return showReviewErrors(req, res, ['Las reseñas han cambiado. Vuelve a intentarlo.']);
    }
    return redirectToConfirmation(res, {
        pageTitle: reviewId ? 'Reseña actualizada' : 'Reseña creada',
        messages: [reviewId ? 'Los cambios de la reseña se han guardado correctamente.'
            : 'La reseña se ha añadido al álbum correctamente.'],
        returnUrl: '/albums/' + req.params.id,
        returnLabel: 'Volver al álbum'
    });
}

// Return validation errors with a link to the relevant review form.
function showReviewErrors(req, res, messages) {
    return redirectToError(res, {
        pageTitle: 'No se pudo guardar la reseña',
        messages: messages,
        returnUrl: '/albums/' + req.params.id + (req.params.reviewId
            ? '/reviews/' + req.params.reviewId + '/edit' : '#review-form'),
        returnLabel: 'Volver al formulario'
    });
}

// Show a 404 when the review is not part of this album.
function showMissingReview(res, albumId) {
    return redirectToError(res, {
        pageTitle: 'Reseña no encontrada',
        messages: ['La reseña no existe en este álbum.'],
        returnUrl: '/albums/' + albumId,
        returnLabel: 'Volver al álbum'
    });
}

// Remove the album and its embedded reviews, then remove its cover.
router.post('/albums/:id/delete', async (req, res) => {
    const album = await deleteAlbum(req.params.id);
    if (!album) return showMissingAlbum(res);

    const messages = ['El álbum y sus reseñas se han eliminado correctamente.'];
    try {
        await removeCover(album.cover_image);
    } catch (error) {
        console.error(error);
        messages.push('No se pudo eliminar el archivo de la portada.');
    }
    return redirectToConfirmation(res, {
        pageTitle: 'Álbum eliminado',
        messages: messages,
        returnUrl: '/',
        returnLabel: 'Volver al catálogo'
    });
});

router.get('/new-element', (req, res) => {
    res.render('new-element', views.albumForm());
});

router.get('/albums/:id/edit', async (req, res) => {
    const album = await albums.getAlbum(req.params.id);
    if (!album) {
        return showMissingAlbum(res);
    }
    res.render('new-element', views.albumForm(album));
});

// Creation and editing use the same upload and validation code.
router.post('/albums', receiveCover, saveAlbum);
router.post('/albums/:id/edit', receiveCover, saveAlbum);

async function saveAlbum(req, res) {
    const id = req.params.id;
    let previous = null;
    if (id) {
        previous = await albums.getAlbum(id);
        if (!previous) {
            return showMissingAlbum(res);
        }
    }

    const body = req.body || {};
    const result = await validateAlbum(body, id);
    const error = validateCover(req.file, Boolean(id));
    if (error) {
        result.errors.push(error);
    }
    if (result.errors.length > 0) {
        return showAlbumErrors(req, res, result.errors);
    }

    const saved = await storeAlbum(result.album, previous, req.file, body.remove_cover === 'yes');
    if (saved.error) {
        return showAlbumErrors(req, res, [saved.error]);
    }
    return redirectToConfirmation(res, {
        pageTitle: 'Álbum guardado',
        messages: ['El álbum se ha guardado correctamente.'],
        returnUrl: '/albums/' + saved.id,
        returnLabel: 'Ver álbum'
    });
}

// Show album errors and a return link to the create or edit form.
function showAlbumErrors(req, res, messages, status = 400) {
    return redirectToError(res, {
        pageTitle: 'No se pudo guardar el álbum',
        messages: messages,
        returnUrl: req.params.id ? '/albums/' + encodeURIComponent(req.params.id) + '/edit' : '/new-element',
        returnLabel: 'Volver al formulario'
    });
}

// Handle both invalid IDs and albums that no longer exist.
function showMissingAlbum(res) {
    return redirectToError(res, {
        pageTitle: 'Álbum no encontrado',
        messages: ['El identificador no es válido o el álbum ya no existe.'],
        returnUrl: '/',
        returnLabel: 'Volver al catálogo'
    });
}

// Display a stored YYYY-MM-DD date as DD/MM/YYYY.
function formatDate(date) {
    const parts = date.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

// Catch unmatched URLs after all known routes.
router.use((req, res) => {
    redirectToError(res, {
        pageTitle: 'Página no encontrada',
        messages: ['La página solicitada no existe.'],
        returnUrl: '/',
        returnLabel: 'Volver al catálogo'
    });
});