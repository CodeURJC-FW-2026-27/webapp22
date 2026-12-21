import { request, showDialog, setBusy } from './common.js';
import { fieldError, coverError } from './rules.js';

// [P3-03] [P3-12] [P3-23] Use Bootstrap to show validation errors below each field on the client.
function showError(field, message) {
    if (message) {
        field.classList.add('is-invalid');
    } else {
        field.classList.remove('is-invalid');
    }
    document.getElementById(field.id + '-error').textContent = message;
}

export function validateField(field) {
    let message = '';
    if (field.type === 'file') {
        const image = field.files[0];
        if (image) {
            message = coverError(image.type, image.size);
        } else if (field.required) {
            message = 'La portada es obligatoria.';
        }
    } else {
        message = fieldError(field.name, field.value);
        if (!message && !field.validity.valid) {
            message = field.validationMessage;
        }
    }
    showError(field, message);
    return message === '';
}

export function clearErrors(form) {
    for (const field of form.getElementsByClassName('field')) {
        showError(field, '');
    }
}

function duplicateTitleMessage(field) {
    if (field.name === 'album_title') {
        return 'Ya existe un álbum con este título.';
    }
    return 'Ya existe una reseña con este título en este álbum.';
}

async function titleExists(form, title) {
    const params = new URLSearchParams({ title: title, id: form.dataset.id });
    const response = await request(form.dataset.check + '?' + params);
    const result = await response.json();
    return result.exists;
}

// Ignore a late response if the user has already changed the title.
// [P3-04] [P3-17] Check for duplicate titles with AJAX and display the error below the field.
async function checkTitle(form, field, submitting) {
    const title = field.value.trim();
    try {
        const duplicate = await titleExists(form, title);
        if (field.value.trim() !== title) {
            return false;
        }
        if (duplicate) {
            showError(field, duplicateTitleMessage(field));
            return false;
        }
        showError(field, '');
        return true;
    } catch (error) {
        if (field.value.trim() === title) {
            showError(field, 'No se pudo comprobar el título. Vuelve a intentarlo.');
            if (submitting) {
                showDialog('No se pudo guardar', error.message);
            }
        }
        return false;
    }
}

// [P3-04] Check the title as the user types, then ask the server about duplicates.
export function watchFields(form) {
    form.addEventListener('input', function (event) {
        const field = event.target;
        const isTitle = field.name === 'album_title' || field.name === 'review_title';
        if (validateField(field) && isTitle) {
            checkTitle(form, field, false);
        }
    });
}

// [P3-03] [P3-12] Validate each album or review field when the user submits the form.
async function validateForm(form) {
    let valid = true;
    const title = form.getElementsByClassName('title-field')[0];
    for (const field of form.getElementsByClassName('field')) {
        if (field !== title && !validateField(field)) {
            valid = false;
        }
    }
    if (validateField(title)) {
        const titleAvailable = await checkTitle(form, title, true);
        return valid && titleAvailable;
    }
    return false;
}

function buildRequestBody(form, formData) {
    // Multer accepts multipart data. Body-parser reads URL-encoded reviews.
    if (form.id === 'album-form') {
        return formData;
    } else {
        return new URLSearchParams(formData);
    }
}

// [P3-09] [P3-17] [P3-21] Share validation, AJAX submission and error handling between create and edit forms.
export async function saveForm(form) {
    const button = form.getElementsByClassName('save')[0];
    if (button.disabled) {
        return;
    }
    setBusy(button, true);
    try {
        // Keep the submitted values together while the title check is pending.
        const formData = new FormData(form);
        // [P3-03] Stop the submission if the album or review fails validation before the POST.
        if (!await validateForm(form)) {
            return;
        }
        const body = buildRequestBody(form, formData);
        // [P3-05] [P3-11] [P3-16] Send the validated album or review form by AJAX without a page reload.
        const response = await request(form.action, { method: 'POST', body: body });
        return await response.text();
    } catch (error) {
        // [P3-08] [P3-14] [P3-17] Show a dismissible error dialog and keep the form values for correction.
        showDialog('No se pudo guardar', error.message);
    } finally {
        setBusy(button, false);
    }
}
