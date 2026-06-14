import { FileText, Truck, Globe, Eye, PackageCheck } from "lucide-react";

const steps = [
  {
    step: 1,
    icon: FileText,
    title: "Request a Quote",
    description:
      "Tell us about your shipment — size, weight, destination — and we'll send you a competitive rate within hours.",
  },
  {
    step: 2,
    icon: Truck,
    title: "Schedule Pickup",
    description:
      "We collect your parcel from your doorstep or warehouse at a time that works for you. Packing assistance available.",
  },
  {
    step: 3,
    icon: Globe,
    title: "We Handle the Rest",
    description:
      "Customs clearance, documentation, carrier selection — our logistics experts manage every detail across borders.",
  },
  {
    step: 4,
    icon: Eye,
    title: "Track in Real Time",
    description:
      "Live GPS tracking and milestone notifications keep you informed from departure to arrival. No black boxes, no guesswork.",
  },
  {
    step: 5,
    icon: PackageCheck,
    title: "Delivery Confirmed",
    description:
      "Your parcel arrives safely. We send confirmation with proof of delivery, and our support team is here if you need anything.",
  },
];

const HowItWorks = () => {
  return (
    <section
      className="relative py-16 sm:py-20 lg:py-28 overflow-hidden"
      id="how-it-works"
    >
      {/* Dark gradient background — like Vaultix BankingNeeds */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900" />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }}
      />

      <div className="container-custom relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-white/10 text-primary-200 text-sm font-medium px-4 py-1.5 rounded-full mb-4 border border-white/20">
            The Process
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4">
            How It Works
          </h2>
          <p className="text-lg text-primary-200 max-w-xl mx-auto">
            Five simple steps from pickup to delivery. Shipping shouldn't be
            complicated — and with Velora, it isn't.
          </p>
        </div>

        {/* Steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4 max-w-6xl mx-auto">
          {steps.map((s) => (
            <div
              key={s.step}
              className="group relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 sm:p-8 text-center hover:bg-white/20 transition-all duration-300 hover:-translate-y-2"
            >
              {/* Step number badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                {s.step}
              </div>

              {/* Icon */}
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-5 mt-2 group-hover:scale-110 group-hover:bg-white/25 transition-all duration-300">
                <s.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>

              <h3 className="text-lg font-bold text-white mb-3">
                {s.title}
              </h3>

              <p className="text-primary-200 text-sm leading-relaxed">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
