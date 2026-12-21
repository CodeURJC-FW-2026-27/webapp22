import { addAlbum, updateAlbum } from './albums.js';
import { saveCover, removeCover } from './uploads.js';

// A new file belongs to the album only after MongoDB accepts the change.
export async function storeAlbum(album, previous, file, remove) {
    let filename = '';
    if (file) {
        filename = await saveCover(file);
    }
    if (file || remove) {
        album.cover_image = filename;
    }

    let id;
    try {
        if (!previous) {
            id = await addAlbum(album);
        } else if (await updateAlbum(previous, album)) {
            id = previous._id;
        }
    } catch (error) {
        await removeCover(filename);
        if (error.code === 11000) {
            return { error: 'Ya existe un álbum con ese título.' };
        }
        throw error;
    }

    if (!id) {
        await removeCover(filename);
        return { error: 'El álbum ha cambiado. Vuelve a abrir el formulario.' };
    }
    if (previous && (file || remove)) {
        // [P3-10] Delete the previous cover file after the album update succeeds.
        await removeCover(previous.cover_image);
    }
    return { id };
}
