import Script from "next/script";

const GTM_ID = "GTM-NX44JFVJ";

// Rendered by SiteChrome (public pages and the 404), so the private /admin dashboard is not tracked.
export function GoogleTagManager() {
  return (
    <>
      <Script id="gtm-init">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script id="gtm-src" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}
