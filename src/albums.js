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

export async function albumTitleExists(title, currentId) {
    const album = await albums.findOne({ album_title: title });
    return album !== null && album._id.toString() !== currentId;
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
