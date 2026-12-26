export const territories = [
    { id: 'tidal', label: 'Tidal' },
    { id: 'ember', label: 'Ember' },
    { id: 'petal', label: 'Petal' },
    { id: 'terra', label: 'Terra' },
];

export const categories: Record<string, string> = {
    dispatch: 'Field dispatch',
    distillation: 'Distillation log',
    material: 'Material study',
    territory: 'Territory guide',
    archive: 'Archive note',
};

export const authors: Record<string, string> = {
    archivist: 'The Archivist',
    quartermaster: 'The Quartermaster',
    navigator: 'The Navigator',
    correspondent: 'Field Correspondent',
};

// Keep the publication day stable across time zones, including midnight UTC entries.
const publicationDate = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
});

export function formatDate(value: string) {
    return publicationDate.format(new Date(value));
}
