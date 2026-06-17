// components/DigitalStamp.tsx
import styles from "./DigitalStamp.module.css";

interface DigitalStampProps {
  branchName: string;
  date: string;
  status: "APPROVED" | "REJECTED";
}

export default function DigitalStamp({
  branchName,
  date,
  status,
}: DigitalStampProps) {
  const isApproved = status === "APPROVED";

  // Split the branch name into Amharic and English
  const match = branchName.match(/([^\x00-\x7F]+)\s*(.*)/);
  const branchAmharic = match ? match[1].trim() : branchName;
  const branchEnglish = match ? match[2].trim() : branchName;

  return (
    <div
      className={`${styles.stamp} ${isApproved ? styles.approved : styles.rejected}`}
    >
      <div className={styles.innerCircle}>
        {/* 1. Top: Amharic Branch Name */}
        <div className={`${styles.textRow} ${styles.topText}`}>
          {branchAmharic}
        </div>

        {/* 2. Middle: English Branch Name */}
        <div className={`${styles.textRow} ${styles.middleText}`}>
          {branchEnglish}
        </div>

        {/* 4. Bottom: Date */}
        <div className={`${styles.textRow} ${styles.bottomText}`}>{date}</div>
      </div>
    </div>
  );
}
