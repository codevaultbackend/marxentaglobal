
import "server-only";

import { randomBytes } from "node:crypto";
import { google } from "googleapis";

import {
  getBusinessConfig,
} from "../config/quotation.config";

import {
  sendQuotationEmails,
} from "../lib/mailer";

import type {
  BusinessId,
  QuotationFormData,
  QuotationRecord,
} from "../types/quotation.types";

/* ==========================================
   GOOGLE SHEET CONFIGURATION
========================================== */

const SHEET_TAB = "Quotations";

const BUSINESS_SHEET_ENV: Record<
  BusinessId,
  string
> = {
  vibhushanam:
    "GOOGLE_VIBHUSHANAM_SHEET_ID",

  "jagsome-electricals":
    "GOOGLE_JAGSOME_ELECTRICALS_SHEET_ID",

  "fast-response":
    "GOOGLE_FAST_RESPONSE_SHEET_ID",

  "quick-cargo":
    "GOOGLE_QUICK_CARGO_SHEET_ID",

  "manpower-solutions":
    "GOOGLE_MANPOWER_SOLUTIONS_SHEET_ID",
};

/* ==========================================
   ENVIRONMENT VARIABLE HELPER
========================================== */

function getRequiredEnv(
  key: string
): string {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(
      `Missing environment variable: ${key}`
    );
  }

  return value;
}

/* ==========================================
   GOOGLE SHEETS CLIENT
========================================== */

function getSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: getRequiredEnv(
        "GOOGLE_SERVICE_ACCOUNT_EMAIL"
      ),

      private_key: getRequiredEnv(
        "GOOGLE_PRIVATE_KEY"
      ).replace(/\\n/g, "\n"),
    },

    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });

  return google.sheets({
    version: "v4",
    auth,
  });
}

/* ==========================================
   GET MASTER SHEET ID
========================================== */

function getMasterSheetId(): string {
  return getRequiredEnv(
    "GOOGLE_MASTER_SHEET_ID"
  );
}

/* ==========================================
   GET BUSINESS SHEET ID
========================================== */

function getBusinessSheetId(
  business: BusinessId
): string {
  return getRequiredEnv(
    BUSINESS_SHEET_ENV[business]
  );
}

/* ==========================================
   GENERATE SHORT QUOTATION ID

   Format: MERX-FR-A8B749F2
   Total Length: 16 Characters
========================================== */

function generateQuotationId(
  business: BusinessId
): string {
  const config = getBusinessConfig(business);

  const randomId = randomBytes(4)
    .toString("hex")
    .toUpperCase();

  return `MERX-${config.prefix}-${randomId}`;
}

/* ==========================================
   GET SERVICE LABEL
========================================== */

function getServiceLabel(
  quotation: QuotationRecord
): string {
  const config = getBusinessConfig(
    quotation.business
  );

  return (
    config.services.find(
      (service) =>
        service.value === quotation.service
    )?.label ?? quotation.service
  );
}

/* ==========================================
   FORMAT CREATED DATE
========================================== */

function formatCreatedAt(
  createdAt: string
): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(createdAt));
}

/* ==========================================
   PREPARE MASTER SHEET ROW

   A - Quotation ID
   B - Created At
   C - Business
   D - Service
   E - Customer Name
   F - Email
   G - Phone
   H - Company Name
   I - City
   J - Status
========================================== */

function prepareMasterRow(
  quotation: QuotationRecord
): (string | number)[] {
  const business = getBusinessConfig(
    quotation.business
  );

  return [
    quotation.quotationId,
    formatCreatedAt(quotation.createdAt),
    business.name,
    getServiceLabel(quotation),
    quotation.customer.fullName,
    quotation.customer.email,
    quotation.customer.phone,
    quotation.customer.companyName ?? "",
    quotation.customer.city,
    quotation.status,
  ];
}

/* ==========================================
   PREPARE BUSINESS SPECIFIC ROW
========================================== */

function prepareBusinessRow(
  quotation: QuotationRecord
): (string | number)[] {
  const config = getBusinessConfig(
    quotation.business
  );

  const commonFields =
    prepareMasterRow(quotation);

  const businessFields = config.fields.map(
    (field) => {
      const value =
        quotation.requirements[field.name];

      if (
        value === undefined ||
        value === null
      ) {
        return "";
      }

      if (field.type === "select") {
        return (
          field.options?.find(
            (option) => option.value === value
          )?.label ?? value
        );
      }

      return value;
    }
  );

  return [
    ...commonFields,
    ...businessFields,
    quotation.additionalRequirements ?? "",
  ];
}

/* ==========================================
   APPEND ROW TO GOOGLE SHEETS
========================================== */

async function appendSheetRow(
  spreadsheetId: string,
  row: (string | number)[]
) {
  const sheets = getSheetsClient();

  const response =
    await sheets.spreadsheets.values.append({
      spreadsheetId,

      range: `${SHEET_TAB}!A1`,

      valueInputOption: "RAW",

      insertDataOption: "INSERT_ROWS",

      requestBody: {
        values: [row],
      },
    });

  if (response.data.updates?.updatedRows !== 1) {
    throw new Error(
      "Google Sheets row insertion could not be confirmed"
    );
  }

  return {
    success: true,
    updatedRange:
      response.data.updates?.updatedRange,
  };
}

/* ==========================================
   SAVE TO MASTER SHEET
========================================== */

async function saveToMasterSheet(
  quotation: QuotationRecord
) {
  const spreadsheetId = getMasterSheetId();

  const row = prepareMasterRow(quotation);

  return appendSheetRow(
    spreadsheetId,
    row
  );
}

/* ==========================================
   SAVE TO BUSINESS SHEET
========================================== */

async function saveToBusinessSheet(
  quotation: QuotationRecord
) {
  const spreadsheetId = getBusinessSheetId(
    quotation.business
  );

  const row = prepareBusinessRow(quotation);

  return appendSheetRow(
    spreadsheetId,
    row
  );
}

/* ==========================================
   QUOTATION STORAGE ERROR
========================================== */

export class QuotationStorageError
  extends Error {

  constructor(
    public readonly quotationId: string,
    public readonly stage:
      | "master"
      | "business"
  ) {
    super("Quotation storage could not be confirmed");

    this.name = "QuotationStorageError";
  }
}

/* ==========================================
   MAIN QUOTATION SERVICE
========================================== */

export async function createQuotation(
  data: QuotationFormData
) {
  /* Validate sheet configuration before writing */

  getMasterSheetId();
  getBusinessSheetId(data.business);

  /* Generate quotation record */

  const quotation: QuotationRecord = {
    ...data,

    quotationId: generateQuotationId(
      data.business
    ),

    createdAt: new Date().toISOString(),

    status: "new",
  };

  /* ========================================
     STEP 1 - SAVE MASTER SHEET
  ======================================== */

  try {
    await saveToMasterSheet(quotation);

    console.log(
      "Master quotation saved:",
      quotation.quotationId
    );

  } catch {
    console.error(
      "Master sheet write failed:",
      quotation.quotationId
    );

    throw new QuotationStorageError(
      quotation.quotationId,
      "master"
    );
  }

  /* ========================================
     STEP 2 - SAVE BUSINESS SHEET
  ======================================== */

  try {
    await saveToBusinessSheet(quotation);

    console.log(
      "Business quotation saved:",
      quotation.quotationId
    );

  } catch {
    console.error(
      "Business sheet write failed:",
      quotation.quotationId
    );

    throw new QuotationStorageError(
      quotation.quotationId,
      "business"
    );
  }

  /* ========================================
     STEP 3 - SEND EMAIL NOTIFICATIONS
  ======================================== */

  let adminEmailSent = false;
  let customerEmailSent = false;

  try {
    const emailResult =
      await sendQuotationEmails(quotation);

    adminEmailSent =
      emailResult.adminEmailSent;

    customerEmailSent =
      emailResult.customerEmailSent;

  } catch {
    console.error(
      "Quotation email processing failed:",
      quotation.quotationId
    );
  }

  /* ========================================
     STEP 4 - RETURN RESPONSE
  ======================================== */

  return {
    success: true,

    message:
      "Quotation request submitted successfully",

    quotationId:
      quotation.quotationId,

    business:
      quotation.business,

    status:
      quotation.status,

    notifications: {
      adminEmailSent,
      customerEmailSent,
    },
  };
}
