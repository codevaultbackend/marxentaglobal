
import { NextRequest, NextResponse } from "next/server";

import {
  validateQuotation,
} from "../../../src/validations/quotation.schema";

import {
  createQuotation,
  QuotationStorageError,
} from "../../../src/services/quotation.service";

/* ==========================================
   API CONFIGURATION
========================================== */

export const runtime = "nodejs";

export const maxDuration = 60;

/* ==========================================
   MAXIMUM REQUEST SIZE
   32 KB
========================================== */

const MAX_BODY_SIZE = 32 * 1024;

/* ==========================================
   POST - CREATE QUOTATION
========================================== */

export async function POST(
  request: NextRequest
) {
  try {
    /* ========================================
       STEP 1 - CHECK CONTENT TYPE
    ======================================== */

    const contentType =
      request.headers.get("content-type");

    if (
      contentType?.split(";")[0].trim().toLowerCase()
        !== "application/json"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Content-Type must be application/json",
        },
        {
          status: 415,
        }
      );
    }

    /* ========================================
       STEP 2 - CHECK REQUEST SIZE
    ======================================== */

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Request payload is too large",
        },
        {
          status: 413,
        }
      );
    }

    const reader = request.body?.getReader();

    if (!reader) {
      return NextResponse.json(
        {
          success: false,
          message: "Request body is required",
        },
        { status: 400 }
      );
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalBytes += value.byteLength;

        if (totalBytes > MAX_BODY_SIZE) {
          await reader.cancel().catch(() => {});

          return NextResponse.json(
            {
              success: false,
              message: "Request payload is too large",
            },
            { status: 413 }
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const rawBody = Buffer.concat(chunks).toString("utf8");

    /* ========================================
       STEP 3 - PARSE JSON BODY
    ======================================== */

    let payload: unknown;

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        {
          status: 400,
        }
      );
    }

    /* ========================================
       STEP 4 - ZOD VALIDATION
    ======================================== */

    const validation = validateQuotation(payload);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the submitted details",
          errors: validation.errors,
        },
        {
          status: 400,
        }
      );
    }

    /* ========================================
       STEP 5 - CREATE QUOTATION
    ======================================== */

    const quotation = await createQuotation(
      validation.data
    );

    /* ========================================
       STEP 6 - SUCCESS RESPONSE
    ======================================== */

    return NextResponse.json(
      quotation,
      {
        status: 201,
      }
    );

  } catch (error: unknown) {

    /* ========================================
       GOOGLE SHEETS STORAGE ERROR
    ======================================== */

    if (error instanceof QuotationStorageError) {
      console.error("Quotation storage failed", {
        quotationId: error.quotationId,
        stage: error.stage,
      });

      return NextResponse.json(
        {
          success: false,

          message:
            "We could not confirm your quotation submission. Please contact our support team with the reference ID before submitting again.",

          quotationId: error.quotationId,

          code: "STORAGE_ERROR",
        },
        {
          status: 503,
        }
      );
    }

    /* ========================================
       UNEXPECTED SERVER ERROR
    ======================================== */

    console.error(
      "Unexpected quotation API error:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Something went wrong. Please try again later.",

        code: "INTERNAL_SERVER_ERROR",
      },
      {
        status: 500,
      }
    );
  }
}
