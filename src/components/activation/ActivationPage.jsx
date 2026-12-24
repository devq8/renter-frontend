// Account activation, from the Claude Design part ../mullak_frontend_web/src/design/mullak/ActivationBody.dc.html
// (Main page="activation"). The manager picks the account type, enters the
// legal names, address and IBAN, uploads the documents and submits. Changes
// save as they type; submitting locks the details and emails Warba staff
// (backend rentals/company_onboarding.py).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../auth/flow/auth.css";
import "./activation.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Spinner } from "../auth/flow/ds";
import { fmtPhone, PhoneField, phoneError } from "../auth/flow/parts";
import { notify } from "../../utils/toast/notify";
import brand from "../../config/brand";
import { getSiteFooter } from "../../utils/api/site";
import { deleteProfileDocument, getProfile, submitActivation, updateProfile, uploadProfileDocument } from "../../utils/api/profile";
import {
  ACCEPT, docsFor, englishOk, fileProblem, filesByType, fileSize, ibanClean, ibanFmt, ibanOk, pageState, patchFor,
  percent, steps as buildSteps, submitErrors, toForm,
} from "./model";

const KEY = ["profile"];
const FIELD_OF = { legal_name: "legal", legal_name_ar: "legalAr", trade_name: "biz", address: "addr", company_mobile: "tphone", payout_iban: "iban" };

// Line icons from the design (24px grid, stroked).
const P = {
  check: "M20 6L9 17l-5-5",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  fileOk: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  hourglass: "M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6",
  back: "M19 12H5M12 19l-7-7 7-7",
  fwd: "M5 12h14M12 5l7 7-7 7",
};
const Svg = ({ d, size = 20, sw = 2, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    <path d={d} />
  </svg>
);
const Ltr = ({ children }) => (
  <bdi dir="ltr" className="num">
    {children}
  </bdi>
);
const fullPhone = (p) => (p.startsWith("+") ? p : "+965 " + fmtPhone(p));

function scrollToSection(k) {
  const el = document.getElementById("ac-" + k);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
}

function Ring({ pct, ready }) {
  return (
    <div className={"ac-ring" + (ready ? " ok" : "")} role="img" aria-label={pct + "%"} style={{ "--pct": pct * 3.6 + "deg" }}>
      <span className="num">{pct}%</span>
    </div>
  );
}

// Status chip: complete (green), partly done (blue) or incomplete (amber).
function Chip({ done, partial }) {
  const { tr } = useLang();
  return <span className={"ac-st " + (done ? "ok" : partial ? "part" : "todo")}>{done ? tr("مكتمل", "Complete") : partial || tr("غير مكتمل", "Incomplete")}</span>;
}

function Section({ n, id, title, desc, done, partial, children, bodyClass }) {
  return (
    <section className="ac-sec" id={id} aria-labelledby={id + "-h"}>
      <header>
        <span className={"ac-n" + (done ? " ok" : "")}>
          <span className="num">{n}</span>
        </span>
        <div className="ac-grow">
          <h2 id={id + "-h"}>{title}</h2>
          {desc && <p>{desc}</p>}
        </div>
        <Chip done={done} partial={partial} />
      </header>
      <div className={"ac-body" + (bodyClass ? " " + bodyClass : "")}>{children}</div>
    </section>
  );
}

// A labelled text input in the design's field style.
function TextField({ id, label, err, hint, value, onChange, onBlur, dir, placeholder, className }) {
  return (
    <div className="ac-fld">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={(err ? "bad " : "") + (className || "")}
        dir={dir}
        value={value}
        placeholder={placeholder}
        aria-invalid={err ? true : undefined}
        aria-describedby={err ? id + "-err" : undefined}
        onChange={onChange}
        onBlur={onBlur}
      />
      {err && (
        <span className="ac-err" id={id + "-err"} role="alert">
          {err}
        </span>
      )}
      {hint && <span className="ac-hint">{hint}</span>}
    </div>
  );
}

function DocRow({ label, file, upload, onPick, onRemove }) {
  const { tr } = useLang();
  const busy = !!upload;
  const done = !!file && !busy;
  return (
    <li className="ac-doc">
      <span className={"ac-tile" + (done ? " ok" : "")}>
        <Svg d={done ? P.fileOk : P.file} />
      </span>
      <span className="ac-tx">
        <b>{label}</b>
        {busy ? (
          <span>
            {tr("جارٍ الرفع…", "Uploading…")} <span className="num">{upload.progress}%</span>
          </span>
        ) : done ? (
          <span title={file.file_name}>
            <bdi dir="ltr">{file.file_name}</bdi>
            {file.size != null && <> · {fileSize(file.size, tr)}</>}
          </span>
        ) : (
          <span>{tr("لم يُرفع بعد", "Not uploaded yet")}</span>
        )}
        {busy && (
          <span className="ac-bar" role="progressbar" aria-valuenow={upload.progress} aria-valuemin="0" aria-valuemax="100" aria-label={label}>
            <i style={{ width: upload.progress + "%" }} />
          </span>
        )}
      </span>
      {done ? (
        <button type="button" className="ac-icb" aria-label={tr("إزالة ", "Remove ") + file.file_name} onClick={onRemove}>
          <Svg d={P.trash} size={18} />
        </button>
      ) : (
        !busy && (
          <label className="ac-btn out sm ac-up">
            <input
              type="file"
              accept={ACCEPT}
              aria-label={label}
              onChange={(e) => {
                const f = e.target.files[0];
                if (f) onPick(f);
                e.target.value = "";
              }}
            />
            <Svg d={P.upload} size={16} />
            {tr("رفع", "Upload")}
          </label>
        )
      )}
    </li>
  );
}

function ReadOnly({ profile }) {
  const { tr, en } = useLang();
  const { data: siteData } = useQuery(["site-footer"], getSiteFooter, { staleTime: Infinity, retry: false });
  const contactEmail = siteData?.email || brand.email;
  const c = profile.company;
  const own = c.account_type === "personal";
  const files = filesByType(profile);
  const phone = c.mobile || profile.user.mobile || "";
  const rows = [
    [tr("نوع الحساب", "Account type"), own ? tr("ملكية شخصية", "Personally owned") : tr("حساب شركة", "Company account")],
    [tr("الاسم القانوني (إنجليزي)", "Legal name (English)"), c.legal_name && <bdi dir="ltr">{c.legal_name}</bdi>],
    [tr("الاسم القانوني (عربي)", "Legal name (Arabic)"), c.legal_name_ar && <bdi dir="rtl">{c.legal_name_ar}</bdi>],
    !own && [tr("الاسم التجاري", "Trade name"), c.trade_name],
    [tr("العنوان", "Address"), c.address],
    [tr("رقم التواصل للمستأجرين", "Contact number for tenants"), phone && <Ltr>{fullPhone(phone)}</Ltr>],
    ["IBAN", c.payout_iban && <Ltr>{ibanFmt(c.payout_iban)}</Ltr>],
  ].filter(Boolean);
  const subject = encodeURIComponent(tr("طلب تعديل بيانات الحساب", "Account details change request"));
  return (
    <section className="ac-sec ac-ro" aria-labelledby="ac-ro-h">
      <header>
        <div className="ac-grow">
          <h2 id="ac-ro-h">{tr("البيانات المرسلة", "Submitted details")}</h2>
        </div>
      </header>
      <div className="ac-body">
        <dl className="ac-dl">
          {rows.map(([k, v]) => (
            <React.Fragment key={k}>
              <dt>{k}</dt>
              <dd>{v || "—"}</dd>
            </React.Fragment>
          ))}
          <dt>{tr("المستندات", "Documents")}</dt>
          <dd className="ac-dl-docs">
            <ul className="ac-docs">
              {docsFor(profile).map((d) => {
                const f = files[d.type];
                const label = en ? d.en : d.ar;
                return (
                  <li key={d.type} className="ac-doc sm">
                    <span className={"ac-tile sm" + (f ? " ok" : "")}>
                      <Svg d={f ? P.fileOk : P.file} size={18} />
                    </span>
                    <span className="ac-tx">
                      <b>{label}</b>
                      <span>
                        {f ? (
                          <>
                            <bdi dir="ltr">{f.file_name}</bdi>
                            {f.size != null && <> · {fileSize(f.size, tr)}</>}
                          </>
                        ) : (
                          tr("لم يُرفع بعد", "Not uploaded yet")
                        )}
                      </span>
                    </span>
                    {f && f.url && (
                      <a className="ac-btn out sm" href={f.url} target="_blank" rel="noopener noreferrer" aria-label={tr("عرض ", "View ") + label}>
                        <Svg d={P.eye} size={16} />
                        {tr("عرض", "View")}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </dd>
        </dl>
        <div className="ac-mail">
          <Svg d={P.mail} />
          <div>
            <b>{tr("تحتاج إلى تغيير أي من هذه البيانات؟", "Need to change any of these details?")}</b>
            {tr("أرسل بريداً من بريدك المسجّل", "Send an email from your registered email")} <bdi dir="ltr" className="ac-em">{profile.user.email}</bdi> {tr("إلى", "to")}{" "}
            <a href={"mailto:" + contactEmail + "?subject=" + subject}>
              <bdi dir="ltr">{contactEmail}</bdi>
            </a>{" "}
            {tr("توضّح فيه التغييرات المطلوبة.", "describing the changes you need.")}
          </div>
        </div>
      </div>
    </section>
  );
}

function Locked({ profile, state }) {
  const { tr } = useLang();
  const navigate = useNavigate();
  const st = buildSteps(toForm(profile), docsFor(profile), filesByType(profile), tr);
  if (state === "sent")
    return (
      <section className="ac-sec ac-done">
        <span className="ac-done-ic">
          <Svg d={P.hourglass} size={30} />
        </span>
        <h2>{tr("تم إرسال طلب التفعيل", "Activation request submitted")}</h2>
        <p>
          {tr(
            "سيتواصل معك فريق وربة خلال يوم عمل واحد لإكمال التفعيل. سنرسل لك تنبيهاً عند تفعيل الحساب.",
            "The Warba team will contact you within one working day to complete activation. We'll notify you when your account is active."
          )}
        </p>
        <ul className="ac-steps">
          {st.map((s) => (
            <li key={s.k} className="ok">
              <span className="ck">
                <Svg d={P.check} size={12} sw={3.5} />
              </span>
              <span className="ac-grow">{s.t}</span>
            </li>
          ))}
          <li>
            <span className="ck" />
            <span className="ac-grow">{tr("مراجعة وربة", "Warba review")}</span>
            <span className="ac-st todo">{tr("قيد المراجعة", "Under review")}</span>
          </li>
        </ul>
        <button type="button" className="ac-btn pri" onClick={() => navigate("/")}>
          {tr("الذهاب إلى لوحة التحكم", "Go to dashboard")}
        </button>
      </section>
    );
  return (
    <div className="ac-locked">
      {state === "active" ? (
        <section className="ac-active" role="status">
          <span className="ic">
            <Svg d={P.check} size={22} sw={2.5} />
          </span>
          <div>
            <b>{tr("تم تفعيل حسابك", "Your account is activated")}</b>
            <span>{tr("يمكنك الآن إصدار العقود والفواتير وتحصيل الإيجارات حسب باقتك.", "You can now issue contracts and invoices and collect rent on your plan.")}</span>
          </div>
        </section>
      ) : (
        <div className="ac-viewnote" role="note">
          <Svg d={P.info} size={18} />
          {tr("يمكن لمدير الحساب فقط تعديل بيانات التفعيل.", "Only the account manager can change activation details.")}
        </div>
      )}
      <ReadOnly profile={profile} />
    </div>
  );
}

function Form({ profile }) {
  const { tr, en } = useLang();
  const qc = useQueryClient();
  const [f, setF] = useState(() => toForm(profile));
  const saved = useRef(toForm(profile));
  const [err, setErrS] = useState({});
  const [uploads, setUploads] = useState({});
  const [busy, setBusy] = useState(false);
  const setErr = (k, v) => setErrS((o) => ({ ...o, [k]: v }));
  const set = (p) => setF((o) => ({ ...o, ...p }));

  const docs = docsFor(profile);
  const files = filesByType(profile);
  const st = buildSteps(f, docs, files, tr);
  const pct = percent(st);
  const ready = pct === 100;
  const own = f.type === "personal";

  // Autosave: what changed and is valid goes to the API shortly after typing.
  const save = useCallback(
    async (form) => {
      const bad = { tphone: form.tphone && phoneError(form.tphone, form.tcc, tr) };
      const patch = patchFor(form, saved.current, bad);
      if (!Object.keys(patch).length) return true;
      try {
        const data = await updateProfile(patch);
        const next = { ...saved.current };
        Object.keys(patch).forEach((k) => {
          if (k === "account_type") next.type = form.type;
          else if (k === "company_mobile") Object.assign(next, { tcc: form.tcc, tphone: form.tphone });
          else next[FIELD_OF[k]] = form[FIELD_OF[k]];
        });
        saved.current = next;
        qc.setQueryData(KEY, data);
        return true;
      } catch (e) {
        const body = e?.response?.data || {};
        if (body.code === "activation_submitted") {
          qc.invalidateQueries(KEY);
          return false;
        }
        const fields = Object.entries(body).filter(([k]) => FIELD_OF[k]);
        if (fields.length) fields.forEach(([k, v]) => setErr(FIELD_OF[k], [].concat(v).join(" ")));
        else notify.error(tr(body.error_ar || "تعذّر حفظ التغييرات", body.error || "Couldn't save your changes"));
        return false;
      }
    },
    [qc, tr]
  );
  const latest = useRef(f);
  latest.current = f;
  useEffect(() => {
    const t = setTimeout(() => save(latest.current), 700);
    return () => clearTimeout(t);
  }, [f, save]);
  useEffect(() => () => void save(latest.current), []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (type) => async (file) => {
    const problem = fileProblem(file, tr);
    if (problem) return setErr("docs", problem);
    setErr("docs", "");
    setUploads((u) => ({ ...u, [type]: { progress: 0 } }));
    try {
      await uploadProfileDocument({
        documentType: type,
        file,
        onProgress: (p) => setUploads((u) => ({ ...u, [type]: { progress: p } })),
      });
      await qc.invalidateQueries(KEY);
    } catch (e) {
      const body = e?.response?.data || {};
      setErr("docs", [].concat(body.file || body.error || tr("تعذّر رفع الملف", "Couldn't upload the file")).join(" "));
    } finally {
      setUploads((u) => {
        const n = { ...u };
        delete n[type];
        return n;
      });
    }
  };
  const remove = async (doc) => {
    try {
      await deleteProfileDocument(doc.id);
      await qc.invalidateQueries(KEY);
    } catch (e) {
      const body = e?.response?.data || {};
      notify.error(tr(body.error_ar || "تعذّر حذف الملف", body.error || "Couldn't remove the file"));
    }
  };

  // The design disables the button until every step is done; it stays
  // enabled here so a click points at what's missing (errors + scroll).
  const submit = async () => {
    if (!ready) {
      const first = st.find((s) => s.v < 1 && s.k !== "phone");
      setErrS(submitErrors(f, st, tr));
      if (first) scrollToSection(first.k);
      return;
    }
    setBusy(true);
    try {
      if (!(await save(f))) return;
      const data = await submitActivation();
      qc.setQueryData(KEY, data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      const body = e?.response?.data || {};
      notify.error(tr(body.error_ar || "تعذّر إرسال الطلب", body.error || "Couldn't submit the request"));
      qc.invalidateQueries(KEY);
    } finally {
      setBusy(false);
    }
  };

  const reg = profile.user.mobile || "";
  const submitBtn = (cls) => (
    <button type="button" className={"ac-btn pri " + cls} disabled={busy} aria-busy={busy || undefined} onClick={submit}>
      {busy && <Spinner size={18} color="currentColor" />}
      {tr("إرسال طلب التفعيل", "Submit for activation")}
    </button>
  );
  const choice = (type, title, desc) => (
    <button type="button" role="radio" className="ac-choice" aria-checked={f.type === type} onClick={() => set({ type })}>
      <span className="rd" />
      <span className="ac-tx">
        <b>{title}</b>
        <span>{desc}</span>
      </span>
    </button>
  );
  const docsPartial = st[4].v > 0 && st[4].v < 1 ? st[4].sub : null;

  return (
    <div className="ac-grid">
      <div className="ac-form">
        <Section n="1" id="ac-type" title={tr("نوع الحساب", "Account type")} done>
          <div className="ac-g2 keep" role="radiogroup" aria-labelledby="ac-type-h">
            {choice(
              "company",
              tr("حساب شركة", "Company account"),
              tr("العقارات مملوكة لشركة، أو لديك رخصة تجارية لإدارة العقارات", "Properties are owned by a company, or you hold a commercial license to manage properties")
            )}
            {choice("personal", tr("ملكية شخصية", "Personally owned"), tr("العقارات مملوكة لك شخصياً", "The properties are owned by you personally"))}
          </div>
        </Section>

        <Section n="2" id="ac-legal" title={tr("الاسم القانوني", "Legal name")} desc={tr("يُستخدم في العقود والفواتير الصادرة للمستأجرين.", "Used on contracts and invoices issued to tenants.")} done={st[1].v === 1}>
          <div className="ac-g2">
            <TextField
              id="ac-legal-en"
              label={own ? tr("الاسم الكامل كما في البطاقة المدنية (إنجليزي)", "Full name as on your civil ID (English)") : tr("الاسم القانوني للشركة (إنجليزي)", "Company legal name (English)")}
              err={err.legal}
              hint={tr("بالأحرف الإنجليزية. يُرسل أيضاً إلى بوابة الدفع.", "In English letters. It's also sent to the payment gateway.")}
              dir="ltr"
              value={f.legal}
              onChange={(e) => {
                set({ legal: e.target.value });
                if (err.legal) setErr("legal", "");
              }}
              onBlur={() => f.legal.trim() && !englishOk(f.legal) && setErr("legal", tr("اكتب الاسم بالأحرف الإنجليزية", "Use English letters"))}
            />
            <TextField
              id="ac-legal-ar"
              label={own ? tr("الاسم الكامل كما في البطاقة المدنية (عربي)", "Full name as on your civil ID (Arabic)") : tr("الاسم القانوني للشركة (عربي)", "Company legal name (Arabic)")}
              err={err.legalAr}
              dir="rtl"
              value={f.legalAr}
              onChange={(e) => {
                set({ legalAr: e.target.value });
                if (err.legalAr) setErr("legalAr", "");
              }}
            />
          </div>
        </Section>

        <Section n="3" id="ac-details" title={st[2].t} done={st[2].v === 1}>
          {/* TODO(mullak): the design asks for the trade name in English and in
              Arabic; the backend has one trade_name field, so one input. */}
          {!own && (
            <TextField
              id="ac-biz"
              label={tr("الاسم التجاري", "Trade name")}
              err={err.biz}
              value={f.biz}
              onChange={(e) => {
                set({ biz: e.target.value });
                if (err.biz) setErr("biz", "");
              }}
            />
          )}
          <TextField
            id="ac-addr"
            label={tr("العنوان", "Address")}
            err={err.addr}
            placeholder={tr("المنطقة، القطعة، الشارع", "Area, block, street")}
            value={f.addr}
            onChange={(e) => {
              set({ addr: e.target.value });
              if (err.addr) setErr("addr", "");
            }}
          />
          <div className="ac-phone">
            <PhoneField
              id="ac-tphone"
              label={tr("رقم التواصل للمستأجرين (اختياري)", "Contact number for tenants (optional)")}
              hint={
                reg && (
                  <span>
                    {tr("إذا تُرك فارغاً، نستخدم رقم التسجيل", "If left empty, we'll use your registration number")} <Ltr>{fullPhone(reg)}</Ltr>
                  </span>
                )
              }
              value={f.tphone}
              cc={f.tcc}
              onCc={(v) => set({ tcc: v })}
              err={err.tphone}
              onChange={(v) => {
                set({ tphone: v });
                if (err.tphone) setErr("tphone", "");
              }}
              onBlur={() => setErr("tphone", f.tphone ? phoneError(f.tphone, f.tcc ?? "+965", tr) : "")}
            />
          </div>
        </Section>

        <Section n="4" id="ac-bank" title={tr("الحساب البنكي", "Bank account")} desc={tr("تُودع المبالغ المحصّلة في هذا الحساب في يوم العمل التالي", "Collected amounts are deposited to this account the next working day")} done={st[3].v === 1}>
          <TextField
            id="ac-iban"
            label="IBAN"
            className="ac-iban"
            err={err.iban}
            hint={tr("يجب أن يكون الحساب باسم ", "The account must be in the name of ") + ((en ? f.legal : f.legalAr || f.legal).trim() || "—")}
            dir="ltr"
            placeholder="KW00 XXXX 0000 0000 0000 0000 0000 00"
            value={ibanFmt(f.iban)}
            onChange={(e) => {
              set({ iban: ibanClean(e.target.value) });
              if (err.iban) setErr("iban", "");
            }}
            onBlur={() => f.iban && setErr("iban", ibanOk(f.iban) ? "" : tr("رقم الآيبان الكويتي من 30 خانة ويبدأ بـ KW", "A Kuwaiti IBAN is 30 characters and starts with KW"))}
          />
        </Section>

        <Section
          n="5"
          id="ac-docs"
          title={tr("المستندات", "Documents")}
          desc={tr("PDF أو صورة، بحد أقصى 3 ميغابايت لكل ملف.", "PDF or image, up to 3 MB each.")}
          done={st[4].v === 1}
          partial={docsPartial}
          bodyClass="ac-body-docs"
        >
          <ul className="ac-docs">
            {docs.map((d) => (
              <DocRow
                key={d.type}
                label={en ? d.en : d.ar}
                file={files[d.type]}
                upload={uploads[d.type]}
                onPick={pick(d.type)}
                onRemove={() => remove(files[d.type])}
              />
            ))}
          </ul>
          {err.docs && (
            <span className="ac-err" role="alert">
              {err.docs}
            </span>
          )}
        </Section>

        <div className="ac-submit-m">{submitBtn("lg")}</div>
      </div>

      <aside className="ac-side">
        <div className="ac-prog">
          <Ring pct={pct} ready={ready} />
          <div>
            <b>{ready ? tr("جاهز للإرسال", "Ready to submit") : tr("نسبة الإكمال", "Completion")}</b>
            <span>{ready ? tr("راجع بياناتك ثم أرسل الطلب.", "Review your details, then submit.") : tr("أكمل الخطوات المتبقية لإرسال الطلب.", "Complete the remaining steps to submit.")}</span>
          </div>
        </div>
        <ul className="ac-steps">
          {st.map((s) => (
            <li key={s.k} className={s.v >= 1 ? "ok" : ""}>
              <span className="ck">{s.v >= 1 && <Svg d={P.check} size={12} sw={3.5} />}</span>
              {s.k === "phone" ? (
                <span className="ac-grow">{s.t}</span>
              ) : (
                <a
                  className="ac-grow"
                  href={"#ac-" + s.k}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(s.k);
                  }}
                >
                  {s.t}
                </a>
              )}
              {s.k === "docs" && <span className="num ac-count">{s.sub}</span>}
            </li>
          ))}
        </ul>
        {submitBtn("ac-submit")}
        <p className="ac-note">{tr("بعد الإرسال، سيتواصل معك أحد أعضاء فريقنا لتفعيل الحساب.", "After you submit, one of our team will contact you to activate the account.")}</p>
      </aside>
    </div>
  );
}

// The Settings page shows this as its Account activation tab (`embed`): no
// back link, title or page wrapper (the design's embed mode).
export function ActivationView({ embed = false }) {
  const { tr, en, dir, lang } = useLang();
  const { data: profile, isLoading, error } = useQuery(KEY, getProfile, { retry: false });
  useEffect(() => {
    if (!embed) document.title = tr("تفعيل الحساب · وربة", "Account activation · Warba");
  }, [tr, embed]);
  const state = useMemo(() => (profile && profile.company ? pageState(profile) : null), [profile]);

  let body;
  if (isLoading)
    body = (
      <div className="ac-loading" role="status" aria-label={tr("جارٍ التحميل", "Loading")}>
        <Spinner size={32} />
      </div>
    );
  else if (error || !profile?.company)
    body = (
      <div className="ac-sec ac-empty" role="alert">
        {error ? tr("تعذّر تحميل بيانات الحساب. حاول مرة أخرى لاحقاً.", "Couldn't load your account details. Please try again later.") : tr("تفعيل الحساب متاح لحسابات الملاك والشركات فقط.", "Account activation is for owner and company accounts only.")}
      </div>
    );
  else body = state === "form" ? <Form profile={profile} /> : <Locked profile={profile} state={state} />;

  if (embed) return <div className="ac-embed">{body}</div>;
  return (
    <div className="au-root acp" dir={dir} lang={lang}>
      <main className="ac-main">
        <Link className="ac-back" to="/">
          <Svg d={en ? P.back : P.fwd} size={16} />
          {tr("لوحة التحكم", "Dashboard")}
        </Link>
        <div className="ac-hd">
          <h1>{tr("تفعيل الحساب", "Account activation")}</h1>
          {state === "form" && (
            <p>{tr("أكمل البيانات التالية لتتمكن وربة من مراجعة حسابك وتفعيله. تُحفظ التغييرات تلقائياً.", "Complete the details below so Warba can review and activate your account. Changes are saved automatically.")}</p>
          )}
        </div>
        {body}
      </main>
    </div>
  );
}

export default function ActivationPage() {
  const outer = useLang();
  if (outer) return <ActivationView />;
  return (
    <LangProvider>
      <ActivationView />
    </LangProvider>
  );
}
