"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Crosshair, Box, Play, Library, Cloud, Lock, Database, MessageCircle, Terminal, Clock, Shield, Cpu, Code, Globe, Layers, Zap, ScanLine, RefreshCw } from "lucide-react";
import HeaderNav from "@/components/HeaderNav";
import MaskIcon from "@/components/MaskIcon";
import arcadeGamesFallback from "@/public/data/arcade-games.json";

const getGameIcon = (iconType, color) => {
  switch (iconType) {
    case "cpu": return <Cpu size={32} color={color || "#34A853"} />;
    case "cloud": return <Cloud size={32} color={color || "#4285F4"} />;
    case "layers": return <Layers size={32} color={color || "#EA4335"} />;
    case "box": return <Box size={32} color={color || "#F5BB11"} />;
    case "database": return <Database size={32} color={color || "#00BCD4"} />;
    case "zap":
    default:
      return <Zap size={32} color={color || "#FF6D00"} />;
  }
};

// Framer motion variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
};

export default function ResourcesPage() {
  const [copiedCode, setCopiedCode] = useState(null);
  const [games, setGames] = useState(arcadeGamesFallback.games || []);
  const [challenges, setChallenges] = useState(arcadeGamesFallback.challenges || []);
  const [gamesMeta, setGamesMeta] = useState({
    status: arcadeGamesFallback.status || "live",
    monthLabel: arcadeGamesFallback.monthLabel || "Current Month",
    nextMonthLabel: null,
    lastRefreshed: arcadeGamesFallback.lastRefreshed || null,
  });
  const [isSyncing, setIsSyncing] = useState(false);

  const applyGamesResponse = (json) => {
    if (!json) return;
    if (json.games?.length > 0) {
      setGames(json.games);
      setGamesMeta({
        status: json.status || "live",
        monthLabel: json.monthLabel || "Current Month",
        nextMonthLabel: json.nextMonthLabel || null,
        lastRefreshed: json.lastRefreshed || null,
      });
    }
    if (Array.isArray(json.challenges)) {
      setChallenges(json.challenges);
    }
  };

  const syncLiveGames = async (force = false) => {
    try {
      setIsSyncing(true);
      const res = await fetch(force ? "/api/arcade-games?refresh=1" : "/api/arcade-games", {
        cache: "no-store",
      });
      if (!res.ok) return;
      applyGamesResponse(await res.json());
    } catch {
      // Keep fallback games silently if network fails
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/arcade-games", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled) applyGamesResponse(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const videos = [
    {
      title: "Google Cloud Arcade Facilitator Program 2026 Registration LIVE | Complete Guide",
      url: "https://www.youtube.com/watch?v=gZ8WdrDXwJc",
      videoId: "gZ8WdrDXwJc",
      isLatest: true
    },
    {
      title: "Make Your Google Developer Profile Public & Earn Gear Badge",
      url: "https://www.youtube.com/watch?v=CfpzYDjMpg0",
      videoId: "CfpzYDjMpg0",
      isLatest: true
    },
    {
      title: "Google Cloud Arcade Facililator 2026",
      url: "https://www.youtube.com/watch?v=ooNm2WP4RkY",
      videoId: "ooNm2WP4RkY",
      isLatest: true
    },
    {
      title: "Claim FREE 750 Google Cloud Credits ⚡ Just 3 Minutes",
      url: "https://www.youtube.com/watch?v=-V-AMSq28nw",
      videoId: "-V-AMSq28nw",
      isLatest: true
    },
    {
      title: "Google Cloud Arcade 2026 Explained",
      url: "https://www.youtube.com/watch?v=zra35r7rACA",
      videoId: "zra35r7rACA",
      isLatest: true
    },
    {
      title: "Google Cloud Arcade 2026 🚀 | Beginner to Pro Guide | Solve Arcade Labs FAST",
      url: "https://www.youtube.com/watch?v=jQRmZXMNRnI",
      videoId: "jQRmZXMNRnI",
      isLatest: true
    },
  ];

  const communities = [
    {
      title: "Join Arcade Telegram Group",
      url: "https://t.me/gcp_arcade",
      icon: <MessageCircle size={32} color="#229ED9" />,
      color: "#229ED9",
      image: "/images/telegram.png"
    },
    {
      title: "Join Arcade WhatsApp Group",
      url: "https://chat.whatsapp.com/L79pY9gC1M85N4gP9c2F5x",
      icon: <MessageCircle size={32} color="#25D366" />,
      color: "#25D366",
      image: "/images/whatsapp.png"
    }
  ];

  return (
    <main className="bg-[var(--vault-black)] text-[var(--text-primary)] min-h-screen pb-20 relative overflow-x-clip">
      
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center opacity-20 pointer-events-none mix-blend-luminosity" 
        style={{ backgroundImage: 'url("/faq-bg.jpg")' }}
      ></div>
      
      {/* Red Glowing Overlays */}
      <div className="fixed top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-[var(--heist-red)] blur-[120px] opacity-10 rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-[var(--heist-red-dark)] blur-[150px] opacity-10 rounded-full pointer-events-none z-0"></div>

      <div className="relative z-10">
        <HeaderNav />

        {/* ── Content ─────────────────────────────────────────────────────── */}
        <div className="max-w-6xl mx-auto px-6 py-12" style={{ marginTop: "80px" }}>
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16 relative"
          >
            <div className="font-mono text-sm text-[var(--heist-red)] tracking-[0.3em] uppercase mb-4 animate-pulse flex items-center justify-center gap-2">
              <Shield size={16} className="text-[var(--heist-red)]" />
              INTEL REPOSITORY
            </div>
            <h1 className="font-shlop text-4xl sm:text-5xl md:text-7xl tracking-[0.05em] mb-4 text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.15)] uppercase">
              CURRENT ARCADE RESOURCES
            </h1>
            <p className="font-mono text-[var(--text-muted)] max-w-2xl mx-auto uppercase tracking-widest text-xs md:text-sm">
              Access the latest live games on Google Cloud Skills Boost. Copy the access codes below to join the games and earn points!
            </p>
          </motion.div>

          {/* GAMES SECTION */}
          <div className="mb-16">
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 border-b border-[var(--vault-outline)] pb-4 mb-8">
              <h2 className="font-shlop text-3xl md:text-4xl tracking-widest text-white uppercase m-0">
                CURRENT MONTH GAMES
              </h2>
              {gamesMeta.status === "live" ? (
                <span className="bg-[var(--heist-red)] text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm animate-pulse uppercase">
                  LIVE • {gamesMeta.monthLabel}
                </span>
              ) : (
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm uppercase">
                  {gamesMeta.nextMonthLabel ? `AWAITING ${gamesMeta.nextMonthLabel} RELEASE` : `LATEST • ${gamesMeta.monthLabel}`}
                </span>
              )}
              <button
                type="button"
                onClick={() => syncLiveGames(true)}
                disabled={isSyncing}
                title="Auto-fetch latest games from Google Cloud Arcade"
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono tracking-widest uppercase rounded-sm border border-[var(--vault-outline)] text-[var(--text-muted)] hover:text-white hover:border-[var(--heist-red)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={12} className={isSyncing ? "animate-spin text-[var(--heist-red)]" : ""} />
                {isSyncing ? "SYNCING..." : "AUTO-SYNC"}
              </button>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
            {games.map((game, i) => (
              <motion.a
                key={game.id || game.code || i}
                variants={itemVariants}
                href={game.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-[var(--vault-charcoal)] border border-[var(--vault-outline)] hover:border-[var(--heist-red)] transition-colors duration-300 relative group overflow-hidden rounded-tl-[4rem] rounded-br-[4rem] rounded-tr-xl rounded-bl-xl shadow-[0_0_20px_rgba(0,0,0,0.5)]"
              >
                {/* Professor Background */}
                <div 
                  className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-[0.05] pointer-events-none group-hover:opacity-[0.15] transition-opacity duration-500" 
                  style={{ backgroundImage: 'url("/professor1.png")' }}
                ></div>

                {/* Left neon border */}
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--heist-red)] opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
                
                <div className="relative z-10 p-6 h-full flex flex-col">
                  {game.image ? (
                    <div className="w-full h-56 md:h-48 relative rounded-xl overflow-hidden mb-6 border border-[var(--vault-outline)] group-hover:border-[var(--heist-red)]/50 transition-colors bg-black/40">
                      <Image src={game.image} alt={game.title} fill style={{ objectFit: "contain" }} unoptimized className="group-hover:scale-105 transition-transform duration-500 p-2" />
                    </div>
                  ) : (
                    <div className="mb-6 p-4 bg-black/40 rounded-xl inline-flex self-start border border-[var(--vault-outline)]">
                      {getGameIcon(game.iconType, game.color)}
                    </div>
                  )}
                  
                  <h3 className="font-shlop text-lg md:text-xl tracking-wider text-white mb-6 uppercase group-hover:text-[var(--heist-red-bright)] transition-colors min-h-[3.2rem] flex items-center">
                    {game.title}
                  </h3>

                  <div className="mt-auto bg-black/60 p-4 rounded-lg border border-[var(--vault-outline)]">
                    <span className="font-mono text-[10px] text-[var(--heist-red)] uppercase tracking-widest block mb-2">Access Code</span>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-sm md:text-base text-white tracking-wider truncate">
                        {game.code}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          navigator.clipboard.writeText(game.code);
                          setCopiedCode(game.code);
                          setTimeout(() => {
                            setCopiedCode((curr) => (curr === game.code ? null : curr));
                          }, 2000);
                        }}
                        className={`border px-3 py-1 rounded text-xs font-mono tracking-widest transition-all flex-shrink-0 ${
                          copiedCode === game.code
                            ? "bg-emerald-600 border-emerald-500 text-white font-bold"
                            : "bg-transparent border-[var(--vault-outline)] text-white hover:bg-[var(--heist-red)] hover:border-[var(--heist-red)]"
                        }`}
                      >
                        {copiedCode === game.code ? "COPIED!" : "COPY"}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.a>
            ))}
            </motion.div>
          </div>

          {/* FEATURED BONUS CHALLENGES (AUTO-SYNCED) */}
          {challenges.length > 0 && (
            <div className="mb-16">
              <div className="flex items-center justify-center gap-4 border-b border-[var(--vault-outline)] pb-4 mb-8">
                <h2 className="font-shlop text-3xl md:text-4xl tracking-widest text-white uppercase m-0">
                  SPECIAL BONUS CHALLENGES
                </h2>
                <span className="bg-[var(--mint-gold)] text-black px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm uppercase">
                  HIGH YIELD
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {challenges.map((challenge, i) => (
                  <motion.a
                    key={challenge.id || i}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    href={challenge.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-[var(--vault-charcoal)] border border-[var(--mint-gold)]/50 hover:border-[var(--mint-gold)] transition-all duration-300 rounded-tl-[3rem] rounded-br-[3rem] rounded-tr-xl rounded-bl-xl p-6 md:p-8 shadow-[0_0_25px_rgba(230,175,46,0.12)] hover:shadow-[0_0_35px_rgba(230,175,46,0.25)] group relative overflow-hidden"
                  >
                    <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 relative z-10">
                      {challenge.image && (
                        <div className="w-full md:w-64 h-44 relative rounded-xl overflow-hidden border border-[var(--vault-outline)] bg-black/40 flex-shrink-0">
                          <Image src={challenge.image} alt={challenge.title} fill style={{ objectFit: "contain" }} unoptimized className="p-2 group-hover:scale-105 transition-transform duration-500" />
                        </div>
                      )}
                      <div className="flex-1 text-center md:text-left">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                          {challenge.points && (
                            <span className="bg-[var(--mint-gold)] text-black px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm uppercase">
                              +{challenge.points} ARCADE POINTS
                            </span>
                          )}
                          <span className="bg-white/5 border border-white/10 text-[var(--text-muted)] px-3 py-1 text-xs font-mono tracking-widest rounded-sm uppercase">
                            NO ACCESS CODE REQUIRED
                          </span>
                        </div>
                        <h3 className="font-shlop text-2xl md:text-3xl tracking-wider text-white uppercase mb-3 group-hover:text-[var(--mint-gold)] transition-colors">
                          {challenge.title}
                        </h3>
                        {challenge.description && (
                          <p className="font-mono text-xs md:text-sm text-white/70 leading-relaxed mb-4 max-w-2xl">
                            {challenge.description}
                          </p>
                        )}
                        <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--mint-gold)] group-hover:translate-x-1 transition-transform">
                          START CHALLENGE &rarr;
                        </span>
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          )}


          {/* VIDEOS SECTION */}
          <div className="mb-16">
            <div className="flex items-center justify-center gap-4 border-b border-[var(--vault-outline)] pb-4 mb-8">
              <h2 className="font-shlop text-3xl md:text-4xl tracking-widest text-white uppercase m-0">
                GUIDES & TUTORIALS
              </h2>
              <span className="bg-[#FF0000] text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm">YOUTUBE</span>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {videos.map((video, i) => (
                <motion.a
                  key={i}
                  variants={itemVariants}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-[var(--vault-charcoal)] border border-[var(--vault-outline)] hover:border-[var(--heist-red)] transition-colors duration-300 relative group overflow-hidden rounded-tl-[3rem] rounded-br-[3rem] rounded-tr-lg rounded-bl-lg shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                >
                  {/* Left neon border */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FF0000] opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
                  
                  <div className="relative z-10 p-6 flex flex-col gap-4">
                    <div className="w-full h-40 relative rounded-lg overflow-hidden border border-[var(--vault-outline)] group-hover:border-[#FF0000]/50 transition-colors">
                      <Image unoptimized src={`https://img.youtube.com/vi/${video.videoId}/maxresdefault.jpg`} alt={video.title} fill style={{ objectFit: "cover" }} className="group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-transparent transition-colors z-10">
                         <div className="bg-[#FF0000] rounded-full p-3 shadow-lg transform group-hover:scale-110 transition-transform">
                           <Play size={24} color="#FFF" fill="#FFF" />
                         </div>
                      </div>
                      {video.hoverText && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[var(--vault-black)]/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 text-center z-20 backdrop-blur-sm">
                          <p className="font-shlop text-2xl md:text-3xl text-white tracking-wider drop-shadow-[0_0_15px_rgba(232,17,45,0.6)] leading-tight">{video.hoverText}</p>
                        </div>
                      )}
                      {video.isLatest && (
                        <div className="absolute bottom-2 right-2 bg-[#FF0000] text-white px-2 py-1 text-[10px] font-mono font-bold tracking-widest flex items-center gap-1 shadow-md">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span> LATEST
                        </div>
                      )}
                    </div>
                    <h3 className="font-display text-lg tracking-wider text-white uppercase group-hover:text-[#FF0000] transition-colors leading-snug">
                      {video.title}
                    </h3>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </div>

          {/* COMMUNITIES SECTION */}
          <div className="mb-16">
            <div className="flex items-center justify-center gap-4 border-b border-[var(--vault-outline)] pb-4 mb-8">
              <h2 className="font-shlop text-3xl md:text-4xl tracking-widest text-white uppercase m-0">
                COMMUNITIES
              </h2>
              <span className="bg-[#25D366] text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm">SOCIAL</span>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto"
            >
              {communities.map((comm, i) => (
                <motion.a
                  key={i}
                  variants={itemVariants}
                  href={comm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-[var(--vault-charcoal)] border border-[var(--vault-outline)] hover:border-[var(--heist-red)] transition-colors duration-300 relative group overflow-hidden rounded-tl-3xl rounded-br-3xl shadow-[0_0_20px_rgba(0,0,0,0.5)] p-6"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity z-10" style={{ backgroundColor: comm.color }}></div>
                  
                  <div className="relative z-10 flex flex-col gap-4 w-full">
                    {comm.image ? (
                      <div className="w-full h-40 relative rounded-lg overflow-hidden border border-[var(--vault-outline)] group-hover:border-white/20 transition-colors">
                        <Image src={comm.image} alt={comm.title} fill style={{ objectFit: "cover" }} className="group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    ) : (
                      <div className="p-4 bg-black/40 rounded-lg inline-flex self-start border border-[var(--vault-outline)]">
                        {comm.icon}
                      </div>
                    )}
                    
                    <h3 className="font-display text-xl tracking-wider text-white uppercase transition-colors" style={{ color: comm.color }}>
                      {comm.title}
                    </h3>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </div>

          {/* FORUM SECTION */}
          <div className="mb-16">
            <div className="flex items-center justify-center gap-4 border-b border-[var(--vault-outline)] pb-4 mb-8">
              <h2 className="font-shlop text-3xl md:text-4xl tracking-widest text-white uppercase m-0">
                FORUM
              </h2>
              <span className="bg-[#9C27B0] text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-sm">LATEST</span>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-8"
            >
              {/* Forum Post Card - Swag Drops */}
              <motion.a
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                href="https://discuss.google.dev/t/behind-the-scenes-not-anymore/395104"
                className="block bg-[var(--vault-charcoal)] border-2 border-[var(--vault-outline)] hover:border-[#9C27B0] transition-all duration-500 rounded-[2rem] p-1 shadow-[0_0_30px_rgba(156,39,176,0.1)] hover:shadow-[0_0_40px_rgba(156,39,176,0.3)] relative overflow-hidden group"
              >
                {/* Animated Gradient Border Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#9C27B0]/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-[shimmer_2s_infinite] -skew-x-12 z-0"></div>
                
                <div className="relative z-10 bg-[var(--vault-charcoal)] rounded-[1.8rem] p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center h-full">
                  {/* Image Container with Glow */}
                  <div className="w-full md:w-1/2 relative">
                    <div className="absolute inset-0 bg-[#9C27B0] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-xl"></div>
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center">
                      <Image 
                        src="/images/behind_the_scenes.webp" 
                        alt="Swag Drops Preview" 
                        fill 
                        style={{ objectFit: "contain" }} 
                        className="group-hover:scale-110 transition-transform duration-700 ease-in-out p-6"
                      />
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500"></div>
                      
                      {/* Badges */}
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="bg-[#9C27B0]/90 backdrop-blur-sm text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-md border border-white/20 shadow-lg">
                          ANNOUNCEMENT
                        </span>
                        <span className="bg-[#25D366]/90 backdrop-blur-sm text-black px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-md border border-white/20 shadow-lg animate-pulse">
                          NEW
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="w-full md:w-1/2 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageCircle size={16} className="text-[#9C27B0]" />
                      <span className="font-mono text-xs text-[#9C27B0] tracking-widest uppercase">Community News & Announcements</span>
                    </div>
                    
                    <h3 className="font-shlop text-3xl md:text-5xl tracking-widest text-white mb-4 uppercase leading-none group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#9C27B0] transition-all duration-300">
                      Behind the scenes? Not anymore
                    </h3>
                    
                    <p className="font-mono text-white/70 leading-relaxed text-sm md:text-base mb-8">
                      The wait is over! Google Cloud is ending the quiet period and offering a scouting window. Preview the upcoming lineup of gear, apparel, and collectibles available for Arcade Points before the Prize Counter officially opens.
                    </p>
                    
                    <div className="mt-auto">
                      <div className="inline-flex items-center gap-3 bg-white/5 hover:bg-[#9C27B0]/20 border border-white/10 hover:border-[#9C27B0]/50 px-6 py-3 rounded-full transition-all duration-300">
                        <span className="font-mono text-sm tracking-widest text-white uppercase">Read Full Post</span>
                        <div className="bg-[#9C27B0] rounded-full p-1 group-hover:translate-x-2 transition-transform duration-300">
                          <Play size={14} color="#FFF" fill="#FFF" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.a>

              {/* Forum Post Card */}
              <motion.a
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                href="https://discuss.google.dev/t/arcade-facilitator-2026-bonus-milestone/386412"
                className="block bg-[var(--vault-charcoal)] border-2 border-[var(--vault-outline)] hover:border-[#9C27B0] transition-all duration-500 rounded-[2rem] p-1 shadow-[0_0_30px_rgba(156,39,176,0.1)] hover:shadow-[0_0_40px_rgba(156,39,176,0.3)] relative overflow-hidden group"
              >
                {/* Animated Gradient Border Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#9C27B0]/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-[shimmer_2s_infinite] -skew-x-12 z-0"></div>
                
                <div className="relative z-10 bg-[var(--vault-charcoal)] rounded-[1.8rem] p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center h-full">
                  {/* Image Container with Glow */}
                  <div className="w-full md:w-1/2 relative">
                    <div className="absolute inset-0 bg-[#9C27B0] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-xl"></div>
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10">
                      <Image 
                        unoptimized
                        src="https://d2yds90mtvelsl.cloudfront.net/original/4X/4/2/9/429ccb20726ac1f0f6a510163dea8830398fd434.jpeg" 
                        alt="Arcade Facilitator 2026 Bonus Milestone" 
                        fill 
                        style={{ objectFit: "cover" }} 
                        className="group-hover:scale-110 transition-transform duration-700 ease-in-out"
                      />
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500"></div>
                      
                      {/* Badges */}
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="bg-[#9C27B0]/90 backdrop-blur-sm text-white px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-md border border-white/20 shadow-lg">
                          MILESTONE
                        </span>
                        <span className="bg-[#F5BB11]/90 backdrop-blur-sm text-black px-3 py-1 text-xs font-mono font-bold tracking-widest rounded-md border border-white/20 shadow-lg animate-pulse">
                          +10 PTS
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="w-full md:w-1/2 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageCircle size={16} className="text-[#9C27B0]" />
                      <span className="font-mono text-xs text-[#9C27B0] tracking-widest uppercase">Community News & Announcements</span>
                    </div>
                    
                    <h3 className="font-shlop text-3xl md:text-5xl tracking-widest text-white mb-4 uppercase leading-none group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#9C27B0] transition-all duration-300">
                      Arcade Facilitator 2026 Bonus Milestone
                    </h3>
                    
                    <p className="font-mono text-white/70 leading-relaxed text-sm md:text-base mb-8">
                      Build your first AI Agent on Google Cloud Vertex AI. Follow 4 simple steps: complete GEAR badges, activate free trial, build the agent, and submit details to earn your bonus!
                    </p>
                    
                    <div className="mt-auto">
                      <div className="inline-flex items-center gap-3 bg-white/5 hover:bg-[#9C27B0]/20 border border-white/10 hover:border-[#9C27B0]/50 px-6 py-3 rounded-full transition-all duration-300">
                        <span className="font-mono text-sm tracking-widest text-white uppercase">Read Full Post</span>
                        <div className="bg-[#9C27B0] rounded-full p-1 group-hover:translate-x-2 transition-transform duration-300">
                          <Play size={14} color="#FFF" fill="#FFF" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  );
}
