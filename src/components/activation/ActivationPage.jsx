// Account activation (Claude Design act/app.jsx, standalone mode). The manager
// picks the account type, enters the legal names, address and IBAN, uploads
// the documents and submits. Changes save as they type; submitting locks the
// details and emails Warba staff (backend rentals/company_onboarding.py).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import "../../assets/warba/tokens.css";
import "../auth/flow/auth.css";
import "./activation.css";
import { LangProvider, useLang } from "../auth/flow/lang";
import { Button, Icon, Input, ProgressBar, Spinner } from "../auth/flow/ds";
import { Choice, Err, Field, fmtPhone, PhoneField, phoneError, XIcon } from "../auth/flow/parts";
import { notify } from "../../utils/toast/notify";
import { deleteProfileDocument, getProfile, submitActivation, updateProfile, uploadProfileDocument } from "../../utils/api/profile";
import {
  ACCEPT, docsFor, englishOk, fileProblem, filesByType, fileSize, ibanClean, ibanFmt, ibanOk, pageState, patchFor,
  percent, steps as buildSteps, submitErrors, toForm,
} from "./model";

const KEY = ["profile"];
const Ltr = ({ children }) => (
  <span dir="ltr" className="num" style={{ unicodeBidi: "isolate", whiteSpace: "nowrap" }}>
    {children}
  </span>
);
const FIELD_OF = { legal_name: "legal", legal_name_ar: "legalAr", trade_name: "biz", address: "addr", company_mobile: "tphone", payout_iban: "iban" };

function scrollToSection(k) {
  const el = document.getElementById("ac-" + k);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
}

function Ring({ pct, size = 88 }) {
  return (
    <span className="ac-ring" style={{ width: size, height: size, background: `conic-gradient(var(--camel) ${pct * 3.6}deg, var(--border-hairline) 0)` }}>
      <span>
        <Ltr>{pct}%</Ltr>
      </span>
    </span>
  );
}

function Section({ n, id, title, desc, done, partial, children }) {
  const { tr } = useLang();
  return (
    <section className="ac-sec" id={id} aria-labelledby={id + "-h"}>
      <header>
        <span className={"ac-n" + (done ? " ok" : "")}>{done ? <XIcon name="check" size={14} /> : <Ltr>{n}</Ltr>}</span>
        <div>
          <h2 id={id + "-h"}>{title}</h2>
          {desc && <p>{desc}</p>}
        </div>
        <span className={"ac-st" + (done ? " ok" : partial ? " part" : "")}>{done ? tr("مكتمل", "Complete") : partial || tr("غير مكتمل", "Incomplete")}</span>
      </header>
      <div className="ac-body">{children}</div>
    </section>
  );
}

function DocRow({ label, file, upload, onPick, onRemove }) {
  const { tr } = useLang();
  const busy = !!upload;
  const done = !!file && !busy;
  return (
    <li className={"au-doc" + (done ? " ok" : "")}>
      <span className="ic">{done ? <XIcon name="checkCircle" size={18} /> : <Icon name="DocumentText" size={18} />}</span>
      <span className="tx">
        <b>{label}</b>
        {busy ? (
          <span>
            {tr("جارٍ الرفع…", "Uploading…")} <span className="num">{upload.progress}%</span>
          </span>
        ) : (
          file && (
            <span title={file.file_name}>
              <bdi dir="ltr">{file.file_name}</bdi>
              {file.size != null && <> · {fileSize(file.size, tr)}</>}
            </span>
          )
        )}
      </span>
      {done ? (
        <button type="button" className="au-doc-x" aria-label={tr("إزالة ", "Remove ") + file.file_name} onClick={onRemove}>
          <Icon name="Close" size={16} />
        </button>
      ) : (
        !busy && (
          <label className="au-doc-up">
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
            <Icon name="CloudUpload" size={16} />
            {tr("رفع", "Upload")}
          </label>
        )
      )}
      {busy && (
        <span className="bar">
          <ProgressBar value={upload.progress} height={3} />
        </span>
      )}
    </li>
  );
}

function ReadOnly({ profile, note }) {
  const { tr, en } = useLang();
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
    [tr("رقم التواصل مع المستأجرين", "Contact number for tenants"), phone && <Ltr>{phone.startsWith("+") ? phone : "+965 " + fmtPhone(phone)}</Ltr>],
    [tr("رقم IBAN", "IBAN"), c.payout_iban && <Ltr>{ibanFmt(c.payout_iban)}</Ltr>],
  ].filter(Boolean);
  const subject = encodeURIComponent(tr("طلب تعديل بيانات الحساب", "Account details change request"));
  return (
    <section className="ac-sec ac-ro" aria-labelledby="ac-ro-h">
      <header>
        <span className="ac-n">
          <XIcon name="lock" size={15} />
        </span>
        <div>
          <h2 id="ac-ro-h">{tr("البيانات المرسلة", "Submitted details")}</h2>
          <p>{note || tr("لا يمكن تعديل البيانات بعد الإرسال.", "Details can't be edited after submission.")}</p>
        </div>
      </header>
      <div className="ac-body">
        <dl className="ac-dl">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v || "—"}</dd>
            </div>
          ))}
        </dl>
        <div className="ac-ro-docs">
          <span className="au-lbl">{tr("المستندات", "Documents")}</span>
          <ul className="au-docs">
            {docsFor(profile).map((d) => {
              const f = files[d.type];
              const label = en ? d.en : d.ar;
              return (
                <li key={d.type} className={"au-doc" + (f ? " ok" : "")}>
                  <span className="ic">{f ? <XIcon name="checkCircle" size={18} /> : <Icon name="DocumentText" size={18} />}</span>
                  <span className="tx">
                    <b>{label}</b>
                    {f && (
                      <span>
                        <bdi dir="ltr">{f.file_name}</bdi>
                        {f.size != null && <> · {fileSize(f.size, tr)}</>}
                      </span>
                    )}
                  </span>
                  {f && f.url && (
                    <a className="au-doc-up" href={f.url} target="_blank" rel="noopener noreferrer">
                      <Icon name="Eye" size={16} />
                      {tr("عرض", "View")}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="ac-mail">
          <span className="ic">
            <XIcon name="mail" size={20} />
          </span>
          <div>
            <b>{tr("هل تريد تعديل أي من هذه البيانات؟", "Need to change any of these details?")}</b>
            <span>
              {tr("أرسل بريداً إلكترونياً من بريدك المسجّل", "Send an email from your registered email")} <bdi dir="ltr">{profile.user.email}</bdi> {tr("إلى", "to")}{" "}
              <a href={"mailto:info@wuc.com.kw?subject=" + subject}>
                <bdi dir="ltr">info@wuc.com.kw</bdi>
              </a>{" "}
              {tr("مع توضيح التعديلات المطلوبة.", "describing the changes you need.")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Locked({ profile, state }) {
  const { tr } = useLang();
  const navigate = useNavigate();
  const active = state === "active";
  const st = buildSteps(toForm(profile), docsFor(profile), filesByType(profile), tr);
  return (
    <div className="ac-locked">
      {active ? (
        <section className="ac-active" role="status">
          <span className="ic">
            <XIcon name="check" size={22} />
          </span>
          <div>
            <b>{tr("تم تفعيل حسابك", "Your account is activated")}</b>
            <span>{tr("يمكنك الآن إصدار العقود والفواتير وتحصيل الإيجارات عبر باقتك.", "You can now issue contracts and invoices and collect rent on your plan.")}</span>
          </div>
          <span className="ac-st ok">{tr("مفعّل", "Active")}</span>
        </section>
      ) : state === "sent" ? (
        <section className="ac-done">
          <span className="ic">
            <XIcon name="hourglass" size={30} />
          </span>
          <h2>{tr("تم إرسال طلب التفعيل", "Activation request submitted")}</h2>
          <p>
            {tr(
              "سيتواصل معك أحد موظفينا خلال يوم عمل لمراجعة بياناتك وتفعيل حسابك. يمكنك متابعة استخدام الحساب التجريبي حتى ذلك الحين.",
              "One of our team will contact you within one working day to review your details and activate your account. You can keep using the demo account until then."
            )}
          </p>
          <ul className="ac-list">
            {st.map((s) => (
              <li key={s.k} className="ok">
                <span className="mk">
                  <XIcon name="check" size={12} />
                </span>
                {s.t}
              </li>
            ))}
            <li className="wait">
              <span className="mk">
                <XIcon name="time" size={14} />
              </span>
              {tr("مراجعة وربة", "Warba review")}
              <span className="ac-st part">{tr("قيد المراجعة", "Under review")}</span>
            </li>
          </ul>
          <div className="ac-done-acts">
            <Button size="lg" onClick={() => navigate("/")}>
              {tr("الذهاب إلى لوحة التحكم", "Go to dashboard")}
            </Button>
          </div>
        </section>
      ) : null}
      <ReadOnly
        profile={profile}
        note={state === "view" ? tr("يكمل المدير العام بيانات التفعيل ويرسلها.", "The general manager completes and submits the activation details.") : null}
      />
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
  const SubmitBtn = ({ cls }) => (
    <div className={cls}>
      <Button size="lg" block loading={busy} onClick={submit}>
        {tr("إرسال طلب التفعيل", "Submit for activation")}
      </Button>
    </div>
  );

  return (
    <div className="ac-grid">
      <aside className="ac-side">
        <div className="ac-prog">
          <Ring pct={pct} />
          <div>
            <b>{ready ? tr("جاهز للإرسال", "Ready to submit") : tr("نسبة الاكتمال", "Completion")}</b>
            <span>{ready ? tr("راجع البيانات ثم أرسل الطلب.", "Review your details, then submit.") : tr("أكمل الخطوات المتبقية لإرسال الطلب.", "Complete the remaining steps to submit.")}</span>
          </div>
        </div>
        <ul className="ac-list">
          {st.map((s) => (
            <li key={s.k} className={s.v >= 1 ? "ok" : ""}>
              <span className="mk">{s.v >= 1 && <XIcon name="check" size={12} />}</span>
              {s.k === "phone" ? (
                s.t
              ) : (
                <a
                  href={"#ac-" + s.k}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(s.k);
                  }}
                >
                  {s.t}
                </a>
              )}
              {s.k === "docs" && <span className="sub">{s.sub}</span>}
            </li>
          ))}
        </ul>
        <SubmitBtn cls="ac-submit" />
        <p className="ac-note">{tr("بعد الإرسال سيتواصل معك أحد موظفينا لتفعيل الحساب.", "After you submit, one of our team will contact you to activate the account.")}</p>
      </aside>

      <div className="ac-form">
        <Section n="1" id="ac-type" title={tr("نوع الحساب", "Account type")} done>
          <div className="au-grid2" role="radiogroup" aria-label={tr("نوع الحساب", "Account type")}>
            <Choice
              on={!own}
              onClick={() => set({ type: "company" })}
              icon={<Icon name="Business" size={22} />}
              title={tr("حساب شركة", "Company account")}
              desc={tr("العقارات مملوكة لشركة أو لديك ترخيص تجاري لإدارة العقارات", "Properties are owned by a company, or you hold a commercial license to manage properties")}
            />
            <Choice
              on={own}
              onClick={() => set({ type: "personal" })}
              icon={<XIcon name="owner" size={22} />}
              title={tr("ملكية شخصية", "Personally owned")}
              desc={tr("العقارات مملوكة لك شخصياً", "The properties are owned by you personally")}
            />
          </div>
        </Section>

        <Section n="2" id="ac-legal" title={tr("الاسم القانوني", "Legal name")} desc={tr("سيُستخدم في العقود والفواتير الصادرة للمستأجرين.", "Used on contracts and invoices issued to tenants.")} done={st[1].v === 1}>
          <div className="ac-g2">
            <Field
              id="ac-legal-en"
              label={own ? tr("الاسم الكامل كما في البطاقة المدنية (إنجليزي)", "Full name as on your civil ID (English)") : tr("الاسم كما في الرخصة التجارية (إنجليزي)", "Name as on the commercial license (English)")}
              err={err.legal}
              hint={tr("بالأحرف الإنجليزية، ويُرسل إلى ماي فاتورة.", "In English letters. It's also sent to MyFatoorah.")}
            >
              <Input
                id="ac-legal-en"
                size="lg"
                dir="ltr"
                error={!!err.legal}
                value={f.legal}
                onChange={(e) => {
                  set({ legal: e.target.value });
                  if (err.legal) setErr("legal", "");
                }}
                onBlur={() => f.legal.trim() && !englishOk(f.legal) && setErr("legal", tr("اكتب الاسم بالأحرف الإنجليزية", "Use English letters"))}
              />
            </Field>
            <Field
              id="ac-legal-ar"
              label={own ? tr("الاسم الكامل كما في البطاقة المدنية (عربي)", "Full name as on your civil ID (Arabic)") : tr("الاسم كما في الرخصة التجارية (عربي)", "Name as on the commercial license (Arabic)")}
              err={err.legalAr}
            >
              <Input
                id="ac-legal-ar"
                size="lg"
                dir="rtl"
                error={!!err.legalAr}
                value={f.legalAr}
                onChange={(e) => {
                  set({ legalAr: e.target.value });
                  if (err.legalAr) setErr("legalAr", "");
                }}
              />
            </Field>
          </div>
        </Section>

        <Section n="3" id="ac-details" title={st[2].t} done={st[2].v === 1}>
          {!own && (
            <Field id="ac-biz" label={tr("الاسم التجاري", "Trade name")} err={err.biz}>
              <Input
                id="ac-biz"
                size="lg"
                error={!!err.biz}
                value={f.biz}
                onChange={(e) => {
                  set({ biz: e.target.value });
                  if (err.biz) setErr("biz", "");
                }}
              />
            </Field>
          )}
          <Field id="ac-addr" label={tr("العنوان", "Address")} err={err.addr}>
            <Input
              id="ac-addr"
              size="lg"
              error={!!err.addr}
              placeholder={tr("المنطقة، القطعة، الشارع", "Area, block, street")}
              value={f.addr}
              onChange={(e) => {
                set({ addr: e.target.value });
                if (err.addr) setErr("addr", "");
              }}
            />
          </Field>
          <PhoneField
            id="ac-tphone"
            label={tr("رقم التواصل مع المستأجرين (اختياري)", "Contact number for tenants (optional)")}
            hint={
              reg && (
                <span>
                  {tr("إذا تركته فارغاً، سنستخدم رقم التسجيل", "If left empty, we'll use your registration number")} <Ltr>{reg.startsWith("+") ? reg : "+965 " + fmtPhone(reg)}</Ltr>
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
        </Section>

        <Section n="4" id="ac-bank" title={tr("الحساب البنكي", "Bank account")} desc={tr("نودع المبالغ المحصّلة في هذا الحساب في يوم العمل التالي.", "Collected amounts are deposited to this account the next working day.")} done={st[3].v === 1}>
          <Field
            id="ac-iban"
            label={tr("رقم IBAN", "IBAN")}
            err={err.iban}
            hint={en ? "The account must be in the name of " + (f.legal.trim() || "the legal name") + "." : "يجب أن يكون الحساب باسم " + (f.legalAr.trim() || "الاسم القانوني") + "."}
            ltr
          >
            <Input
              id="ac-iban"
              size="lg"
              error={!!err.iban}
              dir="ltr"
              placeholder="KW00 XXXX 0000 0000 0000 0000 0000 00"
              value={ibanFmt(f.iban)}
              onChange={(e) => {
                set({ iban: ibanClean(e.target.value) });
                if (err.iban) setErr("iban", "");
              }}
              onBlur={() => f.iban && setErr("iban", ibanOk(f.iban) ? "" : tr("رقم IBAN الكويتي يتكوّن من 30 خانة ويبدأ بـ KW", "A Kuwaiti IBAN is 30 characters and starts with KW"))}
              style={{ fontVariantNumeric: "tabular-nums", letterSpacing: ".02em" }}
            />
          </Field>
        </Section>

        <Section
          n="5"
          id="ac-docs"
          title={tr("المستندات", "Documents")}
          desc={tr("PDF أو صورة، بحد أقصى 3 ميجابايت لكل ملف.", "PDF or image, up to 3 MB each.")}
          done={st[4].v === 1}
          partial={st[4].v > 0 && st[4].v < 1 ? st[4].sub : null}
        >
          <ul className="au-docs">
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
          {err.docs && <Err>{err.docs}</Err>}
        </Section>

        <SubmitBtn cls="ac-submit ac-submit-m" />
      </div>
    </div>
  );
}

// The Settings page shows this as its Account activation tab (`embed`):
// no back link, title or page wrapper (design act/app.jsx embed mode).
export function ActivationView({ embed = false }) {
  const { tr, en, dir, lang } = useLang();
  const { data: profile, isLoading, error } = useQuery(KEY, getProfile, { retry: false });
  useEffect(() => {
    if (!embed) document.title = tr("تفعيل الحساب · وربة المتحدة العقارية", "Account activation · Warba United Co.");
  }, [tr, embed]);
  const state = useMemo(() => (profile && profile.company ? pageState(profile) : null), [profile]);

  let body;
  if (isLoading) body = <div className="ac-loading"><Spinner size={32} /></div>;
  else if (error || !profile?.company)
    body = (
      <div className="ac-sec ac-empty" role="alert">
        {error ? tr("تعذّر تحميل بيانات الحساب. حاول مرة أخرى لاحقاً.", "Couldn't load your account details. Please try again later.") : tr("تفعيل الحساب متاح لحسابات الملاك والشركات فقط.", "Account activation is for owner and company accounts only.")}
      </div>
    );
  else body = state === "form" ? <Form profile={profile} /> : <Locked profile={profile} state={state} />;

  const intro = state && (
            <p>
              {state === "active"
                ? tr("حسابك مفعّل. بياناتك أدناه للاطلاع فقط.", "Your account is active. Your details below are view-only.")
                : state === "sent"
                ? tr("استلمنا طلبك وهو الآن قيد المراجعة.", "We received your request and it is now under review.")
                : state === "view"
                ? tr("يكمل المدير العام بيانات التفعيل ويرسلها لتراجعها وربة.", "The general manager completes and submits these details for Warba to review.")
                : tr("أكمل البيانات التالية لتراجعها وربة وتفعّل حسابك. تُحفظ التغييرات تلقائياً.", "Complete the details below so Warba can review and activate your account. Changes are saved automatically.")}
            </p>
  );
  if (embed)
    return (
      <div className="ac-embed">
        {intro && <div className="ac-hd">{intro}</div>}
        {body}
      </div>
    );
  return (
    <div className="au-root acp" dir={dir} lang={lang}>
      <main className="ac-main">
        <Link className="ac-back" to="/">
          <Icon name={en ? "ChevronBack" : "ChevronForward"} size={16} />
          {tr("لوحة التحكم", "Dashboard")}
        </Link>
        <div className="ac-hd">
          <h1>{tr("تفعيل الحساب", "Account activation")}</h1>
          {intro}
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
