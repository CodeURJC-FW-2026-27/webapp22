import { albumFormats, formatLabel } from './formats.js';
import { albumRules, reviewRules, dateRules, imageTypes, coverSizeMessage } from '../public/js/rules.js';

function displayDate(date) {
    return date.slice(8, 10) + '/' + date.slice(5, 7) + '/' + date.slice(0, 4);
}

function coverUrl(album) {
    if (album.cover_image) {
        return '/uploads/' + album.cover_image;
    }
    return '';
}

export function setAlbumDisplayFields(album) {
    album.displayPrice = album.record_price.toFixed(2);
    album.coverUrl = coverUrl(album);
}

export function albumForm(album = { format: 'vinyl' }) {
    const formats = [];
    for (const format of albumFormats) {
        formats.push({
            value: format.value,
            label: format.label,
            isSelected: format.value === album.format
        });
    }
    const editing = Boolean(album._id);
    const detailUrl = '/albums/' + album._id;
    return {
        album: album,
        albumFormats: formats,
        rules: albumRules,
        coverSizeMessage: coverSizeMessage,
        imageTypes: imageTypes.join(','),
        dateRules: dateRules,
        isEditing: editing,
        pageTitle: editing ? 'Editar álbum' : 'Añadir un nuevo álbum',
        formAction: editing ? detailUrl + '/edit' : '/albums',
        cancelUrl: editing ? detailUrl : '/',
        currentCoverUrl: coverUrl(album)
    };
}

function reviewForm(albumId, review = {}) {
    const editing = Boolean(review._id);
    const ratings = [];
    for (let value = reviewRules.ratingMin; value <= reviewRules.ratingMax; value++) {
        ratings.push({ value: value, selected: value === review.rating });
    }

    let action = '/albums/' + albumId + '/reviews';
    if (editing) {
        action += '/' + review._id + '/edit';
    }
    return {
        review: review,
        albumId: albumId,
        ratings: ratings,
        rules: reviewRules,
        dateRules: dateRules,
        isEditing: editing,
        action: action,
        heading: editing ? 'Modifica tu reseña' : '¡Deja tu reseña!',
        submitLabel: editing ? 'Guardar' : 'Añadir'
    };
}

// The same model renders an existing review and a new AJAX response.
export function reviewCard(albumId, review) {
    return {
        albumId: albumId,
        review: review,
        displayDate: displayDate(review.review_date),
        reviewForm: reviewForm(albumId, review)
    };
}

export function albumDetail(album) {
    setAlbumDisplayFields(album);
    album.displayFormat = formatLabel(album.format);
    album.displayReleaseDate = displayDate(album.release_date);
    const cards = [];
    for (const review of album.reviews) {
        cards.push(reviewCard(album._id, review));
    }
    return {
        pageTitle: album.album_title,
        album: album,
        cards: cards,
        hasReviews: cards.length > 0,
        reviewForm: reviewForm(album._id)
    };
}
