import { Box } from "lucide-react";

const footerLinks = {
  Services: ["Air Freight", "Sea Freight", "Road Freight", "Warehousing", "Customs Clearance", "Express Delivery"],
  Company: ["About Us", "Careers", "Press", "Blog", "Partners"],
  Support: ["Help Center", "Track a Parcel", "Shipping Guide", "FAQs", "Contact Us"],
};

const Footer = ({ onAdminClick }: { onAdminClick?: () => void }) => {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="container-custom py-12 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="text-xl font-bold text-white">Velora</span>
            </div>
            <p className="text-secondary-400 text-sm leading-relaxed mb-6 max-w-sm">
              International consignment and logistics, built for businesses that
              move the world. Real-time tracking, competitive rates, and a team
              that treats every parcel like it's our own.
            </p>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              <Box className="w-4 h-4" />
              Get in Touch
            </a>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">
                {heading}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href={link === "Track a Parcel" ? "#track" : "#"}
                      className="text-sm text-secondary-400 hover:text-white transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-secondary-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-secondary-500">
            &copy; {new Date().getFullYear()} Velora. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-secondary-500 hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-sm text-secondary-500 hover:text-white transition-colors">
              Terms of Service
            </a>
            {onAdminClick && (
              <button
                onClick={onAdminClick}
                className="text-sm text-secondary-600 hover:text-white transition-colors opacity-50 hover:opacity-100"
              >
                Admin
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
