import { Shield, Clock, Headphones, Globe, DollarSign, BarChart3 } from "lucide-react";

const reasons = [
  {
    icon: Globe,
    title: "Global Reach",
    description:
      "Shipping to over 150 countries with local expertise in every region. No destination is too remote.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Clock,
    title: "99.7% On-Time Rate",
    description:
      "Our logistics network is built for reliability. We meet deadlines so your business doesn't skip a beat.",
    color: "from-green-500 to-emerald-500",
  },
  {
    icon: Shield,
    title: "Full Insurance Coverage",
    description:
      "Every shipment is automatically insured. Sleep easy knowing your goods are protected from pickup to delivery.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: DollarSign,
    title: "Competitive Rates",
    description:
      "Transparent pricing with no hidden fees. Volume discounts available for businesses shipping regularly.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description:
      "Real humans, around the clock. Our support team is available by phone, email, or live chat whenever you need us.",
    color: "from-red-500 to-rose-500",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description:
      "Detailed shipping dashboards and reports. Monitor costs, transit times, and performance at a glance.",
    color: "from-indigo-500 to-violet-500",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-secondary-50/50" id="why-us">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-sm font-medium px-4 py-1.5 rounded-full mb-4 border border-primary-100">
            Why Velora
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
            Built for Businesses That Move the World
          </h2>
          <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
            We're not just another logistics company. We're your shipping
            partner — invested in your success every mile of the way.
          </p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {reasons.map((reason) => (
            <div
              key={reason.title}
              className="group relative bg-white rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-secondary-100/60 hover:border-primary-200"
            >
              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${reason.color} opacity-0 group-hover:opacity-[0.04] rounded-2xl transition-opacity duration-300`}
              />

              <div className="relative z-10">
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${reason.color} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-md`}
                >
                  <reason.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>

                <h3 className="text-lg font-bold text-secondary-900 mb-3 group-hover:text-primary-600 transition-colors">
                  {reason.title}
                </h3>

                <p className="text-secondary-600 text-sm leading-relaxed">
                  {reason.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
