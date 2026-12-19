import { NextResponse } from "next/server";

import {
  getMasterSheetId,
  getBusinessSheetId,
  verifySheetConnection,
} from "../../../src/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ==========================================
   GOOGLE SHEETS CONNECTION TEST
========================================== */

export async function GET() {
  // Allow testing only in local development
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      {
        success: false,
        message: "Not found",
      },
      { status: 404 }
    );
  }

  const spreadsheets = [
    {
      name: "Merxenta Master",
      getId: () => getMasterSheetId(),
    },
    {
      name: "Vibhushanam",
      getId: () => getBusinessSheetId("vibhushanam"),
    },
    {
      name: "Jagsome Electricals",
      getId: () =>
        getBusinessSheetId("jagsome-electricals"),
    },
    {
      name: "Fast Response",
      getId: () =>
        getBusinessSheetId("fast-response"),
    },
    {
      name: "Quick Cargo",
      getId: () =>
        getBusinessSheetId("quick-cargo"),
    },
    {
      name: "Man Power Solutions",
      getId: () =>
        getBusinessSheetId("manpower-solutions"),
    },
  ];

  const results = await Promise.all(
    spreadsheets.map(async (spreadsheet) => {
      try {
        const spreadsheetId = spreadsheet.getId();

        const result = await verifySheetConnection(
          spreadsheetId
        );

        return {
          business: spreadsheet.name,
          success: true,
          spreadsheetTitle: result.title,
          tab: result.tab,
          message: "Connection successful",
        };
      } catch (error) {
        return {
          business: spreadsheet.name,
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Connection failed",
        };
      }
    })
  );

  const successful = results.filter(
    (result) => result.success
  ).length;

  const failed = results.length - successful;

  return NextResponse.json(
    {
      success: failed === 0,

      message:
        failed === 0
          ? "All Google Sheets connected successfully"
          : "Some Google Sheets connections failed",

      summary: {
        total: results.length,
        successful,
        failed,
      },

      results,
    },
    {
      status: failed === 0 ? 200 : 500,
    }
  );
}