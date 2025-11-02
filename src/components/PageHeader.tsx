import React from "react";
import { 
  MoreHorizontal, 
  Plus, 
  ChevronDown, 
  List, 
  Search,
  AlertTriangle
} from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  children?: React.ReactNode; // Right-side actions (e.g., Add, Filter, etc.)
  leftFilters?: React.ReactNode; // Left-side filters under breadcrumb
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  children,
  leftFilters,
}) => {
  return (
    <div className="border-b border-gray-200 pb-4 mb-6 -mx-6 px-6">
      {/* === Top Row: Breadcrumb and Right Actions === */}
      <div className="flex items-center justify-between mb-4">
        {/* === Left Section: Breadcrumb === */}
        <div className="flex items-center space-x-2 text-[15px]">
          <span className="text-gray-500 font-medium">{title}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-4 h-4 text-gray-400"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m8.25 4.5 7.5 7.5-7.5 7.5"
            />
          </svg>
          <span className="text-gray-800 font-semibold">{subtitle}</span>
        </div>

        {/* === Right: Top Action buttons === */}
        <div className="flex items-center space-x-3">
          {/* Ellipsis Menu */}
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            <MoreHorizontal size={20} />
          </button>
          
          {/* Go to website button */}
          <button className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">
            <AlertTriangle size={16} />
            <span>Go to website</span>
          </button>
          
          {/* Add Record button */}
          <button className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-md transition-colors">
            <Plus size={16} />
            <span>Add record</span>
          </button>
        </div>
      </div>

      {/* === Bottom Row: Filters and Table Actions === */}
      <div className="flex items-center justify-between">
        {/* === Left: Filter Dropdowns === */}
        <div className="flex items-center space-x-3">
          {/* Role Filter */}
          <button className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-md transition-colors">
            <span>Role</span>
            <ChevronDown size={14} />
          </button>
          
          {/* Status Filter */}
          <button className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-md transition-colors">
            <span>Status</span>
            <ChevronDown size={14} />
          </button>
          
          {/* Permissions Filter */}
          <button className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-md transition-colors">
            <span>Permissions</span>
            <ChevronDown size={14} />
          </button>
        </div>

        {/* === Right: Table Actions === */}
        <div className="flex items-center space-x-4">
          {/* Group */}
          <span className="text-sm text-gray-600">Group</span>
          
          {/* Filter */}
          <span className="text-sm text-gray-600">Filter</span>
          
          {/* Sort with badge */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Sort</span>
            <div className="flex items-center justify-center w-5 h-5 bg-gray-200 text-gray-700 text-xs font-medium rounded-full">
              1
            </div>
          </div>
          
          {/* List view icon */}
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            <List size={18} />
          </button>
          
          {/* Search icon */}
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            <Search size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PageHeader;