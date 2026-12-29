import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState, type MouseEvent } from 'react';
import { AboutWireframeCube } from '../components/About3DEffects';
import { AmbientOrb, Reveal } from '../components/Motion';
import { RisingEmbers } from '../components/RocketEffects';
import { ExperimentsMiniCanvas } from '../components/Showcase3DEffects';
import { COLORFUL_SOCIALS } from '../components/SocialIcons';
import { PROFILE } from '../data/profile';
import {
  ACCEPTED_ATTACHMENT_TYPES,
  CONTACT_LIMITS,
  formatFileSize,
  isAllowedAttachment,
  readFileAsBase64,
  submitContactMessage,
  validateContactForm,
  type ContactAttachmentPayload,
  type ContactFormValues,
} from '../lib/contact';
import { cn } from '../lib/utils';

interface AttachedFileItem {
  id: string;
  file: File;
  previewUrl?: string;
}

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  fileLink: '',
  website: '',
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [attachments, setAttachments] = useState<AttachedFileItem[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inFlightRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [infoTilt, setInfoTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  const [formTilt, setFormTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });
  const [feedback, setFeedback] = useState<{
    kind: 'error' | 'success';
    title: string;
    detail: string;
  } | null>(null);

  // Release any image object URLs on unmount
  const attachmentsRef = useRef<AttachedFileItem[]>([]);
  attachmentsRef.current = attachments;
  useEffect(() => {
    return () => {
      for (const item of attachmentsRef.current) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  function addFiles(fileList: FileList | File[]) {
    setAttachmentError(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const next = [...attachments];
    let totalBytes = next.reduce((sum, item) => sum + item.file.size, 0);

    for (const file of incoming) {
      if (next.length >= CONTACT_LIMITS.maxAttachments) {
        setAttachmentError(
          `You can attach up to ${CONTACT_LIMITS.maxAttachments} files per message.`
        );
        break;
      }
      if (!isAllowedAttachment(file)) {
        setAttachmentError(
          `Unsupported file "${file.name}". Allowed: PDF, DOC, DOCX, TXT, CSV, XLS/XLSX, PPT/PPTX, JPG, PNG, WEBP, GIF, ZIP.`
        );
        continue;
      }
      if (file.size === 0) {
        setAttachmentError(`"${file.name}" is empty.`);
        continue;
      }
      if (totalBytes + file.size > CONTACT_LIMITS.maxAttachmentBytes) {
        setAttachmentError('Total attachment size must not exceed 3 MB.');
        continue;
      }
      const id = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`;
      const previewUrl =
        file.type.startsWith('image/') && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(file)
          : undefined;
      next.push({ id, file, previewUrl });
      totalBytes += file.size;
    }

    setAttachments(next);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      addFiles(e.target.files);
    }
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (submitting) return;
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  }

  function removeAttachment(id: string) {
    setAttachmentError(null);
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }

  function clearAllAttachments() {
    for (const item of attachments) {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
    setAttachments([]);
    setAttachmentError(null);
  }

  function computeTilt(e: MouseEvent<HTMLDivElement>, maxX: number, maxY: number) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    return {
      rx: (0.5 - py) * maxX,
      ry: (px - 0.5) * maxY,
      px: px * 100,
      py: py * 100,
      active: true,
    };
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlightRef.current) return;

    const check = validateContactForm(values);
    if (!check.valid) {
      setFeedback({
        kind: 'error',
        title: 'Please Check Your Details.',
        detail: check.error ?? 'Invalid input.',
      });
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setFeedback(null);

    let encodedAttachments: ContactAttachmentPayload[] = [];
    if (attachments.length > 0) {
      try {
        encodedAttachments = await Promise.all(
          attachments.map((item) => readFileAsBase64(item.file))
        );
      } catch {
        setFeedback({
          kind: 'error',
          title: 'Unable to Read Attachment.',
          detail:
            'Could not read one of the attached files. Please re-select it and try again.',
        });
        inFlightRef.current = false;
        setSubmitting(false);
        return;
      }
    }

    try {
      const result = await submitContactMessage(values, encodedAttachments);
      if (result.ok) {
        setFeedback({
          kind: 'success',
          title: 'Your message has been sent successfully!',
          detail:
            'Thank you for contacting me. I will get back to you as soon as possible.',
        });
        setValues(INITIAL_VALUES);
        clearAllAttachments();
      } else {
        setFeedback({
          kind: 'error',
          title:
            result.status === 429
              ? 'Too Many Requests.'
              : 'Unable to Send Your Message.',
          detail:
            result.error ??
            (result.status === 429
              ? 'Too many requests. Please wait before trying again.'
              : 'Please try again later.'),
        });
      }
    } catch {
      setFeedback({
        kind: 'error',
        title: 'Unable to Send Your Message.',
        detail: 'Unable to connect to the email service. Please try again later.',
      });
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-dark-surface py-section-sm lg:py-20 px-page-margin-mobile lg:px-page-margin-desktop border-t border-dark-border"
    >
      {/* Top animated laser hairline seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-dark-border beam-line z-20"
      />

      {/* Receding dark 3D perspective floor grid */}
      <div aria-hidden="true" className="about-perspective-grid z-0 opacity-45" />

      <ExperimentsMiniCanvas />
      <AmbientOrb alt className="-top-24 -left-24 w-96 h-96 bg-burnt-orange/16" />
      <AmbientOrb className="-bottom-24 right-12 w-80 h-80 bg-burnt-orange/12" />
      <RisingEmbers />
      <AboutWireframeCube
        size={40}
        className="hidden xl:block absolute right-[3.8%] top-[10%] z-[4] opacity-85"
      />

      <div className="relative z-10 portfolio-container grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
        <Reveal direction="left" className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div>
            <span className="inline-flex items-center gap-2 font-body text-label-sm uppercase text-burnt-orange">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-burnt-orange opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-burnt-orange" />
              </span>
              Let&apos;s Connect
            </span>
            <h2 className="font-headline text-display-lg-mobile lg:text-display-lg uppercase text-dark-on-surface about-headline-3d mt-gutter-xs">
              Have an Idea? Let&apos;s Build It.
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-dark-on-surface-variant mt-gutter-sm">
              I&apos;m always interested in learning, discussing technology and
              exploring meaningful engineering opportunities and collaborations.
            </p>
          </div>

          {/* 3D Conic-Rimmed Contact & Highlighted Colorful Socials Card */}
          <div
            className="relative"
            style={{ perspective: '1150px' }}
            onMouseMove={(e) => {
              if (!prefersReducedMotion()) setInfoTilt(computeTilt(e, 5.5, 6.5));
            }}
            onMouseLeave={() => setInfoTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false })}
          >
            <div
              className="relative rounded-xl p-gutter-lg flex flex-col gap-gutter-md will-change-transform"
              style={{
                transformStyle: 'preserve-3d',
                transform: infoTilt.active
                  ? `rotateX(${infoTilt.rx.toFixed(2)}deg) rotateY(${infoTilt.ry.toFixed(2)}deg) translateY(-4px)`
                  : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
                transition: infoTilt.active
                  ? 'transform 110ms ease-out'
                  : 'transform 460ms cubic-bezier(0.2, 0, 0, 1)',
              }}
            >
              {/* Recessed backing plane */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden shadow-[0_28px_64px_-16px_rgba(0,0,0,0.75)]"
                style={{ transform: 'translateZ(-14px)' }}
              >
                <div className={cn('absolute -inset-[60%] transition-opacity duration-300', infoTilt.active ? 'about-conic-ring-fast opacity-100' : 'about-conic-ring opacity-70')} />
                <div className="absolute inset-[1.5px] rounded-[11px] bg-dark-surface-container overflow-hidden">
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: infoTilt.active ? 1 : 0.25,
                      background: `radial-gradient(320px circle at ${infoTilt.px}% ${infoTilt.py}%, rgba(244, 81, 38, 0.2), transparent 65%)`,
                    }}
                  />
                </div>
              </div>

              {/* Pulsing HUD corner brackets */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ transform: 'translateZ(8px)' }}>
                <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-burnt-orange rounded-tl-xl animate-about-corner" />
                <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-burnt-orange rounded-tr-xl animate-about-corner" />
                <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-burnt-orange rounded-bl-xl animate-about-corner" />
                <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-burnt-orange rounded-br-xl animate-about-corner" />
              </div>

              {/* Contact rows */}
              <div className="relative flex flex-col gap-2.5" style={{ transform: 'translateZ(18px)' }}>
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-deep-black/55 border border-dark-border/80 hover:border-burnt-orange/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-md bg-burnt-orange/15 border border-burnt-orange/45 flex items-center justify-center text-burnt-orange shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <a
                      href={`mailto:${PROFILE.contact.email}`}
                      className="font-body text-body-md text-dark-on-surface hover:text-burnt-orange break-all transition-colors"
                    >
                      {PROFILE.contact.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="w-8 h-8 rounded-full border border-dark-border text-dark-on-surface-variant hover:border-burnt-orange hover:text-burnt-orange flex items-center justify-center shrink-0 transition-colors"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-burnt-orange" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-deep-black/55 border border-dark-border/80 hover:border-burnt-orange/50 transition-colors">
                  <span className="w-9 h-9 rounded-md bg-burnt-orange/15 border border-burnt-orange/45 flex items-center justify-center text-burnt-orange shrink-0">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <a
                    href={PROFILE.contact.phoneHref}
                    className="font-body text-body-md text-dark-on-surface hover:text-burnt-orange tabular-nums transition-colors"
                  >
                    {PROFILE.contact.phone}
                  </a>
                </div>

                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-deep-black/55 border border-dark-border/80 hover:border-burnt-orange/50 transition-colors">
                  <span className="w-9 h-9 rounded-md bg-burnt-orange/15 border border-burnt-orange/45 flex items-center justify-center text-burnt-orange shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-body text-body-md text-dark-on-surface">
                    {PROFILE.contact.location}
                  </span>
                </div>
              </div>

              {/* Larger Highlighted Colorful 3D Brand Logo Tiles (3x2 grid) */}
              <div
                className="relative border-t border-dark-border pt-gutter-md flex flex-col gap-3"
                style={{ transform: 'translateZ(26px)' }}
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-burnt-orange font-bold">
                  Connect Across Platforms
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {COLORFUL_SOCIALS.map(({ label, href, Icon, badgeStyle, borderClass }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} Profile`}
                      className={cn(
                        'group shimmer-surface relative flex items-center gap-2.5 p-2 rounded-xl bg-deep-black/75 border border-dark-border transition-all duration-200 hover:-translate-y-1 hover:scale-[1.03] shadow-lg',
                        borderClass
                      )}
                    >
                      <span
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-soft-white shrink-0 border border-soft-white/25 transition-transform duration-200 group-hover:scale-110"
                        style={badgeStyle}
                      >
                        <Icon className="w-[22px] h-[22px] fill-current" />
                      </span>
                      <span className="font-body text-xs font-bold text-dark-on-surface group-hover:text-soft-white truncate">
                        {label}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Right 3D Conic-Rimmed Form Console (calm static surface so button stays rock-steady) */}
        <Reveal direction="right" delayMs={100} className="lg:col-span-7">
          <div
            className="relative"
            style={{ perspective: '1250px' }}
            onMouseMove={(e) => {
              if (!prefersReducedMotion()) setFormTilt(computeTilt(e, 1.5, 1.8));
            }}
            onMouseLeave={() => setFormTilt({ rx: 0, ry: 0, px: 50, py: 50, active: false })}
          >
            <div
              className="relative rounded-xl will-change-transform"
              style={{
                transformStyle: 'preserve-3d',
                transform: formTilt.active
                  ? `rotateX(${formTilt.rx.toFixed(2)}deg) rotateY(${formTilt.ry.toFixed(2)}deg) translateY(-3px)`
                  : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
                transition: formTilt.active
                  ? 'transform 120ms ease-out'
                  : 'transform 460ms cubic-bezier(0.2, 0, 0, 1)',
              }}
            >
              {/* Recessed conic-rimmed backing plane */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl p-[1.5px] overflow-hidden shadow-[0_32px_72px_-16px_rgba(0,0,0,0.78)]"
                style={{ transform: 'translateZ(-14px)' }}
              >
                <div className={cn('absolute -inset-[60%] transition-opacity duration-300', formTilt.active ? 'about-conic-ring-fast opacity-100' : 'about-conic-ring opacity-75')} />
                <div className="absolute inset-[1.5px] rounded-[11px] bg-dark-surface-container overflow-hidden">
                  <div
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: formTilt.active ? 1 : 0.25,
                      background: `radial-gradient(420px circle at ${formTilt.px}% ${formTilt.py}%, rgba(244, 81, 38, 0.16), transparent 65%)`,
                    }}
                  />
                </div>
              </div>

              {/* Pulsing HUD corner brackets */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ transform: 'translateZ(10px)' }}>
                <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-burnt-orange rounded-tl-xl animate-about-corner" />
                <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-burnt-orange rounded-tr-xl animate-about-corner" />
                <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-burnt-orange rounded-bl-xl animate-about-corner" />
                <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-burnt-orange rounded-br-xl animate-about-corner" />
              </div>

              <form
                id="contact-form"
                onSubmit={handleSubmit}
                className="relative rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
                style={{ transform: 'translateZ(20px)' }}
                noValidate
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-dark-border beam-line rounded-full"
                />

                <div className="flex items-center justify-between gap-2 pb-1">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-burnt-orange font-bold">
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Direct Message Channel
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-dark-on-surface-variant">
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full animate-pulse',
                        feedback?.kind === 'success' ? 'bg-emerald-400' : 'bg-burnt-orange'
                      )}
                      aria-hidden="true"
                    />
                    {submitting ? 'Sending' : feedback?.kind === 'success' ? 'Sent' : 'Ready'}
                  </span>
                </div>

                {/* Hidden honeypot field for spam bots */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="c-website">Website</label>
                  <input
                    id="c-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website ?? ''}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, website: e.target.value }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-sm uppercase text-dark-on-surface-variant">
                      Name
                    </span>
                    <input
                      id="c-name"
                      name="name"
                      type="text"
                      required
                      maxLength={CONTACT_LIMITS.nameMax}
                      disabled={submitting}
                      value={values.name}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="rounded-md bg-deep-black/75 border border-dark-border px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:ring-1 focus:ring-burnt-orange focus:outline-none transition-colors disabled:opacity-60"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-sm uppercase text-dark-on-surface-variant">
                      Email
                    </span>
                    <input
                      id="c-email"
                      name="email"
                      type="email"
                      required
                      maxLength={CONTACT_LIMITS.emailMax}
                      disabled={submitting}
                      value={values.email}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@domain.com"
                      className="rounded-md bg-deep-black/75 border border-dark-border px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:ring-1 focus:ring-burnt-orange focus:outline-none transition-colors disabled:opacity-60"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm uppercase text-dark-on-surface-variant">
                    Subject
                  </span>
                  <input
                    id="c-subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={CONTACT_LIMITS.subjectMax}
                    disabled={submitting}
                    value={values.subject}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Project or collaboration topic"
                    className="rounded-md bg-deep-black/75 border border-dark-border px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:ring-1 focus:ring-burnt-orange focus:outline-none transition-colors disabled:opacity-60"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm uppercase text-dark-on-surface-variant">
                    Message
                  </span>
                  <textarea
                    id="c-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={CONTACT_LIMITS.messageMax}
                    disabled={submitting}
                    value={values.message}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Tell me about your idea..."
                    className="rounded-md bg-deep-black/75 border border-dark-border px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:ring-1 focus:ring-burnt-orange focus:outline-none resize-y transition-colors disabled:opacity-60"
                  />
                </label>

                {/* Optional Document / Photo Attachment Uploader */}
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="c-attachment"
                      className="font-body text-label-sm uppercase text-dark-on-surface-variant inline-flex items-center gap-1.5"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-burnt-orange" aria-hidden="true" />
                      <span>Attachment (Optional)</span>
                    </label>
                    <span className="font-mono text-[10px] text-muted-grey tabular-nums">
                      {attachments.length}/{CONTACT_LIMITS.maxAttachments} files &bull; Max 3 MB
                    </span>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!submitting) setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                      'rounded-md border border-dashed px-gutter-md py-3 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5',
                      isDragging
                        ? 'bg-burnt-orange/15 border-burnt-orange'
                        : 'bg-deep-black/75 border-dark-border hover:border-burnt-orange/70',
                      submitting && 'opacity-60 pointer-events-none'
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-md bg-burnt-orange/15 border border-burnt-orange/40 flex items-center justify-center text-burnt-orange shrink-0">
                        <Paperclip className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-xs text-dark-on-surface font-medium truncate">
                          Drop a document or photo here, or browse
                        </p>
                        <p className="font-mono text-[10px] text-muted-grey truncate">
                          PDF, DOC, DOCX, PNG, JPG, WEBP, TXT, CSV, XLSX, PPTX, ZIP
                        </p>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      id="c-attachment"
                      name="attachments"
                      type="file"
                      multiple
                      accept={ACCEPTED_ATTACHMENT_TYPES}
                      disabled={submitting || attachments.length >= CONTACT_LIMITS.maxAttachments}
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      disabled={submitting || attachments.length >= CONTACT_LIMITS.maxAttachments}
                      onClick={() => fileInputRef.current?.click()}
                      className="shrink-0 px-3.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-border hover:border-burnt-orange text-dark-on-surface hover:text-orange-glow font-mono text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                    >
                      Choose File
                    </button>
                  </div>

                  {attachmentError && (
                    <p role="alert" className="font-body text-xs text-red-400">
                      {attachmentError}
                    </p>
                  )}

                  {attachments.length > 0 && (
                    <ul className="flex flex-wrap gap-2 pt-1" aria-label="Attached files">
                      {attachments.map((item) => {
                        const isImg = item.file.type.startsWith('image/');
                        return (
                          <li
                            key={item.id}
                            className="inline-flex items-center gap-2 rounded-lg bg-deep-black/90 border border-dark-border pl-2 pr-1.5 py-1.5 max-w-full"
                          >
                            {item.previewUrl ? (
                              <img
                                src={item.previewUrl}
                                alt={item.file.name}
                                className="w-7 h-7 rounded object-cover border border-dark-border shrink-0"
                              />
                            ) : isImg ? (
                              <ImageIcon className="w-4 h-4 text-orange-glow shrink-0" aria-hidden="true" />
                            ) : (
                              <FileText className="w-4 h-4 text-orange-glow shrink-0" aria-hidden="true" />
                            )}
                            <div className="min-w-0">
                              <p className="font-body text-xs text-dark-on-surface truncate max-w-[170px]">
                                {item.file.name}
                              </p>
                              <p className="font-mono text-[9px] text-muted-grey tabular-nums">
                                {formatFileSize(item.file.size)}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => removeAttachment(item.id)}
                              aria-label={`Remove ${item.file.name}`}
                              className="w-6 h-6 rounded-full text-muted-grey hover:text-soft-white hover:bg-burnt-orange/30 flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Optional Cloud Share Link for Large Files (> 3 MB, up to 100 MB+) */}
                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-body text-label-sm uppercase text-dark-on-surface-variant inline-flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-burnt-orange" aria-hidden="true" />
                      <span>Large File Link (Optional)</span>
                    </span>
                    <span className="font-mono text-[10px] text-muted-grey">
                      For files &gt; 3 MB (up to 100 MB+) via Drive / Dropbox / OneDrive
                    </span>
                  </div>
                  <input
                    id="c-file-link"
                    name="fileLink"
                    type="url"
                    maxLength={CONTACT_LIMITS.fileLinkMax}
                    disabled={submitting}
                    value={values.fileLink ?? ''}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, fileLink: e.target.value }))
                    }
                    placeholder="https://drive.google.com/file/d/..."
                    className="rounded-md bg-deep-black/75 border border-dark-border px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-muted-grey/60 focus:border-burnt-orange focus:ring-1 focus:ring-burnt-orange focus:outline-none transition-colors disabled:opacity-60"
                  />
                </label>

                {feedback && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={
                      feedback.kind === 'error'
                        ? 'rounded-lg p-gutter-md font-body text-body-md bg-deep-black/90 border border-red-500/60 border-l-4 border-l-red-500 text-dark-on-surface flex items-start gap-3'
                        : 'rounded-lg p-gutter-md font-body text-body-md bg-deep-black/90 border border-burnt-orange/70 border-l-4 border-l-burnt-orange text-dark-on-surface flex items-start gap-3 shadow-[0_0_24px_-8px_rgba(244,81,38,0.45)]'
                    }
                  >
                    {feedback.kind === 'error' ? (
                      <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-burnt-orange shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="flex flex-col gap-0.5">
                      <p className="font-bold text-soft-white">{feedback.title}</p>
                      <p className="text-sm text-dark-on-surface-variant">{feedback.detail}</p>
                    </div>
                  </div>
                )}

                {/* Static anchored Send Message button — no Magnetic floating or shifting */}
                <div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-xl py-gutter-md rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-lg uppercase hover:bg-bright-orange transition-colors duration-state-change w-full sm:w-fit disabled:opacity-65 disabled:cursor-not-allowed shadow-lg"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
                        <span>{attachments.length > 0 ? 'Uploading & Sending...' : 'Sending...'}</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
