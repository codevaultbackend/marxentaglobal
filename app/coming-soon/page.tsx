import type { Metadata } from "next";
import Link from "next/link";
import styles from "./ComingSoon.module.css";

export const metadata: Metadata = {
  title: "Fast Response | Coming Soon | Merxenta",
  description:
    "Fast Response is coming soon. A smarter way to access reliable household services.",
};

export default function ComingSoonPage() {
  return (
    <main className={styles.section}>
      <div className={styles.container}>
        <span className={styles.badge}>
          A Merxenta Business
        </span>

        <h1 className={styles.brandName}>
          Fast Response
        </h1>

        <h2 className={styles.heading}>
          Something Great
          <br />
          Is Coming Soon.
        </h2>

        <p className={styles.description}>
          We are building a smarter, faster, and more reliable
          way to connect you with trusted service professionals.
          Stay tuned for what&apos;s next.
        </p>

        <Link href="/" className={styles.homeButton}>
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