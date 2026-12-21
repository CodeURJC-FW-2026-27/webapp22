import { showDialog } from './common.js';
import { watchFields, validateField, saveForm } from './forms.js';

const form = document.getElementById('album-form');
const cover = document.getElementById('cover-image');
const preview = document.getElementById('preview');
const image = document.getElementById('cover-preview');
const dropArea = document.getElementById('drop-area');
const remove = document.getElementById('remove-flag');
const originalCover = image.src;
let previewUrl = '';

function releasePreview() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = '';
    }
}

function showCover() {
    releasePreview();
    remove.value = 'no';
    const file = cover.files[0];
    const valid = validateField(cover);
    preview.hidden = !file && !originalCover;
    image.hidden = !valid;
    if (file && valid) {
        previewUrl = URL.createObjectURL(file);
        image.src = previewUrl;
    } else if (originalCover) {
        image.src = originalCover;
    }
}

cover.addEventListener('change', showCover);
dropArea.addEventListener('dragover', function (event) {
    event.preventDefault();
    dropArea.classList.add('dragging');
});
dropArea.addEventListener('dragleave', function () {
    dropArea.classList.remove('dragging');
});
dropArea.addEventListener('drop', function (event) {
    event.preventDefault();
    dropArea.classList.remove('dragging');
    if (event.dataTransfer.files.length !== 1) {
        showDialog('Portada', 'Arrastra una sola imagen.');
        return;
    }
    cover.files = event.dataTransfer.files;
    showCover();
});

// The original file stays on the server until the edit is saved.
document.getElementById('remove-cover').onclick = function () {
    releasePreview();
    cover.value = '';
    preview.hidden = true;
    remove.value = 'yes';
    validateField(cover);
};

watchFields(form);
form.onsubmit = async function (event) {
    event.preventDefault();
    const url = await saveForm(form);
    if (url) {
        // Storage may be disabled. A successful save must still open the album.
        try {
            sessionStorage.setItem('savedAlbum', url);
        } catch (error) {
            console.log('Confirmation unavailable');
        }
        window.location.href = url;
    }
};
