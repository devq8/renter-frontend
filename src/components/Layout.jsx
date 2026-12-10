import TenantsPage from "./tenants/TenantsPage";
import TenantPage from "./tenants/TenantPage";
import PropertyList from "./properties/PropertyList";
import ContractList from "./contracts/ContractList";
import InvoiceList from "./invoices/InvoiceList";
import Dashboard from "./dashboard/home/HomeDashboard";
import {
  Route,
  Routes,
  useNavigate,
  useParams,
  useLocation,
  Navigate,
} from "react-router";
import WarbaNav from "./navbar/WarbaNav";
import { LangProvider } from "./auth/flow/lang";
import { useUser } from "../utils/auth";
import PropertyDetails from "./properties/PropertyDetails";
import ContractDetails from "./contracts/ContractDetails";
import InvoiceDetails from "./invoices/details/InvoiceDetailsPage";
import InvoiceView from "./mobile/InvoiceView";
import WarbaFooter from "./footer/WarbaFooter";
import ContractNew from "./contracts/ContractNew";
import PaymentForm from "./invoices/PaymentForm";
import PaymentReturn from "./invoices/PaymentReturn";
import UnitNewUpdate from "./unit/UnitNewUpdate";
import InvoiceNew from "./invoices/InvoiceNew";
import ConnectionChecker from "../utils/ConnectionChecker";
import Receipt from "./invoices/Receipt";
import Checkout, { CheckoutView } from "./checkout/Checkout";
import MetersPage from "./meters/MetersPage";
import MeterPage from "./meters/MeterPage";
import PaymentList from "./payments/PaymentList";
import OwnerTransfers from "./payments/owners/OwnerTransfers";
import OwnerTransfer from "./payments/owners/OwnerTransfer";
import { useEffect } from "react";
import PrivacyPolicy from "./privacypolicy/PrivacyPolicy";
import LatePaymentPolicy from "./settings/LatePaymentPolicy";
import Profile from "./settings/Profile";
import ActivationPage from "./activation/ActivationPage";
import DemoProvider from "../demo/DemoProvider";

export default function Layout() {
  const navigate = useNavigate();
  const { data: user, isLoading, isFetching } = useUser();
  const location = useLocation();

  // Check if the current route is the Checkout page
  const isCheckoutPage =
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/payments") ||
    location.pathname.startsWith("/privecypolicy");

  useEffect(() => {
    // Only redirect once the user query has actually settled. After login,
    // useUser() can briefly serve a stale cached `null` while it refetches in
    // the background — guarding on isFetching prevents bouncing back to
    // /signin during that window (the "have to sign in twice" bug).
    if (!isLoading && !isFetching && !user && !isCheckoutPage) {
      navigate("/signin");
    }
  }, [user, isLoading, isFetching, isCheckoutPage, navigate]);

  let { lan } = useParams();
  !lan ? (lan = "en") : (lan = lan);
  return (
    <LangProvider>
      <div
        className={`min-h-[100vh] flex flex-col ${lan == "en" ? "text-left" : "text-right"}`}
        style={{ background: "var(--bg-page, #F7F6F2)" }}
      >
        {/* A plain block wrapper that grows, so short pages push the footer to the
            bottom while page content keeps normal (non-flex) layout. */}
        <div style={{ flex: "1 0 auto" }}>
          <DemoProvider
            user={user}
            userLoading={isLoading}
            header={!isCheckoutPage && <WarbaNav />}
          >
            <ConnectionChecker>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tenants" element={<TenantsPage />} />
                <Route path="/tenants/new_tenant" element={<Navigate to="/tenants" replace />} />
                <Route path="/tenants/:id" element={<TenantPage />} />
                <Route path="/tenants/:id/update" element={<TenantUpdateRedirect />} />
                <Route path="/properties" element={<PropertyList />} />
                <Route path="/properties/:id" element={<PropertyDetails />} />
                <Route
                  path="/properties/:propertyId/new_unit"
                  element={<UnitNewUpdate />}
                />
                <Route
                  path="/properties/:propertyId/units/:unitId/update"
                  element={<UnitNewUpdate />}
                />
                <Route path="/contracts" element={<ContractList />} />
                <Route path="/contracts/:id" element={<ContractDetails />} />
                <Route
                  path="/contracts/:id/new_invoice"
                  element={<InvoiceNew />}
                />
                <Route path="/contracts/:id/end" element={<EndContractRedirect />} />
                <Route
                  path="/contracts/new_contract"
                  element={<ContractNew />}
                />
                <Route
                  path="/checkout/:unique_payment_identifier"
                  element={<Checkout />}
                />
                <Route
                  path="/payments/:unique_payment_identifier"
                  element={<CheckoutView view="history" />}
                />
                <Route
                  path="/payments/:unique_payment_identifier/:payment_id"
                  element={<CheckoutView view="receipt" />}
                />
                <Route path="/invoices" element={<InvoiceList />} />
                <Route path="/invoices/:id" element={<InvoiceDetails />} />
                <Route path="/invoices/mobile/:id" element={<InvoiceView />} />
                <Route path="/invoices/:id/pay" element={<PaymentForm />} />
                <Route
                  path="/invoices/:id/return"
                  element={<PaymentReturn />}
                />
                <Route
                  path="/invoices/:paymentid/receipt"
                  element={<Receipt />}
                />
                <Route path="/payment" element={<PaymentList />} />
                <Route path="/payment/owners" element={<OwnerTransfers />} />
                <Route path="/payment/owners/:code" element={<OwnerTransfer />} />
                <Route path="/payment/:id" element={<PaymentList />} />
                <Route path="/meters" element={<MetersPage />} />
                <Route path="/meters/bulk_readings" element={<MetersPage />} />
                <Route path="/meters/:id" element={<MeterPage />} />
                <Route path="/settings/profile" element={<Profile />} />
                <Route path="/settings/activation" element={<ActivationPage />} />
                <Route
                  path="/settings/late-payment"
                  element={<LatePaymentPolicy />}
                />
              </Routes>
            </ConnectionChecker>
          </DemoProvider>
        </div>
        <WarbaFooter />
      </div>
    </LangProvider>
  );
}

// The old End contract page is now a modal on the contract details page.
// The old tenant edit page: tenants are edited from their page now (admins).
function TenantUpdateRedirect() {
  const { id } = useParams();
  return <Navigate to={`/tenants/${id}`} replace />;
}

function EndContractRedirect() {
  const { id } = useParams();
  return <Navigate to={`/contracts/${id}?end=1`} replace />;
}
