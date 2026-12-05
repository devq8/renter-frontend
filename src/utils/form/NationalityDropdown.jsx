import Dropdown from "./Dropdown";
import { NATIONALITY_OPTIONS } from "../nationalities";

function NationalityDropdown({ value, onChange, errorMessage, label }) {
  return (
    <Dropdown
      label={label ?? "Nationality / الجنسية"}
      name="nationality"
      options={NATIONALITY_OPTIONS}
      isSearchable
      isClearable
      value={NATIONALITY_OPTIONS.find((o) => o.value === value) ?? null}
      onChange={(opt) => onChange(opt?.value ?? "")}
      errorMessage={errorMessage}
    />
  );
}

export default NationalityDropdown;
