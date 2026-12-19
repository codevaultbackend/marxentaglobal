import type {
  BusinessConfig,
  CustomerDetails,
} from "../../types/quotation.types";

import styles from "../../../app/request-quote/Quotation.module.css";

interface ReviewQuotationProps {
  business: BusinessConfig;
  service: string;
  requirements: Record<string, string | number>;
  customer: CustomerDetails;
  additionalRequirements: string;
  consent: boolean;
  onConsentChange: (value: boolean) => void;
}

export default function ReviewQuotation({
  business,
  service,
  requirements,
  customer,
  additionalRequirements,
  consent,
  onConsentChange,
}: ReviewQuotationProps) {
  const serviceLabel =
    business.services.find(
      (item) => item.value === service
    )?.label ?? service;

  return (
    <section className={styles.formSection}>
      <h2 className={styles.sectionHeading}>
        Review your request
      </h2>

      <p className={styles.sectionDescription}>
        Please review your information before
        submitting your quotation request.
      </p>

      <div className={styles.reviewCard}>
        <h3>Business Information</h3>

        <div className={styles.reviewRow}>
          <span>Selected Business</span>
          <strong>{business.name}</strong>
        </div>

        <div className={styles.reviewRow}>
          <span>Required Service</span>
          <strong>{serviceLabel}</strong>
        </div>
      </div>

      <div className={styles.reviewCard}>
        <h3>Service Requirements</h3>

        {business.fields.map((field) => {
          const value = requirements[field.name];

          if (value === undefined || value === "") {
            return null;
          }

          const displayValue =
            field.options?.find(
              (option) => option.value === value
            )?.label ?? value;

          return (
            <div
              className={styles.reviewRow}
              key={field.name}
            >
              <span>{field.label}</span>
              <strong>{displayValue}</strong>
            </div>
          );
        })}

        {additionalRequirements && (
          <div className={styles.reviewRow}>
            <span>Additional Requirements</span>
            <strong>{additionalRequirements}</strong>
          </div>
        )}
      </div>

      <div className={styles.reviewCard}>
        <h3>Contact Information</h3>

        {[
          ["Full Name", customer.fullName],
          ["Email", customer.email],
          ["Mobile Number", customer.phone],
          ["Company", customer.companyName],
          ["City", customer.city],
        ].map(([label, value]) => (
          <div
            className={styles.reviewRow}
            key={label}
          >
            <span>{label}</span>
            <strong>{value || "Not provided"}</strong>
          </div>
        ))}
      </div>

      <label className={styles.consentLabel}>
        <input
          type="checkbox"
          checked={consent}
          required
          onChange={(event) =>
            onConsentChange(event.target.checked)
          }
        />

        <span>
          I agree that Merxenta and the selected
          business may use my submitted information
          to process this quotation request and
          contact me regarding my requirements.
        </span>
      </label>
    </section>
  );
}