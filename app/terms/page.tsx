import { Metadata } from "next";
import PolicyPage from "../../components/PolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | De Flores Haute Couture",
  description: "Terms governing bespoke commissions, studio fittings, and couture orders at De Flores.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="ATELIER POLICIES"
      title="Terms & Conditions"
      updated="December 2026"
      intro="These terms govern bespoke commissions, made-to-measure fittings, and couture purchases with De Flores Haute Couture."
      sections={[
        {
          heading: "Bespoke Commissions & Timelines",
          body: "Because every De Flores ensemble is crafted to order, production timelines vary based on hand-embroidery density and weave availability. Confirmed timelines are shared prior to order confirmation.",
        },
        {
          heading: "Customizations & Design Approvals",
          body: "Color palettes, neckline modifications, and embellishment placements are finalized during your studio or virtual consultation before pattern cutting begins.",
        },
        {
          heading: "Intellectual Property",
          body: "All silhouette designs, photography, runway films, and editorial content displayed on this site remain the exclusive property of De Flores Haute Couture.",
        },
      ]}
    />
  );
}
