import type {
  CustomerDetails,
} from "../../types/quotation.types";

import styles from "../../../app/request-quote/Quotation.module.css";

interface ContactDetailsProps {
  customer: CustomerDetails;

  onChange: (
    field: keyof CustomerDetails,
    value: string
  ) => void;
}

export default function ContactDetails({
  customer,
  onChange,
}: ContactDetailsProps) {
  return (
    <section className={styles.formSection}>
      <h2 className={styles.sectionHeading}>
        Your contact details
      </h2>

      <p className={styles.sectionDescription}>
        Please provide your contact information so
        our team can get in touch with you.
      </p>

      <div className={styles.fieldsGrid}>
        <div className={styles.fieldGroup}>
          <label htmlFor="fullName">
            Full Name *
          </label>

          <input
            id="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={customer.fullName}
            placeholder="Enter your full name"
            onChange={(event) =>
              onChange("fullName", event.target.value)
            }
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="email">
            Email Address *
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={customer.email}
            placeholder="Enter your email"
            onChange={(event) =>
              onChange("email", event.target.value)
            }
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="phone">
            Mobile Number *
          </label>

          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            pattern="[0-9]{10}"
            required
            maxLength={10}
            title="Enter a 10-digit mobile number"
            value={customer.phone}
            placeholder="Enter 10-digit mobile number"
            onChange={(event) =>
              onChange(
                "phone",
                event.target.value.replace(/\D/g, "")
              )
            }
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="companyName">
            Company Name (Optional)
          </label>

          <input
            id="companyName"
            type="text"
            autoComplete="organization"
            maxLength={150}
            value={customer.companyName ?? ""}
            placeholder="Enter company name"
            onChange={(event) =>
              onChange(
                "companyName",
                event.target.value
              )
            }
          />
        </div>

        <div className={styles.fullWidth}>
          <label htmlFor="city">City *</label>

          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            required
            maxLength={100}
            value={customer.city}
            placeholder="Enter your city"
            onChange={(event) =>
              onChange("city", event.target.value)
            }
          />
        </div>
      </div>
    </section>
  );
}