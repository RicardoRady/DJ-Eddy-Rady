'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  BellRing,
  Calendar,
  MapPin,
  CheckCircle2,
  Send,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { TOUR_DATES, type TourRegion, type TourDateItem } from '@/lib/catalog';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useFirebase } from '@/components/providers/FirebaseProvider';

const REGIONS: TourRegion[] = ['All', 'Europe', 'North America', 'Asia', 'Middle East'];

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

interface BookingConfirmation {
  referenceCode: string;
  organization: string;
  cityVenue: string;
  eventDate: string;
  eventType: string;
}

export function TourAndBookingSection() {
  const { user, authReady, signInWithGoogle, showToast } = useFirebase();
  const [selectedRegion, setSelectedRegion] = useState<TourRegion>('All');
  const [savedRemindersState, setSavedRemindersState] = useState<Record<string, string>>({});
  const savedReminders = user?.emailVerified ? savedRemindersState : {};
  const [togglingTourId, setTogglingTourId] = useState<string | null>(null);

  // Promoter Booking Form State
  const [promoterName, setPromoterName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState<(typeof EVENT_TYPES)[number]>('Festival Mainstage');
  const [cityVenue, setCityVenue] = useState('');
  const [eventDate, setEventDate] = useState('2027-07-17');
  const [capacity, setCapacity] = useState<(typeof CAPACITIES)[number]>('5,000 - 15,000');
  const [budgetTier, setBudgetTier] = useState<(typeof BUDGET_TIERS)[number]>('$25k - $50k');
  const [riderNotes, setRiderNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // Sync user's saved tour reminders from Firestore
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const remindersQuery = query(
      collection(db, 'tour_reminders'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      remindersQuery,
      (snapshot) => {
        const nextMap: Record<string, string> = {};
        snapshot.docs.forEach((d) => {
          const data = d.data();
          if (typeof data.tourId === 'string') {
            nextMap[data.tourId] = d.id;
          }
        });
        setSavedRemindersState(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'tour_reminders');
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const filteredDates = useMemo(() => {
    if (selectedRegion === 'All') return TOUR_DATES;
    return TOUR_DATES.filter((item) => item.region === selectedRegion);
  }, [selectedRegion]);

  const handleToggleReminder = async (tour: TourDateItem) => {
    if (!user || !user.emailVerified) {
      showToast('Member Sign-In', 'Sign in with Google to save show reminders to your profile.');
      await signInWithGoogle();
      return;
    }

    setTogglingTourId(tour.id);
    const existingDocId = savedReminders[tour.id];

    try {
      if (existingDocId) {
        await deleteDoc(doc(db, 'tour_reminders', existingDocId));
        showToast('Reminder Removed', `Removed tour reminder for ${tour.city}.`);
      } else {
        const reminderDocId = `${user.uid}_${tour.id}`;
        await setDoc(doc(db, 'tour_reminders', reminderDocId), {
          userId: user.uid,
          tourId: tour.id,
          city: tour.city.slice(0, 100),
          eventDate: tour.dateISO.slice(0, 32),
          createdAt: serverTimestamp(),
        });
        showToast(
          'Tour Reminder Saved',
          `You will be alerted ahead of ${tour.city} (${tour.day} ${tour.month} ${tour.year}).`
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tour_reminders');
    } finally {
      setTogglingTourId(null);
    }
  };

  const prefillBookingFromTour = (tour: TourDateItem) => {
    setCityVenue(`${tour.city}, ${tour.country} — Similar Routing Window`);
    setEventType(
      tour.eventType.toLowerCase().includes('festival') ? 'Festival Mainstage' : 'Club Headline'
    );
    const el = document.getElementById('booking');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = promoterName.trim();
    const cleanOrg = organization.trim();
    const cleanEmail = email.trim();
    const cleanCity = cityVenue.trim();
    const cleanNotes = riderNotes.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setFormError('Please enter your full name (2–100 characters).');
      return;
    }
    if (cleanOrg.length < 2 || cleanOrg.length > 120) {
      setFormError('Please enter your festival, club, or agency name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 160) {
      setFormError('Please provide a valid work email address.');
      return;
    }
    if (cleanCity.length < 2 || cleanCity.length > 160) {
      setFormError('Please specify the target city and venue.');
      return;
    }
    if (eventDate.length < 8) {
      setFormError('Please choose a target event date.');
      return;
    }
    if (cleanNotes.length > 1500) {
      setFormError('Technical rider notes must be 1,500 characters or fewer.');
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
      showToast('Booking Inquiry Received', `Reference ${refCode} logged for DJ Eddy Rady management.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `booking_inquiries/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="tour" className="py-24 lg:py-32 bg-[#050505] border-b border-[#27272A]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-24">
        {/* Part 1: Dynamic Tour Calendar */}
        <div className="space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-light tracking-widest text-zinc-400">
                02. World Tour Calendar
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
                Horizon Live 2026–2027 routing.
              </h2>
            </div>

            {/* Region Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter tour by region">
              {REGIONS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-white text-[#050505] border-white font-bold'
                        : 'bg-[#0F0F11] text-zinc-400 border-[#27272A] font-light hover:text-white hover:border-zinc-500'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#27272A] divide-y divide-[#27272A]">
            {filteredDates.map((tour, idx) => {
              const isReminded = Boolean(savedReminders[tour.id]);
              const isBusy = togglingTourId === tour.id;

              return (
                <motion.div
                  key={tour.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                  className="py-6 px-3 sm:px-4 hover:bg-[#0C0C0F] transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  {/* Date Column */}
                  <div className="md:col-span-2 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl sm:text-3xl font-bold text-white">{tour.day}</span>
                    <span className="text-xs font-semibold tracking-wider text-zinc-400">
                      {tour.month} {tour.year}
                    </span>
                  </div>

                  {/* City & Venue */}
                  <div className="md:col-span-5 space-y-1">
                    <div className="flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-white">
                      <span>{tour.city}</span>
                      <span className="text-zinc-500 font-light">/</span>
                      <span className="text-zinc-300 font-light text-sm">{tour.country}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-light text-zinc-400">
                      <span>{tour.venue}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tour.eventType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{tour.capacity} Cap</span>
                    </div>
                  </div>

                  {/* Availability Status (Unboxed clean text) */}
                  <div className="md:col-span-2 text-xs">
                    <span
                      className={
                        tour.status === 'Sold Out'
                          ? 'text-zinc-500 line-through font-light'
                          : tour.status === 'Low Tickets'
                          ? 'text-white font-semibold'
                          : 'text-zinc-300 font-light'
                      }
                    >
                      {tour.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="md:col-span-3 flex items-center md:justify-end gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleReminder(tour)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs border transition-colors whitespace-nowrap shrink-0 ${
                        isReminded
                          ? 'bg-white text-[#050505] border-white font-bold'
                          : 'bg-[#0F0F11] text-zinc-200 border-[#27272A] font-light hover:border-white'
                      }`}
                    >
                      {isReminded ? (
                        <>
                          <BellRing className="w-3.5 h-3.5" />
                          Reminded
                        </>
                      ) : (
                        <>
                          <Bell className="w-3.5 h-3.5" />
                          Remind Me
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => prefillBookingFromTour(tour)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-light text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      Routing Inquiry
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Immersive Event Promoter Booking Inquiry Form */}
        <div id="booking" className="pt-14 border-t border-[#27272A] scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Desk Briefing */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-light tracking-widest text-zinc-400">
                  03. Promoter Booking Desk
                </p>
                <h3 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
                  Book DJ Eddy Rady for your festival or headline show.
                </h3>
                <p className="text-sm font-light text-zinc-400 leading-relaxed">
                  Direct routing for talent buyers, festival directors, and hospitality partners.
                  Submissions are encrypted and routed immediately to management with a tracked
                  reference ID.
                </p>
              </div>

              <div className="border border-[#27272A] bg-[#0F0F11] p-6 space-y-5">
                <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                  <Sliders className="w-4 h-4 text-zinc-300" />
                  Standard Mainstage Technical Specs
                </div>
                <div className="space-y-3 text-xs font-light text-zinc-400 divide-y divide-[#1E1E22]">
                  <div className="pt-2 flex justify-between gap-4">
                    <span className="text-zinc-500">Decks</span>
                    <span className="text-zinc-200 text-right">4x Pioneer CDJ-3000 (Linked)</span>
                  </div>
                  <div className="pt-3 flex justify-between gap-4">
                    <span className="text-zinc-500">Mixer</span>
                    <span className="text-zinc-200 text-right">Pioneer DJM-A9 or V10</span>
                  </div>
                  <div className="pt-3 flex justify-between gap-4">
                    <span className="text-zinc-500">Visual Sync</span>
                    <span className="text-zinc-200 text-right">SMPTE Timecode + ShowKontrol</span>
                  </div>
                  <div className="pt-3 flex justify-between gap-4">
                    <span className="text-zinc-500">Response SLA</span>
                    <span className="text-zinc-200 text-right">Within 24 Business Hours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Promoter Form */}
            <div className="lg:col-span-7 border border-[#27272A] bg-[#0F0F11] p-6 sm:p-10">
              {confirmation ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 py-4"
                >
                  <div className="flex items-center gap-3 text-white">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <h4 className="text-2xl font-bold tracking-tight">Booking Inquiry Logged</h4>
                  </div>
                  <p className="text-sm font-light text-zinc-400 leading-relaxed">
                    Thank you. DJ Eddy Rady’s booking team has received your inquiry and will reply
                    with routing availability, technical rider documents, and fee confirmation.
                  </p>

                  <div className="border border-[#27272A] bg-[#050505] p-6 space-y-3 text-xs">
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Reference Code</span>
                      <span className="font-bold text-white tabular-nums">
                        {confirmation.referenceCode}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Organization</span>
                      <span className="text-zinc-200">{confirmation.organization}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Event Format</span>
                      <span className="text-zinc-200">{confirmation.eventType}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">City &amp; Venue</span>
                      <span className="text-zinc-200 text-right">{confirmation.cityVenue}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-500">Target Date</span>
                      <span className="text-zinc-200 tabular-nums">{confirmation.eventDate}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="bk-name" className="block text-xs font-semibold text-zinc-300">
                        Promoter / Talent Buyer Name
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

                    <div className="space-y-2">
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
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

                    <div className="space-y-2">
                      <label htmlFor="bk-date" className="block text-xs font-semibold text-zinc-300">
                        Target Event Date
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

                  <div className="space-y-2">
                    <label htmlFor="bk-venue" className="block text-xs font-semibold text-zinc-300">
                      City, Country &amp; Venue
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
                        placeholder="Amsterdam, Netherlands — Ziggo Dome"
                        className="w-full bg-[#050505] border border-[#27272A] pl-10 pr-4 py-3 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="bk-type" className="block text-xs font-semibold text-zinc-300">
                        Event Type
                      </label>
                      <select
                        id="bk-type"
                        value={eventType}
                        onChange={(e) =>
                          setEventType(e.target.value as (typeof EVENT_TYPES)[number])
                        }
                        className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                      >
                        {EVENT_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="bk-cap" className="block text-xs font-semibold text-zinc-300">
                        Expected Capacity
                      </label>
                      <select
                        id="bk-cap"
                        value={capacity}
                        onChange={(e) =>
                          setCapacity(e.target.value as (typeof CAPACITIES)[number])
                        }
                        className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                      >
                        {CAPACITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="bk-budget" className="block text-xs font-semibold text-zinc-300">
                        Talent Budget Tier
                      </label>
                      <select
                        id="bk-budget"
                        value={budgetTier}
                        onChange={(e) =>
                          setBudgetTier(e.target.value as (typeof BUDGET_TIERS)[number])
                        }
                        className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-3 text-xs font-light text-white focus:outline-none focus:border-white"
                      >
                        {BUDGET_TIERS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="bk-notes" className="block text-xs font-semibold text-zinc-300">
                      Production, Lineup &amp; Technical Rider Notes (Optional)
                    </label>
                    <textarea
                      id="bk-notes"
                      rows={4}
                      maxLength={1500}
                      value={riderNotes}
                      onChange={(e) => setRiderNotes(e.target.value)}
                      placeholder="Set duration, stage lighting/LED wall specs, airport transfer notes..."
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

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <span className="text-xs font-light text-zinc-500">
                      Direct management encryption · Private inquiry
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-7 py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submitting ? 'Submitting Inquiry...' : 'Submit Booking Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
