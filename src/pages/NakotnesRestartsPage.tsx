import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  Newspaper,
  Users,
  X,
  CheckCircle2,
  Compass,
  MessageSquare,
  Globe,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import {
  NAKOTNES_RESTARTS_CONFIG,
  YOUTH_NAV_TABS,
  YOUTH_MISSION,
  YOUTH_LEADER,
  YOUTH_TEAM_MEMBERS,
  YOUTH_ACTIVITIES,
  YOUTH_NEWS,
  YOUTH_EVENTS,
  type YouthNewsItem,
  type YouthEventItem,
} from '../config/nakotnesRestarts';
import { NakotnesGallery } from '../components/nakotnes/NakotnesGallery';
import { NakotnesApplicationForm } from '../components/nakotnes/NakotnesApplicationForm';
import {
  NakotnesSocialBar,
  NakotnesMobileSocialIcons,
} from '../components/nakotnes/NakotnesSocialBar';

export default function NakotnesRestartsPage() {
  useSEO({
    title: 'Nākotnes restarts — Jauniešu organizācija | Latvijas Restarts',
    description:
      'Jauniešu organizācija biedrības “Latvijas restarts” paspārnē. Tava karjera sākas ar drosmīgu pirmo soli.',
    noIndex: !NAKOTNES_RESTARTS_CONFIG.isPublic,
    ogImage: `${window.location.origin}${NAKOTNES_RESTARTS_CONFIG.heroImage}`,
  });

  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const illustrationY = useTransform(heroScroll, [0, 1], [0, prefersReducedMotion ? 0 : 28]);
  const illustrationScale = useTransform(heroScroll, [0, 1], [1.08, prefersReducedMotion ? 1.08 : 1.11]);

  const [activeTab, setActiveTab] = useState<string>('kas-mes-esam');
  const [formInView, setFormInView] = useState<boolean>(false);
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);
  const [selectedNews, setSelectedNews] = useState<YouthNewsItem | null>(null);
  const [heroImageError, setHeroImageError] = useState<boolean>(false);
  const [leaderImageError, setLeaderImageError] = useState<boolean>(false);

  // Track active anchor section reliably on both mobile and desktop regardless of section height
  useEffect(() => {
    const updateActiveTab = () => {
      const navEl = document.getElementById('nakotnes-anchor-nav');
      const stickyOffset = (navEl ? navEl.getBoundingClientRect().bottom : 168) + 32;
      let currentId = YOUTH_NAV_TABS[0].id;
      for (const tab of YOUTH_NAV_TABS) {
        const el = document.getElementById(tab.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= stickyOffset) {
          currentId = tab.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        currentId = YOUTH_NAV_TABS[YOUTH_NAV_TABS.length - 1].id;
      }
      setActiveTab(currentId);
    };

    updateActiveTab();
    window.addEventListener('scroll', updateActiveTab, { passive: true });
    window.addEventListener('resize', updateActiveTab, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveTab);
      window.removeEventListener('resize', updateActiveTab);
    };
  }, []);

  // Hide mobile sticky bottom bar when #pieteiksanas form is visible (zero overlap)
  useEffect(() => {
    const formSection = document.getElementById('pieteiksanas');
    if (!formSection) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setFormInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.08 }
    );
    observer.observe(formSection);
    return () => observer.disconnect();
  }, []);

  // Show mobile sticky bottom dock only after the user starts scrolling
  useEffect(() => {
    const handleScroll = () => setHasScrolled(window.scrollY > 100);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close article modal on Escape
  useEffect(() => {
    if (!selectedNews) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNews(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedNews]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    setActiveTab(sectionId);
    el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleQuickEventRegister = (event: YouthEventItem) => {
    if (event.registrationUrl) {
      window.open(event.registrationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    scrollToSection('pieteiksanas');
  };

  const activityIcons: Record<string, React.ReactNode> = {
    'jauniesu-iniciativas': <Compass className="w-5 h-5 text-latvia-red" aria-hidden="true" />,
    'tiksanas-ar-nozaru-lideriem': (
      <MessageSquare className="w-5 h-5 text-latvia-red" aria-hidden="true" />
    ),
    'es-prezidentura-2028': <Globe className="w-5 h-5 text-latvia-red" aria-hidden="true" />,
  };

  return (
    <div className="font-display bg-white text-zinc-900 overflow-x-clip">
      {/* HERO SECTION (#F3F1ED) */}
      <section
        ref={heroRef}
        className="relative pt-20 overflow-hidden"
        style={{ backgroundColor: NAKOTNES_RESTARTS_CONFIG.heroBgColor }}
      >
        <div className="max-w-7xl mx-auto px-6 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-center pt-2 md:pt-3 pb-1 md:pb-1">
            {/* Left Headline Block */}
            <div className="lg:col-span-8">
              <p className="font-display text-xs md:text-sm font-bold tracking-[0.16em] text-zinc-600 uppercase mb-1.5 md:mb-2">
                JAUNIEŠU ORGANIZĀCIJA
              </p>
              <h1
                className="font-display font-black tracking-tight leading-[0.96] text-zinc-900 mb-2 md:mb-3"
                style={{ fontSize: 'clamp(2rem, 4.8vw, 3.85rem)', textWrap: 'balance' }}
              >
                <span className="block">NĀKOTNES</span>
                <span className="block text-latvia-red">RESTARTS</span>
              </h1>
              <p className="font-display text-sm sm:text-base md:text-lg text-zinc-700 leading-snug md:leading-relaxed max-w-2xl">
                Jauniešu organizācija biedrības “Latvijas restarts” paspārnē. Tava karjera sākas ar drosmīgu pirmo soli.
              </p>
            </div>

            {/* Desktop Elevated Quick-Apply Card (stays on the right above/overlapping hero on lg+) */}
            <div className="hidden lg:flex lg:col-span-4 lg:justify-end">
              <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-sm px-7 py-7 w-full max-w-[300px] min-h-[245px] flex flex-col justify-between text-center">
                <div>
                  <p className="font-display text-xs font-bold tracking-[0.14em] text-latvia-red uppercase mb-3">
                    PIETEIKŠANĀS
                  </p>
                  <p className="font-display text-[17px] font-medium text-zinc-800 leading-relaxed text-center">
                    Pievienojies komandai 30 sekundēs — tikai 6 lauki, bez dokumentiem.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('pieteiksanas')}
                  className="mt-5 w-full min-h-[48px] px-5 py-3 rounded-full bg-latvia-red hover:bg-zinc-900 text-white font-display font-bold text-sm tracking-wide uppercase transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-latvia-red"
                >
                  <span>PIETEIKTIES</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated V. Lakše Illustration & Parallax Layer (restored size, shifted upward so anchor nav fits above fold) */}
        <div
          className="relative z-10 w-full mt-4 sm:mt-1 md:-mt-6 lg:-mt-[38px] overflow-hidden pointer-events-none select-none"
          aria-hidden="false"
        >
          {!heroImageError ? (
            <motion.div
              style={{ y: illustrationY, scale: illustrationScale }}
              className="w-full max-w-[1440px] mx-auto px-2 sm:px-6 will-change-transform flex justify-center origin-center"
            >
              <img
                src={NAKOTNES_RESTARTS_CONFIG.heroImage}
                alt={NAKOTNES_RESTARTS_CONFIG.heroImageAlt}
                width={2800}
                height={1163}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageError(true)}
                className="w-auto max-w-full max-h-[190px] sm:max-h-[250px] md:max-h-[290px] lg:max-h-[310px] xl:max-h-[340px] h-auto block object-contain"
              />
            </motion.div>
          ) : (
            <div className="max-w-7xl mx-auto px-6 py-8 text-center text-zinc-500">
              <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/50 py-8 px-6">
                <p className="font-display font-bold text-sm text-zinc-700">
                  Nākotnes restarts
                </p>
              </div>
            </div>
          )}
          {/* Emblema overlay in bottom-left corner of the hero image */}
          <div className="absolute inset-x-0 bottom-4 sm:bottom-5 md:bottom-6 z-20 pointer-events-none">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full overflow-hidden shadow-sm">
                <img
                  src="/Emblema.webp"
                  alt="Nākotnes restarts emblēma"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover scale-[1.18]"
                />
              </div>
            </div>
          </div>

          {/* Subtle bottom fade into clean white section (desktop) */}
          <div className="hidden lg:block h-3 bg-gradient-to-b from-transparent to-white" />
        </div>

        {/* Mobile Quick-Apply Card (placed below hero image on mobile/tablet only) */}
        <div className="lg:hidden relative z-20 px-6 pt-3 pb-4 flex justify-center">
          <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-sm px-5 py-5 w-full max-w-[290px] sm:max-w-[300px] min-h-[188px] flex flex-col justify-between text-center">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.14em] text-latvia-red uppercase mb-2">
                PIETEIKŠANĀS
              </p>
              <p className="font-display text-sm sm:text-base font-medium text-zinc-800 leading-snug text-center">
                Pievienojies komandai 30 sekundēs — tikai 6 lauki, bez dokumentiem.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('pieteiksanas')}
              className="mt-4 w-full min-h-[44px] px-5 py-2.5 rounded-full bg-latvia-red hover:bg-zinc-900 text-white font-display font-bold text-sm tracking-wide uppercase transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-latvia-red"
            >
              <span>PIETEIKTIES</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="lg:hidden h-2 bg-gradient-to-b from-transparent to-white" />
      </section>

      {/* STICKY HORIZONTAL ANCHOR NAVIGATION */}
      <nav
        id="nakotnes-anchor-nav"
        aria-label="Nākotnes restarts sadaļas"
        className="sticky top-20 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/90"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex flex-wrap md:flex-nowrap items-center justify-center gap-1.5 sm:gap-2 py-2">
            {YOUTH_NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative px-2.5 sm:px-3.5 md:px-4 py-1.5 md:py-2 min-h-[34px] md:min-h-[40px] rounded-full font-display text-[11px] sm:text-xs md:text-sm font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latvia-red ${
                    isActive
                      ? 'bg-latvia-red text-white'
                      : 'text-zinc-700 hover:text-latvia-red hover:bg-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* SECTION 1: KAS MĒS ESAM */}
      <section
        id="kas-mes-esam"
        className="py-12 md:py-16 bg-white scroll-mt-[176px] md:scroll-mt-[132px]"
      >
        <div className="max-w-7xl mx-auto px-6">
          {/* Mission & Values */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12 md:mb-14">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight text-zinc-900 mb-3">
                Kas mēs esam
              </h2>
              <div className="flex w-20 h-1 overflow-hidden rounded-full mb-5">
                <div className="flex-grow bg-latvia-red" />
                <div className="w-1/4 bg-white" />
                <div className="flex-grow bg-latvia-red" />
              </div>
              <p className="font-display text-sm font-bold text-latvia-red">
                {YOUTH_MISSION.title}
              </p>
            </div>
            <div className="lg:col-span-7 space-y-5">
              {YOUTH_MISSION.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="font-display text-base md:text-lg text-zinc-700 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Team Block — Mūsu cilvēki */}
          <div className="pt-10 border-t border-zinc-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <div>
                <h3 className="font-display text-2xl md:text-3xl font-black text-zinc-900">
                  Mūsu cilvēki
                </h3>
                <p className="font-display text-sm text-zinc-500 mt-1">
                  Jauniešu organizācijas vadība un komanda
                </p>
              </div>
            </div>

            {/* Highlighted Leader: Aivis Ceriņš */}
            <div className="mb-10 bg-[#F3F1ED] rounded-3xl p-6 sm:p-8 border border-zinc-200/70">
              <div className="flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-10 text-center md:text-left">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden shrink-0 border-4 border-white shadow-md bg-zinc-200 flex items-center justify-center">
                  {YOUTH_LEADER.image && !leaderImageError ? (
                    <img
                      src={YOUTH_LEADER.image}
                      alt={YOUTH_LEADER.name}
                      width={320}
                      height={320}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setLeaderImageError(true)}
                      className={`w-full h-full ${YOUTH_LEADER.imageClass || 'object-cover object-top'}`}
                    />
                  ) : (
                    <Users className="w-12 h-12 text-zinc-400" aria-hidden="true" />
                  )}
                </div>

                <div className="flex-grow">
                  <p className="font-display text-xs font-bold tracking-[0.12em] text-latvia-red uppercase mb-2">
                    {YOUTH_LEADER.role}
                  </p>
                  <h4 className="font-display text-2xl md:text-3xl font-black text-zinc-900 mb-2">
                    {YOUTH_LEADER.name}
                  </h4>
                  {YOUTH_LEADER.affiliation && (
                    <p className="font-display text-sm md:text-base text-zinc-700 mb-5">
                      {YOUTH_LEADER.affiliation}
                    </p>
                  )}
                  {YOUTH_LEADER.profilePath && (
                    <Link
                      to={YOUTH_LEADER.profilePath}
                      className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-zinc-900 hover:text-latvia-red transition-colors underline underline-offset-4"
                    >
                      <span>Skatīt profilu biedrībā “Latvijas restarts”</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Configurable Team Member Grid (Circular Portraits) */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">
              {YOUTH_TEAM_MEMBERS.map((member) => (
                <div key={member.id} className="flex flex-col items-center text-center">
                  <div
                    className={`w-28 h-28 md:w-32 md:h-32 rounded-full mb-4 overflow-hidden flex items-center justify-center ${
                      member.isPlaceholder
                        ? 'bg-[#F3F1ED] border-2 border-dashed border-zinc-300 text-zinc-400'
                        : 'bg-zinc-100 border-2 border-latvia-red/20'
                    }`}
                  >
                    {member.image ? (
                      <img
                        src={member.image}
                        alt={member.name}
                        width={256}
                        height={256}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${member.imageClass || 'object-top'}`}
                      />
                    ) : (
                      <Users className="w-9 h-9" aria-hidden="true" />
                    )}
                  </div>
                  <h4
                    className={`font-display text-sm md:text-base font-bold leading-snug mb-1 ${
                      member.isPlaceholder ? 'text-zinc-500' : 'text-zinc-900'
                    }`}
                  >
                    {member.name}
                  </h4>
                  {member.role && (
                    <p
                      className={`font-display text-xs ${
                        member.isPlaceholder ? 'text-zinc-400' : 'text-latvia-red font-semibold'
                      }`}
                    >
                      {member.role}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: KO DARĀM */}
      <section
        id="ko-daram"
        className="py-12 md:py-16 bg-[#F3F1ED]/55 border-t border-zinc-200/70 scroll-mt-[176px] md:scroll-mt-[132px]"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mb-8 md:mb-10">
            <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight text-zinc-900 mb-3">
              Ko darām
            </h2>
            <div className="flex w-20 h-1 overflow-hidden rounded-full mb-5">
              <div className="flex-grow bg-latvia-red" />
              <div className="w-1/4 bg-white" />
              <div className="flex-grow bg-latvia-red" />
            </div>
            <p className="font-display text-base md:text-lg text-zinc-700 leading-relaxed">
              Mēs piedāvājam praktisku vidi jauniešiem, kuri vēlas iesaistīties iniciatīvās, satikt dažādu nozaru pārstāvjus un gūt pieredzi, kas palīdz izprast sabiedrībā notiekošo — un pašiem to ietekmēt.
            </p>
          </div>

          {/* 3 Core Directions — Uniform card style without numbering */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12 md:mb-14 items-stretch">
            {YOUTH_ACTIVITIES.map((activity) => (
              <article
                key={activity.id}
                className="rounded-3xl p-6 sm:p-8 bg-white text-zinc-900 border border-zinc-200/80 shadow-sm flex flex-col h-full"
              >
                <div className="flex items-center justify-start mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F3F1ED]">
                    {activityIcons[activity.id]}
                  </div>
                </div>

                <h3 className="font-display text-xl md:text-2xl font-black leading-tight mb-3 text-zinc-900">
                  {activity.title}
                </h3>
                <p className="font-display text-sm md:text-base leading-relaxed text-zinc-600 mb-6">
                  {activity.description}
                </p>

                <ul className="mt-auto pt-5 border-t border-zinc-100 space-y-2.5">
                  {activity.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 font-display text-sm leading-snug text-zinc-700"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5 text-latvia-red"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* Jaunumu plūsma (matching /aktualitates card style) */}
          <div className="pt-10 border-t border-zinc-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <div>
                <h3 className="font-display text-2xl md:text-3xl font-black text-zinc-900">
                  Jaunumi
                </h3>
                <p className="font-display text-sm text-zinc-600 mt-1">
                  Jaunākās ziņas un paziņojumi no “Nākotnes restarts”
                </p>
              </div>
            </div>

            {YOUTH_NEWS.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {YOUTH_NEWS.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl shadow-sm flex flex-col group hover:shadow-xl transition-all w-full border border-zinc-100 p-3 h-full"
                  >
                    {item.image && (
                      <div className="w-full aspect-[3/2] overflow-hidden rounded-xl bg-zinc-100 flex items-center justify-center">
                        <img
                          src={item.image}
                          alt={item.title}
                          width={800}
                          height={533}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`w-full h-full rounded-xl ${item.imageClass || 'object-cover'}`}
                        />
                      </div>
                    )}
                    <div className="p-4 flex flex-col flex-grow">
                      <span className="text-[11px] font-bold text-latvia-red tracking-wide mb-2 tabular-nums">
                        {item.date}
                      </span>
                      <h4 className="text-lg font-bold mb-3 leading-snug text-zinc-900 line-clamp-2">
                        {item.title}
                      </h4>
                      <p className="text-zinc-600 mb-6 text-sm leading-relaxed line-clamp-3">
                        {item.excerpt}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedNews(item)}
                        className="mt-auto font-bold flex items-center gap-2 text-latvia-red hover:gap-3 transition-all text-xs uppercase self-start min-h-[36px]"
                      >
                        Lasīt vairāk <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {[1, 2, 3].map((slot) => (
                  <article
                    key={slot}
                    aria-hidden="true"
                    className="bg-white rounded-2xl border border-dashed border-zinc-300/90 p-3 flex flex-col h-full"
                  >
                    <div className="w-full aspect-[3/2] rounded-xl bg-[#F3F1ED]/80 flex items-center justify-center">
                      <Newspaper className="w-8 h-8 text-zinc-300" />
                    </div>
                    <div className="p-4 flex flex-col flex-grow space-y-3">
                      <div className="h-2.5 w-20 rounded bg-zinc-200/80" />
                      <div className="h-4 w-4/5 rounded bg-zinc-200/80" />
                      <div className="space-y-2 pt-1">
                        <div className="h-3 w-full rounded bg-zinc-100" />
                        <div className="h-3 w-5/6 rounded bg-zinc-100" />
                      </div>
                      <div className="mt-auto pt-4">
                        <div className="h-2.5 w-24 rounded bg-latvia-red/20" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: KUR TIEKAMIES */}
      <section
        id="kur-tiekamies"
        className="py-12 md:py-16 bg-white border-t border-zinc-200/70 scroll-mt-[176px] md:scroll-mt-[132px]"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mb-8 md:mb-10">
            <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight text-zinc-900 mb-3">
              Kur tiekamies
            </h2>
            <div className="flex w-20 h-1 overflow-hidden rounded-full mb-5">
              <div className="flex-grow bg-latvia-red" />
              <div className="w-1/4 bg-white" />
              <div className="flex-grow bg-latvia-red" />
            </div>
            <p className="font-display text-base md:text-lg text-zinc-700 leading-relaxed">
              Tikšanās, atvērtas diskusijas un kopīgas aktivitātes ir labākais veids, kā iepazīt jaunus cilvēkus, apmainīties idejām un kļūt par daļu no komandas.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="font-display text-xl md:text-2xl font-bold text-zinc-900">
              Pasākumu un tikšanos kalendārs
            </h3>
          </div>

          {YOUTH_EVENTS.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {YOUTH_EVENTS.map((event) => (
                <article
                  key={event.id}
                  className="bg-white rounded-3xl border border-zinc-200/90 shadow-sm p-6 sm:p-7 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-latvia-red tabular-nums mb-3">
                      <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{event.date}</span>
                    </div>
                    <h4 className="font-display text-xl font-bold text-zinc-900 leading-snug mb-3">
                      {event.title}
                    </h4>
                    <p className="font-display text-sm text-zinc-600 leading-relaxed mb-5">
                      {event.description}
                    </p>
                    <div className="space-y-2 text-sm text-zinc-700 border-t border-zinc-100 pt-4 mb-6">
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <Clock className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickEventRegister(event)}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-latvia-red hover:bg-zinc-900 text-white font-display font-bold text-xs uppercase tracking-wide transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Reģistrēties</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {[1, 2, 3].map((slot) => (
                <article
                  key={slot}
                  aria-hidden="true"
                  className="bg-[#F3F1ED]/45 rounded-3xl border border-dashed border-zinc-300/90 p-6 sm:p-7 flex flex-col justify-between min-h-[260px]"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-4">
                      <Calendar className="w-4 h-4 text-zinc-300 shrink-0" />
                      <div className="h-3 w-24 rounded bg-zinc-200/80" />
                    </div>
                    <div className="h-5 w-4/5 rounded bg-zinc-200/80 mb-3" />
                    <div className="space-y-2 mb-5">
                      <div className="h-3 w-full rounded bg-zinc-200/60" />
                      <div className="h-3 w-3/4 rounded bg-zinc-200/60" />
                    </div>
                    <div className="space-y-2.5 border-t border-zinc-200/70 pt-4 mb-6">
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-zinc-300 shrink-0" />
                        <div className="h-3 w-20 rounded bg-zinc-200/60" />
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-zinc-300 shrink-0" />
                        <div className="h-3 w-32 rounded bg-zinc-200/60" />
                      </div>
                    </div>
                  </div>
                  <div className="h-11 w-full rounded-full bg-zinc-200/70" />
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: GALERIJA */}
      <NakotnesGallery />

      {/* SECTION 5: PIETEIKŠANĀS */}
      <NakotnesApplicationForm />

      {/* SECTION 6: SOCIĀLO TĪKLU JOSLA */}
      <NakotnesSocialBar />

      {/* Mobile Sticky Bottom Dock (appears after scrolling starts, hides on #pieteiksanas, parks above Footer) */}
      <AnimatePresence>
        {hasScrolled && !formInView && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="sticky bottom-0 inset-x-0 z-50 md:hidden bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
              <NakotnesMobileSocialIcons />
              <button
                type="button"
                onClick={() => scrollToSection('pieteiksanas')}
                className="flex-grow min-h-[44px] px-5 py-2.5 rounded-full bg-latvia-red hover:bg-zinc-900 text-white font-display font-bold text-xs uppercase tracking-wide transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>PIETEIKTIES</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full News Article Modal */}
      <AnimatePresence>
        {selectedNews && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={selectedNews.title}
            onClick={() => setSelectedNews(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-10 relative shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Aizvērt rakstu"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <p className="font-display text-xs font-bold text-latvia-red tabular-nums mb-2">
                {selectedNews.date}
              </p>
              <h3 className="font-display text-2xl font-black text-zinc-900 leading-tight mb-5 pr-8">
                {selectedNews.title}
              </h3>
              {selectedNews.image && (
                <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden bg-zinc-100 mb-6">
                  <img
                    src={selectedNews.image}
                    alt={selectedNews.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${selectedNews.imageClass || 'object-cover'}`}
                  />
                </div>
              )}
              <div className="space-y-4 font-display text-base text-zinc-700 leading-relaxed">
                {selectedNews.content && selectedNews.content.length > 0 ? (
                  selectedNews.content.map((p, i) => <p key={i}>{p}</p>)
                ) : (
                  <p>{selectedNews.excerpt}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
