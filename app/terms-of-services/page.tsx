import type { Metadata } from "next";
import Link from "next/link";
import styles from "../LegalComingSoon.module.css";

export const metadata: Metadata = {
  title: "Terms & Conditions | Merxenta",
  description:
    "Merxenta's Terms and Conditions page is currently under preparation.",
};

export default function TermsAndConditionsPage() {
  return (
    <main className={styles.section}>
      <div className={styles.container}>
        {/* PAGE BADGE */}

        <span className={styles.badge}>
          Terms &amp; Conditions
        </span>

        {/* MAIN HEADING */}

        <h1 className={styles.heading}>
          Coming <span>Soon.</span>
        </h1>

        {/* DESCRIPTION */}

        <p className={styles.description}>
          Our Terms and Conditions are currently
          under preparation. We are working to make
          this information available to you soon.
          Thank you for your patience.
        </p>

        {/* BACK TO HOME BUTTON */}

        <Link
          href="/"
          className={styles.homeButton}
        >
          Back to Home

          <span className={styles.arrow}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </Link>
      </div>
    </main>
  );
}