import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  FileCheck2,
  LoaderCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  type FormEvent,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  INSTITUTION_ACCESS_TYPES,
  PROFESSIONAL_ACCESS_TYPES,
  getAdminAccessDefinition,
  type AdminAccessType,
} from "@/features/authentication/admin-access-catalog";
import {
  adminAccessService,
  type InstitutionSearchResult,
} from "@/features/authentication/admin-access.service";
import { PublicAuthLayout } from "@/features/authentication/components/public-auth-layout";
import { useAuth } from "@/features/authentication/use-auth";
import { DocumentUploadField } from "@/features/authentication/components/document-upload-field";
import { PasswordField } from "@/features/authentication/components/password-field";
import {
  DOCUMENT_ACCEPTED_FORMATS,
  DOCUMENT_MAX_SIZE_MB,
  getDocumentRequirements,
  isAcceptedDocument,
} from "@/features/authentication/document-requirements";
import { evaluatePassword } from "@/features/authentication/password-policy";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

type ApplicationKind = "institution" | "professional";

interface AccessApplicationPageProps {
  kind: ApplicationKind;
}

type FormValues = Record<string, string>;

const initialValues: FormValues = {
  accessType: "",
  organizationName: "",
  description: "",
  country: "République démocratique du Congo",
  city: "",
  address: "",
  officialEmail: "",
  phone: "",
  website: "",
  representativeFirstName: "",
  representativeLastName: "",
  firstName: "",
  lastName: "",
  email: "",
  specialization: "",
  currentRole: "",
  affiliationMode: "",
  institutionId: "",
  institutionSearch: "",
  institutionName: "",
  experienceYears: "",
  qualifications: "",
  identifierBase: "",
  password: "",
  confirmPassword: "",
};

const steps = [
  "Type d'accès",
  "Informations",
  "Justificatifs",
  "Compte",
  "Confirmation",
] as const;

export function AccessApplicationPage({ kind }: AccessApplicationPageProps) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [documents, setDocuments] = useState<Record<string, File>>({});
  const [documentErrors, setDocumentErrors] = useState<Record<string, string>>({});
  const [institutionOptions, setInstitutionOptions] = useState<readonly InstitutionSearchResult[]>([]);
  const [searchingInstitutions, setSearchingInstitutions] = useState(false);
  const [institutionSearchError, setInstitutionSearchError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const accessOptions = kind === "institution"
    ? INSTITUTION_ACCESS_TYPES
    : PROFESSIONAL_ACCESS_TYPES;
  const selection = values.accessType
    ? getAdminAccessDefinition(values.accessType as AdminAccessType)
    : undefined;
  const documentRequirements = values.accessType
    ? getDocumentRequirements(values.accessType as AdminAccessType)
    : [];

  const applicantName = useMemo(() => {
    const firstName = kind === "institution"
      ? values.representativeFirstName
      : values.firstName;
    const lastName = kind === "institution"
      ? values.representativeLastName
      : values.lastName;
    return `${firstName} ${lastName}`.trim();
  }, [kind, values]);

  function update(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function selectAccessType(accessType: AdminAccessType) {
    if (accessType !== values.accessType) {
      setDocuments({});
      setDocumentErrors({});
    }
    update("accessType", accessType);
  }

  function validateCurrentStep(): boolean {
    if (step === 0 && !values.accessType) {
      setError("Sélectionnez le type d'accès demandé.");
      return false;
    }

    if (step === 1) {
      const institutionRequired = [
        values.organizationName,
        values.description,
        values.country,
        values.city,
        values.address,
        values.officialEmail,
        values.phone,
        values.representativeFirstName,
        values.representativeLastName,
      ];
      const professionalRequired = [
        values.firstName,
        values.lastName,
        values.email,
        values.phone,
        values.specialization,
        values.currentRole,
        values.affiliationMode,
        values.experienceYears,
        values.qualifications,
      ];
      const required = kind === "institution"
        ? institutionRequired
        : professionalRequired;
      if (required.some((value) => !value.trim())) {
        setError("Complétez tous les champs obligatoires avant de continuer.");
        return false;
      }
      if (kind === "professional"
        && values.affiliationMode === "registered"
        && !values.institutionId) {
        setError("Recherchez puis sélectionnez l'institution HERITIA de rattachement.");
        return false;
      }
      if (kind === "professional"
        && values.affiliationMode === "external"
        && !values.institutionName.trim()) {
        setError("Indiquez le nom de l'institution externe de rattachement.");
        return false;
      }
    }

    if (step === 2) {
      const missing = documentRequirements.filter(
        (requirement) => requirement.required && !documents[requirement.id],
      );
      if (missing.length) {
        setDocumentErrors(Object.fromEntries(
          missing.map((requirement) => [
            requirement.id,
            "Ce document est obligatoire pour transmettre la demande.",
          ]),
        ));
        setError(
          `${missing.length} document${missing.length > 1 ? "s obligatoires manquent" : " obligatoire manque"}.`,
        );
        return false;
      }
    }

    if (step === 3) {
      if (!/^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/.test(values.identifierBase)) {
        setError("L'identifiant doit contenir 3 à 63 lettres minuscules, chiffres ou tirets.");
        return false;
      }
      const passwordResult = evaluatePassword(values.password);
      if (!passwordResult.isValid) {
        setError(passwordResult.errors[0] ?? "Le mot de passe n'est pas valide.");
        return false;
      }
      if (values.password !== values.confirmPassword) {
        setError("Les deux mots de passe ne correspondent pas.");
        return false;
      }
    }

    return true;
  }

  function next() {
    if (!validateCurrentStep()) return;
    setStep((current) => Math.min(steps.length - 1, current + 1));
  }

  function selectDocument(requirementId: string, file: File) {
    if (!isAcceptedDocument(file)) {
      setDocumentErrors((current) => ({
        ...current,
        [requirementId]: `Utilisez un fichier ${DOCUMENT_ACCEPTED_FORMATS} de ${DOCUMENT_MAX_SIZE_MB} Mo maximum.`,
      }));
      return;
    }

    setDocuments((current) => ({ ...current, [requirementId]: file }));
    setDocumentErrors((current) => ({ ...current, [requirementId]: "" }));
    setError("");
  }

  function removeDocument(requirementId: string) {
    setDocuments((current) => Object.fromEntries(
      Object.entries(current).filter(([id]) => id !== requirementId),
    ));
  }

  function selectAffiliationMode(mode: string) {
    setValues((current) => ({
      ...current,
      affiliationMode: mode,
      institutionId: "",
      institutionName: "",
      institutionSearch: "",
    }));
    setInstitutionOptions([]);
    setInstitutionSearchError("");
    setError("");
  }

  async function searchInstitutions() {
    if (values.institutionSearch.trim().length < 2) {
      setInstitutionSearchError("Saisissez au moins deux caractères.");
      return;
    }

    setSearchingInstitutions(true);
    setInstitutionSearchError("");
    try {
      const results = await adminAccessService.searchInstitutions(
        values.institutionSearch,
      );
      setInstitutionOptions(results);
      if (!results.length) {
        setInstitutionSearchError(
          "Aucune institution vérifiée ne correspond à cette recherche.",
        );
      }
    } catch (searchError) {
      setInstitutionSearchError(
        searchError instanceof Error
          ? searchError.message
          : "La recherche d'institutions est temporairement indisponible.",
      );
    } finally {
      setSearchingInstitutions(false);
    }
  }

  function selectInstitution(institution: InstitutionSearchResult) {
    setValues((current) => ({
      ...current,
      institutionId: institution.id,
      institutionName: institution.name,
      institutionSearch: institution.name,
    }));
    setInstitutionSearchError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== steps.length - 1 || submitting) return;
    setSubmitting(true);
    setError("");

    const payload = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === "identifierBase") return;
      payload.append(
        key,
        key === "password" || key === "confirmPassword"
          ? value
          : value.trim(),
      );
    });
    payload.append(
      "administrativeIdentifier",
      `${values.identifierBase}.heritia.org`,
    );
    const documentManifest = documentRequirements
      .filter((requirement) => documents[requirement.id])
      .map((requirement) => ({
        requirementId: requirement.id,
        name: requirement.name,
        required: requirement.required,
        field: `documents.${requirement.id}`,
      }));
    payload.append("documentManifest", JSON.stringify(documentManifest));
    documentManifest.forEach(({ requirementId, field }) => {
      const document = documents[requirementId];
      if (document) payload.append(field, document, document.name);
    });

    try {
      await adminAccessService.submitApplication(kind, payload);
      setSubmitted(true);
      try {
        await login({
          identifier: `${values.identifierBase}.heritia.org`,
          password: values.password,
        });
        navigate("/access-status", { replace: true });
      } catch {
        // Le dossier est soumis : la confirmation conserve l'accès par connexion.
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "La demande n'a pas pu être transmise.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <PublicAuthLayout
        eyebrow="Demande transmise"
        title="Votre dossier est enregistré"
        description="HERITIA vérifiera vos informations et vos justificatifs. Votre espace restera verrouillé jusqu'à la validation complète."
      >
        <div className="mt-8 rounded-2xl border bg-card p-6">
          <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          <p className="mt-4 font-semibold">Prochaine étape</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Connectez-vous avec <strong>{values.identifierBase}.heritia.org</strong>
            pour suivre l'état du dossier et répondre aux éventuelles demandes de
            correction.
          </p>
          <Button asChild className="mt-6 w-full">
            <Link to="/login">Revenir à la connexion</Link>
          </Button>
        </div>
      </PublicAuthLayout>
    );
  }

  return (
    <PublicAuthLayout
      eyebrow={kind === "institution" ? "Inscription institutionnelle" : "Accès professionnel"}
      title={kind === "institution" ? "Créer votre institution" : "Demander un accès professionnel"}
      description={kind === "institution"
        ? "Présentez l'institution, son représentant et les justificatifs déjà exigés par l'écosystème HERITIA."
        : "Présentez votre spécialité, votre expérience et vos affiliations afin que HERITIA puisse vérifier votre demande."}
      wide
    >
      <ol className="mt-8 grid grid-cols-5 gap-2" aria-label="Progression de la demande">
        {steps.map((label, index) => (
          <li key={label}>
            <span className={`block h-1.5 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} />
            <span className={`mt-2 hidden text-[11px] font-medium sm:block ${index === step ? "text-foreground" : "text-muted-foreground"}`}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      <form className="mt-7" onSubmit={submit} noValidate>
        <section className="rounded-2xl border bg-card p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b pb-4">
            <div>
              <p className="text-xs font-semibold text-primary">Étape {step + 1} sur {steps.length}</p>
              <h2 className="mt-1 text-xl font-semibold">{steps[step]}</h2>
            </div>
            <ShieldCheck className="size-5 text-muted-foreground" aria-hidden="true" />
          </div>

          <div className="pt-6">
            {step === 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {accessOptions.map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => selectAccessType(option.type)}
                    className={`rounded-xl border p-4 text-left transition-colors ${values.accessType === option.type ? "border-primary bg-secondary" : "hover:border-primary/35 hover:bg-muted/40"}`}
                    aria-pressed={values.accessType === option.type}
                  >
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span>
                  </button>
                ))}
              </div>
            ) : null}

            {step === 1 && kind === "institution" ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="organizationName" label="Nom officiel" values={values} update={update} />
                <Field name="country" label="Pays" values={values} update={update} />
                <Field name="city" label="Ville" values={values} update={update} />
                <Field name="address" label="Adresse" values={values} update={update} />
                <Field name="officialEmail" label="E-mail officiel" type="email" values={values} update={update} />
                <Field name="phone" label="Téléphone" type="tel" values={values} update={update} />
                <Field name="website" label="Site web (optionnel)" type="url" values={values} update={update} required={false} />
                <div />
                <Field name="representativeFirstName" label="Prénom du représentant" values={values} update={update} />
                <Field name="representativeLastName" label="Nom du représentant" values={values} update={update} />
                <div className="sm:col-span-2">
                  <Label htmlFor="description">Description et mission</Label>
                  <Textarea id="description" value={values.description} className="mt-2 min-h-28" maxLength={1000} onChange={(event) => update("description", event.target.value)} />
                </div>
              </div>
            ) : null}

            {step === 1 && kind === "professional" ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field name="firstName" label="Prénom" values={values} update={update} />
                <Field name="lastName" label="Nom" values={values} update={update} />
                <Field name="email" label="E-mail" type="email" values={values} update={update} />
                <Field name="phone" label="Téléphone" type="tel" values={values} update={update} />
                <Field name="specialization" label="Spécialisation" values={values} update={update} />
                <Field name="currentRole" label="Fonction actuelle" values={values} update={update} />
                <Field name="experienceYears" label="Années d'expérience" type="number" values={values} update={update} />
                <div className="space-y-2">
                  <Label htmlFor="affiliationMode">Situation institutionnelle</Label>
                  <select
                    id="affiliationMode"
                    value={values.affiliationMode}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                    onChange={(event) => selectAffiliationMode(event.target.value)}
                  >
                    <option value="">Sélectionnez votre situation</option>
                    <option value="registered">Institution déjà vérifiée dans HERITIA</option>
                    <option value="external">Institution externe ou non enregistrée</option>
                    <option value="independent">Professionnel indépendant</option>
                  </select>
                </div>

                {values.affiliationMode === "registered" ? (
                  <div className="space-y-3 sm:col-span-2">
                    <Label htmlFor="institutionSearch">Rechercher l'institution HERITIA</Label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input
                        id="institutionSearch"
                        value={values.institutionSearch}
                        placeholder="Nom de l'école, université, musée…"
                        onChange={(event) => update("institutionSearch", event.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={searchingInstitutions}
                        onClick={() => void searchInstitutions()}
                      >
                        {searchingInstitutions
                          ? <LoaderCircle className="animate-spin" />
                          : <Search />}
                        Rechercher
                      </Button>
                    </div>
                    {institutionSearchError ? (
                      <p role="status" className="text-sm text-muted-foreground">
                        {institutionSearchError}
                      </p>
                    ) : null}
                    {institutionOptions.length ? (
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {institutionOptions.map((institution) => (
                          <li key={institution.id}>
                            <button
                              type="button"
                              aria-pressed={values.institutionId === institution.id}
                              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${values.institutionId === institution.id ? "border-primary bg-secondary" : "hover:bg-muted/40"}`}
                              onClick={() => selectInstitution(institution)}
                            >
                              <Building2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-2 text-sm font-semibold">
                                  {institution.name}
                                  <BadgeCheck className="size-4 text-success" aria-label="Institution vérifiée" />
                                </span>
                                <span className="mt-1 block text-xs text-muted-foreground">
                                  {[institution.city, institution.country].filter(Boolean).join(", ") || institution.type}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}

                {values.affiliationMode === "external" ? (
                  <div className="sm:col-span-2">
                    <Field
                      name="institutionName"
                      label="Nom de l'institution externe"
                      values={values}
                      update={update}
                    />
                  </div>
                ) : null}

                {values.affiliationMode === "independent" ? (
                  <div className="rounded-xl border bg-muted/25 p-4 sm:col-span-2">
                    <p className="text-sm font-semibold">Parcours indépendant</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      Aucune institution fictive n'est requise. Les pièces demandées
                      à l'étape suivante permettront d'évaluer votre activité réelle.
                    </p>
                  </div>
                ) : null}
                <div className="sm:col-span-2">
                  <Label htmlFor="qualifications">Qualifications et expérience pertinente</Label>
                  <Textarea id="qualifications" value={values.qualifications} className="mt-2 min-h-28" maxLength={1200} onChange={(event) => update("qualifications", event.target.value)} />
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <div className="rounded-xl border bg-secondary/25 p-4">
                  <p className="text-sm font-semibold">
                    Pièces attendues pour {selection?.label.toLocaleLowerCase("fr")}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Chaque pièce possède sa propre zone de téléchargement afin
                    que vous sachiez exactement ce qui est demandé et pourquoi.
                  </p>
                </div>
                {documentRequirements.map((requirement) => (
                  <DocumentUploadField
                    key={requirement.id}
                    requirement={requirement}
                    file={documents[requirement.id]}
                    error={documentErrors[requirement.id]}
                    onSelect={(file) => selectDocument(requirement.id, file)}
                    onRemove={() => removeDocument(requirement.id)}
                  />
                ))}
              </div>
            ) : null}

            {step === 3 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="identifierBase">Nom d'utilisateur administratif</Label>
                  <div className="mt-2 flex rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring/25">
                    <Input id="identifierBase" value={values.identifierBase} className="border-0 shadow-none focus-visible:ring-0" placeholder="nom-autorise" autoComplete="username" onChange={(event) => update("identifierBase", event.target.value.toLocaleLowerCase("fr").replace(/\s+/g, "-"))} />
                    <span className="flex items-center border-l px-3 text-sm text-muted-foreground">.heritia.org</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Cet identifiant est unique et n'est ni une adresse e-mail ni un sous-domaine DNS.</p>
                </div>
                <PasswordField
                  id="password"
                  label="Mot de passe"
                  value={values.password}
                  onChange={(value) => update("password", value)}
                />
                <PasswordField
                  id="confirmPassword"
                  label="Confirmer le mot de passe"
                  value={values.confirmPassword}
                  showStrength={false}
                  showRules={false}
                  onChange={(value) => update("confirmPassword", value)}
                  error={values.confirmPassword && values.password !== values.confirmPassword
                    ? "Les deux mots de passe ne correspondent pas."
                    : undefined}
                />
                <p className="sm:col-span-2 text-xs leading-5 text-muted-foreground">
                  Les mots de passe sont transmis uniquement au service sécurisé,
                  puis hachés côté serveur. Ils ne sont jamais ajoutés aux documents.
                </p>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <Summary label="Accès demandé" value={selection?.label ?? "—"} />
                <Summary label="Candidat ou représentant" value={applicantName || "—"} />
                {kind === "institution" ? <Summary label="Institution" value={values.organizationName || "—"} /> : null}
                {kind === "professional" ? (
                  <Summary
                    label="Rattachement"
                    value={values.affiliationMode === "independent"
                      ? "Professionnel indépendant"
                      : values.institutionName || "—"}
                  />
                ) : null}
                <Summary label="Identifiant" value={`${values.identifierBase}.heritia.org`} />
                <Summary
                  label="Documents"
                  value={`${Object.keys(documents).length}/${documentRequirements.length} pièce${documentRequirements.length > 1 ? "s" : ""}`}
                />
                <div className="flex gap-3 rounded-xl border border-warning/25 bg-warning/5 p-4">
                  <FileCheck2 className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
                  <p className="text-sm leading-6 text-muted-foreground">La soumission crée un compte en attente. L'accès aux modules administratifs reste bloqué jusqu'à l'approbation complète par HERITIA.</p>
                </div>
              </div>
            ) : null}
          </div>

          {error ? (
            <p role="alert" className="mt-5 rounded-lg border border-destructive/15 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>
          ) : null}

          <footer className="mt-7 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <Button type="button" variant="outline" onClick={() => { setError(""); setStep((current) => current - 1); }}>
                <ArrowLeft /> Retour
              </Button>
            ) : <Button type="button" variant="ghost" asChild><Link to="/login">Annuler</Link></Button>}
            {step < steps.length - 1 ? (
              <Button type="button" onClick={next}>Continuer <ArrowRight /></Button>
            ) : (
              <Button type="submit" loading={submitting} loadingLabel="Transmission en cours">Soumettre la demande</Button>
            )}
          </footer>
        </section>
      </form>
    </PublicAuthLayout>
  );
}

function Field({
  name,
  label,
  type = "text",
  values,
  update,
  required = true,
}: {
  name: string;
  label: string;
  type?: string;
  values: FormValues;
  update: (name: string, value: string) => void;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        value={values[name]}
        required={required}
        min={type === "number" ? 0 : undefined}
        onChange={(event) => update(name, event.target.value)}
      />
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}
