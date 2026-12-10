import React from "react";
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
  getProfile,
  updateProfile,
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

// Company details, IBAN and documents moved to the Account activation page.
function ActivationLink({ profile }) {
  const navigate = useNavigate();
  const o = profile.onboarding || {};
  const status = o.approved
    ? "Active / مفعّل"
    : o.submitted
      ? "Under review / قيد المراجعة"
      : "Incomplete / غير مكتمل";
  return (
    <Section
      title="Account activation / تفعيل الحساب"
      subtitle={`Status: ${status}. Plan: ${profile.company.default_plan_display || "—"}.`}
    >
      <p className="text-sm text-gray-600 mb-3">
        Company details, bank account and documents. / بيانات الشركة والحساب
        البنكي والمستندات.
      </p>
      <button
        type="button"
        className={secondaryButton}
        onClick={() => navigate("/settings/activation")}
      >
        Open account activation / فتح تفعيل الحساب
      </button>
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
            <ActivationLink profile={profile} />
            <AccountForm profile={profile} />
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
