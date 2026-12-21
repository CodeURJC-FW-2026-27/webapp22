import { albumFormats, formatLabel } from './formats.js';
import { readText } from '../public/js/rules.js';

// The search form and the format links keep each other's selection.
export function defaultModel(req, res, next) {
    const title = readText(req.query.title);
    let selected = readText(req.query.format);
    if (!formatLabel(selected)) {
        selected = '';
    }

    const formats = [{ value: '', label: 'Todos' }, ...albumFormats];
    const links = [];
    for (const format of formats) {
        const query = new URLSearchParams({ title: title, format: format.value });
        links.push({
            label: format.label,
            url: '/?' + query,
            isSelected: format.value === selected
        });
    }

    res.locals.siteName = 'MUSIX';
    res.locals.searchTitle = title;
    res.locals.selectedFormat = selected;
    res.locals.formats = links;
    next();
}
