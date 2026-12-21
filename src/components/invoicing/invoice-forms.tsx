"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  FilePlus2,
  FileText,
  Loader2,
  Receipt,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  ALLOWED_RECEIPT_MIME,
  FUEL_VALUES,
  MAX_RECEIPT_FILES,
  MAX_TOTAL_BYTES,
  existingCustomerSchema,
  formatBytes,
  newCustomerSchema,
  validateReceiptFiles,
  type ExistingCustomerValues,
  type FuelType,
  type NewCustomerValues,
} from "@/lib/forms/schema";
import {
  clearSavedInvoiceDetails,
  loadSavedInvoiceDetails,
  saveInvoiceDetails,
  type SavedInvoiceDetails,
} from "@/lib/storage/device-autofill";

type Lang = "it" | "en";
type Tab = "nuovo" | "esistente";

/** randomUUID richiede un contesto sicuro: fallback per ambienti http. */
function newId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `file-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

interface UploadFile {
  id: string;
  name: string;
  size: number;
  type: string;
  blob: Blob;
  previewUrl?: string;
  kind: "image" | "pdf";
}

interface SubmitStatus {
  state: "idle" | "submitting" | "success" | "error";
  error?: string;
  simulated?: boolean;
}

const LABELS = {
  it: {
    required: "I campi contrassegnati con * sono obbligatori.",
    progress: "Compilazione",
    addVehicle: "Aggiungi un altro veicolo",
    remove: "Rimuovi",
    fuel: { diesel: "Gasolio", petrol: "Benzina" } as Record<FuelType, string>,
    selectFuel: "Alimentazione",
    plate: "Targa",
    chooseFile: "Scegli i file",
    receiptRequired: "Allega almeno uno scontrino.",
    sending: "Invio in corso…",
    successNotice:
      "Modalità anteprima: RESEND_API_KEY non configurata. Nessuna email è stata inviata, ma la validazione e la preparazione degli allegati sono riuscite.",
    rateLimited: "Troppe richieste da questo dispositivo. Riprova tra qualche minuto.",
    privacyConsent: "Ho letto e accetto l'",
    progressLabel: "Avanzamento compilazione modulo",
    backHome: "Torna alla home",
  },
  en: {
    required: "Fields marked with * are required.",
    progress: "Completion",
    addVehicle: "Add another vehicle",
    remove: "Remove",
    fuel: { diesel: "Diesel", petrol: "Petrol" } as Record<FuelType, string>,
    selectFuel: "Fuel type",
    plate: "License plate",
    chooseFile: "Choose files",
    receiptRequired: "Attach at least one receipt.",
    sending: "Sending…",
    successNotice:
      "Preview mode: RESEND_API_KEY is not configured. No email was sent, but validation and attachment preparation succeeded.",
    rateLimited: "Too many requests from this device. Try again in a few minutes.",
    privacyConsent: "I have read and accept the ",
    progressLabel: "Form completion progress",
    backHome: "Back to home",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Compressione immagini (solo canvas, max 1600px, qualità 0.78)              */
/* -------------------------------------------------------------------------- */

async function compressImage(file: File): Promise<{ blob: Blob; url: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("image load failed"));
      image.src = objectUrl;
    });

    const maxSize = 1600;
    const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas not available");
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("toBlob failed"))),
        "image/jpeg",
        0.78,
      );
    });

    URL.revokeObjectURL(objectUrl);
    return { blob, url: URL.createObjectURL(blob) };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

/* -------------------------------------------------------------------------- */
/* Hook condiviso per gli allegati                                             */
/* -------------------------------------------------------------------------- */

function useReceiptUpload(lang: Lang) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const urls = useRef<Set<string>>(new Set());

  useEffect(() => {
    const current = urls.current;
    return () => {
      current.forEach((url) => URL.revokeObjectURL(url));
      current.clear();
    };
  }, []);

  const addFiles = useCallback(
    async (incoming: FileList | File[]) => {
      const selected = Array.from(incoming);
      if (selected.length === 0) return;
      setError("");
      setBusy(true);
      try {
        if (files.length + selected.length > MAX_RECEIPT_FILES) {
          setError(
            lang === "it"
              ? `Puoi allegare al massimo ${MAX_RECEIPT_FILES} file.`
              : `You can attach up to ${MAX_RECEIPT_FILES} files.`,
          );
          return;
        }

        for (const file of selected) {
          if (
            !ALLOWED_RECEIPT_MIME.includes(
              file.type as (typeof ALLOWED_RECEIPT_MIME)[number],
            )
          ) {
            setError(
              lang === "it"
                ? `${file.name}: formato non supportato. Usa JPG, PNG, WEBP o PDF.`
                : `${file.name}: unsupported format. Use JPG, PNG, WEBP or PDF.`,
            );
            return;
          }
        }

        const next: UploadFile[] = [];
        for (const file of selected) {
          if (file.type.startsWith("image/")) {
            try {
              const compressed = await compressImage(file);
              urls.current.add(compressed.url);
              next.push({
                id: newId(),
                name: file.name,
                size: compressed.blob.size,
                type: "image/jpeg",
                blob: compressed.blob,
                previewUrl: compressed.url,
                kind: "image",
              });
            } catch {
              const url = URL.createObjectURL(file);
              urls.current.add(url);
              next.push({
                id: newId(),
                name: file.name,
                size: file.size,
                type: file.type,
                blob: file,
                previewUrl: url,
                kind: "image",
              });
            }
          } else {
            next.push({
              id: newId(),
              name: file.name,
              size: file.size,
              type: file.type,
              blob: file,
              kind: "pdf",
            });
          }
        }

        const check = validateReceiptFiles([...files, ...next], 0);
        if (!check.ok) {
          next.forEach((file) => {
            if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
          });
          setError(check.message);
          return;
        }

        setFiles((previous) => [...previous, ...next]);
      } finally {
        setBusy(false);
      }
    },
    [files, lang],
  );

  const removeFile = useCallback((id: string) => {
    setFiles((previous) => {
      const target = previous.find((file) => file.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        urls.current.delete(target.previewUrl);
      }
      return previous.filter((file) => file.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    files.forEach((file) => {
      if (file.previewUrl) {
        URL.revokeObjectURL(file.previewUrl);
        urls.current.delete(file.previewUrl);
      }
    });
    setFiles([]);
    setError("");
  }, [files]);

  return {
    files,
    addFiles,
    removeFile,
    clear,
    error,
    setError,
    busy,
    totalSize: files.reduce((total, file) => total + file.size, 0),
  };
}

/* -------------------------------------------------------------------------- */
/* Piccoli componenti di supporto                                              */
/* -------------------------------------------------------------------------- */

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs font-semibold text-[#C92222]">
      {message}
    </p>
  );
}

function ProgressBar({ steps, lang }: { steps: boolean[]; lang: Lang }) {
  const done = steps.filter(Boolean).length;
  const percent = steps.length === 0 ? 0 : Math.round((done / steps.length) * 100);
  const strings = LABELS[lang];
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center justify-between text-sm font-bold text-ink">
        <span>{strings.progress}</span>
        <span className="tnum">{percent}%</span>
      </div>
      <div
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-eggshell"
        role="progressbar"
        aria-label={strings.progressLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="h-full rounded-full bg-green transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function ReceiptUploader({
  upload,
  lang,
  required,
}: {
  upload: ReturnType<typeof useReceiptUpload>;
  lang: Lang;
  required: boolean;
}) {
  const t = useTranslations("Invoicing");
  const inputRef = useRef<HTMLInputElement>(null);
  const strings = LABELS[lang];

  return (
    <div>
      <label
        htmlFor="receipts-input"
        className="flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-white px-4 py-8 text-center hover:border-green"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void upload.addFiles(event.dataTransfer.files);
        }}
      >
        <UploadCloud className="h-7 w-7 text-green-deep" aria-hidden="true" />
        <span className="mt-3 font-semibold text-ink">{t("receiptsDrop")}</span>
        <span className="mt-1 text-sm text-muted">{t("receiptsHelp")}</span>
        <span className="mt-3 rounded-xl border border-green px-4 py-2 text-sm font-semibold text-green-deep">
          {strings.chooseFile}
        </span>
        <input
          ref={inputRef}
          id="receipts-input"
          type="file"
          className="sr-only"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(event) => {
            if (event.target.files) void upload.addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>

      {upload.busy && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {t("receiptsOptimizing")}
        </p>
      )}
      <FieldError message={upload.error} />

      {upload.files.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {upload.files.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-white p-3"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-soft text-green-deep">
                {file.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file.previewUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink" title={file.name}>
                  {file.name}
                </span>
                <span className="block text-xs text-muted">
                  {formatBytes(file.size)} · {file.kind === "pdf" ? "PDF" : "JPG"}
                </span>
              </span>
              <button
                type="button"
                onClick={() => upload.removeFile(file.id)}
                aria-label={t("removeFile", { name: file.name })}
                title={strings.remove}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-muted hover:border-red hover:text-red"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs text-muted" aria-live="polite">
        {t("receiptsTotal", {
          count: upload.files.length,
          size: formatBytes(upload.totalSize),
        })}
        {" · "}
        {formatBytes(MAX_TOTAL_BYTES)}
      </p>
      {required && upload.files.length === 0 && (
        <p className="mt-1 text-sm text-red">{strings.receiptRequired}</p>
      )}
    </div>
  );
}

function Honeypot({ id, inputRef }: { id: string; inputRef: RefObject<HTMLInputElement | null> }) {
  return (
    <div className="honeypot" aria-hidden="true">
      <label htmlFor={id}>Website</label>
      <input
        id={id}
        ref={inputRef}
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  );
}

function RememberDetails({
  id,
  checked,
  onCheckedChange,
  hasSaved,
  onClear,
  cleared,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  hasSaved: boolean;
  onClear: () => void;
  cleared: boolean;
}) {
  const t = useTranslations("Invoicing");
  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-8">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-ink">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onCheckedChange(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-green"
        />
        <span>
          <span className="block font-bold">{t("rememberDevice")}</span>
          <span className="mt-1 block text-muted">{t("rememberDeviceHint")}</span>
        </span>
      </label>
      {hasSaved && (
        <button
          type="button"
          onClick={onClear}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-red hover:text-red"
        >
          {t("clearSavedData")}
        </button>
      )}
      {cleared && (
        <p role="status" className="mt-2 text-xs font-semibold text-green-deep">
          {t("savedDataCleared")}
        </p>
      )}
    </div>
  );
}

function SuccessPanel({
  lang,
  body,
  simulated,
  onReset,
}: {
  lang: Lang;
  body: string;
  simulated: boolean;
  onReset: () => void;
}) {
  const t = useTranslations("Invoicing");
  return (
    <div className="rounded-xl border-2 border-[#007A33] bg-[#ECFDF3] p-6 text-[#141A16] sm:p-8">
      <div className="flex items-start gap-3 text-left">
        <Check className="mt-0.5 h-7 w-7 shrink-0 text-[#007A33]" aria-hidden="true" />
        <h2 className="text-xl font-extrabold text-[#141A16]">{t("successTitle")}</h2>
      </div>
      <p className="mt-3 text-left text-sm leading-relaxed text-[#141A16]">{body}</p>
      {simulated && (
        <p className="mt-3 rounded-lg border border-[#E2BD08] bg-[#FDF5C9] p-3 text-xs font-medium text-[#141A16]">
          {LABELS[lang].successNotice}
        </p>
      )}
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#007A33] px-6 py-3 text-sm font-bold text-white hover:bg-[#005824]"
      >
        {t("sendAnother")}
      </button>
    </div>
  );
}

function PrivacyConsent({
  lang,
  id,
  checked,
  onChange,
  error,
}: {
  lang: Lang;
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}) {
  const t = useTranslations("Invoicing");
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3 text-sm text-muted">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-green"
        />
        <span>
          {LABELS[lang].privacyConsent}
          <Link href="/privacy-policy" className="font-semibold text-green-deep underline">
            {t("privacyLinkText")}
          </Link>{" "}
          {t("privacySuffix")}
        </span>
      </label>
      <div id={`${id}-error`}>
        <FieldError message={error} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Form: nuovo cliente                                                         */
/* -------------------------------------------------------------------------- */

function NewCustomerForm() {
  const t = useTranslations("Invoicing");
  const locale = useLocale();
  const lang: Lang = locale === "en" ? "en" : "it";
  const strings = LABELS[lang];

  const upload = useReceiptUpload(lang);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });
  const [remember, setRemember] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [cleared, setCleared] = useState(false);

  const defaultValues: NewCustomerValues = {
    customerType: "azienda",
    businessOrFullName: "",
    vatNumber: "",
    taxCode: "",
    sdiCode: "",
    pec: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    email: "",
    phone: "",
    vehicles: [{ plate: "", fuel: "diesel" }],
    notes: "",
    privacy: false,
  };

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<NewCustomerValues>({
    resolver: zodResolver(newCustomerSchema),
    mode: "onBlur",
    defaultValues,
  });

  useEffect(() => {
    const saved = loadSavedInvoiceDetails();
    if (!saved) return;
    const patch: Partial<NewCustomerValues> = {};
    const keys = [
      "businessOrFullName", "vatNumber", "taxCode", "sdiCode", "pec",
      "address", "city", "province", "postalCode", "email", "phone",
    ] as const;
    for (const key of keys) {
      const value = saved[key];
      if (typeof value === "string") patch[key] = value;
    }
    reset({ ...defaultValues, ...patch });
    setRemember(true);
    setHasSaved(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { fields, append, remove } = useFieldArray({ control, name: "vehicles" });
  const values = watch();
  const isPrivate = values.customerType === "privato";

  const progressSteps = [
    values.businessOrFullName.trim().length >= 2,
    isPrivate
      ? values.taxCode.trim().length >= 16
      : values.vatNumber.trim().length >= 11,
    values.sdiCode.trim().length > 0 || values.pec.trim().length > 0,
    values.address.trim().length >= 3,
    values.city.trim().length >= 2,
    /^[A-Za-z]{2}$/.test(values.province),
    /^\d{5}$/.test(values.postalCode),
    values.email.includes("@"),
    values.phone.replace(/\D/g, "").length >= 6,
    values.vehicles.some((vehicle) => vehicle.plate.trim().length >= 7),
    values.privacy,
  ];

  const onSubmit = async (data: NewCustomerValues) => {
    setStatus({ state: "submitting" });
    const formData = new FormData();
    formData.append("customerType", data.customerType);
    formData.append("businessOrFullName", data.businessOrFullName);
    formData.append("vatNumber", data.vatNumber);
    formData.append("taxCode", data.taxCode);
    formData.append("sdiCode", data.sdiCode);
    formData.append("pec", data.pec);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("province", data.province.toUpperCase());
    formData.append("postalCode", data.postalCode);
    formData.append("email", data.email);
    formData.append("phone", data.phone);
    data.vehicles.forEach((vehicle, index) => {
      formData.append(`plate${index}`, vehicle.plate.replace(/\s/g, "").toUpperCase());
      formData.append(`fuel${index}`, vehicle.fuel);
    });
    formData.append("notes", data.notes);
    formData.append("privacy", String(data.privacy));
    formData.append("website", honeypotRef.current?.value ?? "");
    upload.files.forEach((file) => formData.append("receipts", file.blob, file.name));

    try {
      const response = await fetch("/api/fatturazione/nuovo", {
        method: "POST",
        body: formData,
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        simulated?: boolean;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok) {
        if (response.status === 429) {
          setStatus({ state: "error", error: strings.rateLimited });
          return;
        }
        if (body.fieldErrors) {
          for (const [name, messages] of Object.entries(body.fieldErrors)) {
            setError(name as keyof NewCustomerValues, {
              type: "server",
              message: messages[0],
            });
          }
        }
        setStatus({
          state: "error",
          error: body.error ?? t("errorGeneric"),
        });
        return;
      }

      if (remember) {
        const saved: SavedInvoiceDetails = {
          businessOrFullName: data.businessOrFullName,
          vatNumber: data.vatNumber,
          taxCode: data.taxCode,
          sdiCode: data.sdiCode,
          pec: data.pec,
          address: data.address,
          city: data.city,
          province: data.province,
          postalCode: data.postalCode,
          email: data.email,
          phone: data.phone,
        };
        if (saveInvoiceDetails(saved)) setHasSaved(true);
      }

      setStatus({ state: "success", simulated: Boolean(body.simulated) });
    } catch {
      setStatus({ state: "error", error: t("errorGeneric") });
    }
  };

  const resetAll = () => {
    reset();
    upload.clear();
    setStatus({ state: "idle" });
  };

  if (status.state === "success") {
    return (
      <SuccessPanel
        lang={lang}
        body={t("successBodyNew")}
        simulated={Boolean(status.simulated)}
        onReset={resetAll}
      />
    );
  }

  const selectClass = "field min-h-11";
  const inputClass = "field min-h-11";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6">
      <ProgressBar steps={progressSteps} lang={lang} />
      <p className="text-sm text-muted">{strings.required}</p>

      <div className="grid gap-6 rounded-xl border border-line bg-white p-5 sm:p-8">
        <h2 className="border-b border-line pb-3 text-base font-extrabold text-ink">{t("newFormTitle")}</h2>
        <p className="text-sm text-muted">{t("newFormIntro")}</p>

        <div>
          <label htmlFor="nc-type" className="block text-sm font-bold text-ink">
            {t("customerType")} *
          </label>
          <select id="nc-type" className={selectClass} {...register("customerType")}>
            <option value="azienda">{t("typeCompany")}</option>
            <option value="professionista">{t("typeProfessional")}</option>
            <option value="privato">{t("typePrivate")}</option>
          </select>
          <FieldError message={errors.customerType?.message} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="nc-name" className="block text-sm font-bold text-ink">
              {t("businessOrFullName")} *
            </label>
            <input
              id="nc-name"
              type="text"
              autoComplete="organization"
              className={inputClass}
              aria-invalid={Boolean(errors.businessOrFullName)}
              {...register("businessOrFullName")}
            />
            <FieldError message={errors.businessOrFullName?.message} />
          </div>
          <div>
            <label htmlFor="nc-vat" className="block text-sm font-bold text-ink">
              {isPrivate ? t("vatOptionalForPrivate") : `${t("vatNumber")} *`}
            </label>
            <input
              id="nc-vat"
              type="text"
              inputMode="numeric"
              maxLength={13}
              placeholder="09707650967"
              className={inputClass}
              aria-invalid={Boolean(errors.vatNumber)}
              {...register("vatNumber")}
            />
            <FieldError message={errors.vatNumber?.message} />
          </div>
          <div>
            <label htmlFor="nc-cf" className="block text-sm font-bold text-ink">
              {isPrivate ? `${t("taxCode")} *` : t("taxCode")}
            </label>
            <input
              id="nc-cf"
              type="text"
              maxLength={16}
              className={inputClass}
              aria-invalid={Boolean(errors.taxCode)}
              {...register("taxCode")}
            />
            <FieldError message={errors.taxCode?.message} />
          </div>
          <div>
            <label htmlFor="nc-sdi" className="block text-sm font-bold text-ink">
              {t("sdiOrPec")}
            </label>
            <input
              id="nc-sdi"
              type="text"
              maxLength={7}
              placeholder="0000000"
              className={inputClass}
              aria-invalid={Boolean(errors.sdiCode)}
              {...register("sdiCode")}
            />
            <FieldError message={errors.sdiCode?.message} />
          </div>
          <div>
            <label htmlFor="nc-pec" className="block text-sm font-bold text-ink">
              PEC
            </label>
            <input
              id="nc-pec"
              type="email"
              autoComplete="email"
              className={inputClass}
              aria-invalid={Boolean(errors.pec)}
              {...register("pec")}
            />
            <FieldError message={errors.pec?.message} />
          </div>
        </div>
        <p className="text-xs text-muted">{t("sdiOrPecHint")}</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="nc-address" className="block text-sm font-bold text-ink">
              {t("address")} *
            </label>
            <input
              id="nc-address"
              type="text"
              autoComplete="street-address"
              className={inputClass}
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
            <FieldError message={errors.address?.message} />
          </div>
          <div>
            <label htmlFor="nc-city" className="block text-sm font-bold text-ink">
              {t("city")} *
            </label>
            <input
              id="nc-city"
              type="text"
              autoComplete="address-level2"
              className={inputClass}
              aria-invalid={Boolean(errors.city)}
              {...register("city")}
            />
            <FieldError message={errors.city?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nc-province" className="block text-sm font-bold text-ink">
                {t("province")} *
              </label>
              <input
                id="nc-province"
                type="text"
                maxLength={2}
                placeholder="MI"
                className={inputClass}
                aria-invalid={Boolean(errors.province)}
                {...register("province")}
              />
              <FieldError message={errors.province?.message} />
            </div>
            <div>
              <label htmlFor="nc-zip" className="block text-sm font-bold text-ink">
                {t("postalCode")} *
              </label>
              <input
                id="nc-zip"
                type="text"
                inputMode="numeric"
                maxLength={5}
                placeholder="20054"
                className={inputClass}
                aria-invalid={Boolean(errors.postalCode)}
                {...register("postalCode")}
              />
              <FieldError message={errors.postalCode?.message} />
            </div>
          </div>
          <div>
            <label htmlFor="nc-email" className="block text-sm font-bold text-ink">
              {t("email")} *
            </label>
            <input
              id="nc-email"
              type="email"
              autoComplete="email"
              className={inputClass}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <label htmlFor="nc-phone" className="block text-sm font-bold text-ink">
              {t("phone")} *
            </label>
            <input
              id="nc-phone"
              type="tel"
              autoComplete="tel"
              className={inputClass}
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
            <FieldError message={errors.phone?.message} />
          </div>
        </div>
      </div>

      <fieldset className="grid gap-5 rounded-xl border border-line bg-bone p-4 sm:p-5">
        <legend className="px-2 text-sm font-bold text-ink">{t("vehiclesSection")}</legend>
        {fields.map((field, index) => (
          <div key={field.id} className="grid items-start gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <label htmlFor={`nc-plate-${index}`} className="block text-sm font-bold text-ink">
                {index === 0 ? t("plate1") : t("plateN", { n: index + 1 })} *
              </label>
              <input
                id={`nc-plate-${index}`}
                type="text"
                maxLength={9}
                placeholder="AB123CD"
                className={inputClass}
                aria-invalid={Boolean(errors.vehicles?.[index]?.plate)}
                {...register(`vehicles.${index}.plate`)}
              />
              <FieldError message={errors.vehicles?.[index]?.plate?.message} />
            </div>
            <div>
              <label htmlFor={`nc-fuel-${index}`} className="block text-sm font-bold text-ink">
                {index === 0 ? t("fuel1") : t("fuelN", { n: index + 1 })}
              </label>
              <select
                id={`nc-fuel-${index}`}
                className={selectClass}
                {...register(`vehicles.${index}.fuel`)}
              >
                {FUEL_VALUES.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {strings.fuel[fuel]}
                  </option>
                ))}
              </select>
              <FieldError message={errors.vehicles?.[index]?.fuel?.message} />
            </div>
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`${strings.remove} ${index + 1}`}
                className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl border border-line text-muted hover:border-red hover:text-red"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
        {fields.length < 4 && (
          <button
            type="button"
            onClick={() => append({ plate: "", fuel: "diesel" })}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-green px-4 py-2 text-sm font-semibold text-green-deep hover:bg-green-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {strings.addVehicle}
          </button>
        )}
      </fieldset>

      <div className="grid gap-5 rounded-xl border border-line bg-white p-5 sm:p-8">
        <h3 className="border-b border-line pb-3 text-base font-extrabold text-ink">{t("receiptsLabel")}</h3>
        <ReceiptUploader upload={upload} lang={lang} required={false} />
      </div>

      <div className="rounded-xl border border-line bg-white p-5 sm:p-8">
        <label htmlFor="nc-notes" className="block text-sm font-bold text-ink">
          {t("notes")}
        </label>
        <textarea
          id="nc-notes"
          rows={3}
          className="field min-h-11"
          placeholder={lang === "it" ? "Riferimenti interni, centro di costo…" : "Internal references, cost centre…"}
          aria-invalid={Boolean(errors.notes)}
          {...register("notes")}
        />
        <FieldError message={errors.notes?.message} />
      </div>

      <RememberDetails
        id="nc-remember"
        checked={remember}
        onCheckedChange={setRemember}
        hasSaved={hasSaved}
        onClear={() => {
          clearSavedInvoiceDetails();
          setHasSaved(false);
          setRemember(false);
          setCleared(true);
        }}
        cleared={cleared}
      />

      <PrivacyConsent
        lang={lang}
        id="nc-privacy"
        checked={Boolean(values.privacy)}
        onChange={(checked) =>
          setValue("privacy", checked, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
        error={errors.privacy?.message}
      />

      <Honeypot id="nc-website" inputRef={honeypotRef} />

      {status.state === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red bg-white p-4 text-sm text-red"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{status.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status.state === "submitting"}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#007A33] px-6 py-3 text-sm font-bold text-white hover:bg-[#005824] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.state === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {strings.sending}
          </>
        ) : (
          t("submitNew")
        )}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* Form: cliente già registrato                                                */
/* -------------------------------------------------------------------------- */

function ExistingCustomerForm() {
  const t = useTranslations("Invoicing");
  const locale = useLocale();
  const lang: Lang = locale === "en" ? "en" : "it";
  const strings = LABELS[lang];

  const upload = useReceiptUpload(lang);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });
  const [remember, setRemember] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [cleared, setCleared] = useState(false);

  const defaultValues: ExistingCustomerValues = {
    businessOrFullName: "",
    vatOrTaxCode: "",
    email: "",
    plate: "",
    fuel: "diesel",
    timing: "subito",
    notes: "",
    privacy: false,
  };

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ExistingCustomerValues>({
    resolver: zodResolver(existingCustomerSchema),
    mode: "onBlur",
    defaultValues,
  });

  useEffect(() => {
    const saved = loadSavedInvoiceDetails();
    if (!saved) return;
    const patch: Partial<ExistingCustomerValues> = {};
    if (typeof saved.businessOrFullName === "string") patch.businessOrFullName = saved.businessOrFullName;
    if (typeof saved.vatOrTaxCode === "string") patch.vatOrTaxCode = saved.vatOrTaxCode;
    if (typeof saved.email === "string") patch.email = saved.email;
    reset({ ...defaultValues, ...patch });
    setRemember(true);
    setHasSaved(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const values = watch();
  const progressSteps = [
    values.businessOrFullName.trim().length >= 2,
    values.vatOrTaxCode.trim().length >= 11,
    values.email.includes("@"),
    values.plate.trim().length >= 7,
    upload.files.length >= 1,
    values.privacy,
  ];

  const onSubmit = async (data: ExistingCustomerValues) => {
    if (upload.files.length === 0) {
      upload.setError(strings.receiptRequired);
      return;
    }
    setStatus({ state: "submitting" });
    const formData = new FormData();
    formData.append("businessOrFullName", data.businessOrFullName);
    formData.append("vatOrTaxCode", data.vatOrTaxCode);
    formData.append("email", data.email);
    formData.append("plate", data.plate.replace(/\s/g, "").toUpperCase());
    formData.append("fuel", data.fuel);
    formData.append("timing", data.timing);
    formData.append("notes", data.notes);
    formData.append("privacy", String(data.privacy));
    formData.append("website", honeypotRef.current?.value ?? "");
    upload.files.forEach((file) => formData.append("receipts", file.blob, file.name));

    try {
      const response = await fetch("/api/fatturazione/esistente", {
        method: "POST",
        body: formData,
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        simulated?: boolean;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok) {
        if (response.status === 429) {
          setStatus({ state: "error", error: strings.rateLimited });
          return;
        }
        if (body.fieldErrors) {
          for (const [name, messages] of Object.entries(body.fieldErrors)) {
            setError(name as keyof ExistingCustomerValues, {
              type: "server",
              message: messages[0],
            });
          }
        }
        setStatus({ state: "error", error: body.error ?? t("errorGeneric") });
        return;
      }

      if (remember) {
        if (
          saveInvoiceDetails({
            businessOrFullName: data.businessOrFullName,
            vatOrTaxCode: data.vatOrTaxCode,
            email: data.email,
          })
        ) {
          setHasSaved(true);
        }
      }

      setStatus({ state: "success", simulated: Boolean(body.simulated) });
    } catch {
      setStatus({ state: "error", error: t("errorGeneric") });
    }
  };

  const resetAll = () => {
    reset();
    upload.clear();
    setStatus({ state: "idle" });
  };

  if (status.state === "success") {
    return (
      <SuccessPanel
        lang={lang}
        body={t("successBodyExisting")}
        simulated={Boolean(status.simulated)}
        onReset={resetAll}
      />
    );
  }

  const inputClass = "field min-h-11";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6">
      <ProgressBar steps={progressSteps} lang={lang} />
      <p className="text-sm text-muted">{strings.required}</p>

      <div className="grid gap-5 rounded-xl border border-line bg-white p-5 sm:p-8">
        <h2 className="border-b border-line pb-3 text-base font-extrabold text-ink">{t("existingFormTitle")}</h2>
        <p className="text-sm text-muted">{t("existingFormIntro")}</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="ex-name" className="block text-sm font-bold text-ink">
              {t("businessOrFullName")} *
            </label>
            <input
              id="ex-name"
              type="text"
              autoComplete="organization"
              className={inputClass}
              aria-invalid={Boolean(errors.businessOrFullName)}
              {...register("businessOrFullName")}
            />
            <FieldError message={errors.businessOrFullName?.message} />
          </div>
          <div>
            <label htmlFor="ex-vat" className="block text-sm font-bold text-ink">
              {t("vatOrTaxCode")} *
            </label>
            <input
              id="ex-vat"
              type="text"
              className={inputClass}
              aria-invalid={Boolean(errors.vatOrTaxCode)}
              {...register("vatOrTaxCode")}
            />
            <FieldError message={errors.vatOrTaxCode?.message} />
          </div>
          <div>
            <label htmlFor="ex-email" className="block text-sm font-bold text-ink">
              {t("email")} *
            </label>
            <input
              id="ex-email"
              type="email"
              autoComplete="email"
              className={inputClass}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ex-plate" className="block text-sm font-bold text-ink">
                {t("plateSingle")} *
              </label>
              <input
                id="ex-plate"
                type="text"
                maxLength={9}
                placeholder="AB123CD"
                className={inputClass}
                aria-invalid={Boolean(errors.plate)}
                {...register("plate")}
              />
              <FieldError message={errors.plate?.message} />
            </div>
            <div>
              <label htmlFor="ex-fuel" className="block text-sm font-bold text-ink">
                {t("fuelSingle")}
              </label>
              <select
                id="ex-fuel"
                className="field min-h-11"
                {...register("fuel")}
              >
                {FUEL_VALUES.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {strings.fuel[fuel]}
                  </option>
                ))}
              </select>
              <FieldError message={errors.fuel?.message} />
            </div>
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t("invoiceFrequency")}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["subito", "fine_mese"] as const).map((timing) => (
              <label
                key={timing}
                className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                  values.timing === timing
                    ? "border-green bg-green-soft text-green-deep"
                    : "border-line bg-white text-ink"
                }`}
              >
                <input
                  type="radio"
                  value={timing}
                  checked={values.timing === timing}
                  onChange={() => setValue("timing", timing, { shouldDirty: true })}
                  className="h-4 w-4 accent-green"
                />
                {timing === "subito" ? t("freqImmediate") : t("freqMonthly")}
              </label>
            ))}
          </div>
          <FieldError message={errors.timing?.message} />
        </fieldset>
      </div>

      <div className="grid gap-5 rounded-xl border border-line bg-white p-5 sm:p-8">
        <h3 className="border-b border-line pb-3 text-base font-extrabold text-ink">{t("receiptsLabel")} *</h3>
        <ReceiptUploader upload={upload} lang={lang} required />
      </div>

      <div className="rounded-xl border border-line bg-white p-5 sm:p-8">
        <label htmlFor="ex-notes" className="block text-sm font-bold text-ink">
          {t("notes")}
        </label>
        <textarea
          id="ex-notes"
          rows={3}
          className="field min-h-11"
          aria-invalid={Boolean(errors.notes)}
          {...register("notes")}
        />
        <FieldError message={errors.notes?.message} />
      </div>

      <RememberDetails
        id="ex-remember"
        checked={remember}
        onCheckedChange={setRemember}
        hasSaved={hasSaved}
        onClear={() => {
          clearSavedInvoiceDetails();
          setHasSaved(false);
          setRemember(false);
          setCleared(true);
        }}
        cleared={cleared}
      />

      <PrivacyConsent
        lang={lang}
        id="ex-privacy"
        checked={Boolean(values.privacy)}
        onChange={(checked) => setValue("privacy", checked, { shouldDirty: true, shouldValidate: true })}
        error={errors.privacy?.message}
      />

      <Honeypot id="ex-website" inputRef={honeypotRef} />

      {status.state === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red bg-white p-4 text-sm text-red"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{status.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status.state === "submitting"}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#007A33] px-6 py-3 text-sm font-bold text-white hover:bg-[#005824] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.state === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {strings.sending}
          </>
        ) : (
          t("submitExisting")
        )}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* Tabs accessibili + sincronizzazione con ?tipo=                              */
/* -------------------------------------------------------------------------- */

export function InvoiceForms() {
  const t = useTranslations("Invoicing");
  const searchParams = useSearchParams();
  const tipoParam = searchParams.get("tipo");
  const [tab, setTab] = useState<Tab>(
    tipoParam === "esistente" ? "esistente" : "nuovo",
  );

  // La tab iniziale arriva da ?tipo=. I cambi successivi aggiornano lo stato
  // e l'URL insieme, senza effetti che impostano stato in modo sincrono.
  function selectTab(next: Tab) {
    setTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tipo", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }

  const tabs: {
    id: Tab;
    label: string;
    description: string;
    Icon: typeof FilePlus2;
    activeClass: string;
  }[] = [
    {
      id: "nuovo",
      label: t("tabNew"),
      description: t("tabNewDesc"),
      Icon: FilePlus2,
      activeClass: "border-[#007A33] bg-[#007A33] text-white",
    },
    {
      id: "esistente",
      label: t("tabExisting"),
      description: t("tabExistingDesc"),
      Icon: Receipt,
      activeClass: "border-[#141A16] bg-[#141A16] text-white",
    },
  ];

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    event.preventDefault();
    const next: Tab =
      event.key === "Home"
        ? "nuovo"
        : event.key === "End"
          ? "esistente"
          : tab === "nuovo"
            ? "esistente"
            : "nuovo";
    selectTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Tipo di richiesta" className="grid gap-3 sm:grid-cols-2">
        {tabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`tab-${item.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={onKeyDown}
              className={`flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border-2 px-5 py-3 text-left transition-colors ${
                selected
                  ? item.activeClass
                  : "border-line bg-white text-ink hover:border-green"
              }`}
            >
              <item.Icon
                className={`h-6 w-6 shrink-0 ${selected && item.id === "esistente" ? "text-yellow" : ""}`}
                aria-hidden="true"
              />
              <span>
                <span className="block text-base font-extrabold">{item.label}</span>
                <span className={`block text-xs ${selected ? "text-white" : "text-muted"}`}>
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        <div
          id="panel-nuovo"
          role="tabpanel"
          aria-labelledby="tab-nuovo"
          hidden={tab !== "nuovo"}
        >
          {tab === "nuovo" ? <NewCustomerForm /> : null}
        </div>
        <div
          id="panel-esistente"
          role="tabpanel"
          aria-labelledby="tab-esistente"
          hidden={tab !== "esistente"}
        >
          {tab === "esistente" ? <ExistingCustomerForm /> : null}
        </div>
      </div>
    </div>
  );
}
