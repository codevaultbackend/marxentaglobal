import { businessList } from "../../config/quotation.config";
import type { BusinessId } from "../../types/quotation.types";
import styles from "../../../app/request-quote/Quotation.module.css";

interface BusinessSelectionProps {
  selectedBusiness: BusinessId | "";
  onSelect: (business: BusinessId) => void;
}

export default function BusinessSelection({
  selectedBusiness,
  onSelect,
}: BusinessSelectionProps) {
  return (
    <section className={styles.formSection}>
      <h2 className={styles.sectionHeading}>
        Select your business
      </h2>

      <p className={styles.sectionDescription}>
        Choose the business you would like to
        request a quotation from.
      </p>

      <div className={styles.businessGrid}>
        {businessList.map((business) => (
          <button
            key={business.id}
            type="button"
            aria-pressed={
              selectedBusiness === business.id
            }
            className={`${styles.businessCard} ${
              selectedBusiness === business.id
                ? styles.selectedBusiness
                : ""
            }`}
            onClick={() => onSelect(business.id)}
          >
            <span className={styles.businessIcon}>
              {business.prefix}
            </span>

            <div className={styles.businessContent}>
              <h3>{business.name}</h3>

              <span className={styles.businessCategory}>
                {business.category}
              </span>

              <p>{business.description}</p>
            </div>

            <span className={styles.selectionCircle}>
              {selectedBusiness === business.id
                ? "✓"
                : ""}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}