import React from "react";
import { IconType } from "react-icons";

interface SubHeadingProps {
  icon?: IconType | React.ReactNode;
  title?: string;
  subtitle?: string;
  bgColor?: string;
  text?: string; // For backward compatibility
}

const SubHeading: React.FC<SubHeadingProps> = ({ 
  icon: Icon, 
  title = "Title", 
  subtitle = "Subtitle", 
  bgColor = "#BFDFF0",
  text
}) => {
  const displayTitle = text || title;
  return (
    <div className="d-flex flex-column   mt-2">
      <div className="d-flex">
        <div className="me-1">
          <div
            className="me-1  p-2 rounded"
            style={{
              background: bgColor,
            }}
          >
            {Icon && (React.isValidElement(Icon) ? Icon : typeof Icon === 'function' ? <Icon size={24} className="rounded-2" /> : null)}
          </div>
        </div>
        <div>
          <h5 className="mb-0 fw-bold">{displayTitle}</h5>
          <small className="text-muted text-center">{subtitle}</small>
        </div>
      </div>
    </div>
  );
};

export default SubHeading ;
