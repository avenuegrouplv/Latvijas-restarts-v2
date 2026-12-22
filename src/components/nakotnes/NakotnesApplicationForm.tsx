import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';
import {
  NAKOTNES_RESTARTS_CONFIG,
  type YouthApplicationPayload,
} from '../../config/nakotnesRestarts';
import {
  validateYouthApplication,
  type YouthApplicationErrors,
  type YouthApplicationField,
} from '../../lib/nakotnesValidation';

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'not_configured'; message: string; missingConfig: string[] }
  | { status: 'error'; message: string };

const INITIAL_FORM: YouthApplicationPayload = {
  firstName: '',
  lastName: '',
  age: '',
  phone: '',
  email: '',
  motivation: '',
  consent: false,
  website: '',
};

export const NakotnesApplicationForm: React.FC = () => {
  const [form, setForm] = useState<YouthApplicationPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<YouthApplicationErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });
  const inFlightRef = useRef(false);

  const updateField = <K extends keyof YouthApplicationPayload>(
    field: K,
    value: YouthApplicationPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field !== 'website' && errors[field as YouthApplicationField]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as YouthApplicationField];
        return next;
      });
    }
    if (submitState.status === 'error' || submitState.status === 'not_configured') {
      setSubmitState({ status: 'idle' });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const clientCheck = validateYouthApplication(form);
    if (!clientCheck.valid) {
      setErrors(clientCheck.errors);
      const firstErrorField = Object.keys(clientCheck.errors)[0];
      if (firstErrorField) {
        const el = document.getElementById(`nr-field-${firstErrorField}`);
        el?.focus();
      }
      return;
    }

    inFlightRef.current = true;
    setErrors({});
    setSubmitState({ status: 'submitting' });

    try {
      const response = await fetch(NAKOTNES_RESTARTS_CONFIG.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });

      const payload = await response.json().catch(() => null);

      if (response.ok && payload?.ok) {
        setSubmitState({
          status: 'success',
          message:
            payload.message ||
            'Paldies! Tavs pieteikums ir veiksmīgi saņemts. Ar tevi sazināsimies!',
        });
        setForm(INITIAL_FORM);
        return;
      }

      if (payload?.code === 'VALIDATION_ERROR' && payload.errors) {
        setErrors(payload.errors as YouthApplicationErrors);
        setSubmitState({
          status: 'error',
          message: payload.message || 'Lūdzu, pārbaudi atzīmētos laukus.',
        });
        return;
      }

      if (payload?.code === 'EMAIL_NOT_CONFIGURED') {
        setSubmitState({
          status: 'not_configured',
          message:
            payload.message ||
            'Forma ir validēta, taču e-pasta nosūtīšana vēl nav aktivizēta trūkstošo servera iestatījumu dēļ.',
          missingConfig: Array.isArray(payload.missingConfig) ? payload.missingConfig : [],
        });
        return;
      }

      setSubmitState({
        status: 'error',
        message:
          payload?.message ||
          'Neizdevās iesniegt pieteikumu. Lūdzu, pārbaudi savienojumu un mēģini vēlreiz.',
      });
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Savienojuma kļūda ar serveri. Lūdzu, pārbaudi interneta savienojumu un mēģini vēlreiz.',
      });
    } finally {
      inFlightRef.current = false;
    }
  };

  const inputBaseClass =
    'w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#F3F1ED]/50 border border-zinc-300/90 font-display text-base text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:bg-white focus:border-latvia-red focus:ring-2 focus:ring-latvia-red/15';

  const inputErrorClass = 'border-red-600 bg-red-50/40 focus:border-red-600 focus:ring-red-600/15';

  return (
    <section
      id="pieteiksanas"
      className="py-12 md:py-16 bg-white border-t border-zinc-200/70 scroll-mt-[132px]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left editorial explanation */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight text-zinc-900 mb-2">
              PIETEIKŠANĀS
            </h2>
            <p className="font-display text-sm font-bold text-latvia-red mb-5">
              30 sekundes · 6 lauki
            </p>
            <div className="flex w-20 h-1 overflow-hidden rounded-full mb-7">
              <div className="flex-grow bg-latvia-red" />
              <div className="w-1/4 bg-white" />
              <div className="flex-grow bg-latvia-red" />
            </div>

            <p className="font-display text-base md:text-lg text-zinc-600 leading-relaxed mb-8">
              Pieteikšanās ir vienkārša un aizņem aptuveni 30 sekundes gan telefonā, gan datorā. Nav nepieciešams lejupielādēt, parakstīt vai augšupielādēt dokumentus.
            </p>

            {/* Concise data minimization & difference note */}
            <div className="border-t border-zinc-200 pt-6 space-y-4 font-display text-sm text-zinc-600">
              <p className="font-bold text-zinc-900">
                Kas nav nepieciešams šajā pieteikumā:
              </p>
              <ul className="space-y-2">
                {[
                  'Nav jānorāda personas kods vai dzīvesvietas adrese',
                  'Nav jālejupielādē vai jāparaksta DOCX dokuments',
                  'Nav jāaugšupielādē nekādi pielikumi',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-latvia-red shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-zinc-700 pt-2 leading-relaxed">
                Pilna biedrības dalības forma ar dokumentiem ir pieejama atsevišķi sadaļā{' '}
                <Link
                  to={NAKOTNES_RESTARTS_CONFIG.legacyJoinPath}
                  className="inline-flex items-center gap-1 font-bold text-latvia-red underline underline-offset-4 decoration-2 hover:text-zinc-900 transition-colors"
                >
                  <span>Pieteikums</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                .
              </p>
              <p className="text-sm text-zinc-700 leading-relaxed">
                Jautājumu gadījumā raksti:{' '}
                <a
                  href={`mailto:${NAKOTNES_RESTARTS_CONFIG.contactEmail}`}
                  className="font-bold text-latvia-red hover:underline"
                >
                  {NAKOTNES_RESTARTS_CONFIG.contactEmail}
                </a>
              </p>
            </div>
          </div>

          {/* Right form surface */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-zinc-200/90 shadow-sm p-6 sm:p-8 md:p-10">
              {submitState.status === 'success' ? (
                <div className="py-10 text-center" role="status" aria-live="polite">
                  <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-zinc-900 mb-3">
                    Pieteikums saņemts
                  </h3>
                  <p className="font-display text-base text-zinc-600 max-w-md mx-auto leading-relaxed mb-8">
                    {submitState.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitState({ status: 'idle' })}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-zinc-300 font-display text-sm font-bold text-zinc-800 hover:border-latvia-red hover:text-latvia-red transition-colors min-h-[44px]"
                  >
                    Iesniegt vēl vienu pieteikumu
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Honeypot field for bot protection */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] w-px h-px overflow-hidden"
                  >
                    <label htmlFor="nr-field-website">Website</label>
                    <input
                      id="nr-field-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website || ''}
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </div>

                  {/* Row 1: Vārds & Uzvārds */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="nr-field-firstName"
                        className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                      >
                        Vārds <span className="text-latvia-red">*</span>
                      </label>
                      <input
                        id="nr-field-firstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={form.firstName}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        aria-invalid={Boolean(errors.firstName)}
                        aria-describedby={errors.firstName ? 'nr-err-firstName' : undefined}
                        className={`${inputBaseClass} ${errors.firstName ? inputErrorClass : ''}`}
                      />
                      {errors.firstName && (
                        <p id="nr-err-firstName" className="mt-1.5 text-xs font-display font-medium text-red-700">
                          {errors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="nr-field-lastName"
                        className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                      >
                        Uzvārds <span className="text-latvia-red">*</span>
                      </label>
                      <input
                        id="nr-field-lastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        required
                        value={form.lastName}
                        onChange={(e) => updateField('lastName', e.target.value)}
                        aria-invalid={Boolean(errors.lastName)}
                        aria-describedby={errors.lastName ? 'nr-err-lastName' : undefined}
                        className={`${inputBaseClass} ${errors.lastName ? inputErrorClass : ''}`}
                      />
                      {errors.lastName && (
                        <p id="nr-err-lastName" className="mt-1.5 text-xs font-display font-medium text-red-700">
                          {errors.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Vecums & Tālrunis */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="nr-field-age"
                        className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                      >
                        Vecums <span className="text-latvia-red">*</span>
                      </label>
                      <input
                        id="nr-field-age"
                        name="age"
                        type="number"
                        inputMode="numeric"
                        min={13}
                        max={99}
                        required
                        value={form.age}
                        onChange={(e) => updateField('age', e.target.value)}
                        aria-invalid={Boolean(errors.age)}
                        aria-describedby={errors.age ? 'nr-err-age' : undefined}
                        className={`${inputBaseClass} tabular-nums ${errors.age ? inputErrorClass : ''}`}
                      />
                      {errors.age && (
                        <p id="nr-err-age" className="mt-1.5 text-xs font-display font-medium text-red-700">
                          {errors.age}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="nr-field-phone"
                        className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                      >
                        Tālrunis <span className="text-latvia-red">*</span>
                      </label>
                      <input
                        id="nr-field-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'nr-err-phone' : undefined}
                        className={`${inputBaseClass} tabular-nums ${errors.phone ? inputErrorClass : ''}`}
                      />
                      {errors.phone && (
                        <p id="nr-err-phone" className="mt-1.5 text-xs font-display font-medium text-red-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: E-pasts */}
                  <div>
                    <label
                      htmlFor="nr-field-email"
                      className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                    >
                      E-pasts <span className="text-latvia-red">*</span>
                    </label>
                    <input
                      id="nr-field-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'nr-err-email' : undefined}
                      className={`${inputBaseClass} ${errors.email ? inputErrorClass : ''}`}
                    />
                    {errors.email && (
                      <p id="nr-err-email" className="mt-1.5 text-xs font-display font-medium text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Row 4: Intereses / motivācija */}
                  <div>
                    <label
                      htmlFor="nr-field-motivation"
                      className="block font-display text-sm font-semibold text-zinc-800 mb-1.5"
                    >
                      Intereses / motivācija <span className="text-latvia-red">*</span>
                    </label>
                    <textarea
                      id="nr-field-motivation"
                      name="motivation"
                      rows={4}
                      required
                      maxLength={2000}
                      placeholder="Pastāsti pāris teikumos, kas tevi interesē un kā vēlies iesaistīties..."
                      value={form.motivation}
                      onChange={(e) => updateField('motivation', e.target.value)}
                      aria-invalid={Boolean(errors.motivation)}
                      aria-describedby={errors.motivation ? 'nr-err-motivation' : undefined}
                      className={`${inputBaseClass} resize-y min-h-[120px] ${
                        errors.motivation ? inputErrorClass : ''
                      }`}
                    />
                    {errors.motivation && (
                      <p id="nr-err-motivation" className="mt-1.5 text-xs font-display font-medium text-red-700">
                        {errors.motivation}
                      </p>
                    )}
                  </div>

                  {/* Mandatory GDPR Consent */}
                  <div className="pt-1">
                    <label
                      htmlFor="nr-field-consent"
                      className="flex items-start gap-3 cursor-pointer select-none min-h-[44px]"
                    >
                      <input
                        id="nr-field-consent"
                        name="consent"
                        type="checkbox"
                        checked={form.consent}
                        onChange={(e) => updateField('consent', e.target.checked)}
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={errors.consent ? 'nr-err-consent' : undefined}
                        className="mt-1 w-5 h-5 rounded border-zinc-300 text-latvia-red focus:ring-latvia-red accent-[#9E1B32] shrink-0"
                      />
                      <span className="font-display text-sm text-zinc-700 leading-relaxed">
                        Piekrītu datu apstrādei saskaņā ar biedrības{' '}
                        <Link
                          to={NAKOTNES_RESTARTS_CONFIG.privacyPolicyPath}
                          className="font-semibold text-zinc-900 underline hover:text-latvia-red transition-colors"
                        >
                          privātuma politiku
                        </Link>
                        . <span className="text-latvia-red">*</span>
                      </span>
                    </label>
                    {errors.consent && (
                      <p id="nr-err-consent" className="mt-1 text-xs font-display font-medium text-red-700">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  {/* Honest server status notices */}
                  {submitState.status === 'not_configured' && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-amber-950"
                    >
                      <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div className="font-display text-sm leading-relaxed space-y-1">
                        <p className="font-bold">E-pasta nosūtīšana vēl nav aktivizēta</p>
                        <p>{submitState.message}</p>
                        {submitState.missingConfig.length > 0 && (
                          <p className="text-xs text-amber-900 pt-1">
                            Trūkstošie iestatījumi:{' '}
                            <span className="font-mono">{submitState.missingConfig.join(', ')}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {submitState.status === 'error' && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-900"
                    >
                      <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <p className="font-display text-sm leading-relaxed">{submitState.message}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitState.status === 'submitting'}
                    className="w-full min-h-[52px] px-8 py-3.5 rounded-full bg-latvia-red hover:bg-zinc-900 text-white font-display font-bold text-sm md:text-base tracking-wide uppercase transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-latvia-red"
                  >
                    {submitState.status === 'submitting' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Nosūta...</span>
                      </>
                    ) : (
                      <>
                        <span>PIETEIKTIES</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
