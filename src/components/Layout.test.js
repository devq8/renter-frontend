import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { OldPage } from "./Layout";

function Where() {
  return <p>{useLocation().pathname}</p>;
}

test.each([
  ["/properties/:propertyId/new_unit", "/properties/:propertyId", "/properties/4/new_unit", "/properties/4"],
  ["/invoices/mobile/:id", "/invoices/:id", "/invoices/mobile/12", "/invoices/12"],
  ["/invoices/:paymentid/receipt", "/payment/:paymentid", "/invoices/30/receipt", "/payment/30"],
])("old page %s goes to %s", (path, to, from, expected) => {
  render(
    <MemoryRouter initialEntries={[from]}>
      <Routes>
        <Route path={path} element={<OldPage to={to} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
  expect(screen.getByText(expected)).toBeInTheDocument();
});
