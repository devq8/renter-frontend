// /contracts/:id/new_invoice: the contract page with the "New invoice" modal
// open on top, locked to that contract. Closing (or creating) goes back to
// the contract page.
import React from "react";
import { useNavigate, useParams } from "react-router";
import ContractDetails from "../contracts/ContractDetails";
import { LangProvider, useLang } from "../auth/flow/lang";
import NewInvoiceModal from "./NewInvoiceModal";

function InvoiceNewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { en, dir, tr } = useLang();
  const back = () => navigate(`/contracts/${id}`, { replace: true });
  return (
    <>
      <ContractDetails />
      <NewInvoiceModal open onClose={back} onCreated={back} en={en} dir={dir} tr={tr} contractId={id} lockContract />
    </>
  );
}

export default function InvoiceNew() {
  const outer = useLang();
  if (outer) return <InvoiceNewPage />;
  return (
    <LangProvider>
      <InvoiceNewPage />
    </LangProvider>
  );
}
