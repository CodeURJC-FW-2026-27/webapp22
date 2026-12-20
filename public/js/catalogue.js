const list = document.getElementById('album-list');
const more = document.getElementById('more');
const retry = more.querySelector('button');
const spinner = more.querySelector('.spinner-border');
const total = Number(more.dataset.total);
let nextPage = 2;
let loading = false;

async function loadMore() {
    // The scroll event can fire many times during a single request.
    if (loading || !retry.hidden || list.children.length >= total) return;
    if (more.getBoundingClientRect().top > window.innerHeight + 100) return;

    loading = true;
    spinner.hidden = false;
    try {
        // Keep the search and format selected in the header.
        const params = new URLSearchParams(location.search);
        params.set('page', nextPage);
        const cards = await request('/catalogue?' + params);
        if (!cards.trim()) {
            window.removeEventListener('scroll', loadMore);
            window.removeEventListener('resize', loadMore);
            return;
        }
        list.insertAdjacentHTML('beforeend', cards);
        nextPage++;
    } catch (error) {
        retry.hidden = false;
        showDialog('Error al cargar los álbumes', error.message);
    } finally {
        spinner.hidden = true;
        loading = false;
    }
    // A tall screen may still have room for another page.
    loadMore();
}

retry.onclick = function () {
    retry.hidden = true;
    loadMore();
};
window.addEventListener('scroll', loadMore);
window.addEventListener('resize', loadMore);
loadMore();
