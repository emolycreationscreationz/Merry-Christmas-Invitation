/**
 * SCENE 05 — The RSVP Experience.
 * A handwritten-style reply card with a fully validated, accessible form.
 * Submission goes through src/services/rsvp.ts (WhatsApp by default).
 * We never claim an RSVP was "received" unless a backend confirmed it.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { invitation } from '../config/invitation';
import { deadlineLabel, rsvpDeadline } from '../utils/date';
import { assetUrl } from '../utils/assets';
import { sound } from '../utils/audio';
import { submitRsvp, validateRsvp, type Attendance, type RsvpErrors, type RsvpResult } from '../services/rsvp';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import Scene from './Scene';
import { goldenBurst } from './GoldenParticles';
import { Bauble, Bow, Flourish, GoldCorner, PineBranch } from './art/Decor';
import { IconWhatsApp } from './art/Icons';

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <p id={id} className="mt-1.5 min-h-[1.25rem] text-left font-serif text-[1rem] italic text-[#9b1b2f]" aria-live="polite">
      {msg ?? ''}
    </p>
  );
}

export default function RSVPForm() {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(ref);
  const reduced = useReducedMotion();
  const uid = useId();
  const { rsvp, images } = invitation;
  const closed = Date.now() > rsvpDeadline.getTime();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [attendance, setAttendance] = useState<Attendance | ''>('');
  const [guestsRaw, setGuestsRaw] = useState('1');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<RsvpErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RsvpResult | null>(null);
  const confirmHeading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitBtn = useRef<HTMLButtonElement>(null);

  const values = { fullName, phone, attendance: attendance || undefined, guestsRaw };

  // Live re-validation once the guest has tried to submit
  useEffect(() => {
    if (submitted) setErrors(validateRsvp(values));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullName, phone, attendance, guestsRaw, submitted]);

  useEffect(() => {
    if (result && result.status !== 'error') confirmHeading.current?.focus();
  }, [result]);

  const ids = {
    name: `${uid}-name`,
    phone: `${uid}-phone`,
    guests: `${uid}-guests`,
    msg: `${uid}-msg`,
    att: `${uid}-att`,
  };

  const stepGuests = (delta: number) => {
    const n = Number(guestsRaw) || 0;
    setGuestsRaw(String(Math.min(rsvp.maxGuests, Math.max(1, n + delta))));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateRsvp(values);
    setErrors(errs);
    const firstInvalid = (['fullName', 'phone', 'attendance', 'guests'] as const).find((k) => errs[k]);
    if (firstInvalid) {
      const target = {
        fullName: ids.name,
        phone: ids.phone,
        attendance: `${ids.att}-accept`,
        guests: ids.guests,
      }[firstInvalid];
      document.getElementById(target)?.focus();
      return;
    }
    setBusy(true);
    // Note: submitRsvp opens WhatsApp synchronously, inside this click, so mobile browsers allow it.
    const res = await submitRsvp({
      fullName: fullName.trim(),
      phone: phone.trim(),
      attendance: attendance as Attendance,
      guests: attendance === 'accept' ? Number(guestsRaw) : 0,
      message: message.trim(),
    });
    setBusy(false);
    setResult(res);
    if (res.status !== 'error') {
      const r = submitBtn.current?.getBoundingClientRect();
      goldenBurst(r ? r.left + r.width / 2 : window.innerWidth / 2, r ? r.top : window.innerHeight / 2, 110, 1.3);
      sound.sfxSparkle();
    }
  };

  const reset = () => {
    setResult(null);
    setSubmitted(false);
    setErrors({});
  };

  const declined = attendance === 'decline';

  return (
    <Scene ref={ref} id="rsvp" labelledBy="rsvp-title" className="velvet grain overflow-hidden px-4 pb-[16svh] pt-[14svh]">
      {images.rsvpBackground && <img src={assetUrl(images.rsvpBackground)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40" onError={(e) => (e.currentTarget.style.display = 'none')} />}
      <div className="pointer-events-none absolute left-1/2 top-[40%] h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,189,120,0.14),transparent_62%)]" />

      <div className="relative mx-auto max-w-[620px]">
        {/* burgundy ribbon tied around the card */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[16%] z-[1] w-[clamp(20px,5vw,30px)] bg-gradient-to-r from-[#4e0a1c] via-burgundy to-[#4e0a1c] shadow-[0_0_10px_rgba(0,0,0,0.35)]">
          <div className="absolute inset-y-0 left-[3px] w-px bg-gold/60" />
          <div className="absolute inset-y-0 right-[3px] w-px bg-gold/60" />
        </div>
        <svg viewBox="-70 -40 140 130" className="pointer-events-none absolute left-[16%] top-[-30px] z-[3] w-[clamp(90px,22vw,130px)] -translate-x-[38%]" aria-hidden="true">
          <Bow x={0} y={0} s={1.1} color="burgundy" />
        </svg>
        <svg viewBox="0 0 400 200" className="pointer-events-none absolute -right-[12%] -top-[7%] z-[3] w-[min(52vw,300px)] overflow-visible" aria-hidden="true">
          <g className="anim-branch">
            <PineBranch seed={131} length={330} transform="translate(400 70) scale(-1 1) rotate(10)" snow />
          </g>
          <Bauble x={190} y={120} r={22} variant="gold" fluted />
          <Bauble x={240} y={150} r={15} variant="burgundy" />
        </svg>

        <div className="paper relative z-[2] rounded-[6px] px-[clamp(1.3rem,6.5vw,3.6rem)] pb-[clamp(2.4rem,8vw,3.6rem)] pt-[clamp(3rem,10vw,4.2rem)] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.8),0_0_0_1px_rgba(201,164,92,0.45)]">
          <div className="pointer-events-none absolute inset-[10px] rounded-[3px] border border-gold/60" />
          <GoldCorner className="pointer-events-none absolute left-2.5 top-2.5 w-[clamp(48px,12vw,80px)]" />
          <GoldCorner className="pointer-events-none absolute right-2.5 top-2.5 w-[clamp(48px,12vw,80px)] -scale-x-100" />
          <GoldCorner className="pointer-events-none absolute bottom-2.5 left-2.5 w-[clamp(48px,12vw,80px)] -scale-y-100" />
          <GoldCorner className="pointer-events-none absolute bottom-2.5 right-2.5 w-[clamp(48px,12vw,80px)] -scale-100" />

          <AnimatePresence mode="wait" initial={false}>
            {!result || result.status === 'error' ? (
              <motion.div key="form" initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, y: -14, filter: 'blur(4px)' }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
                <header className="text-center">
                  <p data-reveal className="font-serif text-[0.8rem] font-semibold uppercase tracking-[0.42em] text-burgundy/70">
                    Kindly Reply
                  </p>
                  <h2 id="rsvp-title" data-reveal className="mt-3 font-script text-[clamp(2.6rem,11vw,4.2rem)] leading-[1.08] text-burgundy">
                    {rsvp.heading}
                  </h2>
                  <p data-reveal className="mx-auto mt-3 max-w-[34ch] font-serif text-[clamp(1.1rem,4.2vw,1.3rem)] leading-relaxed italic text-burgundy-deep/85">
                    {rsvp.message.replace('\n', ' ')}
                  </p>
                  <div data-reveal className="my-5 flex justify-center">
                    <Flourish width={180} />
                  </div>
                  <p data-reveal className="font-serif text-[0.95rem] font-semibold uppercase tracking-[0.2em] text-burgundy/85">
                    Please reply by {deadlineLabel}
                  </p>
                </header>

                {closed ? (
                  <p className="mt-8 text-center font-serif text-xl italic text-burgundy" role="status">
                    The RSVP period has closed. Please contact {invitation.event.hostName} directly.
                  </p>
                ) : (
                  <form ref={formRef} noValidate onSubmit={onSubmit} className="mt-8 space-y-3" aria-describedby={result?.status === 'error' ? `${uid}-err` : undefined}>
                    <div>
                      <label htmlFor={ids.name} className="mb-1.5 block font-serif text-[1.05rem] font-semibold tracking-wide text-burgundy">
                        Full Name <span aria-hidden="true" className="text-gold">*</span>
                      </label>
                      <input id={ids.name} className="field" type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={!!errors.fullName} aria-describedby={`${ids.name}-e`} placeholder="Your name as it should appear" />
                      <FieldError id={`${ids.name}-e`} msg={errors.fullName} />
                    </div>

                    <div>
                      <label htmlFor={ids.phone} className="mb-1.5 block font-serif text-[1.05rem] font-semibold tracking-wide text-burgundy">
                        Phone Number <span aria-hidden="true" className="text-gold">*</span>
                      </label>
                      <input id={ids.phone} className="field" type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errors.phone} aria-describedby={`${ids.phone}-e`} placeholder="+60 12 345 6789" />
                      <FieldError id={`${ids.phone}-e`} msg={errors.phone} />
                    </div>

                    <fieldset aria-describedby={`${ids.att}-e`} aria-invalid={!!errors.attendance}>
                      <legend className="mb-2 block font-serif text-[1.05rem] font-semibold tracking-wide text-burgundy">
                        Will you attend? <span aria-hidden="true" className="text-gold">*</span>
                      </legend>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {(
                          [
                            ['accept', 'Joyfully Accept', 'With bells on'],
                            ['decline', 'Regretfully Decline', 'With warm wishes'],
                          ] as const
                        ).map(([val, label, sub]) => {
                          const checked = attendance === val;
                          return (
                            <label
                              key={val}
                              htmlFor={`${ids.att}-${val}`}
                              className={`relative flex min-h-[64px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-500 ${
                                checked ? 'border-burgundy bg-burgundy text-ivory shadow-[0_10px_24px_-8px_rgba(101,13,36,0.6)]' : 'border-gold/60 bg-ivory/60 text-burgundy hover:bg-gold/10'
                              }`}
                            >
                              <input id={`${ids.att}-${val}`} type="radio" name={`${uid}-attendance`} value={val} checked={checked} onChange={() => setAttendance(val)} className="peer sr-only" />
                              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${checked ? 'border-gold-rich' : 'border-gold'} peer-focus-visible:ring-2 peer-focus-visible:ring-gold-rich peer-focus-visible:ring-offset-2`}>
                                <span className={`h-2.5 w-2.5 rounded-full bg-gold-rich transition-transform duration-300 ${checked ? 'scale-100' : 'scale-0'}`} />
                              </span>
                              <span className="flex flex-col text-left">
                                <span className="font-serif text-[1.15rem] font-semibold">{label}</span>
                                <span className={`font-serif text-[0.95rem] italic ${checked ? 'text-champagne/85' : 'text-burgundy/60'}`}>{sub}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <FieldError id={`${ids.att}-e`} msg={errors.attendance} />
                    </fieldset>

                    <AnimatePresence initial={false}>
                      {!declined && (
                        <motion.div key="guests" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5 }} className="overflow-hidden">
                          <label htmlFor={ids.guests} className="mb-1.5 block font-serif text-[1.05rem] font-semibold tracking-wide text-burgundy">
                            Number of Guests <span className="font-normal italic text-burgundy/60">(including you, max {rsvp.maxGuests})</span>
                          </label>
                          <div className="flex items-stretch gap-2">
                            <button type="button" className="btn-outline !min-h-[50px] !px-0 w-[52px] text-xl" onClick={() => stepGuests(-1)} aria-label="One guest fewer" disabled={declined}>
                              −
                            </button>
                            <input
                              id={ids.guests}
                              className="field text-center"
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={rsvp.maxGuests}
                              step={1}
                              value={guestsRaw}
                              disabled={declined}
                              onChange={(e) => setGuestsRaw(e.target.value)}
                              aria-invalid={!!errors.guests}
                              aria-describedby={`${ids.guests}-e`}
                            />
                            <button type="button" className="btn-outline !min-h-[50px] !px-0 w-[52px] text-xl" onClick={() => stepGuests(1)} aria-label="One more guest" disabled={declined}>
                              +
                            </button>
                          </div>
                          <FieldError id={`${ids.guests}-e`} msg={errors.guests} />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div>
                      <label htmlFor={ids.msg} className="mb-1.5 block font-serif text-[1.05rem] font-semibold tracking-wide text-burgundy">
                        Message to the Host <span className="font-normal italic text-burgundy/60">(optional)</span>
                      </label>
                      <textarea id={ids.msg} className="field min-h-[110px] resize-y" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="A festive note for the family…" />
                    </div>

                    {result?.status === 'error' && (
                      <p id={`${uid}-err`} role="alert" className="rounded-lg border border-[#9b1b2f]/40 bg-[#9b1b2f]/5 px-4 py-3 text-center font-serif text-lg italic text-[#9b1b2f]">
                        {result.message}
                      </p>
                    )}

                    <div className="pt-4 text-center">
                      <button ref={submitBtn} type="submit" className="btn-gold w-full sm:w-auto sm:px-10" disabled={busy}>
                        {rsvp.method === 'whatsapp' && <IconWhatsApp className="h-5 w-5" />}
                        {busy ? 'Preparing…' : 'Send My Christmas RSVP'}
                      </button>
                      <p className="mt-3 font-serif text-[0.98rem] italic text-burgundy/65">
                        {rsvp.method === 'whatsapp' ? 'Your reply will open in WhatsApp, ready for you to send to the host.' : 'Your reply will be sent securely to the host.'}
                      </p>
                      {rsvp.method === 'whatsapp' && rsvp.whatsappNumberIsPlaceholder && (
                        <p className="mx-auto mt-3 max-w-[40ch] rounded-md border border-dashed border-gold/70 px-3 py-2 font-serif text-[0.9rem] text-burgundy/70">
                          Preview mode: the host&rsquo;s WhatsApp number is still a temporary placeholder (+{rsvp.whatsappNumber}).
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="done"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotateX: -12 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
                className="py-6 text-center"
                role="status"
              >
                <motion.svg viewBox="-60 -60 120 120" className="mx-auto h-24 w-24" aria-hidden="true" initial={reduced ? false : { rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }}>
                  <circle r={56} fill="url(#g-glow-soft)" />
                  <circle r={34} fill="none" stroke="url(#g-gold)" strokeWidth={1.5} />
                  <motion.path d="M-14 1 L-4 11 L16 -11" fill="none" stroke="#650d24" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.9 }} />
                </motion.svg>
                {result.status === 'recorded' ? (
                  <>
                    <h3 ref={confirmHeading} tabIndex={-1} className="mt-4 font-script text-[clamp(2.4rem,10vw,3.6rem)] leading-tight text-burgundy outline-none">
                      Thank You!
                    </h3>
                    <p className="mx-auto mt-3 max-w-[34ch] font-serif text-xl leading-relaxed text-burgundy-deep/85">
                      Your RSVP has been received by {invitation.event.hostName}. We can&rsquo;t wait to celebrate with you.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 ref={confirmHeading} tabIndex={-1} className="mt-4 font-script text-[clamp(2.4rem,10vw,3.6rem)] leading-tight text-burgundy outline-none">
                      Almost There!
                    </h3>
                    <p className="mx-auto mt-3 max-w-[36ch] font-serif text-xl leading-relaxed text-burgundy-deep/85">
                      Your Christmas RSVP has been prepared in WhatsApp. <strong className="font-semibold text-burgundy">Tap &ldquo;Send&rdquo; in WhatsApp</strong> to deliver it to the host — it hasn&rsquo;t been sent yet.
                    </p>
                    <div className="mt-7 flex flex-col items-center gap-3">
                      <a href={result.status === 'handoff' ? result.url : '#'} target="_blank" rel="noopener noreferrer" className="btn-gold">
                        <IconWhatsApp className="h-5 w-5" />
                        {result.status === 'handoff' && result.opened ? 'Open WhatsApp Again' : 'Open WhatsApp'}
                      </a>
                    </div>
                  </>
                )}
                <button type="button" onClick={reset} className="mt-6 font-serif text-lg italic text-burgundy underline decoration-gold underline-offset-4 hover:text-burgundy-deep">
                  Edit my reply
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Scene>
  );
}
