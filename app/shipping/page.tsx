import { Metadata } from "next";
import PolicyPage from "../../components/PolicyPage";

export const metadata: Metadata = {
  title: "Shipping & Delivery | De Flores Haute Couture",
  description: "Domestic and worldwide delivery details for bespoke De Flores couture commissions.",
};

export default function ShippingPage() {
  return (
    <PolicyPage
      eyebrow="ATELIER POLICIES"
      title="Shipping & Delivery"
      updated="December 2026"
      intro="Every completed De Flores garment is steamed, inspected, and packed in protective atelier silk garment bags before leaving our Cochin studio."
      sections={[
        {
          heading: "Domestic & Worldwide Dispatch",
          body: "We offer studio pickup in Athani, Cochin as well as insured courier delivery across India and internationally for destination weddings and NRI patrons.",
        },
        {
          heading: "Production & Transit Lead Time",
          body: "Ready-to-wear adjustments typically ship within 5–7 working days, while bespoke bridal lehengas and hand-embroidered gowns follow the scheduled fitting timeline agreed at booking.",
        },
        {
          heading: "Tracking & Coordination",
          body: "Once dispatched, tracking details are shared directly with you via WhatsApp and email so you can coordinate delivery effortlessly.",
        },
      ]}
    />
  );
}
