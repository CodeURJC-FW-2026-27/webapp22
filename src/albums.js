import { MongoClient, ObjectId } from 'mongodb';

const client = new MongoClient('mongodb://127.0.0.1:27017', {
    serverSelectionTimeoutMS: 5000
});
const database = client.db('musix_p3_final');
const albums = database.collection('albums');

// MongoDB also prevents duplicate titles if two users submit at the same time.
export async function connectDatabase() {
    await client.connect();
    await albums.createIndex({ album_title: 1 }, { unique: true });
}

export async function closeDatabase() {
    await client.close();
}

export async function isCatalogueEmpty() {
    return await albums.findOne({}) === null;
}

export async function insertDemoAlbums(demoAlbums) {
    await albums.insertMany(demoAlbums);
}

export async function countAlbums(filter = {}) {
    return await albums.countDocuments(filter);
}

// Sort before skipping to keep a stable order across pages.
export async function getAlbumsPage(page, pageSize, filter = {}) {
    return await albums.find(filter)
        .sort({ _id: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .toArray();
}

export async function getAlbum(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }
    return await albums.findOne({ _id: new ObjectId(id) });
}

// Escape special characters so the title is treated as plain text.
export function createAlbumFilter(title, format) {
    const filter = {};
    if (title) {
        let escapedTitle = '';
        const specialCharacters = '.*+?^${}()|[]\\';
        for (const character of title) {
            if (specialCharacters.includes(character)) {
                escapedTitle += '\\';
            }
            escapedTitle += character;
        }
        filter.album_title = { $regex: escapedTitle, $options: 'i' };
    }
    if (format) {
        filter.format = format;
    }
    return filter;
}

// Exclude the current album when checking an edit.
export async function albumTitleExists(title, currentId = '') {
    const filter = { album_title: title };
    if (typeof currentId === 'string' && ObjectId.isValid(currentId)) {
        filter._id = { $ne: new ObjectId(currentId) };
    }
    return await albums.findOne(filter) !== null;
}

export async function addAlbum(album) {
    const result = await albums.insertOne(album);
    return result.insertedId;
}

// Only replace fields in the form. Keep the reviews and check that the cover has not changed.
export async function updateAlbum(id, album, previousCover) {
    const result = await albums.updateOne(
        { _id: new ObjectId(id), cover_image: previousCover },
        { $set: album }
    );
    return result.matchedCount === 1;
}

export async function deleteAlbum(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }
    return await albums.findOneAndDelete(
        { _id: new ObjectId(id) },
        { includeResultMetadata: false }
    );
}

// Assign an ID to the embedded review. Reject duplicate titles in this album.
export async function addReview(albumId, review) {
    if (!ObjectId.isValid(albumId)) return false;
    review._id = new ObjectId();
    const result = await albums.updateOne(
        { _id: new ObjectId(albumId), 'reviews.review_title': { $ne: review.review_title } },
        { $push: { reviews: review } }
    );
    return result.modifiedCount === 1;
}

// The $ operator updates the matched review. $nor rules out another review with this title.
export async function updateReview(albumId, reviewId, review) {
    if (!ObjectId.isValid(albumId) || !ObjectId.isValid(reviewId)) return false;
    const id = new ObjectId(reviewId);
    const result = await albums.updateOne(
        {
            _id: new ObjectId(albumId),
            reviews: { $elemMatch: { _id: id } },
            $nor: [{ reviews: { $elemMatch: { _id: { $ne: id }, review_title: review.review_title } } }]
        },
        { $set: {
            'reviews.$.review_title': review.review_title,
            'reviews.$.nickname': review.nickname,
            'reviews.$.review_date': review.review_date,
            'reviews.$.opinion': review.opinion,
            'reviews.$.rating': review.rating
        } }
    );
    return result.matchedCount === 1;
}

// Remove only the review with the requested ID.
export async function deleteReview(albumId, reviewId) {
    if (!ObjectId.isValid(albumId) || !ObjectId.isValid(reviewId)) return false;
    const id = new ObjectId(reviewId);
    const result = await albums.updateOne(
        { _id: new ObjectId(albumId), 'reviews._id': id },
        { $pull: { reviews: { _id: id } } }
    );
    return result.modifiedCount === 1;
}

export async function getAlbumCoverNames() {
    const documents = await albums.find({}, { projection: { cover_image: 1 } }).toArray();
    return documents.map(album => album.cover_image);
}
