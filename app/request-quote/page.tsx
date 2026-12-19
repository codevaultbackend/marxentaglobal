import type { Metadata } from "next";

import QuotationForm from "../../src/components/quotation/QuotationForm";

import {
  isValidBusiness,
} from "../../src/config/quotation.config";

import styles from "./Quotation.module.css";

export const metadata: Metadata = {
  title: "Request a Quote | Merxenta",

  description:
    "Request a customized quotation from Merxenta's diverse group of businesses.",
};

interface RequestQuotePageProps {
  searchParams: Promise<{
    business?: string | string[];
  }>;
}

export default async function RequestQuotePage({
  searchParams,
}: RequestQuotePageProps) {
  const params = await searchParams;

  const businessParam =
    typeof params.business === "string"
      ? params.business
      : "";

  const initialBusiness = isValidBusiness(
    businessParam
  )
    ? businessParam
    : undefined;

  return (
    <main className={styles.quotationPage}>
      <div className={styles.pageContainer}>
        <div className={styles.pageHeader}>
          <span className={styles.pageBadge}>
            Request a Quote
          </span>

          <h1 className={styles.pageHeading}>
            Let's discuss your
            <br />
            requirements.
          </h1>

          <p className={styles.pageDescription}>
            Connect with the right business across
            Merxenta. Share your requirements and
            our team will help you find the right
            solution.
          </p>
        </div>

        <QuotationForm
          initialBusiness={initialBusiness}
        />
      </div>
    </main>
  );
}