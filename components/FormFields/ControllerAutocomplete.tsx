import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Controller, RegisterOptions, useWatch } from "react-hook-form";
import {
    Autocomplete,
    TextField,
    Checkbox,
    Chip,
    CircularProgress,
} from "@mui/material";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { debounce } from "lodash";
import { useTranslation } from "react-i18next";
import useInfiniteScroll from "react-infinite-scroll-hook";
import { ControllerOptionsData } from "@/core/models/controllerDataModel";
import { Filter } from "@/core/models/filterModel";
import { FilterOperator } from "@/core/enums/filterOperatorEnum";

interface AutocompleteFieldProps {
    name: string;
    options: ControllerOptionsData[];
    control: any;
    defaultValue?:
        | string
        | number
        | null
        | ControllerOptionsData
        | ControllerOptionsData[];
    disabled?: boolean;
    multiple?: boolean;
    freeSolo?: boolean;
    label?: string;
    onEnter?: () => void;
    fieldOnChange?: (value: any) => void;
    slotProps?: any;
    style?: any;
    listItemStyle?: any;
    readOnly?: boolean;
    rules?: RegisterOptions;
    debounceDelayMs?: number;
    filter?: Filter;
    setFilter?: React.Dispatch<React.SetStateAction<Filter>>;
    filterSectionKey?: "general" | "related" | "specific";
    filterFieldKey?: string;
    pageSize?: number;
    order?: "asc" | "desc";
    orderFieldKey?: string;
    disableCloseOnSelect?: boolean;
    relatedKey?: string;
    filterOperator?: FilterOperator;
}
const isOptionEqualToValue = (option: any, value: any) => {
    if (!option || !value) return false;
    if (typeof value === "object") return option.value === value.value;
    return option.value === value;
};
export default function ControllerAutocomplete({
    name,
    control,
    filterFieldKey,
    defaultValue,
    disabled = false,
    multiple = false,
    freeSolo = false,
    label,
    onEnter,
    fieldOnChange,
    slotProps,
    style,
    listItemStyle,
    readOnly,
    rules,
    pageSize = 10,
    debounceDelayMs = 500,
    filter,
    setFilter,
    options = [],
    order = "asc",
    orderFieldKey = "createdAt",
    disableCloseOnSelect,
    filterSectionKey,
    relatedKey,
    filterOperator = FilterOperator.LK,
}: AutocompleteFieldProps) {
    const { t } = useTranslation();

    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState<any>(undefined);
    const [inputValue, setInputValue] = useState("");
    const [items, setItems] = useState<ControllerOptionsData[]>(() =>
        options.slice(0, pageSize)
    );
    const [page, setPage] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [hasNextPage, setHasNextPage] = useState(
        () => options.length > pageSize
    );
    const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
    const checkedIcon = <CheckBoxIcon fontSize="small" />;
    useEffect(() => {
        let deb: ReturnType<typeof debounce>;
        if (!filterFieldKey || !setFilter || !filter) {
            // Local filtering (no API filter)
            deb = debounce((value: string) => {
                const normalizedInput = value.toLowerCase();
                const filtered = options.filter(option =>
                    option.label?.toLowerCase().includes(normalizedInput)
                );
                if (freeSolo && value !== "") {
                    filtered.push({
                        value,
                        label: `${t("general.add_new")} "${value}"`,
                    });
                }
                setItems(filtered);
            }, debounceDelayMs);
            deb(inputValue);
        } else {
            deb = debounce(() => {
                if (inputValue.trim() !== "") {
                    setPage(0);
                    setHasNextPage(true);
                    setItems([]);
                }
                setIsLoading(true);
                if (filterSectionKey === "related" && relatedKey) {
                    setFilter(prev => ({
                        ...prev,
                        skip: 0,
                        take: pageSize,
                        orderBy: {
                            [orderFieldKey]: order,
                        },
                        related: {
                            ...filter.related,
                            [relatedKey]: {
                                [filterFieldKey]: {
                                    operator: filterOperator,
                                    value: inputValue || undefined,
                                },
                            },
                        },
                    }));
                } else if (filterSectionKey === "specific" && filterFieldKey) {
                    setFilter(prev => ({
                        ...prev,
                        skip: 0,
                        take: pageSize,
                        orderBy: {
                            [orderFieldKey]: order,
                        },
                        specific: {
                            ...prev.specific,
                            [filterFieldKey]: {
                                operator: filterOperator,
                                value: inputValue || undefined,
                            },
                        },
                    }));
                } else {
                    setFilter(prev => ({
                        ...prev,
                        skip: 0,
                        take: pageSize,
                        orderBy: {
                            [orderFieldKey]: order,
                        },
                        general: {
                            ...filter.general,
                            [filterFieldKey]: {
                                operator: filterOperator,
                                value: inputValue || undefined,
                            },
                        },
                    }));
                }
            }, debounceDelayMs);
            deb();
        }
        return () => {
            deb && deb.cancel();
        };
    }, [inputValue, options]);
    const loadMore = useCallback(() => {
        if (!setFilter || !filterFieldKey || isLoading || !hasNextPage) return;
        setIsLoading(true);

        setFilter(prev => {
            const nextSkip = (prev?.skip ?? 0) + pageSize;
            return {
                ...prev,
                skip: nextSkip,
                take: pageSize,
                orderBy: {
                    [orderFieldKey]: order,
                },
            };
        });
        setPage(prev => prev + 1);
    }, [setFilter, isLoading, hasNextPage, pageSize]);

    const [sentryRef] = useInfiniteScroll({
        loading: isLoading,
        hasNextPage,
        onLoadMore: loadMore,
        disabled: disabled || !setFilter || !isOpen,
        rootMargin: "0px 0px 0px 0px",
    });

    useEffect(() => {
        if (!options) return;
        setItems(prev => {
            // if page === 0, replace items
            if (page === 0) return [...options];
            // otherwise, append new items without duplicates
            const existing = new Set(prev.map(i => String(i.value)));
            const toAppend = options.filter(
                o => !existing.has(String(o.value))
            );
            return [...prev, ...toAppend];
        });
        setHasNextPage(options.length >= pageSize);
        setIsLoading(false);
    }, [options]);

    useEffect(() => {
        if (selectedValue !== undefined) return;
        if (!defaultValue || !Array.isArray(options) || options.length === 0)
            return;

        let newValue: any = null;

        if (typeof defaultValue === "object") {
            newValue = defaultValue;
        } else {
            newValue = options.find(o => o.value === defaultValue) ?? null;
        }

        if (newValue) setSelectedValue(newValue);
    }, [options, defaultValue]);

    const fieldValue = useWatch({ control, name });

    const computedValue = useMemo(() => {
        if (multiple) {
            if (!Array.isArray(fieldValue)) return [];
            return fieldValue.map(
                val => items.find(o => o.value === val?.value) ?? val
            );
        }

        if (!fieldValue) return null;
        return items.find(o => o.value === fieldValue?.value) ?? fieldValue;
    }, [fieldValue]);

    return (
        <Controller
            name={name}
            control={control}
            defaultValue={defaultValue}
            rules={rules}
            render={({ field }) => {
                return (
                    <Autocomplete
                        id={name}
                        onOpen={() => setIsOpen(true)}
                        onClose={() => setIsOpen(false)}
                        disableCloseOnSelect={disableCloseOnSelect}
                        openOnFocus
                        slotProps={slotProps}
                        disabled={disabled}
                        options={items}
                        multiple={multiple}
                        readOnly={readOnly}
                        freeSolo={freeSolo}
                        inputValue={inputValue}
                        onInputChange={(_, value) => setInputValue(value ?? "")}
                        getOptionLabel={option => String(option?.label ?? "")}
                        isOptionEqualToValue={isOptionEqualToValue}
                        value={computedValue}
                        onChange={(_, newValue) => {
                            let finalValue = newValue;

                            if (freeSolo) {
                                if (Array.isArray(newValue)) {
                                    finalValue = newValue.map(value =>
                                        typeof value === "string"
                                            ? { value: value, label: value }
                                            : value
                                    );
                                } else if (typeof newValue === "string") {
                                    finalValue = {
                                        value: newValue,
                                        label: newValue,
                                    };
                                }
                            }

                            if (fieldOnChange) fieldOnChange(finalValue);

                            if (multiple) {
                                field.onChange(
                                    Array.isArray(finalValue) ? finalValue : []
                                );
                            } else {
                                field.onChange(finalValue ?? null);
                            }

                            setInputValue("");
                        }}
                        filterOptions={o => o}
                        renderOption={(props, option, { selected, index }) => {
                            const isLast = index === items.length - 1;
                            return (
                                <li
                                    {...props}
                                    key={String(option.value) + "-" + index}
                                    style={listItemStyle}
                                    ref={
                                        isLast && isOpen ? sentryRef : undefined
                                    }
                                >
                                    <Checkbox
                                        icon={icon}
                                        checkedIcon={checkedIcon}
                                        style={{ marginRight: 8 }}
                                        checked={selected}
                                    />
                                    {option.label}
                                </li>
                            );
                        }}
                        renderTags={(value, getTagProps) =>
                            value.map((option, index) => (
                                <Chip
                                    label={option.label}
                                    {...getTagProps({ index })}
                                    key={index}
                                />
                            ))
                        }
                        renderInput={params => (
                            <TextField
                                {...params}
                                size="small"
                                InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                        <>
                                            {isLoading ? (
                                                <CircularProgress size={16} />
                                            ) : null}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                    style,
                                }}
                                label={label}
                                onKeyDown={e => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        onEnter && onEnter();
                                    }
                                }}
                            />
                        )}
                    />
                );
            }}
        />
    );
}
