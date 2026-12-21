import fs from 'node:fs/promises';
import { initializeAlbums, getDemoCovers } from './albums.js';
import { UPLOADS_FOLDER, safeFilename } from './uploads.js';

export async function initializeDemoData() {
    const data = await fs.readFile('./data/albums.json', 'utf8');
    const albums = JSON.parse(data);
    const covers = await getDemoCovers(albums);

    // Check the source files before copying. Keep all existing uploads.
    await fs.mkdir(UPLOADS_FOLDER, { recursive: true });
    for (const album of covers) {
        const name = album.cover_image;
        if (!safeFilename(name)) {
            throw new Error('Invalid demo cover filename');
        }
        await fs.access('./data/images/' + name);
    }
    for (const album of covers) {
        const name = album.cover_image;
        await fs.cp('./data/images/' + name, UPLOADS_FOLDER + '/' + name, { force: false });
    }
    await initializeAlbums(albums);
}
