import React, { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import {
  changePassword,
  deleteProfileDocument,
  getPayoutBanks,
  getProfile,
  updateProfile,
  uploadProfileDocument,
} from "../../utils/api/profile";

const PROFILE_KEY = ["profile"];

const primaryButton =
  "rounded-md px-6 py-2.5 bg-primary text-white font-semibold hover:opacity-80 disabled:opacity-50";
const secondaryButton =
  "rounded-md px-4 py-2 border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50";

// "field: message" pairs from a DRF 400, or the error/detail line.
function apiErrors(error) {
  const data = error?.response?.data;
  if (!data || typeof data !== "object")
    return { message: "Please try again later." };
  if (data.error || data.detail) return { message: data.error || data.detail };
  const fields = {};
  Object.entries(data).forEach(
    ([k, v]) => (fields[k] = [].concat(v).join(" ")),
  );
  return { fields, message: "Please check the highlighted fields." };
}

function Section({ title, subtitle, children }) {
  return (
    <Card className="mb-5">
      <CardContent>
        <h2 className="text-lg font-semibold text-[#1C1F2A]">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mb-3">{subtitle}</p>}
        <div className="mt-3">{children}</div>
      </CardContent>
    </Card>
  );
}

// Formik form that PATCHes only its own fields and maps server errors back.
function useProfileForm(
  initialValues,
  validationSchema,
  toPayload,
  successMessage,
) {
  const queryClient = useQueryClient();
  const mutation = useMutation(updateProfile, {
    onSuccess: (data) => {
      queryClient.setQueryData(PROFILE_KEY, data);
      toast.success(successMessage);
    },
  });
  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values, helpers) =>
      mutation.mutate(toPayload(values), {
        onError: (error) => {
          const { fields, message } = apiErrors(error);
          if (fields) helpers.setErrors(fields);
          toast.error(message);
        },
      }),
  });
  return [formik, mutation];
}

function Input({ formik, name, label, helperText, ...props }) {
  return (
    <TextField
      name={name}
      label={label}
      fullWidth
      size="small"
      value={formik.values[name] ?? ""}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      error={
        !!formik.errors[name] &&
        (formik.touched[name] || formik.submitCount > 0)
      }
      helperText={
        (formik.submitCount > 0 || formik.touched[name]) && formik.errors[name]
          ? formik.errors[name]
          : helperText
      }
      {...props}
    />
  );
}

// ---------- Onboarding status ----------

function StepRow({ done, current, title, detail }) {
  return (
    <li className="flex gap-3 py-2">
      <span
        className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-bold ${
          done
            ? "bg-green-600 text-white"
            : current
              ? "bg-[#BD9A5F] text-white"
              : "bg-gray-200 text-gray-500"
        }`}
      >
        {done ? "✓" : ""}
      </span>
      <div>
        <p
          className={`font-medium ${done ? "text-gray-700" : "text-[#1C1F2A]"}`}
        >
          {title}
        </p>
        {detail && <div className="text-sm text-gray-500">{detail}</div>}
      </div>
    </li>
  );
}

function OnboardingStatus({ profile }) {
  const o = profile.onboarding;
  const steps = [
    {
      done: o.profile_complete,
      title: "Complete your profile / أكمل ملفك",
      detail: o.profile_complete ? null : (
        <ul className="list-disc ms-5">
          {o.missing.map((m, i) => (
            <li key={`${m.key}-${i}`}>
              {m.en} <span className="text-gray-400">/ {m.ar}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      done: o.supplier_created,
      title: "Warba creates your MyFatoorah payout account / إنشاء حساب الدفع",
      detail: o.supplier_created
        ? null
        : "We do this after reviewing your details and documents.",
    },
    {
      done: o.supplier_active,
      title: "MyFatoorah approves the payout account / موافقة ماي فاتورة",
      detail:
        o.supplier_created && !o.supplier_active
          ? `Status: ${o.supplier_status || "under review"}`
          : null,
    },
    {
      done: o.approved,
      title: "Warba activates your account / تفعيل الحساب",
      detail: o.approved
        ? null
        : "Until then you see sample data and saving is turned off.",
    },
  ];
  const current = steps.findIndex((s) => !s.done);
  return (
    <Section
      title="Account activation / تفعيل الحساب"
      subtitle={`Status: ${profile.company.status_display}. Plan: ${profile.company.default_plan_display || "—"}.`}
    >
      {o.approved ? (
        <Alert severity="success">Your account is active. / حسابك مفعّل.</Alert>
      ) : (
        <ol>
          {steps.map((s, i) => (
            <StepRow key={s.title} {...s} current={i === current} />
          ))}
        </ol>
      )}
    </Section>
  );
}

// ---------- Forms ----------

function AccountForm({ profile }) {
  const u = profile.user;
  const [formik, mutation] = useProfileForm(
    {
      english_name: u.english_name,
      arabic_name: u.arabic_name,
      email: u.email,
      language: u.language,
    },
    Yup.object({
      english_name: Yup.string().required("Required"),
      arabic_name: Yup.string().required("Required"),
      email: Yup.string().email("Invalid email").required("Required"),
    }),
    (v) => v,
    "Account saved",
  );
  return (
    <Section
      title="Your account / حسابك"
      subtitle="You sign in with this email."
    >
      <form
        onSubmit={formik.handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <Input formik={formik} name="english_name" label="Name (English)" />
        <Input
          formik={formik}
          name="arabic_name"
          label="الاسم (عربي)"
          inputProps={{ dir: "rtl" }}
        />
        <Input formik={formik} name="email" label="Email" type="email" />
        <TextField
          label="Mobile"
          size="small"
          value={u.mobile}
          disabled
          fullWidth
          helperText="Contact us to change your mobile number."
        />
        <Input formik={formik} name="language" label="Language / اللغة" select>
          <MenuItem value="en">English</MenuItem>
          <MenuItem value="ar">العربية</MenuItem>
        </Input>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className={primaryButton}
            disabled={mutation.isLoading}
          >
            {mutation.isLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Section>
  );
}

function CompanyForm({ profile }) {
  const c = profile.company;
  const readOnly = !profile.can_edit_company;
  const [formik, mutation] = useProfileForm(
    {
      legal_name: c.legal_name,
      legal_name_ar: c.legal_name_ar,
      address: c.address,
      address_ar: c.address_ar,
      company_mobile: c.mobile,
    },
    Yup.object({
      legal_name: Yup.string().required("Required"),
      legal_name_ar: Yup.string().required("Required"),
      address: Yup.string().required("Required"),
      company_mobile: Yup.string().matches(
        /^(\d{8}|\+\d{8,15})?$/,
        "8-digit Kuwaiti number",
      ),
    }),
    (v) => v,
    "Company details saved",
  );
  return (
    <Section
      title="Company / الشركة"
      subtitle={
        readOnly ? "Only the general manager can change company details." : null
      }
    >
      <form
        onSubmit={formik.handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <Input
          formik={formik}
          name="legal_name"
          label="Company name (English)"
          disabled={readOnly}
        />
        <Input
          formik={formik}
          name="legal_name_ar"
          label="اسم الشركة (عربي)"
          disabled={readOnly}
          inputProps={{ dir: "rtl" }}
        />
        <Input
          formik={formik}
          name="address"
          label="Address (English)"
          disabled={readOnly}
        />
        <Input
          formik={formik}
          name="address_ar"
          label="العنوان (عربي)"
          disabled={readOnly}
          inputProps={{ dir: "rtl" }}
        />
        <Input
          formik={formik}
          name="company_mobile"
          label="Company mobile"
          disabled={readOnly}
        />
        {!readOnly && (
          <div className="sm:col-span-2">
            <button
              type="submit"
              className={primaryButton}
              disabled={mutation.isLoading}
            >
              {mutation.isLoading ? "Saving..." : "Save"}
            </button>
          </div>
        )}
      </form>
    </Section>
  );
}

function PayoutForm({ profile }) {
  const c = profile.company;
  const locked = c.payout_locked || !profile.can_edit_company;
  const { data: banks = [], isLoading: banksLoading } = useQuery(
    ["payoutBanks"],
    getPayoutBanks,
    {
      enabled: !locked,
      staleTime: 60 * 60 * 1000,
    },
  );
  const [formik, mutation] = useProfileForm(
    {
      payout_holder: c.payout_holder,
      payout_iban: c.payout_iban,
      payout_bank_id: c.payout_bank_id ?? "",
    },
    Yup.object({
      payout_holder: Yup.string()
        .matches(/^[\p{L}\s]*$/u, "Letters only, no numbers or symbols")
        .required("Required"),
      payout_iban: Yup.string()
        .transform((v) => (v || "").replace(/\s/g, "").toUpperCase())
        .matches(/^KW[0-9A-Z]{28}$/, "KW followed by 28 letters and digits")
        .required("Required"),
      payout_bank_id: Yup.number()
        .typeError("Choose a bank")
        .required("Choose a bank"),
    }),
    (v) => ({ ...v, payout_bank_id: Number(v.payout_bank_id) }),
    "Bank details saved",
  );
  return (
    <Section
      title="Payout bank account / الحساب البنكي"
      subtitle="Your tenants' payments are paid out to this account through MyFatoorah."
    >
      {c.payout_locked && (
        <Alert severity="info" className="mb-4">
          These details were sent to MyFatoorah. Contact us to change them. / تم
          إرسال البيانات إلى ماي فاتورة، تواصل معنا لتعديلها.
        </Alert>
      )}
      <form
        onSubmit={formik.handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <Input
          formik={formik}
          name="payout_holder"
          label="Account holder name"
          disabled={locked}
          helperText="As written on the bank account, letters only."
        />
        <Input
          formik={formik}
          name="payout_iban"
          label="IBAN"
          disabled={locked}
          placeholder="KW00XXXX0000000000000000000000"
        />
        {locked ? (
          <TextField
            label="Bank"
            size="small"
            fullWidth
            disabled
            value={c.payout_bank_name || "—"}
          />
        ) : (
          <Input
            formik={formik}
            name="payout_bank_id"
            label="Bank"
            select
            disabled={banksLoading}
          >
            {banks.map((b) => (
              <MenuItem key={b.id} value={b.id}>
                {b.name}
              </MenuItem>
            ))}
          </Input>
        )}
        {!locked && (
          <div className="sm:col-span-2">
            <button
              type="submit"
              className={primaryButton}
              disabled={mutation.isLoading}
            >
              {mutation.isLoading ? "Saving..." : "Save"}
            </button>
          </div>
        )}
      </form>
    </Section>
  );
}

function DocumentRow({ type, label, documents, canEdit }) {
  const queryClient = useQueryClient();
  const fileInput = useRef(null);
  const [expireDate, setExpireDate] = useState("");
  const current = documents.find((d) => d.document_type === type);
  const refresh = () => queryClient.invalidateQueries(PROFILE_KEY);

  const upload = useMutation(uploadProfileDocument, {
    onSuccess: () => {
      toast.success("Document uploaded");
      setExpireDate("");
      refresh();
    },
    onError: (error) => {
      const { fields, message } = apiErrors(error);
      toast.error(fields?.file || fields?.expire_date || message);
    },
  });
  const remove = useMutation(deleteProfileDocument, {
    onSuccess: refresh,
    onError: (error) => toast.error(apiErrors(error).message),
  });
  const [en, ar] = label.split(" / ");
  const locked = current?.sent_to_myfatoorah;

  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 py-3 border-b last:border-b-0">
      <div className="flex-1">
        <p className="font-medium text-[#1C1F2A]">
          {en} <span className="text-gray-400 font-normal">/ {ar}</span>
        </p>
        <p className="text-sm text-gray-500">
          {current
            ? `${current.file_name}${current.expire_date ? ` · expires ${current.expire_date}` : ""}${
                locked ? " · sent to MyFatoorah" : ""
              }`
            : "Not uploaded yet"}
        </p>
      </div>
      {canEdit && !locked && (
        <div className="flex items-center gap-2">
          <TextField
            type="date"
            size="small"
            label="Expiry (optional)"
            InputLabelProps={{ shrink: true }}
            value={expireDate}
            onChange={(e) => setExpireDate(e.target.value)}
          />
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.bmp,.gif,.doc,.docx,.xls,.xlsx"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) upload.mutate({ documentType: type, file, expireDate });
            }}
          />
          <button
            type="button"
            className={secondaryButton}
            disabled={upload.isLoading}
            onClick={() => fileInput.current?.click()}
          >
            {upload.isLoading ? "Uploading..." : current ? "Replace" : "Upload"}
          </button>
          {current && (
            <button
              type="button"
              className={secondaryButton}
              disabled={remove.isLoading}
              onClick={() => remove.mutate(current.id)}
            >
              Remove
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function Documents({ profile }) {
  return (
    <Section
      title="Documents / المستندات"
      subtitle="Required by MyFatoorah to open your payout account. PDF or image, up to 3 MB each."
    >
      <ul>
        {profile.required_documents.map((d) => (
          <DocumentRow
            key={d.type}
            type={d.type}
            label={d.label}
            documents={profile.documents}
            canEdit={profile.can_edit_company}
          />
        ))}
      </ul>
    </Section>
  );
}

function PasswordForm() {
  const mutation = useMutation(changePassword);
  const formik = useFormik({
    initialValues: { current: "", next: "", confirm: "" },
    validationSchema: Yup.object({
      current: Yup.string().required("Required"),
      next: Yup.string().min(8, "At least 8 characters").required("Required"),
      confirm: Yup.string()
        .oneOf([Yup.ref("next")], "Passwords don't match")
        .required("Required"),
    }),
    onSubmit: (v, helpers) =>
      mutation.mutate(
        { currentPassword: v.current, newPassword: v.next },
        {
          onSuccess: () => {
            toast.success("Password changed");
            helpers.resetForm();
          },
          onError: (error) => {
            const { fields, message } = apiErrors(error);
            if (fields)
              helpers.setErrors({
                current: fields.current_password,
                next: fields.new_password,
              });
            toast.error(message);
          },
        },
      ),
  });
  return (
    <Section title="Password / كلمة المرور">
      <form
        onSubmit={formik.handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <Input
          formik={formik}
          name="current"
          label="Current password"
          type="password"
        />
        <Input
          formik={formik}
          name="next"
          label="New password"
          type="password"
        />
        <Input
          formik={formik}
          name="confirm"
          label="Confirm new password"
          type="password"
        />
        <div className="sm:col-span-3">
          <button
            type="submit"
            className={primaryButton}
            disabled={mutation.isLoading}
          >
            {mutation.isLoading ? "Saving..." : "Change password"}
          </button>
        </div>
      </form>
    </Section>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const {
    data: profile,
    isLoading,
    error,
  } = useQuery(PROFILE_KEY, getProfile, { retry: false });

  return (
    <div className="min-h-[80vh] bg-[#F7F6F2]">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-1">
          Profile & settings
        </h1>
        <p className="text-gray-600 mb-5">الملف الشخصي والإعدادات</p>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <CircularProgress />
          </div>
        ) : error ? (
          <Alert severity="error">
            {error?.response?.status === 403
              ? "Only managers have a company profile."
              : "Could not load your profile. Please try again later."}
          </Alert>
        ) : !profile.company ? (
          // Admins and owners have no company: account and password only.
          <>
            <AccountForm profile={profile} />
            <PasswordForm />
          </>
        ) : (
          <>
            <OnboardingStatus profile={profile} />
            <AccountForm profile={profile} />
            <CompanyForm profile={profile} />
            <PayoutForm profile={profile} />
            <Documents profile={profile} />
            <PasswordForm />
            <Section title="Other settings / إعدادات أخرى">
              <button
                type="button"
                className={secondaryButton}
                onClick={() => navigate("/settings/late-payment")}
              >
                Late payment policy / سياسة التأخر في السداد
              </button>
            </Section>
          </>
        )}
      </div>
    </div>
  );
}
