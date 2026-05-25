// components/PageHeader.tsx
import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  children?: ReactNode;
}

export default function PageHeader({ 
  title, 
  searchPlaceholder = "Search...", 
  onSearch, 
  children 
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      </div>
      
      <div className="flex items-center gap-2">
        {/* Search input */}
        {onSearch && (
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder={searchPlaceholder}
              className="w-full rounded-md border border-input px-3 py-2 pl-8 text-sm"
              onChange={(e) => onSearch(e.target.value)}
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        )}
        
        {/* Action buttons */}
        {children}
      </div>
    </div>
  );
}