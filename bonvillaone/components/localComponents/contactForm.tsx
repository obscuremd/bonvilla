"use client";

// Static form — wire to your email provider / API route as needed
export default function ContactForm() {
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        alert("Message sent! We'll be in touch shortly.");
      }}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label-form">First Name</label>
          <input className="input-field" placeholder="Jane" required />
        </div>
        <div>
          <label className="label-form">Last Name</label>
          <input className="input-field" placeholder="Smith" required />
        </div>
      </div>
      <div>
        <label className="label-form">Email</label>
        <input
          className="input-field"
          type="email"
          placeholder="jane@email.com"
          required
        />
      </div>
      <div>
        <label className="label-form">Order Number (optional)</label>
        <input className="input-field" placeholder="BON-XXXXX" />
      </div>
      <div>
        <label className="label-form">Message</label>
        <textarea
          className="input-field resize-none"
          rows={5}
          placeholder="How can we help?"
          required
        />
      </div>
      <button type="submit" className="btn-primary w-full">
        Send Message
      </button>
      <p className="font-body text-[10px] text-[--color-slate]/35 text-center">
        We&apos;ll never share your data with third parties.
      </p>
    </form>
  );
}
