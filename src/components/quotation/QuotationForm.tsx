"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  quotationConfig,
} from "../../config/quotation.config";

import type {
  BusinessId,
  CustomerDetails,
  QuotationFormData,
  QuotationResponse,
} from "../../types/quotation.types";

import StepIndicator from "./StepIndicator";
import BusinessSelection from "./BusinessSelection";
import DynamicFields from "./DynamicFields";
import ContactDetails from "./ContactDetails";
import ReviewQuotation from "./ReviewQuotation";

import styles from "../../../app/request-quote/Quotation.module.css";

interface QuotationFormProps {
  initialBusiness?: BusinessId;
}

const initialCustomer: CustomerDetails = {
  fullName: "",
  email: "",
  phone: "",
  companyName: "",
  city: "",
};

export default function QuotationForm({
  initialBusiness,
}: QuotationFormProps) {
  const router = useRouter();

  /* ==========================================
     FORM STATES
  ========================================== */

  const [currentStep, setCurrentStep] = useState(1);

  const [business, setBusiness] =
    useState<BusinessId | "">(
      initialBusiness ?? ""
    );

  const [service, setService] = useState("");

  const [requirements, setRequirements] =
    useState<Record<string, string | number>>({});

  const [customer, setCustomer] =
    useState<CustomerDetails>(initialCustomer);

  const [
    additionalRequirements,
    setAdditionalRequirements,
  ] = useState("");

  const [consent, setConsent] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const selectedBusiness = business
    ? quotationConfig[business]
    : null;

  /* ==========================================
     BUSINESS SELECTION
  ========================================== */

  function handleBusinessSelect(
    selected: BusinessId
  ) {
    if (business !== selected) {
      setBusiness(selected);
      setService("");
      setRequirements({});
      setAdditionalRequirements("");
      setConsent(false);
    }

    setError("");
  }

  /* ==========================================
     DYNAMIC FIELD UPDATE
  ========================================== */

  function handleFieldChange(
    name: string,
    value: string | number
  ) {
    setRequirements((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  /* ==========================================
     CUSTOMER FIELD UPDATE
  ========================================== */

  function handleCustomerChange(
    field: keyof CustomerDetails,
    value: string
  ) {
    setCustomer((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  /* ==========================================
     STEP VALIDATION
  ========================================== */

  function validateStep(): boolean {
    setError("");

    if (currentStep === 1) {
      if (!business) {
        setError("Please select a business.");
        return false;
      }
    }

    if (currentStep === 2) {
      if (!selectedBusiness) {
        setError("Please select a business.");
        return false;
      }

      if (
        !selectedBusiness.services.some(
          (item) => item.value === service
        )
      ) {
        setError("Please select a valid service.");
        return false;
      }

      for (const field of selectedBusiness.fields) {
        const value = requirements[field.name];

        if (
          field.required &&
          (
            value === undefined ||
            String(value).trim() === ""
          )
        ) {
          setError(
            `Please provide ${field.label}.`
          );

          return false;
        }

        if (
          value === undefined ||
          String(value).trim() === ""
        ) {
          continue;
        }

        if (field.type === "number") {
          const numericValue = Number(value);

          if (!Number.isFinite(numericValue)) {
            setError(
              `Please enter a valid ${field.label}.`
            );

            return false;
          }

          if (
            field.min !== undefined &&
            numericValue < field.min
          ) {
            setError(
              `${field.label} must be at least ${field.min}.`
            );

            return false;
          }

          if (
            field.max !== undefined &&
            numericValue > field.max
          ) {
            setError(
              `${field.label} must not exceed ${field.max}.`
            );

            return false;
          }
        }
      }
    }

    if (currentStep === 3) {
      if (customer.fullName.trim().length < 2) {
        setError("Please enter your full name.");
        return false;
      }

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          customer.email.trim()
        )
      ) {
        setError("Please enter a valid email.");
        return false;
      }

      if (!/^[0-9]{10}$/.test(customer.phone)) {
        setError(
          "Please enter a valid 10-digit mobile number."
        );

        return false;
      }

      if (!customer.city.trim()) {
        setError("Please enter your city.");
        return false;
      }
    }

    if (currentStep === 4 && !consent) {
      setError(
        "Please provide your consent before submitting."
      );

      return false;
    }

    return true;
  }

  /* ==========================================
     PREVIOUS STEP
  ========================================== */

  function handleBack() {
    if (loading) return;

    setError("");

    setCurrentStep((previous) =>
      Math.max(previous - 1, 1)
    );
  }

  /* ==========================================
     FORM SUBMISSION
  ========================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !validateStep()) return;

    if (currentStep < 4) {
      setCurrentStep((previous) => previous + 1);
      return;
    }

    if (!business || !selectedBusiness) return;

    try {
      setLoading(true);
      setError("");

      const normalizedRequirements: Record<
        string,
        string | number
      > = {};

      for (const field of selectedBusiness.fields) {
        const value = requirements[field.name];

        if (
          value === undefined ||
          String(value).trim() === ""
        ) {
          continue;
        }

        normalizedRequirements[field.name] =
          field.type === "number"
            ? Number(value)
            : String(value).trim();
      }

      const payload: QuotationFormData = {
        business,
        service,

        requirements: normalizedRequirements,

        customer: {
          fullName: customer.fullName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          companyName:
            customer.companyName?.trim() ?? "",
          city: customer.city.trim(),
        },

        additionalRequirements:
          additionalRequirements.trim(),

        consent,
      };

      const response = await fetch(
        "/api/quotations",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(payload),
        }
      );

      const data: QuotationResponse =
        await response.json();

      if (
        !response.ok ||
        !data.success ||
        !data.quotationId
      ) {
        throw new Error(
          data.message ||
            "Unable to submit quotation request."
        );
      }

      router.push(
        `/request-quote/success?id=${encodeURIComponent(
          data.quotationId
        )}&business=${encodeURIComponent(business)}`
      );
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================
     FORM UI
  ========================================== */

  return (
    <div className={styles.formCard}>
      <StepIndicator currentStep={currentStep} />

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={loading}
          className={styles.formFieldset}
        >
          {currentStep === 1 && (
            <BusinessSelection
              selectedBusiness={business}
              onSelect={handleBusinessSelect}
            />
          )}

          {currentStep === 2 && selectedBusiness && (
            <DynamicFields
              business={selectedBusiness}
              service={service}
              requirements={requirements}
              additionalRequirements={
                additionalRequirements
              }
              onServiceChange={setService}
              onFieldChange={handleFieldChange}
              onAdditionalChange={
                setAdditionalRequirements
              }
            />
          )}

          {currentStep === 3 && (
            <ContactDetails
              customer={customer}
              onChange={handleCustomerChange}
            />
          )}

          {currentStep === 4 && selectedBusiness && (
            <ReviewQuotation
              business={selectedBusiness}
              service={service}
              requirements={requirements}
              customer={customer}
              additionalRequirements={
                additionalRequirements
              }
              consent={consent}
              onConsentChange={setConsent}
            />
          )}

          {error && (
            <div
              className={styles.errorMessage}
              role="alert"
            >
              {error}
            </div>
          )}

          <div className={styles.formActions}>
            {currentStep > 1 && (
              <button
                type="button"
                className={styles.backButton}
                onClick={handleBack}
              >
                ← Back
              </button>
            )}

            <button
              type="submit"
              className={styles.nextButton}
              disabled={loading}
            >
              {loading
                ? "Submitting..."
                : currentStep === 4
                  ? "Submit Quotation Request"
                  : "Continue →"}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}