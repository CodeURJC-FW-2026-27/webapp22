import { showDialog } from './common.js';
import { enableLiveValidation, validateField, validateAndSubmitForm } from './forms.js';

const form = document.getElementById('album-form');
const coverInput = document.getElementById('cover-image');
const previewContainer = document.getElementById('preview');
const coverPreviewImage = document.getElementById('cover-preview');
const dropArea = document.getElementById('drop-area');
const removeCoverFlag = document.getElementById('remove-flag');
const originalCoverUrl = coverPreviewImage.src;
let previewUrl = '';

function revokePreviewUrl() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = '';
    }
}

// [P3-06] Preview the selected cover image before saving the album.
function showCover() {
    revokePreviewUrl();
    removeCoverFlag.value = 'no';
    const file = coverInput.files[0];
    const valid = validateField(coverInput);
    previewContainer.hidden = !file && !originalCoverUrl;
    coverPreviewImage.hidden = !valid;
    if (file && valid) {
        previewUrl = URL.createObjectURL(file);
        coverPreviewImage.src = previewUrl;
    } else if (originalCoverUrl) {
        coverPreviewImage.src = originalCoverUrl;
    }
}

coverInput.addEventListener('change', showCover);
dropArea.addEventListener('dragover', function (event) {
    event.preventDefault();
    dropArea.classList.add('dragging');
});
dropArea.addEventListener('dragleave', function () {
    dropArea.classList.remove('dragging');
});
// [P3-06] Accept a single cover image dropped from the file manager.
dropArea.addEventListener('drop', function (event) {
    event.preventDefault();
    dropArea.classList.remove('dragging');
    if (event.dataTransfer.files.length !== 1) {
        showDialog('Portada', 'Arrastra una sola imagen.');
        return;
    }
    coverInput.files = event.dataTransfer.files;
    showCover();
});

// The original file stays on the server until the edit is saved.
// [P3-07] [P3-10] Clear the selected image and mark the existing cover for removal on save.
document.getElementById('remove-cover').onclick = function () {
    revokePreviewUrl();
    coverInput.value = '';
    previewContainer.hidden = true;
    removeCoverFlag.value = 'yes';
    validateField(coverInput);
};

enableLiveValidation(form);
// [P3-05] [P3-09] Submit a new or edited album with AJAX without reloading the form.
form.onsubmit = async function (event) {
    event.preventDefault();
    const url = await validateAndSubmitForm(form);
    if (url) {
        // Storage may be disabled. A successful save must still open the album.
        try {
            sessionStorage.setItem('savedAlbum', url);
        } catch (error) {
            console.log('Confirmation unavailable');
        }
        // [P3-05] [P3-09] Open the detail page only after the album has been saved.
        window.location.href = url;
    }
};
