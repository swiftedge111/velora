import { Plane, Ship, Truck, Warehouse, ShieldCheck, Zap, ArrowRight } from "lucide-react";

const services = [
  {
    id: 1,
    icon: Plane,
    title: "Air Freight",
    description:
      "Fast, reliable air cargo services to major airports worldwide. Perfect for time-sensitive shipments and high-value goods.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: 2,
    icon: Ship,
    title: "Sea Freight",
    description:
      "Cost-effective ocean freight for large-volume shipments. Full container load (FCL) and less-than-container load (LCL) options available.",
    color: "from-blue-600 to-indigo-600",
  },
  {
    id: 3,
    icon: Truck,
    title: "Road Freight",
    description:
      "Extensive ground transportation network across continents. Door-to-door pickup and delivery with real-time GPS tracking.",
    color: "from-green-500 to-emerald-500",
  },
  {
    id: 4,
    icon: Warehouse,
    title: "Warehousing",
    description:
      "Secure, climate-controlled storage facilities at key logistics hubs. Inventory management, order fulfillment, and distribution.",
    color: "from-amber-500 to-orange-500",
  },
  {
    id: 5,
    icon: ShieldCheck,
    title: "Customs Clearance",
    description:
      "Hassle-free customs brokerage with dedicated agents who handle documentation, duties, and compliance across all borders.",
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 6,
    icon: Zap,
    title: "Express Delivery",
    description:
      "Priority handling for urgent shipments. Guaranteed delivery windows with proactive notifications at every milestone.",
    color: "from-red-500 to-rose-500",
  },
];

const Services = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white" id="services">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-sm font-medium px-4 py-1.5 rounded-full mb-4 border border-primary-100">
            What We Offer
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
            End-to-End Logistics Solutions
          </h2>
          <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
            From the moment your shipment leaves the warehouse until it reaches
            its destination, we've got every step covered.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="group relative bg-white rounded-2xl p-6 sm:p-8 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-secondary-100/60 hover:border-primary-200"
            >
              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-[0.04] rounded-2xl transition-opacity duration-300`}
              />

              <div className="relative z-10">
                {/* Icon */}
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br ${service.color} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                >
                  <service.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-secondary-900 mb-3 group-hover:text-primary-600 transition-colors">
                  {service.title}
                </h3>

                <p className="text-secondary-600 text-sm sm:text-base mb-5 leading-relaxed">
                  {service.description}
                </p>

                <a
                  href="#"
                  className="inline-flex items-center text-primary-600 font-semibold text-sm hover:text-primary-700 transition-colors"
                >
                  Learn More
                  <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1.5 transition-transform" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
