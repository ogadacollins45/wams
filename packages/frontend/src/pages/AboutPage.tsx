import {
  Globe,
  PhoneCall,
  MessageCircle,
  ExternalLink,
  Sparkles,
  BookOpen,
  QrCode,
  Key,
  BellRing,
  Download,
  Smartphone,
  CheckCircle2,
  Send,
} from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.06] pb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-3xl bg-white text-white shadow-[0_4px_20px_rgba(0,113,227,0.2)] border border-black/[0.08] overflow-hidden shrink-0">
            <img src="/WAMSlogo.png" alt="WAMS Logo" className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F] font-heading">
                About WAMS
              </h1>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#0071E3] border border-blue-200">
                v2.4.0 Light Pro
              </span>
            </div>
            <p className="text-sm text-[#86868B] mt-0.5">
              WhatsApp Monitor & Alert System — Real-time keyword intelligence and desktop notification engine.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Module 1: Featured Developer Profile Card */}
        <div className="apple-card rounded-3xl border border-black/[0.08] bg-gradient-to-br from-white via-blue-50/20 to-emerald-50/10 p-7 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.05] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#0071E3] to-[#0A84FF] text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold text-[#1D1D1F] font-heading">
                    Collins Ogada
                  </h2>
                  <span className="rounded-full bg-gradient-to-b from-zinc-900 to-black text-white px-3.5 py-1 text-xs font-semibold tracking-wide shadow-sm border border-zinc-700">
                    Lead Developer & Architect
                  </span>
                </div>
                <p className="text-xs text-[#86868B] mt-0.5">
                  Full-Stack Engineering // High-Performance Desktop & Web Apps
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="https://collinsogadaportfolio.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0A84FF] transition-all"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Visit Portfolio</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>
          </div>

          {/* Contact Details & Links Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone / WhatsApp Box */}
            <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white/90 p-4 shadow-sm hover:border-black/[0.12] transition-all">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200">
                  <PhoneCall className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#86868B]">
                    Phone & WhatsApp
                  </p>
                  <p className="text-sm font-semibold text-[#1D1D1F] font-mono mt-0.5">
                    +254 701 430 850
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href="https://wa.me/254701430850"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 shadow-sm transition-all"
                  title="Chat on WhatsApp"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Website Box */}
            <div className="flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white/90 p-4 shadow-sm hover:border-black/[0.12] transition-all">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 border border-blue-200">
                  <Globe className="h-4 w-4 text-[#0071E3]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#86868B]">
                    Official Portfolio
                  </p>
                  <a
                    href="https://collinsogadaportfolio.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#0071E3] hover:underline truncate block mt-0.5"
                  >
                    collinsogadaportfolio.vercel.app
                  </a>
                </div>
              </div>
              <a
                href="https://collinsogadaportfolio.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-blue-50 text-[#0071E3] hover:bg-blue-100 p-2.5 transition-all"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Developer Bio Footer Note */}
          <div className="rounded-2xl bg-black/[0.03] border border-black/[0.04] p-4 text-xs text-[#1D1D1F] leading-relaxed">
            <span className="font-semibold text-[#0071E3]">Architect's Note:</span> WAMS was engineered to solve the challenge of missing high-priority WhatsApp messages across busy personal and group chats. Built with zero-latency local keyword processing, custom multi-tone audio alerts, and an elegant desktop experience, also compatible with mobile.
          </div>
        </div>

        {/* Module 2: How to Use & Mobile Setup Walkthrough */}
        <div className="apple-card rounded-3xl border border-black/[0.06] bg-white p-7 space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-black/[0.05] pb-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200">
              <BookOpen className="h-4 w-4 text-[#0071E3]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1D1D1F] font-heading">
                How to Use WAMS & Mobile Setup Walkthrough
              </h3>
              <p className="text-xs text-[#86868B]">
                Step-by-step guide to monitoring WhatsApp messages and receiving real-time phone push alerts.
              </p>
            </div>
          </div>

          {/* Part 1: Quick-Start Guide (3 Steps) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0071E3]">
              Quick-Start: Core App Workflow
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-black/[0.06] bg-zinc-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-[#0071E3] font-bold text-xs shrink-0">
                    <QrCode className="h-3.5 w-3.5" />
                  </div>
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    1. Connect WhatsApp
                  </h5>
                </div>
                <p className="text-xs text-[#86868B] leading-relaxed">
                  On the <strong className="text-zinc-700">Dashboard</strong>, scan the QR code using your phone's WhatsApp (<strong className="text-zinc-700">Linked Devices</strong>). WAMS connects in the background.
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-zinc-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-[#0071E3] font-bold text-xs shrink-0">
                    <Key className="h-3.5 w-3.5" />
                  </div>
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    2. Add Keywords & Rules
                  </h5>
                </div>
                <p className="text-xs text-[#86868B] leading-relaxed">
                  Go to <strong className="text-zinc-700">Keywords</strong> to add terms you want to track. Use <strong className="text-zinc-700">Rules</strong> to filter by specific chats or conditions.
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-zinc-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-[#0071E3] font-bold text-xs shrink-0">
                    <BellRing className="h-3.5 w-3.5" />
                  </div>
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    3. Monitor & Get Alerted
                  </h5>
                </div>
                <p className="text-xs text-[#86868B] leading-relaxed">
                  When messages match, WAMS triggers desktop banners, sound notifications, and instant mobile push alerts.
                </p>
              </div>
            </div>
          </div>

          {/* Part 2: Mobile Phone Push Notifications (ntfy.sh) Setup */}
          <div className="space-y-4 pt-3 border-t border-black/[0.05]">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Mobile Push Setup: ntfy.sh Walkthrough
                </h4>
                <p className="text-xs text-[#86868B] mt-0.5">
                  Receive instant notifications on your iPhone or Android phone whenever WAMS detects a match.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Step 1: Download */}
              <div className="flex gap-3.5 rounded-2xl border border-emerald-200/60 bg-emerald-50/30 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <Download className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    Step 1: Download ntfy App
                  </h5>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    Install the free <strong className="text-zinc-800">ntfy</strong> app from the Apple App Store (iOS) or Google Play Store (Android) on your mobile phone.
                  </p>
                </div>
              </div>

              {/* Step 2: Subscribe to Topic */}
              <div className="flex gap-3.5 rounded-2xl border border-emerald-200/60 bg-emerald-50/30 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    Step 2: Create a Topic Name
                  </h5>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    Open ntfy on your phone, tap <strong className="text-zinc-800">+ (Subscribe to topic)</strong>, and create a unique, secret name (e.g. <code className="bg-white px-1.5 py-0.5 rounded text-[11px] font-mono border border-black/[0.08]">my-wams-alerts</code>).
                  </p>
                </div>
              </div>

              {/* Step 3: Enter in WAMS */}
              <div className="flex gap-3.5 rounded-2xl border border-emerald-200/60 bg-emerald-50/30 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    Step 3: Connect in Settings
                  </h5>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    In WAMS, open <strong className="text-zinc-800">Settings</strong> → <strong className="text-zinc-800">Phone Push Notifications</strong> → paste your topic name into the <strong className="text-zinc-800">ntfy.sh Topic Name</strong> box and click <strong className="text-zinc-800">Save Topic</strong>.
                  </p>
                </div>
              </div>

              {/* Step 4: Test Alert */}
              <div className="flex gap-3.5 rounded-2xl border border-emerald-200/60 bg-emerald-50/30 p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <Send className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-[#1D1D1F]">
                    Step 4: Test Your Connection
                  </h5>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    In WAMS Settings, click <strong className="text-zinc-800">Send Test Alert To Phone</strong>. Your mobile phone will instantly buzz with a push notification!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
