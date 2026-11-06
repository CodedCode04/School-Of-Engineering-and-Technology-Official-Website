export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const canonicalHost = "soet.ac.in";

    if (url.protocol !== "https:" || url.hostname.toLowerCase() !== canonicalHost) {
      url.protocol = "https:";
      url.hostname = canonicalHost;
      return Response.redirect(url, 301);
    }

    const isHtmlNavigation =
      ["GET", "HEAD"].includes(request.method) &&
      request.headers.get("Accept")?.includes("text/html");

    if (isHtmlNavigation && url.pathname !== "/") {
      const shellUrl = new URL("/", request.url);
      return env.ASSETS.fetch(new Request(shellUrl, request));
    }

    return env.ASSETS.fetch(request);
  },
};
