import Link from "next/link";
import { Ext } from "@/components/Ext";
import { LegalLayout } from "@/components/LegalLayout";
import { OWNER } from "@/lib/legal";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Cookie Policy | Ramjan Ali Akash",
  description:
    "Analytics cookies load on this website only if you accept them. Here is what they do, what the booking calendar may use, and how to change your choice.",
  path: "/cookie-policy",
});

const SECTIONS: [string, string][] = [
  ["what", "What cookies are"],
  ["own", "Cookies this website uses"],
  ["third", "Third-party services"],
  ["control", "Controlling cookies"],
  ["changes", "Changes"],
];

export default function CookiePolicyPage() {
  return (
    <LegalLayout
      path="/cookie-policy"
      title="Cookie Policy"
      intro="What cookies and similar technologies are used when you visit this website, and how you can control them."
      sections={SECTIONS}
      summary={[
        "Analytics cookies are optional. Google Tag Manager and the analytics it runs load only if you accept them in the cookie banner.",
        "You can change your mind at any time with the Cookie settings button at the bottom of every page.",
        "If you open the booking calendar, Cal.com may use cookies to run the scheduling service.",
      ]}
    >
      <h2 id="what">What cookies are</h2>
      <p>
        Cookies are small text files a website stores in your browser. Similar technologies, such as local storage, work
        in a similar way. They are used to keep sites working, remember settings, measure visits or show advertising.
        Privacy laws such as the GDPR, the UK&apos;s PECR and the EU ePrivacy rules require consent for cookies that are
        not strictly necessary.
      </p>

      <h2 id="own">Cookies this website uses</h2>
      <p>
        <strong>Your cookie choice (necessary).</strong> When you accept or decline, your answer and its date are saved
        in your browser&apos;s local storage under the name <code>cookie-consent</code>. After 12 months you are asked
        again.
      </p>
      <p>
        <strong>Analytics (optional).</strong> If you accept, this website loads Google Tag Manager, a Google service
        that runs the analytics tools used to count visits and see which pages people find useful. Google receives your
        IP address, browser and device details and the pages you view, and analytics cookies such as <code>_ga</code>{" "}
        may be stored in your browser. If you decline, or do not answer, Google Tag Manager is not loaded.
      </p>
      <p>
        <strong>Advertising.</strong> Your consent covers analytics only. Google&apos;s advertising storage and ad
        personalization settings are kept off, even when you accept.
      </p>
      <p>
        The site may also use your browser&apos;s session storage to remember small display choices, such as closing the
        contact bar. These are not used to track you.
      </p>

      <h2 id="third">Third-party services</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>When it is used</th>
              <th>What may happen</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Cal.com booking calendar</td>
              <td>Only when you open the calendar or booking page</td>
              <td>
                Cal.com may set cookies needed to run scheduling. See the{" "}
                <Ext href="https://cal.com/privacy">Cal.com privacy policy</Ext>.
              </td>
            </tr>
            <tr>
              <td>Google Tag Manager and analytics</td>
              <td>Only if you accept analytics cookies</td>
              <td>
                Google measures visits and may set analytics cookies. See the{" "}
                <Ext href="https://policies.google.com/privacy">Google privacy policy</Ext>.
              </td>
            </tr>
            <tr>
              <td>Social media and external links</td>
              <td>Only when you click them</td>
              <td>The site you visit applies its own cookies and policies.</td>
            </tr>
            <tr>
              <td>Website hosting (Cloudflare)</td>
              <td>Every visit</td>
              <td>
                Basic server logs, described in the <Link href="/privacy-policy">Privacy Policy</Link>; no tracking
                cookies.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="control">Controlling cookies</h2>
      <p>
        <button type="button" className="link-btn" data-cookie-settings>
          Open cookie settings
        </button>{" "}
        to accept or decline analytics cookies at any time. The same button is at the bottom of every page. If you
        decline after accepting, the page reloads without Google Tag Manager and Google&apos;s analytics cookies are
        deleted from this website.
      </p>
      <p>
        You can block or delete cookies in your browser settings at any time, and you can choose not to open the booking
        calendar and email me instead at <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. Guides for the main
        browsers: <Ext href="https://support.google.com/chrome/answer/95647">Chrome</Ext>,{" "}
        <Ext href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac">Safari</Ext>,{" "}
        <Ext href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox">Firefox</Ext> and{" "}
        <Ext href="https://support.microsoft.com/microsoft-edge">Edge</Ext>.
      </p>

      <h2 id="changes">Changes</h2>
      <p>
        If I add other tools that use cookies, or use them for a new purpose, I will update this page first and ask for
        your consent again where the law requires it.
      </p>
    </LegalLayout>
  );
}
