import { Metadata } from "next";
import PolicyPage from "../../components/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | De Flores Haute Couture",
  description: "How De Flores Haute Couture protects your consultation details, measurements, and personal data.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      eyebrow="ATELIER POLICIES"
      title="Privacy Policy"
      updated="December 2026"
      intro="De Flores Haute Couture respects your privacy and safeguards every piece of personal, measurement, and consultation information shared with our Cochin studio."
      sections={[
        {
          heading: "Information We Collect",
          body: "When you book an appointment, subscribe to our journal, or commission a bespoke garment, we may collect your name, email address, phone number, delivery address, and custom sizing measurements.",
        },
        {
          heading: "How Your Measurements & Details Are Used",
          body: "Your measurements and style preferences are used solely by our master drapers and tailoring team to draft, fit, and dispatch your garments, as well as to coordinate studio or virtual fitting appointments.",
        },
        {
          heading: "Data Security & Third Parties",
          body: "We never sell or rent client contact details. Information is only shared with trusted logistics partners when required to deliver your completed order securely.",
        },
      ]}
    />
  );
}
