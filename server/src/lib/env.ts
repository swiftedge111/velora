import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env.PORT || "4000", 10),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  admin: {
    email: (process.env.ADMIN_EMAIL || "admin@velora.com").toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "Velora@Admin2026",
    name: process.env.ADMIN_NAME || "Velora Admin",
  },
  seedSamplePackages:
    (process.env.SEED_SAMPLE_PACKAGES || "false").toLowerCase() === "true",

  email: {
    apiKey: process.env.RESEND_API_KEY || "",
    from: process.env.EMAIL_FROM || "Velora <notifications@example.com>",
    replyTo: process.env.EMAIL_REPLY_TO || "",
    siteUrl: (process.env.PUBLIC_SITE_URL || "http://localhost:5174").replace(/\/$/, ""),
    supportEmail: process.env.SUPPORT_EMAIL || "support@example.com",
    companyName: process.env.COMPANY_NAME || "Velora",
    companyAddress:
      process.env.COMPANY_ADDRESS || "Velora Logistics · International Consignment & Logistics",
    templates: {
      registered: process.env.RESEND_TEMPLATE_REGISTERED || "",
      statusUpdate: process.env.RESEND_TEMPLATE_STATUS_UPDATE || "",
      actionRequired: process.env.RESEND_TEMPLATE_ACTION_REQUIRED || "",
      outForDelivery: process.env.RESEND_TEMPLATE_OUT_FOR_DELIVERY || "",
      delivered: process.env.RESEND_TEMPLATE_DELIVERED || "",
      exception: process.env.RESEND_TEMPLATE_EXCEPTION || "",
    },
  },
};
