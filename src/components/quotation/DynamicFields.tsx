import type {
  BusinessConfig,
} from "../../types/quotation.types";

import styles from "../../../app/request-quote/Quotation.module.css";

interface DynamicFieldsProps {
  business: BusinessConfig;
  service: string;
  requirements: Record<string, string | number>;
  additionalRequirements: string;

  onServiceChange: (value: string) => void;

  onFieldChange: (
    name: string,
    value: string | number
  ) => void;

  onAdditionalChange: (value: string) => void;
}

export default function DynamicFields({
  business,
  service,
  requirements,
  additionalRequirements,
  onServiceChange,
  onFieldChange,
  onAdditionalChange,
}: DynamicFieldsProps) {
  return (
    <section className={styles.formSection}>
      <h2 className={styles.sectionHeading}>
        {business.name} Requirements
      </h2>

      <p className={styles.sectionDescription}>
        Tell us more about the service you require.
      </p>

      <div className={styles.fieldsGrid}>
        <div className={styles.fullWidth}>
          <label htmlFor="service">
            Required Service *
          </label>

          <select
            id="service"
            value={service}
            required
            onChange={(event) =>
              onServiceChange(event.target.value)
            }
          >
            <option value="">Select a service</option>

            {business.services.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {business.fields.map((field) => {
          const value = requirements[field.name] ?? "";

          return (
            <div
              key={field.name}
              className={
                field.fullWidth
                  ? styles.fullWidth
                  : styles.fieldGroup
              }
            >
              <label htmlFor={field.name}>
                {field.label}
                {field.required ? " *" : ""}
              </label>

              {field.type === "select" ? (
                <select
                  id={field.name}
                  value={value}
                  required={field.required}
                  onChange={(event) =>
                    onFieldChange(
                      field.name,
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Select an option
                  </option>

                  {field.options?.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  id={field.name}
                  rows={4}
                  value={value}
                  required={field.required}
                  placeholder={field.placeholder}
                  maxLength={2000}
                  onChange={(event) =>
                    onFieldChange(
                      field.name,
                      event.target.value
                    )
                  }
                />
              ) : (
                <input
                  id={field.name}
                  type={field.type}
                  value={value}
                  required={field.required}
                  placeholder={field.placeholder}
                  min={field.min}
                  max={field.max}
                  step={
                    field.type === "number"
                      ? "any"
                      : undefined
                  }
                  maxLength={300}
                  onChange={(event) =>
                    onFieldChange(
                      field.name,
                      event.target.value
                    )
                  }
                />
              )}
            </div>
          );
        })}

        <div className={styles.fullWidth}>
          <label htmlFor="additionalRequirements">
            Additional Requirements (Optional)
          </label>

          <textarea
            id="additionalRequirements"
            rows={4}
            maxLength={2000}
            value={additionalRequirements}
            placeholder="Tell us anything else we should know..."
            onChange={(event) =>
              onAdditionalChange(event.target.value)
            }
          />
        </div>
      </div>
    </section>
  );
}