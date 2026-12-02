/* SnapLink analytics events (works with the Google tag installed in the page head).
   - generate_lead: fires when the host inquiry form is submitted
   - phone_click: fires when a tel: link is clicked
   - email_click: fires when a mailto: link is clicked */
(function () {
  function send(name, params) {
    try {
      if (typeof window.gtag === "function") { window.gtag("event", name, params || {}); return true; }
    } catch (e) {}
    return false;
  }

  // Phone and email link clicks
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href.indexOf("tel:") === 0) send("phone_click", { link_url: href, page_path: location.pathname });
    else if (href.indexOf("mailto:") === 0) send("email_click", { link_url: href, page_path: location.pathname });
  }, true);

  // Form submission. The form posts to Formspree and leaves the site, so hold the
  // submit for a moment (max 800 ms) to let the event go out first.
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM" || form.__slSent) return;
    if (!/formspree\.io/i.test(form.getAttribute("action") || "")) return;
    if (typeof form.checkValidity === "function" && !form.checkValidity()) return; // let the browser show errors
    var venueType = form.querySelector('[name="venue_type"], [name="interest"]');
    e.preventDefault();
    form.__slSent = true;
    var done = false;
    function go() { if (done) return; done = true; form.submit(); }
    var ok = send("generate_lead", {
      form_name: "host_inquiry",
      venue_type: venueType ? venueType.value : "",
      page_path: location.pathname,
      event_callback: go
    });
    setTimeout(go, ok ? 800 : 0);
  }, true);
})();
