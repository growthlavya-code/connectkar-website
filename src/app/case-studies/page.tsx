import WorkPage, { generateMetadata as workMeta } from "@/app/work/page";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 600;

export async function generateMetadata() {
  await workMeta();
  return buildMetadata({
    title: "Case Studies | ConnectKar Marketing & Growth Agency",
    description:
      "Read ConnectKar's structured case studies detailing challenge, strategy, creative execution, deliverables, and verified business outcomes.",
    path: "/case-studies",
  });
}

export default WorkPage;
