/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Transition,
} from "@headlessui/react";
import React, { useState, forwardRef, useEffect, JSX } from "react";

interface AppComboboxProps<T> {
  dropdownPositionClass?: string;
  label?: string;
  isFiler?: boolean;
  required?: boolean;
  name: string;
  onFocus?: () => void;
  form?: any;
  options: T[] | undefined;
  value?: string | number | null;
  defaultValue?: string | number | null;
  dropDownWidth?: string;
  selected?: T;
  onSelect: (option: T | null) => void;
  placeholder?: string;
  getLabel: (option: T) => string;
  getValue: (option: T) => string | number;
  renderOptionExtra?: (option: T) => JSX.Element;
  isOptionDisabled?: (option: T) => boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  clearQueryOnFocus?: boolean;
}

function InnerCombobox<T>(
  {
    dropdownPositionClass,
    label = "Select Option",
    required = false,
    options,
    form,
    value,
    selected,
    onFocus,
    dropDownWidth,
    onSelect,
    placeholder = "Search...",
    getLabel,
    name,
    getValue,
    disabled,
    renderOptionExtra,
    isOptionDisabled,
    readOnly = false,
    clearQueryOnFocus = false,
  }: AppComboboxProps<T>,
  ref: React.Ref<HTMLInputElement>
) {
  const [query, setQuery] = useState("");
  const [isActive, setIsActive] = useState(false);

  const filteredOptions =
    query === ""
      ? options
      : options?.filter((option) =>
        getLabel(option).toLowerCase().includes(query.toLowerCase())
      );

  // Sync display text whenever `selected` changes (including on load)
  useEffect(() => {
    if (selected) {
      setQuery(getLabel(selected));
    } else {
      setQuery("");
    }
  }, [getLabel, selected]);

  return (
    <div className="w-full">
      <Combobox
        value={selected ?? null}
        onChange={(option) => {
          if (readOnly) return; // Prevent changes in readOnly mode
          onSelect(option);
          setIsActive(false);
          setQuery(option ? getLabel(option) : "");
          if (form?.setValue) {
            form.setValue(name, option ? getValue(option) : null, {
              shouldValidate: true,
              shouldDirty: true,
            });
            if (option) {
              form.clearErrors(name);
            }
          }
        }}
      >
        {({ open }) => (
          <div className="relative mt-1">
            <div className="relative items-center flex">
              <ComboboxInput
                value={query}
                className={`w-full p-2 py-1.5 border rounded-md outline-none peer placeholder:opacity-0 bg-[#ffffff] focus:border-[#4788CD] border-gray-400 dark:bg-[#353535] dark:text-white ${form?.formState?.errors?.[name]
                    ? "border-red-500"
                    : "border-gray-400"
                  }${readOnly
                    ? "cursor-not-allowed bg-gray-100 dark:bg-[#3d3d3d]"
                    : ""
                  }`}
                displayValue={(option: T | null) =>
                  option ? String(getLabel(option) || "") : ""
                }
                disabled={disabled || readOnly}
                onFocus={() => {
                  if (readOnly) return; // Don't open dropdown in readOnly mode
                  onFocus?.();
                  if (clearQueryOnFocus) {
                    setQuery("");
                  }
                  if (!open) {
                    setIsActive(true);
                  }
                }}
                onBlur={() => {
                  setIsActive(false);
                  if (selected) {
                    setQuery(getLabel(selected));
                  }
                }}
                onChange={(e) => {
                  if (readOnly) return; // Prevent typing in readOnly mode
                  setQuery(e.target.value);
                }}
                ref={ref}
                placeholder={placeholder}
              />
              <label
                htmlFor={name}
                className={`absolute flex items-center left-1 scale-90 peer-placeholder-shown:scale-100 peer-focus:scale-90 -top-[1.2em] px-2 origin-left peer-placeholder-shown:top-2 peer-focus:-top-[1.1rem] peer-focus:text-[#4788CD] dark:peer-focus:text-gray-200 dark:peer-focus:bg-[#353535] peer-focus:bg-[#ffffff] text-gray-500 transition-all pointer-events-none ${value || (form ? form.watch(name) : value)
                    ? "bg-[#ffffff] dark:bg-[#353535] dark:text-white"
                    : ""
                  }`}
              >
                {required && (
                  <span className="text-red-500 text-xl mr-1">*</span>
                )}
                {`${label}`}
              </label>
            </div>
            {!readOnly && (
              <Transition show={(open || isActive) && !readOnly}>
                <div className="z-[50]">
                  {filteredOptions && filteredOptions.length > 0 && (
                    <ComboboxOptions
                      className={`bg-[#ffffff] border rounded shadow z-50 max-h-40 overflow-y-auto dark:text-white dark:bg-[#353535] ${dropdownPositionClass || "top-full left-0 right-0 mt-1"
                        } ${dropDownWidth}`}
                    >
                      {filteredOptions.map((option, index) => (
                        <ComboboxOption
                          key={`${getValue(option)}-${index}`}
                          value={option}
                          disabled={isOptionDisabled?.(option) ?? false}
                          className="transition-colors z-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent hover:bg-gray-50 dark:hover:bg-[#3D3E43]"
                        >
                          {({ active, disabled: optionDisabled }) => (
                            <div
                              className={`mx-2 flex justify-between rounded-sm px-2 py-1 ${optionDisabled ? "cursor-not-allowed" : "cursor-pointer"} ${active && !optionDisabled ? "bg-gray-100 dark:bg-[#585858]" : ""
                                }`}
                            >
                              <span>{getLabel(option)}</span>
                              {renderOptionExtra && (
                                <span className="dark:text-gray-100">
                                  {renderOptionExtra(option)}
                                </span>
                              )}
                            </div>
                          )}
                        </ComboboxOption>
                      ))}
                    </ComboboxOptions>
                  )}
                </div>
              </Transition>
            )}
            {form
              ? form.formState.errors[name]?.message && (
                <span className="text-red-500 text-sm mt-1">
                  {form.formState.errors[name]?.message}
                </span>
              )
              : ""}
          </div>
        )}
      </Combobox>
    </div>
  );
}

export const AppCombobox = forwardRef(InnerCombobox) as <T>(
  props: AppComboboxProps<T> & { ref?: React.Ref<HTMLInputElement> }
) => JSX.Element;