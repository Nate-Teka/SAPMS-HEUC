export interface User {
  id: number;
  fullName: string;
  emailAddress: string;
  status: "Active" | "Inactive";
  role: string;
}

export interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType<unknown>;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}
