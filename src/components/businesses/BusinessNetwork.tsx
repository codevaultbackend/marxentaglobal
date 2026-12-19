
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./BusinessNetwork.module.css";

/* ==========================================
   BUSINESS DATA
========================================== */

const businesses = [
  {
    id: "mps",
    name: "Manpower Solutions",
    image: "/images/businesses/logos/MPS.png",
    left: 339,
    logoWidth: 71,
    logoHeight: 64,
    logoTop: 17,
    logoLeft: 14,
  },
  {
    id: "jagsom",
    name: "Jagsom",
    image: "/images/businesses/logos/Jagsome.png",
    left: 505,
    logoWidth: 77,
    logoHeight: 49,
    logoTop: 25,
    logoLeft: 11,
  },
  {
    id: "vibhushnam",
    name: "Vibhushnam",
    image: "/images/businesses/logos/Vibhushanam.png",
    left: 671,
    logoWidth: 74,
    logoHeight: 47,
    logoTop: 26,
    logoLeft: 12,
  },
  {
    id: "fastresponse",
    name: "Fast Response",
    image: "/images/businesses/logos/fastresponse.png",
    left: 837,
    logoWidth: 64,
    logoHeight: 43,
    logoTop: 28,
    logoLeft: 17,
  },
  {
    id: "qc",
    name: "QC",
    image: "/images/businesses/logos/QC.png",
    left: 1003,
    logoWidth: 56,
    logoHeight: 45,
    logoTop: 26,
    logoLeft: 21,
  },
];

/* ==========================================
   SVG CONFIGURATION
========================================== */

const SVG_WIDTH = 1440;
const SVG_HEIGHT = 720;

const SOURCE_X = 720;
const SOURCE_Y = 202;
const TARGET_Y = 542;

/* ==========================================
   GENERATE CONNECTION PATH
========================================== */

function getConnectionPath(targetX: number) {
  const difference = targetX - SOURCE_X;

  return `
    M ${SOURCE_X} ${SOURCE_Y}
    C ${SOURCE_X + difference * 0.12} 325,
      ${targetX - difference * 0.15} 420,
      ${targetX} ${TARGET_Y}
  `;
}

/* ==========================================
   BUSINESS NETWORK COMPONENT
========================================== */

export default function BusinessNetwork() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const [isVisible, setIsVisible] = useState(false);

  /* =====================================
     INTERSECTION OBSERVER
  ===================================== */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.25,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.networkSection}
    >
      <div
        className={`${styles.networkCanvas} ${
          isVisible ? styles.isVisible : ""
        }`}
      >
        {/* =====================================
            CONNECTION LINES
        ===================================== */}

        <svg
          className={styles.connectionSvg}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            {/* =====================================
                LIGHT BASE LINE GRADIENT
            ===================================== */}

            <linearGradient
              id="networkBaseGradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={SOURCE_Y}
              x2="0"
              y2={TARGET_Y}
            >
              <stop
                offset="0%"
                stopColor="#E9A4BD"
              />

              <stop
                offset="50%"
                stopColor="#E8D4B9"
              />

              <stop
                offset="100%"
                stopColor="#B9A8EF"
              />
            </linearGradient>

            {/* =====================================
                ANIMATED LINE GRADIENT
            ===================================== */}

            <linearGradient
              id="networkFlowGradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={SOURCE_Y}
              x2="0"
              y2={TARGET_Y}
            >
              <stop
                offset="0%"
                stopColor="#F3B5CF"
              />

              <stop
                offset="45%"
                stopColor="#E9C1A6"
              />

              <stop
                offset="100%"
                stopColor="#BDA9F6"
              />
            </linearGradient>
          </defs>

          {/* =====================================
              ALL FIVE CONNECTIONS
              SAME STYLE AND SAME ANIMATION
          ===================================== */}

          {businesses.map((business) => {
            const targetX = business.left + 49;

            const path = getConnectionPath(targetX);

            return (
              <g key={business.id}>
                {/* STATIC BASE CONNECTION */}

                <path
                  d={path}
                  className={styles.connectionBase}
                  stroke="url(#networkBaseGradient)"
                />

                {/* FLOWING CONNECTION LINE */}

                <path
                  d={path}
                  className={styles.connectionFlow}
                  stroke="url(#networkFlowGradient)"
                  pathLength={100}
                />
              </g>
            );
          })}
        </svg>

        {/* =====================================
            MERXENTA MAIN LOGO
        ===================================== */}

        <div className={styles.mainLogoBox}>
          <div className={styles.mainLogoInner}>
            <Image
              src="/images/businesses/logos/merxentaLogo.png"
              alt="Merxenta"
              fill
              priority
              sizes="76px"
              className={styles.logoImage}
            />
          </div>
        </div>

        {/* =====================================
            MAIN HEADING
        ===================================== */}

        <div className={styles.headingContainer}>
          <h2 className={styles.mainHeading}>
            <span className={styles.headingFirstLine}>
              <span className={styles.scriptText}>
                Creating
              </span>{" "}

              <span className={styles.normalText}>
                value across
              </span>
            </span>

            <span className={styles.headingSecondLine}>
              <span className={styles.normalText}>
                Everyday
              </span>{" "}

              <span className={styles.scriptText}>
                life
              </span>
            </span>
          </h2>
        </div>

        {/* =====================================
            BUSINESS LOGO CARDS
        ===================================== */}

        <div className={styles.businessCards}>
          {businesses.map((business) => (
            <div
              key={business.id}
              className={styles.businessCard}
              style={{
                left: `${business.left}px`,
              }}
            >
              <div
                className={styles.businessLogo}
                style={{
                  width: `${business.logoWidth}px`,
                  height: `${business.logoHeight}px`,
                  top: `${business.logoTop}px`,
                  left: `${business.logoLeft}px`,
                }}
              >
                <Image
                  src={business.image}
                  alt={business.name}
                  fill
                  sizes="80px"
                  className={styles.logoImage}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
