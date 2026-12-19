import Link from "next/link";
import type { Metadata } from "next";

import {
  isValidBusiness,
  quotationConfig,
} from "../../../src/config/quotation.config";

import styles from "../Quotation.module.css";

export const metadata: Metadata = {
  title: "Quotation Request | Merxenta",
  robots: {
    index: false,
    follow: false,
  },
};

interface SuccessPageProps {
  searchParams: Promise<{
    id?: string;
    business?: string;
  }>;
}

export default async function SuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params = await searchParams;

  const quotationId =
    typeof params.id === "string"
      ? params.id
      : "";

  const businessId =
    typeof params.business === "string"
      ? params.business
      : "";

  const businessName = isValidBusiness(businessId)
    ? quotationConfig[businessId].name
    : "Merxenta";

  return (
    <main className={styles.quotationPage}>
      <div className={styles.pageContainer}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            ✓
          </div>

          <h1 className={styles.successHeading}>
            {quotationId
              ? "Thank you for your request!"
              : "Quotation Request"}
          </h1>

          <p className={styles.successDescription}>
            {quotationId
              ? `Keep your reference ID for future communication with the ${businessName} team.`
              : "Submit a quotation request to receive a reference ID."}
          </p>

          {quotationId && (
            <div className={styles.referenceCard}>
              <p>Quotation Reference ID</p>

              <strong>{quotationId}</strong>

              <p>Business: {businessName}</p>
            </div>
          )}

          <Link
            href="/"
            className={styles.homeButton}
          >
            Back to Home →
          </Link>
        </div>
      </div>
    </main>
  );
}