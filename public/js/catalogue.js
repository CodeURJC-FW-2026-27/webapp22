import { request, showDialog } from './common.js';

const list = document.getElementById('album-list');
const more = document.getElementById('more');
const retry = document.getElementById('retry');
const spinner = document.getElementById('loading');
const total = Number(document.getElementById('total').value);
const search = document.getElementById('search-form');
const filters = new URLSearchParams(new FormData(search));

let nextPage = 2;
let loading = false;
let finished = false;

async function loadMore() {
    // Several scroll events can arrive before the first response.
    if (loading || finished || !retry.hidden) {
        return;
    }
    if (list.getElementsByClassName('album-card').length >= total) {
        return;
    }
    if (more.getBoundingClientRect().top > window.innerHeight + 100) {
        return;
    }

    loading = true;
    spinner.hidden = false;
    try {
        const response = await request('/catalogue?' + filters + '&page=' + nextPage);
        const cards = await response.text();
        if (cards.trim()) {
            list.innerHTML += cards;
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
