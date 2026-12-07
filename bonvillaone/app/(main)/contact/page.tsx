import { Mail, Phone, MapPin, Clock } from "lucide-react";
import ContactForm from "@/components/localComponents/contactForm";
import { blockValue, getSitePage } from "@/lib/queries";

// Server component (it was marked "use client", which made it fetch
// localhost from the visitor's browser). Rendered per request so CMS edits
// show up immediately.
export const dynamic = "force-dynamic";

function block(
  content: Parameters<typeof blockValue>[0],
  key: string,
  fallback: string,
) {
  return blockValue(content, key) ?? fallback;
}

export default async function ContactPage() {
  const content = await getSitePage("contact");

  const email = block(content, "contact_email", "hello@bonvilla.com");
  const phone = block(content, "contact_phone", "+44 20 0000 0000");
  const address = block(
    content,
    "contact_address",
    "Bonvilla Ltd\n12 Elmwood Studios\nLondon, EC1A 1BB\nUnited Kingdom",
  );
  const hours = block(
    content,
    "contact_hours",
    "Monday – Friday: 9am – 6pm GMT",
  );

  const details = [
    { icon: Mail, label: "Email Us", value: email, href: `mailto:${email}` },
    {
      icon: Phone,
      label: "Call Us",
      value: phone,
      href: `tel:${phone.replace(/\s/g, "")}`,
    },
    { icon: MapPin, label: "Our Address", value: address, href: null },
    { icon: Clock, label: "Opening Hours", value: hours, href: null },
  ];

  return (
    <div className="space-y-20 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="text-center space-y-4 pt-8">
        <span className="section-label justify-center">Get in Touch</span>
        <h1 className="font-display text-5xl md:text-7xl font-bold">
          Contact Us
        </h1>
        <p className="font-body text-base text-[--color-slate]/55 max-w-md mx-auto leading-relaxed">
          Questions, sizing advice, or just want to say hello? We&apos;d love to
          hear from you.
        </p>
      </div>

      <div className="divider-gold" />

      {/* Contact cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {details.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="surface-cream rounded-2xl p-6 space-y-3">
            <div className="w-9 h-9 rounded-full bg-[--color-crimson]/8 flex items-center justify-center">
              <Icon size={15} className="text-[--color-crimson]" />
            </div>
            <p className="font-body text-[10px] tracking-[0.25em] uppercase text-[--color-slate]/45 font-semibold">
              {label}
            </p>
            {href ? (
              <a
                href={href}
                className="font-body text-sm text-[--color-slate]/75 hover:text-[--color-crimson] transition-colors whitespace-pre-line block"
              >
                {value}
              </a>
            ) : (
              <p className="font-body text-sm text-[--color-slate]/65 whitespace-pre-line">
                {value}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Contact form */}
      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div className="space-y-4">
          <span className="section-label">Send a Message</span>
          <h2 className="font-display text-3xl font-bold">
            We reply within
            <br />
            24 hours.
          </h2>
          <p className="font-body text-sm text-[--color-slate]/55 leading-relaxed">
            Fill out the form and a member of our team will be in touch shortly.
            For order enquiries, please have your order number ready.
          </p>
        </div>

        {/* Client-side form */}
        <ContactForm />
      </div>

      {/* FAQ teaser */}
      <div className="surface-card rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-bold">
            Looking for quick answers?
          </h3>
          <p className="font-body text-sm text-[--color-slate]/55">
            Check our FAQ page for sizing, delivery, and returns info.
          </p>
        </div>
        <a href="/faq" className="btn-outline shrink-0">
          Browse FAQ →
        </a>
      </div>
    </div>
  );
}
