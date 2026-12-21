import { MongoClient, ObjectId } from 'mongodb';

const client = new MongoClient('mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 5000 });
const database = client.db('musix_p3_final');
const albums = database.collection('albums');

export async function initializeAlbums(demoAlbums) {
    // The index also protects against two simultaneous submissions.
    await albums.createIndex({ album_title: 1 }, { unique: true });
    // [P3-01] Insert all 18 demo albums only when the collection is empty.
    if (await albums.countDocuments() === 0) {
        for (const album of demoAlbums) {
            for (const review of album.reviews) {
                review._id = new ObjectId();
            }
        }
        await albums.insertMany(demoAlbums);
    }
}

// Treat characters such as the dots in P.E.K.E. as ordinary text.
function escapeTitle(title) {
    const special = '.*+?^${}()|[]\\';
    let result = '';
    for (const character of title) {
        if (special.indexOf(character) !== -1) {
            result += '\\';
        }
        result += character;
    }
    return result;
}

// [P3-20] Build an album filter from the title and format parameters.
export function createAlbumFilter(title, format) {
    const filter = {};
    if (title) {
        filter.album_title = { $regex: escapeTitle(title), $options: 'i' };
    }
    if (format) {
        filter.format = format;
    }
    return filter;
}

export async function countAlbums(filter) {
    return await albums.countDocuments(filter);
}

// [P3-02] Filter the catalogue and return six albums per page for infinite scroll.
export async function getAlbumsPage(page, filter) {
    const pageSize = 6;
    const first = (page - 1) * pageSize;
    return await albums.find(filter)
        .sort({ _id: 1 })
        .skip(first)
        .limit(pageSize)
        .toArray();
}

export async function getAlbum(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }
    return await albums.findOne({ _id: new ObjectId(id) });
}

// [P3-04] Check MongoDB for a matching title, excluding the album being edited.
export async function albumTitleExists(title, currentId) {
    const album = await albums.findOne({ album_title: title });
    return album !== null && album._id.toString() !== currentId;
}

export async function addAlbum(album) {
    album.reviews = [];
    const result = await albums.insertOne(album);
    return result.insertedId;
}

export async function updateAlbum(previousAlbum, changes) {
    // Do not overwrite another user's cover or replace the reviews.
    const filter = { _id: previousAlbum._id, cover_image: previousAlbum.cover_image };
    const result = await albums.updateOne(filter, { $set: changes });
    return result.matchedCount === 1;
}

export async function deleteAlbum(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }
    return await albums.findOneAndDelete({ _id: new ObjectId(id) });
}

// Save only if the list checked for duplicate titles has not changed.
export async function saveReviewToDatabase(album, review, reviewId) {
    const filter = { _id: album._id, reviews: album.reviews };
    let change;
    if (reviewId) {
        review._id = new ObjectId(reviewId);
        filter['reviews._id'] = review._id;
        // The dollar sign selects the review with the matching ID.
        change = { $set: { 'reviews.$': review } };
    } else {
        review._id = new ObjectId();
        change = { $push: { reviews: review } };
    }
    const result = await albums.updateOne(filter, change);
    return result.matchedCount === 1;
}

export async function deleteReviewFromDatabase(albumId, reviewId) {
    if (!ObjectId.isValid(albumId) || !ObjectId.isValid(reviewId)) {
        return false;
    }
    const filter = { _id: new ObjectId(albumId) };
    const change = { $pull: { reviews: { _id: new ObjectId(reviewId) } } };
    const result = await albums.updateOne(filter, change);
    return result.modifiedCount === 1;
}

// A restart should not bring back a demo cover that the user removed.
export async function getDemoCovers(demoAlbums) {
    if (await albums.countDocuments() === 0) {
        return demoAlbums;
    }
    const demoCoverNames = [];
    for (const album of demoAlbums) {
        demoCoverNames.push(album.cover_image);
    }
    const filter = { cover_image: { $in: demoCoverNames } };
    const options = { projection: { cover_image: 1 } };
    return await albums.find(filter, options).toArray();
}
