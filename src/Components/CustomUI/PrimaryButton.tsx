import React from "react";
import { IconType } from "react-icons";

interface PrimaryButtonProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  size?: "small" | "medium" | "large";
  className?: string;
  style?: React.CSSProperties;
  type?: "button" | "submit" | "reset";
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  icon,
  onClick,
  disabled = false,
  size = "medium",
  className = "",
  style = {},
  type = "button",
}) => {
  const sizeStyles = {
    small: {
      padding: "8px 16px",
      fontSize: "0.875rem",
      iconSize: 16,
      height: "32px",
    },
    medium: {
      padding: "12px 24px",
      fontSize: "1rem",
      iconSize: 18,
      height: "65px",
    },
    large: {
      padding: "14px 28px",
      fontSize: "1.0625rem",
      iconSize: 20,
      height: "44px",
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`d-flex align-items-center justify-content-center gap-2 fw-semibold border-0 rounded ${className}`}
      style={{
        backgroundColor: disabled ? "var(--louna-neutral-300)" : "var(--louna-primary)",
        color: "#FFFFFF",
        padding: currentSize.padding,
        fontSize: currentSize.fontSize,
        height: currentSize.height,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all var(--louna-transition-base)",
        boxShadow: disabled ? "none" : "var(--louna-shadow-sm)",
        borderRadius: "var(--louna-radius-md)",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = "var(--louna-primary-hover)";
          e.currentTarget.style.boxShadow = "var(--louna-shadow-md)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = "var(--louna-primary)";
          e.currentTarget.style.boxShadow = "var(--louna-shadow-sm)";
          e.currentTarget.style.transform = "translateY(0)";
        }
      }}
      onMouseDown={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "var(--louna-shadow-sm)";
        }
      }}
      onMouseUp={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.boxShadow = "var(--louna-shadow-md)";
        }
      }}
    >
      {icon && (
        <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
};

export default PrimaryButton;
