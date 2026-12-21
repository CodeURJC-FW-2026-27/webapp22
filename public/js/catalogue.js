import { request, showDialog } from './common.js';

const albumList = document.getElementById('album-list');
const scrollTrigger = document.getElementById('more');
const retry = document.getElementById('retry');
const spinner = document.getElementById('loading');
const totalAlbums = Number(document.getElementById('total').value);
const search = document.getElementById('search-form');
const filters = new URLSearchParams(new FormData(search));

let nextPage = 2;
let loading = false;
let finished = false;

function shouldLoadMoreAlbums() {
    // Several scroll events can arrive before the first response.
    if (loading || finished || !retry.hidden) {
        return false;
    }
    const loadedAlbums = albumList.getElementsByClassName('album-card').length;
    if (loadedAlbums >= totalAlbums) {
        return false;
    }
    return scrollTrigger.getBoundingClientRect().top <= window.innerHeight + 100;
}

// [P3-02] Infinite scroll loads the next catalogue page near the bottom of the window.
async function loadMore() {
    if (!shouldLoadMoreAlbums()) {
        return;
    }

    loading = true;
    // [P3-18] Show the spinner while the next page is loading.
    spinner.hidden = false;
    try {
        const response = await request('/catalogue?' + filters + '&page=' + nextPage);
        const cardsHtml = await response.text();
        if (cardsHtml.trim()) {
            albumList.innerHTML += cardsHtml;
            nextPage++;
        } else {
            finished = true;
        }
    } catch (error) {
        retry.hidden = false;
        showDialog('Error al cargar los álbumes', error.message);
    } finally {
        spinner.hidden = true;
        loading = false;
    }
    // A tall window may still have room for more cards.
    loadMore();
}

retry.onclick = function () {
    retry.hidden = true;
    loadMore();
};
window.addEventListener('scroll', loadMore);
window.addEventListener('resize', loadMore);
loadMore();
