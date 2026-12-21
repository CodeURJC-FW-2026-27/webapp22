import { addAlbum, updateAlbum } from './albums.js';
import { saveCover, removeCover } from './uploads.js';

async function saveAlbumDocument(album, previousAlbum) {
    if (!previousAlbum) {
        return await addAlbum(album);
    }
    const updated = await updateAlbum(previousAlbum, album);
    if (updated) {
        return previousAlbum._id;
    }
    return null;
}

// A new file belongs to the album only after MongoDB accepts the change.
export async function saveAlbumWithCover(album, previousAlbum, coverFile, removeCoverRequested) {
    const coverChanged = Boolean(coverFile) || removeCoverRequested;
    let newCoverName = '';
    if (coverFile) {
        newCoverName = await saveCover(coverFile);
    }
    if (coverChanged) {
        album.cover_image = newCoverName;
    }

    let id;
    try {
        id = await saveAlbumDocument(album, previousAlbum);
    } catch (error) {
        await removeCover(newCoverName);
        if (error.code === 11000) {
            return { error: 'Ya existe un álbum con ese título.' };
        }
        throw error;
    }

    if (!id) {
        await removeCover(newCoverName);
        return { error: 'El álbum ha cambiado. Vuelve a abrir el formulario.' };
    }
    if (previousAlbum && coverChanged) {
        // [P3-10] Delete the previous cover file after the album update succeeds.
        await removeCover(previousAlbum.cover_image);
    }
    return { id };
}
