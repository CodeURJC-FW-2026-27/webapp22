import express from 'express';
import * as albums from './albums.js';
import * as views from './viewModels.js';
import { validateAlbum, validateReview, reviewTitleExists } from './validation.js';
import { receiveCover, validateCover, removeCover } from './uploads.js';
import { storeAlbum } from './albumStorage.js';
import { readText } from '../public/js/rules.js';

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
    const albumPage = await albums.getAlbumsPage(page, filter);
    for (const album of albumPage) {
        views.prepareCard(album);
    }
    if (fullPage) {
        const total = await albums.countAlbums(filter);
        res.render('index', { albums: albumPage, total: total });
    } else {
        res.render('album-cards', { albums: albumPage });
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

// [P3-09] [P3-21] Reuse the same server validation for album creation and editing.
async function saveAlbum(req, res) {
    const id = req.params.id;
    let previousAlbum = null;
    if (id) {
        previousAlbum = await albums.getAlbum(id);
        if (!previousAlbum) {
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

    const removeCoverRequested = body.remove_cover === 'yes';
    const saved = await storeAlbum(result.album, previousAlbum, req.file, removeCoverRequested);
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

router.post('/albums/:id/reviews/:reviewId/delete', async (req, res) => {
    const deleted = await albums.deleteReview(req.params.id, req.params.reviewId);
    if (!deleted) {
        return res.status(404).send('La reseña ya no existe.');
    }
    res.status(204).send();
});
