import styles from "../../../app/request-quote/Quotation.module.css";

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  "Select Business",
  "Requirements",
  "Contact Details",
  "Review",
];

export default function StepIndicator({
  currentStep,
}: StepIndicatorProps) {
  return (
    <div className={styles.stepIndicator}>
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const completed = currentStep > stepNumber;
        const active = currentStep === stepNumber;

        return (
          <div
            key={step}
            className={styles.stepItem}
            aria-current={active ? "step" : undefined}
          >
            <div
              className={`${styles.stepCircle} ${
                completed || active
                  ? styles.activeStep
                  : ""
              }`}
            >
              {completed ? "✓" : stepNumber}
            </div>

            <span className={styles.stepLabel}>
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}