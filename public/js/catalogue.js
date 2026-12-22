import { sendAjaxRequest, showDialog } from './common.js';

const albumList = document.getElementById('album-list');
const scrollTrigger = document.getElementById('more');
const retryButton = document.getElementById('retry');
const loadingSpinner = document.getElementById('loading');
const totalAlbums = Number(document.getElementById('total').value);
const searchForm = document.getElementById('search-form');
const filters = new URLSearchParams(new FormData(searchForm));
const minimumSpinnerDuration = 1000;

let nextPage = 2;
let loadingAlbums = false;
let allAlbumsLoaded = false;

function shouldLoadMoreAlbums() {
    // Several scroll events can arrive before the first response.
    if (loadingAlbums || allAlbumsLoaded || !retryButton.hidden) {
        return false;
    }
    const loadedAlbums = albumList.getElementsByClassName('album-card').length;
    if (loadedAlbums >= totalAlbums) {
        return false;
    }
    return scrollTrigger.getBoundingClientRect().top <= window.innerHeight + 100;
}

// [P3-02] Infinite scroll loads the next catalogue page near the bottom of the window.
async function loadMoreAlbums() {
    if (!shouldLoadMoreAlbums()) {
        return;
    }

    loadingAlbums = true;
    const spinnerShownAt = Date.now();
    // [P3-18] Show the spinner while the next page is loading.
    loadingSpinner.hidden = false;
    try {
        const response = await sendAjaxRequest('/catalogue?' + filters + '&page=' + nextPage);
        const cardsHtml = await response.text();
        const remainingSpinnerTime = minimumSpinnerDuration - (Date.now() - spinnerShownAt);
        if (remainingSpinnerTime > 0) {
            await new Promise(resolve => setTimeout(resolve, remainingSpinnerTime));
        }
        if (cardsHtml.trim()) {
            albumList.innerHTML += cardsHtml;
            nextPage++;
        } else {
            allAlbumsLoaded = true;
        }
    } catch (error) {
        retryButton.hidden = false;
        showDialog('Error al cargar los álbumes', error.message);
    } finally {
        const remainingSpinnerTime = minimumSpinnerDuration - (Date.now() - spinnerShownAt);
        if (remainingSpinnerTime > 0) {
            await new Promise(resolve => setTimeout(resolve, remainingSpinnerTime));
        }
        loadingSpinner.hidden = true;
        loadingAlbums = false;
    }
}

retryButton.onclick = function () {
    retryButton.hidden = true;
    loadMoreAlbums();
};
window.addEventListener('scroll', loadMoreAlbums);
