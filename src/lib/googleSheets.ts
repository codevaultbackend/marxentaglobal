import "server-only";

import { google } from "googleapis";
import type { BusinessId } from "../types/quotation.types";

/* ==========================================
   ENVIRONMENT VARIABLE VALIDATION
========================================== */

function getEnv(key: string): string {
  const value = process.env[key];

  if (!value?.trim()) {
    throw new Error(
      `Missing environment variable: ${key}`
    );
  }

  return value.trim();
}

/* ==========================================
   GOOGLE SHEETS AUTHENTICATION
========================================== */

function createSheetsClient() {
  const privateKey = getEnv("GOOGLE_PRIVATE_KEY")
    .replace(/\\n/g, "\n")
    .trim();

  if (
    !privateKey.startsWith("-----BEGIN PRIVATE KEY-----") ||
    !privateKey.endsWith("-----END PRIVATE KEY-----")
  ) {
    throw new Error("Invalid Google private key format");
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: getEnv(
        "GOOGLE_SERVICE_ACCOUNT_EMAIL"
      ),
      private_key: privateKey,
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
   REUSABLE GOOGLE SHEETS CLIENT
========================================== */

let sheetsClient:
  | ReturnType<typeof createSheetsClient>
  | undefined;

export function getSheetsClient() {
  if (!sheetsClient) {
    sheetsClient = createSheetsClient();
  }

  return sheetsClient;
}

/* ==========================================
   SPREADSHEET MAPPING
========================================== */

const BUSINESS_SHEET_KEYS: Record<BusinessId, string> = {
  vibhushanam:
    "GOOGLE_VIBHUSHANAM_SHEET_ID",

  "jagsome-electricals":
    "GOOGLE_JAGSOME_SHEET_ID",

  "fast-response":
    "GOOGLE_FAST_RESPONSE_SHEET_ID",

  "quick-cargo":
    "GOOGLE_QUICK_CARGO_SHEET_ID",

  "manpower-solutions":
    "GOOGLE_MANPOWER_SHEET_ID",
};

/* ==========================================
   MASTER SPREADSHEET
========================================== */

export function getMasterSheetId(): string {
  return getEnv("GOOGLE_MASTER_SHEET_ID");
}

/* ==========================================
   BUSINESS SPREADSHEET
========================================== */

export function getBusinessSheetId(
  business: BusinessId
): string {
  const envKey = BUSINESS_SHEET_KEYS[business];

  if (!envKey) {
    throw new Error("Invalid business selected");
  }

  return getEnv(envKey);
}

/* ==========================================
   SHEET CONFIGURATION
========================================== */

const SHEET_NAME = "Quotations";

export type SheetCell =
  | string
  | number
  | boolean;

/* ==========================================
   APPEND ROW
========================================== */

export async function appendSheetRow(
  spreadsheetId: string,
  row: SheetCell[]
) {
  const sheets = getSheetsClient();

  const response =
    await sheets.spreadsheets.values.append({
      spreadsheetId,

      range: `${SHEET_NAME}!A1`,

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
    updatedRows:
      response.data.updates?.updatedRows,
  };
}

/* ==========================================
   READ SHEET DATA
========================================== */

export async function readSheetRows(
  spreadsheetId: string,
  range: string = `${SHEET_NAME}!A1:Z`
) {
  const sheets = getSheetsClient();

  const response =
    await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

  return response.data.values ?? [];
}

/* ==========================================
   VERIFY SPREADSHEET CONNECTION
========================================== */

export async function verifySheetConnection(
  spreadsheetId: string
) {
  const sheets = getSheetsClient();

  const response = await sheets.spreadsheets.get({
    spreadsheetId,
    includeGridData: false,
  });

  const availableTabs =
    response.data.sheets?.map(
      (sheet) => sheet.properties?.title
    ) ?? [];

  const tabExists = availableTabs.includes(
    SHEET_NAME
  );

  if (!tabExists) {
    throw new Error(
      `Required tab "${SHEET_NAME}" not found. ` +
      `Available tabs: ${availableTabs.join(", ")}`
    );
  }

  return {
    success: true,
    title: response.data.properties?.title,
    tab: SHEET_NAME,
  };
}