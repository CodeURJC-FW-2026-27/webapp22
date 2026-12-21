// Both Node and the browser import these field rules.
// [P3-19] Album rules use English names. User-facing messages are in Spanish.
export const albumRules = {
    descriptionMin: 20,
    descriptionMax: 2000,
    priceMin: 0,
    priceMax: 9999.99,
    titlePattern: '[A-ZÁÉÍÓÚÜÑ].*'
};

export const reviewRules = {
    ratingMin: 1,
    ratingMax: 5
};

export const optionalFields = [];

export const dateRules = { min: '0001-01-01', max: '9999-12-31' };
const sizeInMiB = 5;
export const maxCoverSize = sizeInMiB * 1024 * 1024;
export const coverSizeMessage = 'La portada no puede superar los ' + sizeInMiB + ' MiB.';
export const imageTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

export function readText(value) {
    if (typeof value !== 'string') {
        return '';
    }
    return value.trim();
}

function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < dateRules.min || value > dateRules.max) {
        return false;
    }
    // A date such as February 30 rolls over to March. Check the original day.
    const date = new Date(value + 'T00:00:00Z');
    return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validPrice(value) {
    const price = Number(value);
    return /^\d+(\.\d{1,2})?$/.test(value)
        && price >= albumRules.priceMin && price <= albumRules.priceMax;
}

function validRating(value) {
    const rating = Number(value);
    return /^(0|[1-9]\d*)$/.test(value)
        && rating >= reviewRules.ratingMin && rating <= reviewRules.ratingMax;
}

// An empty message means that the field passed its local checks.
export function fieldError(name, value) {
    const text = readText(value);
    // [P3-04] [P3-12] Reject empty fields and whitespace-only values, including titles.
    if (!text && optionalFields.indexOf(name) !== -1) {
        return '';
    }
    if (!text) {
        return 'Este campo es obligatorio.';
    }

    switch (name) {
        // [P3-04] Check that the album title starts with an uppercase letter.
        case 'album_title':
            if (!new RegExp('^' + albumRules.titlePattern + '$').test(text)) {
                return 'El título debe comenzar por una letra mayúscula.';
            }
            break;
        case 'record_price':
            if (!validPrice(text)) {
                return 'Introduce un precio entre ' + albumRules.priceMin + ' y '
                    + albumRules.priceMax + ' € con un máximo de dos decimales.';
            }
            break;
        case 'description':
            if (text.length < albumRules.descriptionMin || text.length > albumRules.descriptionMax) {
                return 'La descripción debe tener entre ' + albumRules.descriptionMin
                    + ' y ' + albumRules.descriptionMax + ' caracteres.';
            }
            break;
        case 'release_date':
        case 'review_date':
            if (!validDate(text)) {
                return 'Introduce una fecha válida.';
            }
            break;
        case 'rating':
            if (!validRating(text)) {
                return 'Elige una valoración de ' + reviewRules.ratingMin
                    + ' a ' + reviewRules.ratingMax + '.';
            }
            break;
    }
    return '';
}

export function coverError(type, size) {
    if (imageTypes.indexOf(type) === -1) {
        return 'Elige una imagen PNG, JPEG, GIF o WebP.';
    }
    if (size > maxCoverSize) {
        return coverSizeMessage;
    }
    return '';
}
