import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import worker, { resolvePage } from '../src/worker.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const shell = read('../index.html');
const env = {
    ASSETS: {
        fetch: async (request) => new URL(request.url).pathname === '/'
            ? new Response(shell, { headers: { 'Content-Type': 'text/html', ETag: '"home"' } })
            : new Response('missing', { status: 404 })
    }
};
const get = (url, init) => worker.fetch(new Request(url, init), env);

test('every route in App.jsx is known to the worker', () => {
    const paths = [...read('../src/App.jsx').matchAll(/<Route\s+path="([^"]+)"/g)].map(([, path]) => path);
    assert.ok(paths.length > 40);
    for (const path of paths) {
        if (path === '*' || path === '/' || path === '/__ui' || path.endsWith('.html')) continue;
        const example = path.replace('/*', '').replace(':slug', 'civil').replace(':role', 'student').replace(':code', 'abc');
        assert.equal(resolvePage(example).status, 200, path);
    }
});

test('every sitemap address is a page', () => {
    for (const [, url] of read('../public/sitemap.xml').matchAll(/<loc>([^<]+)/g)) {
        const { pathname } = new URL(url);
        if (pathname !== '/') assert.ok(resolvePage(pathname).meta, pathname);
    }
});

test('unknown addresses return 404', async () => {
    for (const path of ['/no-such-page', '/departments/unknown', '/register/admin', '/constructor']) {
        const response = await get(`https://soet.ac.in${path}`);
        assert.equal(response.status, 404, path);
        assert.match(await response.text(), /<div id="root">/);
    }
});

test('a page is sent with its own title, canonical link and security headers', async () => {
    const response = await get('https://soet.ac.in/admissions/');
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /<title>B\.Tech &amp; M\.Tech Admissions/);
    assert.match(html, /<link rel="canonical" href="https:\/\/soet\.ac\.in\/admissions"/);
    assert.match(html, /property="og:url" content="https:\/\/soet\.ac\.in\/admissions"/);
    assert.equal(response.headers.get('X-Frame-Options'), 'SAMEORIGIN');
    const policy = response.headers.get('Content-Security-Policy');
    assert.match(policy, /script-src 'self' https:/);
    assert.ok(read('../public/_headers').includes(policy), 'worker.js and _headers must send the same policy');
    assert.equal(response.headers.get('X-Robots-Tag'), null);
    assert.equal(response.headers.get('ETag'), null);
});

test('only the production addresses redirect; previews stay where they are', async () => {
    const www = await get('https://www.soet.ac.in/about?x=1');
    assert.equal(www.status, 301);
    assert.equal(www.headers.get('Location'), 'https://soet.ac.in/about?x=1');

    const name = 'school-of-engineering-and-technology-official-website.soetvikramujn.workers.dev';
    assert.equal((await get(`https://${name}/about`)).status, 301);
    const preview = await get(`https://my-branch-${name}/about`);
    assert.equal(preview.status, 200);
    assert.equal(preview.headers.get('X-Robots-Tag'), 'noindex');
});
