import { IconType } from "react-icons";

interface ButtonProps {
  text: string;
  icon?: IconType;
  onClick?: () => void;
  variant?: string;
  className?: string;
  disabled?: boolean;
}

const Button = ({
  text,
  icon: Icon,
  onClick,
  variant = "primary",
  className = "",
  disabled,
}: ButtonProps) => {
  const variantClass =
    "btn d-flex align-items-center justify-content-center gap-2 rounded-pill fw-semibold text-white";

  return (
    <>
      <button
        className={`${variantClass} ${className}`}
        onClick={onClick}
        disabled={disabled}
        style={{
          backgroundColor: variant === "primary" ? "var(--color-primary-yellow)" : variant,
          color: variant === "primary" ? "var(--color-text-primary)" : "white",
          width: "100%",
          maxWidth: "250px",
          minWidth: "120px",
          padding: "10px 16px",
          border: "none",
          transition: "all 0.2s ease-in-out",
        }}
        onMouseEnter={(e) => {
          if (!disabled && variant === "primary") {
            e.currentTarget.style.backgroundColor = "var(--color-primary-yellow-dark)";
          } else if (!disabled) {
            e.currentTarget.style.opacity = "0.9";
          }
        }}
        onMouseLeave={(e) => {
          if (variant === "primary") {
            e.currentTarget.style.backgroundColor = "var(--color-primary-yellow)";
          } else {
            e.currentTarget.style.opacity = "1";
          }
        }}
      >
        {Icon && <Icon size={18} />}
        <span
          style={{
            fontSize: "clamp(0.85rem, 2vw, 1rem)",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      </button>

      {/* ✅ Responsive styles */}
      <style>
        {`
          @media (max-width: 768px) {
            button {
              max-width: 200px !important;
              padding: 8px 14px !important;
            }
            button span {
              font-size: 0.9rem !important;
            }
            button svg {
              width: 16px !important;
              height: 16px !important;
            }
          }

          @media (max-width: 480px) {
            button {
              max-width: 160px !important;
              padding: 6px 12px !important;
            }
            button span {
              font-size: 0.8rem !important;
            }
            button svg {
              width: 14px !important;
              height: 14px !important;
            }
          }
        `}
      </style>
    </>
  );
};

export default Button;
