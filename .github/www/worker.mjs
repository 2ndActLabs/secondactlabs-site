// Only the www host belongs to this redirect. Pages serves the main site.
export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.hostname !== 'www.secondactlabs.com') return new Response(null, { status: 404 });
    return Response.redirect('https://secondactlabs.com' + url.pathname + url.search, 301);
  }
};
