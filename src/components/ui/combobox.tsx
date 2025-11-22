"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Define a generic type for the items in the combobox
export interface ComboboxItem {
  value: string; // The unique ID (e.g., student.id or offering.id)
  label: string; // The text to display (e.g., student.fullName)
}

interface ComboboxProps {
  items: ComboboxItem[]; // The list of items to show
  value: string; // The currently selected value (ID)
  onSelect: (value: string) => void; // Function to call when an item is selected
  onSearch: (query: string) => void; // Function to call when the user types
  placeholder: string; // Placeholder for the search box
  triggerPlaceholder: string; // Placeholder for the main button
  isLoading?: boolean; // To show a loading spinner
  disabled?: boolean;
}

export function Combobox({
  items,
  value,
  onSelect,
  onSearch,
  placeholder,
  triggerPlaceholder,
  isLoading = false,
  disabled = false,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);

  // Find the selected item's label to display on the button
  const selectedLabel =
    items.find((item) => item.value === value)?.label || triggerPlaceholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput
            placeholder={placeholder}
            onValueChange={onSearch} // Call onSearch when the user types
          />
          <CommandList>
            {isLoading && (
              <div className="flex items-center justify-center p-2">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            )}
            {!isLoading && <CommandEmpty>No results found.</CommandEmpty>}
            <CommandGroup>
              {items.map((item) => (
                <CommandItem
                  key={item.value}
                  value={item.label} // Use label for Command's internal search/filtering
                  onSelect={() => {
                    onSelect(item.value === value ? "" : item.value); // Select or deselect
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === item.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}