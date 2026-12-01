'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Bell, BellRing, ArrowUpRight } from 'lucide-react';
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
import type { BookingPrefill } from '@/components/BookingView';

const REGIONS: TourRegion[] = ['All', 'Europe', 'North America', 'Asia', 'Middle East'];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EventsViewProps {
  onBookDate: (prefill?: BookingPrefill) => void;
}

export function EventsView({ onBookDate }: EventsViewProps) {
  const { user, authReady, signInWithGoogle, showToast } = useFirebase();
  const [selectedRegion, setSelectedRegion] = useState<TourRegion>('All');
  const [savedRemindersState, setSavedRemindersState] = useState<Record<string, string>>({});
  const [togglingTourId, setTogglingTourId] = useState<string | null>(null);

  const savedReminders = user?.emailVerified ? savedRemindersState : {};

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
      showToast('Member Sign-In', 'Sign in with Google to save tour reminders.');
      await signInWithGoogle();
      return;
    }

    setTogglingTourId(tour.id);
    const existingDocId = savedReminders[tour.id];

    try {
      if (existingDocId) {
        await deleteDoc(doc(db, 'tour_reminders', existingDocId));
        showToast('Reminder Removed', `${tour.city} removed from your reminders.`);
      } else {
        const reminderDocId = `${user.uid}_${tour.id}`;
        await setDoc(doc(db, 'tour_reminders', reminderDocId), {
          userId: user.uid,
          tourId: tour.id,
          city: tour.city.slice(0, 100),
          eventDate: tour.dateISO.slice(0, 32),
          createdAt: serverTimestamp(),
        });
        showToast('Reminder Saved', `${tour.city} · ${tour.day} ${tour.month} ${tour.year}`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tour_reminders');
    } finally {
      setTogglingTourId(null);
    }
  };

  return (
    <section className="py-14 lg:py-24 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-10">
        {/* Clean Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              World Tour · 2026–2027
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
              Live Dates.
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onBookDate()}
            className="w-fit inline-flex items-center gap-2 bg-white text-[#050505] px-6 py-3 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-[background-color,transform] duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
          >
            Book a Date
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dedicated Region Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by region">
            {REGIONS.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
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

          <p className="text-xs font-light text-zinc-500 tabular-nums">
            {filteredDates.length} {filteredDates.length === 1 ? 'Show' : 'Shows'}
          </p>
        </div>

        {/* Staggered Tour Schedule Rows */}
        <motion.div
          key={selectedRegion}
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
          className="border-t border-b border-[#27272A] divide-y divide-[#27272A]"
        >
          {filteredDates.map((tour) => {
            const isReminded = Boolean(savedReminders[tour.id]);
            const isBusy = togglingTourId === tour.id;

            return (
              <motion.div
                key={tour.id}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.38, ease: EASE_OUT },
                  },
                }}
                className="group py-6 px-3 sm:px-5 hover:bg-[#0D0D10] transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-2 flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-bold text-white">{tour.day}</span>
                  <span className="text-xs font-semibold tracking-wider text-zinc-400">
                    {tour.month} {tour.year}
                  </span>
                </div>

                <div className="md:col-span-5 space-y-1">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-white">
                    <span>{tour.city}</span>
                    <span className="text-zinc-600 font-light">/</span>
                    <span className="text-zinc-400 font-light text-sm">{tour.country}</span>
                  </div>
                  <p className="text-xs font-light text-zinc-400">
                    {tour.venue} · {tour.capacity} Cap
                  </p>
                </div>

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

                <div className="md:col-span-3 flex items-center md:justify-end gap-4">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleReminder(tour)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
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
                    onClick={() =>
                      onBookDate({
                        cityVenue: `${tour.city}, ${tour.country}`,
                        eventType: tour.eventType.toLowerCase().includes('festival')
                          ? 'Festival Mainstage'
                          : 'Club Headline',
                      })
                    }
                    className="text-xs font-light text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inquire
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
