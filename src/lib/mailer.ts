
import "server-only";

import { getBusinessConfig } from "../config/quotation.config";

import type {
  QuotationRecord,
} from "../types/quotation.types";

/* ==========================================
   BREVO API CONFIGURATION
========================================== */

const BREVO_API_URL =
  "https://api.brevo.com/v3/smtp/email";

/* ==========================================
   EMAIL TYPES
========================================== */

interface EmailRecipient {
  email: string;
  name?: string;
}

interface EmailPayload {
  to: EmailRecipient[];
  subject: string;
  htmlContent: string;
  replyTo?: EmailRecipient;
}

interface BrevoResponse {
  messageId?: string;
  code?: string;
  message?: string;
}

/* ==========================================
   ENVIRONMENT CONFIGURATION
========================================== */

function getEmailConfig() {
  const apiKey =
    process.env.BREVO_API_KEY?.trim();

  const fromEmail =
    process.env.BREVO_FROM_EMAIL?.trim();

  const fromName =
    process.env.BREVO_FROM_NAME?.trim() ||
    "Merxenta";

  const adminEmail =
    process.env.MERXENTA_ADMIN_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim();

  if (!apiKey) {
    throw new Error(
      "BREVO_API_KEY is missing in .env.local"
    );
  }

  if (!fromEmail) {
    throw new Error(
      "BREVO_FROM_EMAIL is missing in .env.local"
    );
  }

  if (!adminEmail) {
    throw new Error(
      "MERXENTA_ADMIN_EMAIL or ADMIN_EMAIL is missing in .env.local"
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(fromEmail)) {
    throw new Error(
      "BREVO_FROM_EMAIL is invalid"
    );
  }

  if (!emailRegex.test(adminEmail)) {
    throw new Error(
      "Admin email address is invalid"
    );
  }

  return {
    apiKey,
    fromEmail,
    fromName,
    adminEmail,
  };
}

/* ==========================================
   HTML ESCAPING
========================================== */

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ==========================================
   FORMAT DATE
========================================== */

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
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
   EMAIL TABLE ROW
========================================== */

function tableRow(
  label: string,
  value: unknown
): string {
  const displayValue =
    value === undefined ||
    value === null ||
    value === ""
      ? "-"
      : value;

  return `
    <tr>
      <td style="
        padding:12px;
        border-bottom:1px solid #eeeeee;
        color:#666666;
        width:40%;
        vertical-align:top;
      ">
        ${escapeHtml(label)}
      </td>

      <td style="
        padding:12px;
        border-bottom:1px solid #eeeeee;
        color:#171717;
        font-weight:500;
        overflow-wrap:anywhere;
      ">
        ${escapeHtml(displayValue)}
      </td>
    </tr>
  `;
}

/* ==========================================
   COMMON EMAIL LAYOUT
========================================== */

function emailLayout(
  title: string,
  subtitle: string,
  content: string
): string {
  return `
    <!DOCTYPE html>
    <html lang="en">

      <head>
        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
      </head>

      <body style="
        margin:0;
        padding:24px 12px;
        background:#F5F3E9;
        font-family:Arial,sans-serif;
        color:#171717;
      ">

        <div style="
          max-width:640px;
          margin:0 auto;
          background:#ffffff;
          border-radius:16px;
          overflow:hidden;
          border:1px solid #e8e8e8;
        ">

          <!-- HEADER -->

          <div style="
            background:#9D2177;
            color:#ffffff;
            padding:32px;
          ">

            <div style="
              font-size:26px;
              font-weight:700;
              letter-spacing:2px;
              margin-bottom:24px;
            ">
              MERXENTA
            </div>

            <h1 style="
              font-size:26px;
              margin:0 0 12px;
              line-height:1.3;
            ">
              ${escapeHtml(title)}
            </h1>

            <p style="
              font-size:14px;
              line-height:1.6;
              margin:0;
            ">
              ${escapeHtml(subtitle)}
            </p>

          </div>

          <!-- MAIN CONTENT -->

          <div style="
            padding:28px;
            font-size:15px;
            line-height:1.7;
          ">
            ${content}
          </div>

          <!-- FOOTER -->

          <div style="
            padding:24px;
            background:#f8f8f8;
            text-align:center;
            color:#666666;
            font-size:12px;
            line-height:1.6;
          ">

            <strong>MERXENTA</strong>

            <p style="margin:8px 0;">
              Built on Belief. Driven by Possibility.
            </p>

            <p style="margin:0;">
              This is an automated quotation notification.
            </p>

            <p style="margin:8px 0 0;">
              &copy; ${new Date().getFullYear()}
              Merxenta. All rights reserved.
            </p>

          </div>

        </div>

      </body>

    </html>
  `;
}

/* ==========================================
   BREVO ERROR EXPLANATION
========================================== */

function getBrevoErrorHint(
  status: number
): string {
  switch (status) {
    case 400:
      return "Invalid request payload or sender configuration";

    case 401:
      return "Invalid API key or unauthorized request";

    case 402:
      return "Check Brevo account plan or credits";

    case 403:
      return "Check API permissions, account restrictions or authorized IP settings";

    case 404:
      return "Brevo API resource not found";

    case 429:
      return "Brevo API rate limit exceeded";

    default:
      return status >= 500
        ? "Brevo server error"
        : "Brevo request failed";
  }
}

/* ==========================================
   SEND EMAIL USING BREVO REST API
========================================== */

export async function sendEmail(
  payload: EmailPayload
) {
  const config = getEmailConfig();

  let response: Response;

  try {
    response = await fetch(BREVO_API_URL, {
      method: "POST",

      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": config.apiKey,
      },

      body: JSON.stringify({
        sender: {
          name: config.fromName,
          email: config.fromEmail,
        },

        to: payload.to,

        subject: payload.subject,

        htmlContent: payload.htmlContent,

        ...(payload.replyTo
          ? { replyTo: payload.replyTo }
          : {}),
      }),

      cache: "no-store",

      signal: AbortSignal.timeout(15000),
    });

  } catch (error: unknown) {

    if (
      error instanceof Error &&
      (
        error.name === "TimeoutError" ||
        error.name === "AbortError"
      )
    ) {
      throw new Error(
        "Brevo API request timed out after 15 seconds"
      );
    }

    throw new Error(
      "Unable to connect to Brevo API. Check network connectivity."
    );
  }

  /* ========================================
     PARSE BREVO RESPONSE
  ======================================== */

  let result: BrevoResponse = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  /* ========================================
     HANDLE BREVO API ERROR
  ======================================== */

  if (!response.ok) {
    const safeCode =
      typeof result?.code === "string" &&
      /^[a-zA-Z0-9_-]{1,80}$/.test(result.code)
        ? result.code
        : "UNKNOWN_ERROR";

    const hint = getBrevoErrorHint(
      response.status
    );

    console.error("Brevo API Error:", {
      status: response.status,
      code: safeCode,
      hint,
    });

    throw new Error(
      `Brevo HTTP ${response.status} | ${safeCode} | ${hint}`
    );
  }

  /* ========================================
     VERIFY MESSAGE ACCEPTANCE
  ======================================== */

  if (
    typeof result?.messageId !== "string" ||
    !result.messageId.trim()
  ) {
    throw new Error(
      "Brevo response did not contain a valid message ID"
    );
  }

  console.log(
    "Brevo accepted email request successfully"
  );

  return {
    success: true,
    messageId: result.messageId,
  };
}

/* ==========================================
   ADMIN QUOTATION EMAIL
========================================== */

export async function sendAdminQuotationEmail(
  quotation: QuotationRecord
) {
  const emailConfig = getEmailConfig();

  const business = getBusinessConfig(
    quotation.business
  );

  const serviceLabel = getServiceLabel(
    quotation
  );

  /* BUSINESS SPECIFIC REQUIREMENTS */

  const requirementRows = business.fields
    .map((field) => {
      const value =
        quotation.requirements[field.name];

      const displayValue =
        field.options?.find(
          (option) => option.value === value
        )?.label ?? value ?? "-";

      return tableRow(
        field.label,
        displayValue
      );
    })
    .join("");

  /* ADMIN EMAIL CONTENT */

  const content = `

    <p>Hello Merxenta Team,</p>

    <p>
      A new quotation request has been received
      through the Merxenta website.
    </p>

    <div style="
      background:#F5F3E9;
      border-radius:10px;
      padding:20px;
      margin:24px 0;
    ">

      <div style="
        font-size:13px;
        color:#666666;
      ">
        Quotation Reference
      </div>

      <div style="
        font-size:24px;
        font-weight:700;
        color:#9D2177;
        overflow-wrap:anywhere;
      ">
        ${escapeHtml(quotation.quotationId)}
      </div>

    </div>

    <h2 style="font-size:19px;">
      Quotation Information
    </h2>

    <table style="
      width:100%;
      border-collapse:collapse;
    ">

      ${tableRow("Business", business.name)}

      ${tableRow("Service", serviceLabel)}

      ${tableRow(
        "Received At",
        formatDate(quotation.createdAt)
      )}

      ${tableRow("Status", quotation.status)}

    </table>

    <h2 style="
      font-size:19px;
      margin-top:28px;
    ">
      Customer Information
    </h2>

    <table style="
      width:100%;
      border-collapse:collapse;
    ">

      ${tableRow(
        "Full Name",
        quotation.customer.fullName
      )}

      ${tableRow(
        "Email",
        quotation.customer.email
      )}

      ${tableRow(
        "Phone",
        quotation.customer.phone
      )}

      ${tableRow(
        "Company",
        quotation.customer.companyName
      )}

      ${tableRow(
        "City",
        quotation.customer.city
      )}

    </table>

    <h2 style="
      font-size:19px;
      margin-top:28px;
    ">
      Business Requirements
    </h2>

    <table style="
      width:100%;
      border-collapse:collapse;
    ">
      ${requirementRows}
    </table>

    <h2 style="
      font-size:19px;
      margin-top:28px;
    ">
      Additional Requirements
    </h2>

    <div style="
      padding:16px;
      background:#f8f8f8;
      border-radius:8px;
      white-space:pre-wrap;
      overflow-wrap:anywhere;
    ">${escapeHtml(
      quotation.additionalRequirements ||
      "No additional requirements."
    )}</div>

    <p style="margin-top:24px;">
      Please review this quotation and
      contact the customer.
    </p>

    <p>
      Best regards,<br />
      <strong>Merxenta Quotation System</strong>
    </p>

  `;

  return sendEmail({
    to: [
      {
        email: emailConfig.adminEmail,
        name: "Merxenta Admin",
      },
    ],

    subject:
      `New Quotation | ${business.name} | ${quotation.quotationId}`,

    htmlContent: emailLayout(
      "New Quotation Request",
      `A new enquiry for ${business.name}`,
      content
    ),

    replyTo: {
      email: quotation.customer.email,
      name: quotation.customer.fullName,
    },
  });
}

/* ==========================================
   CUSTOMER CONFIRMATION EMAIL
========================================== */

export async function sendCustomerQuotationEmail(
  quotation: QuotationRecord
) {
  const emailConfig = getEmailConfig();

  const business = getBusinessConfig(
    quotation.business
  );

  const serviceLabel = getServiceLabel(
    quotation
  );

  /* CUSTOMER EMAIL CONTENT */

  const content = `

    <p>
      Dear ${escapeHtml(
        quotation.customer.fullName
      )},
    </p>

    <p>
      Thank you for choosing Merxenta.
      We have successfully received your
      quotation request.
    </p>

    <p>
      Our team will review your requirements
      and contact you regarding the next steps.
    </p>

    <div style="
      background:#F5F3E9;
      padding:24px;
      border-radius:12px;
      text-align:center;
      margin:28px 0;
    ">

      <div style="
        font-size:13px;
        color:#666666;
        margin-bottom:8px;
      ">
        YOUR QUOTATION REFERENCE
      </div>

      <div style="
        font-size:26px;
        font-weight:700;
        color:#9D2177;
        overflow-wrap:anywhere;
      ">
        ${escapeHtml(quotation.quotationId)}
      </div>

      <div style="
        font-size:12px;
        color:#666666;
        margin-top:8px;
      ">
        Please keep this reference for
        future communication.
      </div>

    </div>

    <h2 style="font-size:19px;">
      Request Summary
    </h2>

    <table style="
      width:100%;
      border-collapse:collapse;
    ">

      ${tableRow("Business", business.name)}

      ${tableRow("Service", serviceLabel)}

      ${tableRow(
        "Submitted At",
        formatDate(quotation.createdAt)
      )}

      ${tableRow("Status", "Received")}

    </table>

    <h2 style="
      font-size:19px;
      margin-top:28px;
    ">
      What happens next?
    </h2>

    <ol style="
      padding-left:20px;
      line-height:1.9;
    ">

      <li>
        Our team reviews your requirements.
      </li>

      <li>
        We contact you for any additional details.
      </li>

      <li>
        We prepare and share a quotation.
      </li>

    </ol>

    <p>
      Thank you for your interest in our services.
    </p>

    <p>
      Best regards,<br />
      <strong>Team Merxenta</strong>
    </p>

  `;

  return sendEmail({
    to: [
      {
        email: quotation.customer.email,
        name: quotation.customer.fullName,
      },
    ],

    subject:
      `Quotation Request Received | ${quotation.quotationId}`,

    htmlContent: emailLayout(
      "Thank You for Your Request",
      "Your quotation request has been received.",
      content
    ),

    replyTo: {
      email: emailConfig.adminEmail,
      name: "Merxenta Team",
    },
  });
}

/* ==========================================
   SEND BOTH QUOTATION EMAILS
========================================== */

export async function sendQuotationEmails(
  quotation: QuotationRecord
) {
  console.log(
    "Starting quotation email process:",
    quotation.quotationId
  );

  const [adminResult, customerResult] =
    await Promise.allSettled([
      sendAdminQuotationEmail(quotation),
      sendCustomerQuotationEmail(quotation),
    ]);

  const adminEmailSent =
    adminResult.status === "fulfilled";

  const customerEmailSent =
    customerResult.status === "fulfilled";

  /* ========================================
     ADMIN EMAIL RESULT
  ======================================== */

  if (adminResult.status === "fulfilled") {
    console.log(
      "Admin Email Accepted:",
      quotation.quotationId
    );
  } else {
    console.error(
      "Admin Email Error:",
      adminResult.reason instanceof Error
        ? adminResult.reason.message
        : "Unknown admin email error"
    );
  }

  /* ========================================
     CUSTOMER EMAIL RESULT
  ======================================== */

  if (customerResult.status === "fulfilled") {
    console.log(
      "Customer Email Accepted:",
      quotation.quotationId
    );
  } else {
    console.error(
      "Customer Email Error:",
      customerResult.reason instanceof Error
        ? customerResult.reason.message
        : "Unknown customer email error"
    );
  }

  /* ========================================
     FINAL EMAIL RESULT
  ======================================== */

  const result = {
    success:
      adminEmailSent && customerEmailSent,

    adminEmailSent,

    customerEmailSent,

    adminMessageId:
      adminResult.status === "fulfilled"
        ? adminResult.value.messageId
        : null,

    customerMessageId:
      customerResult.status === "fulfilled"
        ? customerResult.value.messageId
        : null,
  };

  console.log("Quotation Email Summary:", {
    quotationId: quotation.quotationId,
    adminEmailSent,
    customerEmailSent,
  });

  return result;
}
