export const albumFormats = [
    { value: 'lp', label: 'LP' },
    { value: 'vinyl', label: 'Vinilo' },
    { value: 'digital', label: 'Digital' },
    { value: 'cd', label: 'CD' }
];

export function formatLabel(value) {
    for (const format of albumFormats) {
        if (format.value === value) {
            return format.label;
        }
    }
    return '';
}
