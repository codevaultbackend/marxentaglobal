import type {
  BusinessConfig,
  BusinessId,
} from "../types/quotation.types";

/* ==========================================
   MERXENTA BUSINESS CONFIGURATION
========================================== */

export const quotationConfig: Record<
  BusinessId,
  BusinessConfig
> = {
  /* ==========================================
     1. VIBHUSHANAM
  ========================================== */

  vibhushanam: {
    id: "vibhushanam",

    name: "Vibhushanam",

    category: "Jewellery",

    description:
      "Jewellery, custom designs and product enquiries.",

    prefix: "VB",

    services: [
      {
        label: "Custom Jewellery",
        value: "custom_jewellery",
      },
      {
        label: "Wedding Jewellery",
        value: "wedding_jewellery",
      },
      {
        label: "Bulk Order",
        value: "bulk_order",
      },
      {
        label: "Product Enquiry",
        value: "product_enquiry",
      },
      {
        label: "Other",
        value: "other",
      },
    ],

    fields: [
      {
        name: "jewelleryType",
        label: "Jewellery Type",
        type: "select",
        required: true,
        options: [
          { label: "Ring", value: "ring" },
          { label: "Necklace", value: "necklace" },
          { label: "Earrings", value: "earrings" },
          { label: "Bracelet", value: "bracelet" },
          { label: "Bangles", value: "bangles" },
          { label: "Jewellery Set", value: "set" },
          { label: "Other", value: "other" },
        ],
      },

      {
        name: "metalType",
        label: "Preferred Metal",
        type: "select",
        required: false,
        options: [
          { label: "Gold", value: "gold" },
          { label: "Silver", value: "silver" },
          { label: "Platinum", value: "platinum" },
          { label: "Not Decided", value: "not_decided" },
          { label: "Other", value: "other" },
        ],
      },

      {
        name: "estimatedWeight",
        label: "Estimated Weight (Grams)",
        type: "number",
        placeholder: "Enter estimated weight",
        required: false,
        min: 0.1,
      },

      {
        name: "quantity",
        label: "Required Quantity",
        type: "number",
        placeholder: "Enter quantity",
        required: true,
        min: 1,
      },

      {
        name: "budget",
        label: "Estimated Budget (INR)",
        type: "number",
        placeholder: "Enter estimated budget",
        required: false,
        min: 0,
      },

      {
        name: "designRequirements",
        label: "Design Requirements",
        type: "textarea",
        placeholder:
          "Describe your preferred jewellery design",
        required: false,
        fullWidth: true,
      },
    ],
  },

  /* ==========================================
     2. JAGSOME ELECTRICALS
  ========================================== */

  "jagsome-electricals": {
    id: "jagsome-electricals",

    name: "Jagsome Electricals",

    category: "Electrical Solutions",

    description:
      "Electrical products, installation and project solutions.",

    prefix: "JE",

    services: [
      {
        label: "Electrical Products",
        value: "electrical_products",
      },
      {
        label: "Electrical Installation",
        value: "installation",
      },
      {
        label: "Maintenance",
        value: "maintenance",
      },
      {
        label: "Commercial Project",
        value: "commercial_project",
      },
      {
        label: "Industrial Project",
        value: "industrial_project",
      },
      {
        label: "Other",
        value: "other",
      },
    ],

    fields: [
      {
        name: "projectType",
        label: "Project Type",
        type: "select",
        required: true,
        options: [
          {
            label: "Residential",
            value: "residential",
          },
          {
            label: "Commercial",
            value: "commercial",
          },
          {
            label: "Industrial",
            value: "industrial",
          },
          {
            label: "Other",
            value: "other",
          },
        ],
      },

      {
        name: "productType",
        label: "Product / Material Required",
        type: "text",
        placeholder: "Enter product or material",
        required: false,
      },

      {
        name: "quantity",
        label: "Required Quantity",
        type: "number",
        placeholder: "Enter quantity",
        required: false,
        min: 1,
      },

      {
        name: "projectLocation",
        label: "Project Location",
        type: "text",
        placeholder: "Enter project location",
        required: true,
      },

      {
        name: "completionDate",
        label: "Expected Completion Date",
        type: "date",
        required: false,
      },

      {
        name: "specifications",
        label: "Technical Requirements",
        type: "textarea",
        placeholder:
          "Describe your technical requirements",
        required: true,
        fullWidth: true,
      },
    ],
  },

  /* ==========================================
     3. FAST RESPONSE
  ========================================== */

  "fast-response": {
    id: "fast-response",

    name: "Fast Response",

    category: "Daily Services",

    description:
      "Everyday household and professional service solutions.",

    prefix: "FR",

    services: [
      {
        label: "Plumbing",
        value: "plumbing",
      },
      {
        label: "Electrical Repair",
        value: "electrical_repair",
      },
      {
        label: "Home Cleaning",
        value: "home_cleaning",
      },
      {
        label: "Appliance Repair",
        value: "appliance_repair",
      },
      {
        label: "Home Maintenance",
        value: "home_maintenance",
      },
      {
        label: "Other Services",
        value: "other",
      },
    ],

    fields: [
      {
        name: "propertyType",
        label: "Property Type",
        type: "select",
        required: true,
        options: [
          { label: "Home", value: "home" },
          { label: "Office", value: "office" },
          { label: "Shop", value: "shop" },
          { label: "Other", value: "other" },
        ],
      },

      {
        name: "serviceLocation",
        label: "Service Location",
        type: "text",
        placeholder: "Enter city or service area",
        required: true,
      },

      {
        name: "preferredDate",
        label: "Preferred Service Date",
        type: "date",
        required: false,
      },

      {
        name: "preferredTime",
        label: "Preferred Time",
        type: "select",
        required: false,
        options: [
          { label: "Morning", value: "morning" },
          { label: "Afternoon", value: "afternoon" },
          { label: "Evening", value: "evening" },
          { label: "Any Time", value: "anytime" },
        ],
      },

      {
        name: "urgency",
        label: "Service Urgency",
        type: "select",
        required: true,
        options: [
          { label: "Normal", value: "normal" },
          { label: "High Priority", value: "high" },
          { label: "Same Day", value: "same_day" },
        ],
      },

      {
        name: "problemDescription",
        label: "Describe Your Requirement",
        type: "textarea",
        placeholder:
          "Tell us about the service you need",
        required: true,
        fullWidth: true,
      },
    ],
  },

  /* ==========================================
     4. QUICK CARGO
  ========================================== */

  "quick-cargo": {
    id: "quick-cargo",

    name: "Quick Cargo",

    category: "Transportation & Logistics",

    description:
      "Goods transportation and logistics solutions.",

    prefix: "QC",

    services: [
      {
        label: "Goods Transportation",
        value: "goods_transportation",
      },
      {
        label: "Commercial Shipment",
        value: "commercial_shipment",
      },
      {
        label: "Bulk Transportation",
        value: "bulk_transportation",
      },
      {
        label: "Logistics Enquiry",
        value: "logistics_enquiry",
      },
      {
        label: "Other",
        value: "other",
      },
    ],

    fields: [
      {
        name: "pickupLocation",
        label: "Pickup Location",
        type: "text",
        placeholder: "Enter pickup city or area",
        required: true,
      },

      {
        name: "deliveryLocation",
        label: "Delivery Location",
        type: "text",
        placeholder: "Enter destination city or area",
        required: true,
      },

      {
        name: "cargoType",
        label: "Cargo Type",
        type: "select",
        required: true,
        options: [
          {
            label: "General Goods",
            value: "general_goods",
          },
          {
            label: "Commercial Goods",
            value: "commercial_goods",
          },
          {
            label: "Household Goods",
            value: "household_goods",
          },
          {
            label: "Industrial Goods",
            value: "industrial_goods",
          },
          {
            label: "Fragile Goods",
            value: "fragile_goods",
          },
          {
            label: "Other",
            value: "other",
          },
        ],
      },

      {
        name: "weight",
        label: "Approximate Weight (KG)",
        type: "number",
        placeholder: "Enter cargo weight",
        required: false,
        min: 0.1,
      },

      {
        name: "vehicleType",
        label: "Preferred Vehicle",
        type: "select",
        required: false,
        options: [
          {
            label: "Mini Truck",
            value: "mini_truck",
          },
          {
            label: "Pickup Truck",
            value: "pickup_truck",
          },
          {
            label: "Medium Truck",
            value: "medium_truck",
          },
          {
            label: "Heavy Truck",
            value: "heavy_truck",
          },
          {
            label: "Container",
            value: "container",
          },
          {
            label: "Recommend a Vehicle",
            value: "recommend",
          },
        ],
      },

      {
        name: "pickupDate",
        label: "Preferred Pickup Date",
        type: "date",
        required: true,
      },

      {
        name: "cargoDescription",
        label: "Cargo Description",
        type: "textarea",
        placeholder:
          "Describe goods, dimensions and special handling requirements",
        required: false,
        fullWidth: true,
      },
    ],
  },

  /* ==========================================
     5. MAN POWER SOLUTIONS
  ========================================== */

  "manpower-solutions": {
    id: "manpower-solutions",

    name: "Man Power Solutions",

    category: "Professional Training",

    description:
      "Professional training and skill development solutions.",

    prefix: "MP",

    services: [
      {
        label: "Individual Training",
        value: "individual_training",
      },
      {
        label: "Corporate Training",
        value: "corporate_training",
      },
      {
        label: "Skill Development",
        value: "skill_development",
      },
      {
        label: "Professional Development",
        value: "professional_development",
      },
      {
        label: "Customized Training",
        value: "customized_training",
      },
      {
        label: "Other",
        value: "other",
      },
    ],

    fields: [
      {
        name: "trainingProgram",
        label: "Required Training Program",
        type: "text",
        placeholder: "Enter training program",
        required: true,
      },

      {
        name: "participants",
        label: "Number of Participants",
        type: "number",
        placeholder: "Enter number of participants",
        required: true,
        min: 1,
      },

      {
        name: "trainingMode",
        label: "Preferred Training Mode",
        type: "select",
        required: true,
        options: [
          {
            label: "Online",
            value: "online",
          },
          {
            label: "Offline",
            value: "offline",
          },
          {
            label: "Hybrid",
            value: "hybrid",
          },
        ],
      },

      {
        name: "duration",
        label: "Preferred Training Duration",
        type: "select",
        required: false,
        options: [
          { label: "1 Day", value: "1_day" },
          { label: "1 Week", value: "1_week" },
          { label: "2 Weeks", value: "2_weeks" },
          { label: "1 Month", value: "1_month" },
          { label: "3 Months", value: "3_months" },
          { label: "Customized", value: "custom" },
        ],
      },

      {
        name: "startDate",
        label: "Preferred Start Date",
        type: "date",
        required: false,
      },

      {
        name: "trainingLocation",
        label: "Training Location",
        type: "text",
        placeholder: "Enter preferred training location",
        required: false,
      },

      {
        name: "skillRequirements",
        label: "Training Requirements",
        type: "textarea",
        placeholder:
          "Describe the skills and training objectives",
        required: true,
        fullWidth: true,
      },
    ],
  },
};

/* ==========================================
   BUSINESS LIST
========================================== */

export const businessList = Object.values(
  quotationConfig
);

/* ==========================================
   GET BUSINESS CONFIGURATION
========================================== */

export function getBusinessConfig(
  businessId: BusinessId
): BusinessConfig {
  return quotationConfig[businessId];
}

/* ==========================================
   VALIDATE BUSINESS ID
========================================== */

export function isValidBusiness(
  businessId: string
): businessId is BusinessId {
  return Object.prototype.hasOwnProperty.call(
    quotationConfig,
    businessId
  );
}