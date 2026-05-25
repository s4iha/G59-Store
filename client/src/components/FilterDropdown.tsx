// components/FilterDropdown.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Filter } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterDropdownProps {
  options: FilterOption[];
  onFilterChange: (filter: string, value: string) => void;
}

export default function FilterDropdown({ options, onFilterChange }: FilterDropdownProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const handleFilterSelect = (option: FilterOption) => {
    setSelectedFilter(option);
    setSearchValue(""); // Reset search value when filter changes
  };

  const handleSearch = () => {
    if (selectedFilter && searchValue) {
      onFilterChange(selectedFilter.value, searchValue);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1">
            <Filter className="h-4 w-4" />
            <span>{selectedFilter ? selectedFilter.label : "Filter"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {options.map((option) => (
            <DropdownMenuItem 
              key={option.value} 
              onClick={() => handleFilterSelect(option)}
            >
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Input
        placeholder={selectedFilter ? `Search by ${selectedFilter.label.toLowerCase()}...` : "Select a filter..."}
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        disabled={!selectedFilter}
        className="w-[200px]"
      />

      <Button 
        size="sm" 
        disabled={!selectedFilter || !searchValue} 
        onClick={handleSearch}
      >
        Search
      </Button>
    </div>
  );
}