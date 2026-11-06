export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const canonicalHost = "soet.ac.in";

    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== canonicalHost) {
      url.protocol = "https:";
      url.hostname = canonicalHost;
      return Response.redirect(url, 301);
    }

    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404 || !["GET", "HEAD"].includes(request.method)) {
      return response;
    }

    if (!request.headers.get("Accept")?.includes("text/html")) {
      return response;
    }

    const indexUrl = new URL("/index.html", request.url);
    return env.ASSETS.fetch(new Request(indexUrl, request));
  },
};
