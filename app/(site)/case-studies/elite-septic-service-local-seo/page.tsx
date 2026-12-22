import Link from "next/link";
import {
  CaseStudyArticle,
  CaseStudyHero,
  CaseStudyResults,
  CaseStudySections,
  CaseStudySite,
} from "@/components/CaseStudySections";
import { ELITE_SEPTIC_METRICS, ELITE_SEPTIC_PATH, ELITE_SEPTIC_WEBSITE } from "@/lib/elite-septic";
import { pageMeta } from "@/lib/site";

const title = "Elite Septic Service: From Google Maps to a phone call";
const description = "A client case study from Lufkin and Jasper on connecting a septic service website with its Google Business Profile and measuring calls.";

const SITE_IMAGE = {
  src: "/assets/case-studies/elite-site-thumbnail.webp",
  alt: "Elite Septic Service homepage with a free estimate form",
};

export const metadata = pageMeta({ title, description, path: ELITE_SEPTIC_PATH });

export default function EliteSepticCaseStudy() {
  return (
    <>
      <CaseStudyHero
        name="Elite Septic Service"
        path={ELITE_SEPTIC_PATH}
        title={title}
        summary={description}
        website={ELITE_SEPTIC_WEBSITE}
        image={{ src: "/assets/case-studies/elite-card.webp", alt: "Elite Septic Service technician working on a septic system" }}
        facts={[
          { label: "Client", value: "Elite Septic Service" },
          { label: "Location", value: "Lufkin and Jasper, Texas" },
          { label: "Work", value: "Website and Google Business Profile" },
          { label: "Period", value: "June to early November 2026" },
        ]}
      />
      <CaseStudyResults source="Publicly reported Google Business Profile data · June to early November 2026" highlights={ELITE_SEPTIC_METRICS} />
      <CaseStudyArticle aside={<CaseStudySite website={ELITE_SEPTIC_WEBSITE} image={SITE_IMAGE} />}>
        <h2>What the numbers mean</h2>
        <p>Google Business Profile recorded 100 calls out of 232 profile interactions. That is about 43%. The published report covers profile activity, with no comparison period or booking and revenue figures.</p>
        <h2>Put the service and location first</h2>
        <p>A homeowner dealing with a septic backup needs to know whether the company can handle the problem and reach their address. Elite Septic’s site makes its services, including pumping, repairs, inspections and installation, easy to find alongside coverage in Lufkin, Jasper and nearby East Texas communities.</p>

        <h2>Make the next step clear on both surfaces</h2>
        <p>A customer may start on Google Maps or go directly to the website. Consistent services, hours and contact details make it easier to call from either place. The profile also gives customers a way to check reviews, see photos and book online.</p>

        <h2>Measure what happens after the call</h2>
        <p>Track calls by source and record which ones turn into quotes and booked jobs. That gives a septic company a way to compare the profile and website as lead sources and decide where to spend time next.</p>

        <h2>What to check on a septic company’s Business Profile</h2>
        <ul>
          <li>The primary category matches the main job, usually septic system service, with secondary categories only for work the company really does.</li>
          <li>Each service is listed separately, such as pumping, inspections, repairs, drain field work and new installations, so the profile can match the exact search.</li>
          <li>The service area lists the towns and counties the trucks actually reach, and the website names the same places.</li>
          <li>Photos show real trucks, crews and job sites, added regularly rather than all at once.</li>
          <li>Reviews get a reply, and customers are asked to mention the work done and their town in their own words.</li>
        </ul>

        <h2>Which numbers to review each month</h2>
        <p>Look at calls, website clicks, direction requests and booking clicks from the profile side by side, and compare each month with the one before and the same month last year. Septic work is seasonal, so a single month can mislead. The number that matters most is booked jobs, so note in the job log how each new customer found the business.</p>

        <h2>Apply this to your own septic business</h2>
        <p>The same pattern works for most service areas: one clear page for each main service, a profile that matches it, proof from real jobs and a simple way to call. My <Link href="/industries/septic-seo">septic SEO service</Link> covers that setup, and the guide on <Link href="/blog/how-to-get-more-septic-pumping-customers">getting more septic pumping customers</Link> walks through the first steps you can take yourself.</p>
      </CaseStudyArticle>
      <CaseStudySections current={ELITE_SEPTIC_PATH} />
    </>
  );
}
