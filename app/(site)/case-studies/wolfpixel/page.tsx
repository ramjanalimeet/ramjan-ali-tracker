import { CaseStudyArticle, CaseStudyHero, CaseStudySections, CaseStudySite } from "@/components/CaseStudySections";
import { INDEX_WOLFPIXEL_OVERVIEW } from "@/lib/index-policy";
import { pageMeta } from "@/lib/site";

const title = "Wolfpixel Design Agency Overview";
const description = "An overview of Wolfpixel’s public portfolio for SaaS companies and startups.";

const SITE_IMAGE = {
  src: "/assets/case-studies/wolfpixel-site-thumbnail.webp",
  alt: "Wolfpixel homepage introducing its product and brand design services",
};

export const metadata = pageMeta({
  title,
  description,
  path: "/case-studies/wolfpixel",
  noindex: !INDEX_WOLFPIXEL_OVERVIEW,
});

export default function WolfpixelOverview() {
  return (
    <>
      <CaseStudyHero
        name="Wolfpixel"
        path="/case-studies/wolfpixel"
        title={title}
        summary={description}
        website="https://www.wolfpixel.agency/"
        image={{ src: "/assets/case-studies/wolfpixel-card.webp", alt: "OpsLoop product interface from Wolfpixel’s portfolio" }}
        facts={[
          { label: "Type of business", value: "Design agency" },
          { label: "About this page", value: "Public portfolio overview" },
        ]}
      />
      <CaseStudyArticle aside={<CaseStudySite website="https://www.wolfpixel.agency/" image={SITE_IMAGE} />}>
        <h2>How Wolfpixel presents its work</h2>
        <p>Wolfpixel’s website pairs descriptions of its product, brand and web design services with individual project pages. Examples include OpsLoop, SpareCharge and Wayfare.</p>
        <h2>What other agencies can use</h2>
        <p>Give each project a dedicated page. Explain who it was for, what the team designed and how the work fits the client’s needs. Link relevant examples from the service pages so visitors can see what hiring the agency might involve.</p>
      </CaseStudyArticle>
      <CaseStudySections current="/case-studies/wolfpixel" />
    </>
  );
}
