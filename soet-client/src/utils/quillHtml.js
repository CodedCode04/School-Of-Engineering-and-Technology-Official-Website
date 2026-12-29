/**
 * The editor writes every list as <ol> and marks bullets with data-list.
 * Turn that into ordinary <ul> and <ol> lists, which the website can show.
 */
export const toPlainHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('.ql-ui').forEach((el) => el.remove());
    doc.querySelectorAll('ol').forEach((list) => {
        let current = null;
        [...list.children].forEach((item) => {
            const tag = item.dataset.list === 'bullet' ? 'UL' : 'OL';
            if (current?.tagName !== tag) {
                current = doc.createElement(tag);
                list.before(current);
            }
            item.removeAttribute('data-list');
            current.append(item);
        });
        list.remove();
    });
    return doc.body.innerHTML;
};
