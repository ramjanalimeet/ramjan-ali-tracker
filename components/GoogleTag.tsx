import { CONSENT_KEY, CONSENT_MAX_AGE } from "@/lib/consent";

const GTM_ID = "GTM-NX44JFVJ";

// Consent defaults must be set before gtm.js runs. Analytics cookies stay off unless the visitor
// accepted earlier; CookieConsent sends the update when they choose. Ad storage is always off.
const SNIPPET = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  (function(){
    var ok = false;
    try {
      var c = JSON.parse(localStorage.getItem('${CONSENT_KEY}'));
      ok = !!c && c.choice === 'granted' && Date.now() - c.at < ${CONSENT_MAX_AGE};
    } catch (e) {}
    gtag('consent', 'default', {analytics_storage: ok ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
  })();
  gtag('js', new Date());
</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}"></script>`;

/**
 * Google Tag Manager on every public page, in the server-rendered HTML so Google's tag checker finds it.
 * Raw HTML keeps the two scripts in order: React would move the async one to <head>, ahead of the
 * consent defaults. Rendered by SiteChrome, so the private /admin dashboard is not tracked.
 */
export function GoogleTag() {
  return <div hidden dangerouslySetInnerHTML={{ __html: SNIPPET }} />;
}
