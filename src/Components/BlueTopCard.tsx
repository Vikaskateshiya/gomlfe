import { ReactNode } from "react";

interface BlueTopCardProps {
  children: ReactNode;
}

const BlueTopCard = ({ children }: BlueTopCardProps) => {
  return (
    <div
      className="card  rounded-4 w-100 p-2" 
      style={{ maxWidth:'80%' }}
    >
       {children} 
    </div>
  );
};

export default BlueTopCard;
