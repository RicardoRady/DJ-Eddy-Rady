'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, MapPin, CheckCircle2, Send, ChevronDown } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useFirebase } from '@/components/providers/FirebaseProvider';

const EVENT_TYPES = [
  'Festival Mainstage',
  'Club Headline',
  'Private / Brand Showcase',
  'Residency',
] as const;

const CAPACITIES = [
  'Under 1,000',
  '1,000 - 5,000',
  '5,000 - 15,000',
  '15,000+ Mainstage',
] as const;

const BUDGET_TIERS = ['$10k - $25k', '$25k - $50k', '$50k - $100k', '$100k+'] as const;

export interface BookingPrefill {
  cityVenue?: string;
  eventType?: (typeof EVENT_TYPES)[number];
}

interface BookingConfirmation {
  referenceCode: string;
  organization: string;
  cityVenue: string;
  eventDate: string;
  eventType: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ACCORDION_ITEMS = [
  {
    id: 'rider',
    title: 'Technical Rider & Booth Specs',
    rows: [
      { label: 'Decks', value: '4x Pioneer CDJ-3000 (Pro DJ Link)' },
      { label: 'Mixer', value: 'Pioneer DJM-A9 or DJM-V10' },
      { label: 'Visual Sync', value: 'SMPTE Timecode + ShowKontrol' },
      { label: 'Monitoring', value: 'Dual high-headroom booth wedges + sub' },
    ],
  },
  {
    id: 'faq',
    title: 'Promoter Booking FAQ',
    rows: [
      { label: 'Response Time', value: 'Within 24 business hours' },
      { label: 'Set Formats', value: '60–90m Festival · 2–3h Club Headline' },
      { label: 'Travel Party', value: 'Artist + Tour Manager / Visual Operator' },
      { label: 'Press Kit', value: 'Delivered upon date availability match' },
    ],
  },
];

export function BookingView({
  prefill,
  onClearPrefill,
}: {
  prefill: BookingPrefill | null;
  onClearPrefill: () => void;
}) {
  const { showToast } = useFirebase();

  const [promoterName, setPromoterName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState<(typeof EVENT_TYPES)[number]>(
    prefill?.eventType ?? 'Festival Mainstage'
  );
  const [cityVenue, setCityVenue] = useState(prefill?.cityVenue ?? '');
  const [eventDate, setEventDate] = useState('2027-07-17');
  const [capacity, setCapacity] = useState<(typeof CAPACITIES)[number]>('5,000 - 15,000');
  const [budgetTier, setBudgetTier] = useState<(typeof BUDGET_TIERS)[number]>('$25k - $50k');
  const [riderNotes, setRiderNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = promoterName.trim();
    const cleanOrg = organization.trim();
    const cleanEmail = email.trim();
    const cleanCity = cityVenue.trim();
    const cleanNotes = riderNotes.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setFormError('Enter your full name (2–100 characters).');
      return;
    }
    if (cleanOrg.length < 2 || cleanOrg.length > 120) {
      setFormError('Enter your festival, club, or agency name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 160) {
      setFormError('Enter a valid work email address.');
      return;
    }
    if (cleanCity.length < 2 || cleanCity.length > 160) {
      setFormError('Specify the target city and venue.');
      return;
    }
    if (eventDate.length < 8) {
      setFormError('Select a target event date.');
      return;
    }
    if (cleanNotes.length > 1500) {
      setFormError('Rider notes must be 1,500 characters or fewer.');
      return;
    }

    setSubmitting(true);
    const refCode = `ER-BK-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const docId = `bk_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    try {
      const payload: Record<string, unknown> = {
        referenceCode: refCode,
        promoterName: cleanName,
        organization: cleanOrg,
        email: cleanEmail,
        eventType,
        cityVenue: cleanCity,
        eventDate,
        capacity,
        budgetTier,
        status: 'submitted',
        createdAt: serverTimestamp(),
      };
      if (cleanNotes.length > 0) {
        payload.riderNotes = cleanNotes;
      }

      await setDoc(doc(db, 'booking_inquiries', docId), payload);

      setConfirmation({
        referenceCode: refCode,
        organization: cleanOrg,
        cityVenue: cleanCity,
        eventDate,
        eventType,
      });
      setPromoterName('');
      setOrganization('');
      setEmail('');
      setCityVenue('');
      setRiderNotes('');
      onClearPrefill();
      showToast('Inquiry Logged', `Reference ${refCode} sent to DJ Eddy Rady management.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `booking_inquiries/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-14 lg:py-24 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Minimal Header & Expandable Accordions */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <p className="text-xs font-light tracking-widest text-zinc-400">
                Global Bookings · Amsterdam Desk
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
                Book DJ Eddy Rady.
              </h1>
              <p className="text-sm font-light text-zinc-300/90 leading-relaxed max-w-sm">
                Festivals, headline club shows, and brand showcases. Direct reply within 24 hours.
              </p>
            </div>

            {/* Expandable Secondary Specs & FAQs */}
            <div className="border-t border-b border-[#27272A] divide-y divide-[#27272A]">
              {ACCORDION_ITEMS.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between text-xs font-semibold text-zinc-200 hover:text-white transition-colors py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-white' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.26, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 space-y-2.5 text-xs font-light">
                            {item.rows.map((row) => (
                              <div key={row.label} className="flex justify-between gap-4">
                                <span className="text-zinc-400">{row.label}</span>
                                <span className="text-zinc-200 text-right">{row.value}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Promoter Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="lg:col-span-7 border border-[#27272A] bg-[#0F0F11] p-6 sm:p-10"
          >
            {confirmation ? (
              <div className="space-y-6 py-4">
                <div className="flex items-center gap-3 text-white">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <h2 className="text-2xl font-bold tracking-tight">Inquiry Received</h2>
                </div>
                <p className="text-sm font-light text-zinc-400">
                  Your booking request has been logged with management.
                </p>

                <div className="border border-[#27272A] bg-[#050505] p-6 space-y-3 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Reference</span>
                    <span className="font-bold text-white tabular-nums">
                      {confirmation.referenceCode}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Organization</span>
                    <span className="text-zinc-200">{confirmation.organization}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Format</span>
                    <span className="text-zinc-200">{confirmation.eventType}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">City &amp; Venue</span>
                    <span className="text-zinc-200 text-right">{confirmation.cityVenue}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500">Date</span>
                    <span className="text-zinc-200 tabular-nums">{confirmation.eventDate}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  New Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-name" className="block text-xs font-semibold text-zinc-300">
                      Your Name
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      required
                      maxLength={100}
                      value={promoterName}
                      onChange={(e) => setPromoterName(e.target.value)}
                      placeholder="Alex van Dijk"
                      className="w-full bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-org" className="block text-xs font-semibold text-zinc-300">
                      Festival / Club / Agency
                    </label>
                    <input
                      id="bk-org"
                      type="text"
                      required
                      maxLength={120}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Horizon Live Events"
                      className="w-full bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-email" className="block text-xs font-semibold text-zinc-300">
                      Work Email
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="bookings@festival.com"
                      className="w-full bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-date" className="block text-xs font-semibold text-zinc-300">
                      Event Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="bk-date"
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full bg-[#050505] border border-[#27272A] pl-10 pr-4 py-3 text-sm font-light text-white tabular-nums focus:outline-none focus:border-white transition-colors [color-scheme:dark]"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-venue" className="block text-xs font-semibold text-zinc-300">
                    City &amp; Venue
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="bk-venue"
                      type="text"
                      required
                      maxLength={160}
                      value={cityVenue}
                      onChange={(e) => setCityVenue(e.target.value)}
                      placeholder="Amsterdam, NL — Ziggo Dome"
                      className="w-full bg-[#050505] border border-[#27272A] pl-10 pr-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="bk-type" className="block text-xs font-semibold text-zinc-300">
                      Format
                    </label>
                    <select
                      id="bk-type"
                      value={eventType}
                      onChange={(e) =>
                        setEventType(e.target.value as (typeof EVENT_TYPES)[number])
                      }
                      className="w-full bg-[#050505] border border-[#27272A] px-3 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-cap" className="block text-xs font-semibold text-zinc-300">
                      Capacity
                    </label>
                    <select
                      id="bk-cap"
                      value={capacity}
                      onChange={(e) =>
                        setCapacity(e.target.value as (typeof CAPACITIES)[number])
                      }
                      className="w-full bg-[#050505] border border-[#27272A] px-3 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                    >
                      {CAPACITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="bk-budget" className="block text-xs font-semibold text-zinc-300">
                      Budget Tier
                    </label>
                    <select
                      id="bk-budget"
                      value={budgetTier}
                      onChange={(e) =>
                        setBudgetTier(e.target.value as (typeof BUDGET_TIERS)[number])
                      }
                      className="w-full bg-[#050505] border border-[#27272A] px-3 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                    >
                      {BUDGET_TIERS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-notes" className="block text-xs font-semibold text-zinc-300">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    maxLength={1500}
                    value={riderNotes}
                    onChange={(e) => setRiderNotes(e.target.value)}
                    placeholder="Set length, production setup, or travel notes..."
                    className="w-full bg-[#050505] border border-[#27272A] px-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors resize-none"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="border border-zinc-600 bg-[#18181B] px-4 py-3 text-xs font-light text-white"
                  >
                    {formError}
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-7 py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Sending...' : 'Submit Inquiry'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
