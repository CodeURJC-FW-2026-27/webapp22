import { fieldError, readText } from '../public/js/rules.js';
import { albumTitleExists } from './albums.js';
import { formatLabel } from './formats.js';

export const albumFields = [
    'album_title',
    'artist',
    'description',
    'release_date',
    'format',
    'record_price'
];

const reviewFields = [
    'review_title',
    'nickname',
    'review_date',
    'opinion',
    'rating'
];

const labels = {
    album_title: 'Álbum',
    artist: 'Artista',
    description: 'Descripción',
    release_date: 'Fecha de lanzamiento',
    format: 'Formato',
    record_price: 'Precio',
    review_title: 'Título de la reseña',
    nickname: 'Nombre',
    review_date: 'Fecha de la reseña',
    opinion: 'Opinión',
    rating: 'Valoración'
};

// Only accept the named fields. Never copy the complete request into MongoDB.
function readAndValidateFields(body, fieldNames, errors) {
    const fieldValues = {};
    for (const name of fieldNames) {
        fieldValues[name] = readText(body[name]);
        const message = fieldError(name, fieldValues[name]);
        if (message) {
            errors.push(labels[name] + ': ' + message);
        }
    }
    return fieldValues;
}

export async function validateAlbum(body, currentId) {
    const errors = [];
    const album = readAndValidateFields(body, albumFields, errors);
    album.record_price = Number(album.record_price);

    if (album.format && !formatLabel(album.format)) {
        errors.push('Selecciona un formato válido.');
    }
    if (album.album_title && await albumTitleExists(album.album_title, currentId)) {
        errors.push('Ya existe un álbum con ese título.');
    }
    return { album, errors };
}

export function reviewTitleExists(reviews, title, currentId) {
    for (const review of reviews) {
        if (review._id.toString() !== currentId && review.review_title === title) {
            return true;
        }
    }
    return false;
}

// [P3-12] [P3-17] Validate review fields and reject duplicate titles on both create and edit.
export function validateReview(body, reviews, currentId) {
    const errors = [];
    const review = readAndValidateFields(body, reviewFields, errors);
    review.rating = Number(review.rating);

    if (reviewTitleExists(reviews, review.review_title, currentId)) {
        errors.push('Ya existe una reseña con ese título en este álbum.');
    }
    return { review, errors };
}
