// Searchable dropdown (react-select) styled as the Warba design's np-field
// select: 44px, 2px line, 12px radius, navy border on focus.
import React from "react";
import Select from "react-select";

const C = {
  line: "var(--mkl-E6E2DA, #E6E2DA)",
  hover: "var(--mkl-D8D3C8, #D8D3C8)",
  focus: "var(--mkl-1C1F2A, #1C1F2A)",
  card: "var(--mkb-FFFFFF, #FFFFFF)",
  text: "var(--mkt-1C1F2A, #1C1F2A)",
  muted: "var(--mkt-A4A5AA, #A4A5AA)",
  soft: "var(--mkb-F7F6F2, #F7F6F2)",
  sel: "var(--mkb-E3E1DC, #E3E1DC)",
  error: "var(--mkl-B5271C, #B5271C)",
};

function Dropdown(props) {
  const invalid = !!props.errorMessage;
  return (
    <div className="w-[50%] px-2" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        htmlFor={props.name}
        style={{ fontSize: 14, fontWeight: 500, color: C.text }}
      >
        {props.label}
      </label>

      <Select
        name={props.name}
        inputId={props.name}
        isClearable={props.isClearable}
        isSearchable={props.isSearchable}
        options={props.options}
        placeholder={props.placeholder}
        onChange={props.onChange}
        value={props.value || null}
        isMulti={props.isMulti ? true : false}
        isLoading={props.isLoading ? true : false}
        styles={{
          control: (provided, state) => ({
            ...provided,
            minHeight: 44,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: invalid ? C.error : state.isFocused ? C.focus : C.line,
            boxShadow: "none",
            background: C.card,
            fontSize: 15,
            "&:hover": { borderColor: invalid ? C.error : state.isFocused ? C.focus : C.hover },
          }),
          valueContainer: (p) => ({ ...p, padding: "0 12px" }),
          singleValue: (p) => ({ ...p, color: C.text }),
          input: (p) => ({ ...p, color: C.text }),
          placeholder: (p) => ({ ...p, color: C.muted }),
          indicatorSeparator: () => ({ display: "none" }),
          dropdownIndicator: (p) => ({ ...p, color: "var(--mkt-7A7D85, #7A7D85)" }),
          menu: (p) => ({
            ...p,
            background: C.card,
            border: `2px solid ${C.line}`,
            borderRadius: 12,
            boxShadow: "0 12px 32px rgba(28,31,42,0.18)",
            overflow: "hidden",
            zIndex: 20,
          }),
          option: (p, state) => ({
            ...p,
            fontSize: 14,
            color: C.text,
            fontWeight: state.isSelected ? 600 : 500,
            background: state.isSelected ? C.sel : state.isFocused ? C.soft : "transparent",
          }),
        }}
      />

      {props.errorMessage && (
        <p role="alert" style={{ margin: 0, fontSize: 12, fontWeight: 500, color: "var(--mkt-B5271C, #B5271C)" }}>
          {props.errorMessage}
        </p>
      )}
    </div>
  );
}

export default Dropdown;
