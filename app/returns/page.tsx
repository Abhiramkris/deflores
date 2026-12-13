import { Metadata } from "next";
import PolicyPage from "../../components/PolicyPage";

export const metadata: Metadata = {
  title: "Returns & Alterations | De Flores Haute Couture",
  description: "Fitting adjustments, alterations, and return guidelines for De Flores bespoke garments.",
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      eyebrow="ATELIER POLICIES"
      title="Returns & Alterations"
      updated="December 2026"
      intro="Because each De Flores piece is custom-cut and hand-finished to individual measurements, we prioritize complimentary fitting refinements over standard off-the-rack returns."
      sections={[
        {
          heading: "Complimentary Fitting Adjustments",
          body: "If your bespoke garment requires minor tailoring tweaks after delivery, our Cochin atelier provides complimentary fitting adjustments within 14 days of receipt.",
        },
        {
          heading: "Custom Order Policy",
          body: "Made-to-measure bridal commissions, customized colorways, and personalized embroidery orders cannot be cancelled or returned once cutting and handwork have commenced.",
        },
        {
          heading: "Damaged or Incorrect Items",
          body: "In the rare event an item arrives damaged in transit or differs from your approved specification, please contact our studio within 48 hours of delivery so we can resolve it immediately.",
        },
      ]}
    />
  );
}
