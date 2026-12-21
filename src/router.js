import express from 'express';
import * as albums from './albums.js';
import * as views from './viewModels.js';
import { validateAlbum, validateReview, reviewTitleExists } from './validation.js';
import { receiveCover, validateCover, removeCover } from './uploads.js';
import { storeAlbum } from './albumStorage.js';
import { readText } from '../public/js/rules.js';

import { redirectToError, getLastError } from './errors.js';

const router = express.Router();
export default router;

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

// Album pages and title validation.
function missingAlbum(res) {
    res.status(404).send('El álbum no existe.');
}

router.get('/albums/:id', async (req, res) => {
    const album = await albums.getAlbum(req.params.id);
    if (!album) {
        return missingAlbum(res);
    }
    res.render('detail', views.albumDetail(album));
});

router.get('/new-element', (req, res) => {
    res.render('new-element', views.albumForm());
});

router.get('/albums/:id/edit', async (req, res) => {
    const album = await albums.getAlbum(req.params.id);
    if (!album) {
        return missingAlbum(res);
    }
    res.render('new-element', views.albumForm(album));
});

router.get('/check-title', async (req, res) => {
    const title = readText(req.query.title);
    const exists = await albums.albumTitleExists(title, req.query.id);
    res.json({ exists });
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
            return missingAlbum(res);
        }
    }

    const body = req.body || {};
    const result = await validateAlbum(body, id);
    const error = validateCover(req.file, Boolean(id));
    if (error) {
        result.errors.push(error);
    }
    if (result.errors.length > 0) {
        return res.status(400).send(result.errors.join('\n'));
    }

    const saved = await storeAlbum(result.album, previous, req.file, body.remove_cover === 'yes');
    if (saved.error) {
        return res.status(409).send(saved.error);
    }
    res.status(id ? 200 : 201).send('/albums/' + saved.id);
}

router.post('/albums/:id/delete', async (req, res) => {
    const album = await albums.deleteAlbum(req.params.id);
    if (!album) {
        return missingAlbum(res);
    }
    await removeCover(album.cover_image);
    res.status(204).send();
});

// Review titles must be unique within the selected album.
router.get('/albums/:id/check-review', async (req, res) => {
    const album = await albums.getAlbum(req.params.id);
    if (!album) {
        return missingAlbum(res);
    }
    const title = readText(req.query.title);
    const exists = reviewTitleExists(album.reviews, title, req.query.id);
    res.json({ exists });
});

router.post('/albums/:id/reviews', saveReview);
router.post('/albums/:id/reviews/:reviewId/edit', saveReview);

async function saveReview(req, res) {
    const album = await albums.getAlbum(req.params.id);
    if (!album) {
        return missingAlbum(res);
    }
    const id = req.params.reviewId;
    if (id && !hasReview(album.reviews, id)) {
        return res.status(404).send('La reseña ya no existe.');
    }

    const result = validateReview(req.body || {}, album.reviews, id);
    if (result.errors.length > 0) {
        return res.status(400).send(result.errors.join('\n'));
    }
    const saved = await albums.saveReview(album, result.review, id);
    if (!saved) {
        return res.status(409).send('Las reseñas han cambiado. Comprueba los datos y vuelve a guardar.');
    }
    res.status(id ? 200 : 201).render('review', views.reviewCard(album._id, result.review));
}

function hasReview(reviews, id) {
    for (const review of reviews) {
        if (review._id.toString() === id) {
            return true;
        }
    }
    return false;
}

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

// Delete a review and distinguish a missing album from a missing review.
router.post('/albums/:id/reviews/:reviewId/delete', async (req, res) => {
    const deleted = await albums.deleteReview(req.params.id, req.params.reviewId);
    if (!deleted) {
        if (!await albums.getAlbum(req.params.id)) return missingAlbum(res);
        return showMissingReview(res, req.params.id);
    }
    return redirectToConfirmation(res, {
        pageTitle: 'Reseña eliminada',
        messages: ['La reseña se ha eliminado correctamente.'],
        returnUrl: '/albums/' + req.params.id,
        returnLabel: 'Volver al álbum'
    });
});

// Show a 404 when the review is not part of this album.
function showMissingReview(res, albumId) {
    return redirectToError(res, {
        pageTitle: 'Reseña no encontrada',
        messages: ['La reseña no existe en este álbum.'],
        returnUrl: '/albums/' + albumId,
        returnLabel: 'Volver al álbum'
    });
}

