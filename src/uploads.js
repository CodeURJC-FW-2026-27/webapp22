import multer from 'multer';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { maxCoverSize, coverError } from '../public/js/rules.js';
import { albumFields } from './validation.js';

export const UPLOADS_FOLDER = './uploads';

const removeCoverFieldCount = 1;
const maxTextFields = albumFields.length + removeCoverFieldCount;
const maxCoverFiles = 1;
const maxFormParts = maxTextFields + maxCoverFiles + 1;

// Keep a single bounded file in memory until the form has passed validation.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: maxCoverSize + 1,
        files: maxCoverFiles,
        fields: maxTextFields,
        parts: maxFormParts
    }
});
export const receiveCover = upload.single('cover_image');

// Compare the declared type with the file signature. This is not a full decoder.
function imageExtension(file) {
    const bytes = file.buffer;
    switch (file.mimetype) {
        case 'image/png':
            if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
                return '.png';
            }
            break;
        case 'image/jpeg':
            if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') {
                return '.jpg';
            }
            break;
        case 'image/gif': {
            const header = bytes.subarray(0, 6).toString();
            if (header === 'GIF87a' || header === 'GIF89a') {
                return '.gif';
            }
            break;
        }
        case 'image/webp':
            if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') {
                return '.webp';
            }
            break;
    }
    return '';
}

export function validateCover(file, editing) {
    if (!file) {
        if (editing) {
            return '';
        }
        return 'La portada es obligatoria.';
    }
    const error = coverError(file.mimetype, file.size);
    if (error) {
        return error;
    }
    if (!imageExtension(file)) {
        return 'El contenido de la portada no corresponde al tipo de imagen.';
    }
    return '';
}

export async function saveCover(file) {
    const filename = randomUUID() + imageExtension(file);
    // The wx flag prevents accidental replacement of an existing file.
    await fs.writeFile(UPLOADS_FOLDER + '/' + filename, file.buffer, { flag: 'wx' });
    return filename;
}

export function safeFilename(name) {
    return name && name !== '.' && name !== '..' && !/[\\/]/.test(name);
}

export async function removeCover(filename) {
    if (safeFilename(filename)) {
        await fs.rm(UPLOADS_FOLDER + '/' + filename, { force: true });
    }
}
