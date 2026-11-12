import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Boxes,
  Compass,
  CheckCircle2,
  Lock,
  ArrowRight,
  BookOpen,
  Calendar,
  Code2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const RoadmapGuestOverview: React.FC = () => {
  const { openAuthModal, loginAsDemo } = useAuth();
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleDemo = async () => {
    setIsDemoLoading(true);
    try {
      await loginAsDemo();
    } finally {
      setIsDemoLoading(false);
    }
  };

  const weeks = [
    {
      weekNumber: 1,
      title: 'Week 1: High-Level Design (HLD) Fundamentals',
      daysRange: 'Days 1 – 7',
      category: 'HLD Architecture',
      milestone: 'Master distributed building blocks, networking protocols, database taxonomy, and storage tradeoffs.',
      days: [
        { num: 1, title: 'System Design Introduction & Client-Server Architecture' },
        { num: 2, title: 'Networking Primitives: DNS, OSI Model, TCP vs UDP' },
        { num: 3, title: 'Modern Communication: HTTP/1.1, HTTP/2, WebSockets, gRPC' },
        { num: 4, title: 'Relational Databases (RDBMS), SQL & B-Tree Indexing' },
        { num: 5, title: 'NoSQL Database Taxonomy (Key-Value, Document, Columnar, Graph)' },
        { num: 6, title: 'Distributed Data: Replication, Sharding & Consistent Hashing' },
        { num: 7, title: 'CAP Theorem, PACELC & ACID vs BASE Transactions' },
      ],
    },
    {
      weekNumber: 2,
      title: 'Week 2: Advanced HLD, Scalability & Resiliency',
      daysRange: 'Days 8 – 14',
      category: 'Distributed Systems',
      milestone: 'Architect ultra-low-latency, resilient, zero-single-point-of-failure backends at massive scale.',
      days: [
        { num: 8, title: 'Multi-Tier Caching Strategies (Redis, Memcached, Eviction Policies)' },
        { num: 9, title: 'Caching Topologies (Cache-Aside, Read-Through, Write-Back)' },
        { num: 10, title: 'Content Delivery Networks (CDNs) & Edge Caching' },
        { num: 11, title: 'Load Balancing: L4 vs L7, Reverse Proxies & Health Probes' },
        { num: 12, title: 'Asynchronous Architecture: Message Queues & Kafka Streaming' },
        { num: 13, title: 'Rate Limiting Algorithms (Token Bucket, Leaky Bucket, Sliding Window)' },
        { num: 14, title: 'High Availability, Circuit Breakers, Fault Tolerance & Resiliency' },
      ],
    },
    {
      weekNumber: 3,
      title: 'Week 3: Low-Level Design (LLD) & Object-Oriented Patterns',
      daysRange: 'Days 15 – 21',
      category: 'LLD & OOP Patterns',
      milestone: 'Write clean, extensible, testable, and production-grade object-oriented code applying Gang of Four patterns.',
      days: [
        { num: 15, title: 'Object-Oriented Programming (OOP) & SOLID Principles in Practice' },
        { num: 16, title: 'Creational Design Patterns: Factory, Abstract Factory, Builder' },
        { num: 17, title: 'Creational Patterns: Thread-Safe Singleton & Prototype' },
        { num: 18, title: 'Structural Design Patterns: Adapter, Facade, Composite' },
        { num: 19, title: 'Structural Patterns: Decorator & Proxy Patterns' },
        { num: 20, title: 'Behavioral Patterns: Observer, Strategy, Command' },
        { num: 21, title: 'Behavioral Patterns: State, Chain of Responsibility, Template Method' },
      ],
    },
    {
      weekNumber: 4,
      title: 'Week 4: UML Modeling & Real-World Interview Case Studies',
      daysRange: 'Days 22 – 30',
      category: 'Production Case Studies',
      milestone: 'Design end-to-end industry architectures and tackle FAANG/top-tier engineering interview problems.',
      days: [
        { num: 22, title: 'Unified Modeling Language (UML): Class & Sequence Diagrams' },
        { num: 23, title: 'Complete LLD Case Study: Parking Lot System' },
        { num: 24, title: 'Complete LLD Case Study: Elevator Management System' },
        { num: 25, title: 'Complete LLD Case Study: Snake & Ladder Game' },
        { num: 26, title: 'Complete HLD Case Study: URL Shortener (TinyURL)' },
        { num: 27, title: 'Complete HLD Case Study: Video Streaming Platform (YouTube/Netflix)' },
        { num: 28, title: 'Complete HLD Case Study: Real-Time Chat App (WhatsApp/Slack)' },
        { num: 29, title: 'Complete HLD Case Study: Distributed Web Crawler at Scale' },
        { num: 30, title: 'System Design Interview Blueprint: Framework & Behavioral Prep' },
      ],
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-200">
      {/* ============================================================
          Hero Banner
         ============================================================ */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-card via-card to-muted/20 p-8 sm:p-12 text-center shadow-subtle">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Curated 30-Day Engineering Curriculum</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground max-w-3xl mx-auto leading-tight">
          30-Day System Design Roadmap
        </h1>

        <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Master distributed systems architecture, high-level scalability patterns, object-oriented low-level design (LLD), and real-world interview solutions.
        </p>

        {/* CTA Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
          <button
            onClick={() => openAuthModal('login')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <span>Sign In to Track Progress</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => openAuthModal('register')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs sm:text-sm font-semibold shadow-subtle transition-colors"
          >
            Create Free Account
          </button>
        </div>

        {/* Quick Demo Access Link */}
        <div className="mt-4">
          <button
            onClick={handleDemo}
            disabled={isDemoLoading}
            className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>{isDemoLoading ? 'Loading Demo...' : 'Or click here to test with Instant Demo Account'}</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          Curriculum Pillars (4 High-Level Metrics)
         ============================================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-card shadow-subtle">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mb-3">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground">30 Days</div>
          <div className="text-xs text-muted-foreground mt-1">Structured daily guided milestones</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-subtle">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground">141 Topics</div>
          <div className="text-xs text-muted-foreground mt-1">In-depth system design concepts</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-subtle">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
            <Code2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground">120 Sessions</div>
          <div className="text-xs text-muted-foreground mt-1">4 daily focused study activities</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card shadow-subtle">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono text-foreground">HLD + LLD</div>
          <div className="text-xs text-muted-foreground mt-1">Balanced architecture & code patterns</div>
        </div>
      </div>

      {/* ============================================================
          Syllabus Overview: 4-Week Structured Curriculum Breakdown
         ============================================================ */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Curriculum Structure Overview
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Explore the 4 core phases of the 30-day curriculum. Sign in to unlock daily interactive cards, checkboxes, and notes.
          </p>
        </div>

        <div className="space-y-3">
          {weeks.map((wk) => {
            const isExpanded = expandedWeek === wk.weekNumber;
            return (
              <div
                key={wk.weekNumber}
                className="rounded-2xl border border-border bg-card overflow-hidden shadow-subtle transition-all"
              >
                {/* Header Toggle */}
                <button
                  onClick={() => setExpandedWeek(isExpanded ? null : wk.weekNumber)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center font-mono font-bold text-xs text-foreground shrink-0">
                      W{wk.weekNumber}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground truncate">{wk.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-border text-muted-foreground hidden sm:inline">
                          {wk.daysRange}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{wk.milestone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-muted-foreground shrink-0">
                    <span className="text-xs font-mono hidden md:inline">
                      {isExpanded ? 'Hide Days' : 'View Days'}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Expanded Day List */}
                {isExpanded && (
                  <div className="border-t border-border bg-muted/10 p-5 space-y-2">
                    <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-3">
                      Included Learning Days ({wk.daysRange}):
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {wk.days.map((d) => (
                        <div
                          key={d.num}
                          className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border/70 bg-card text-xs text-foreground"
                        >
                          <span className="w-6 h-6 rounded bg-muted text-muted-foreground font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                            {d.num}
                          </span>
                          <span className="truncate">{d.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          Feature Showcase: What Gets Unlocked When Signed In
         ============================================================ */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border bg-card shadow-subtle space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-muted text-muted-foreground text-xs font-mono font-medium mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Unlocked Upon Sign In</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            Track, Measure, and Complete Your Journey
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Sign in with your account to access the full interactive suite:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-foreground">30 Interactive Day Cards</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Full flip cards with topic agendas, estimated study durations, and direct links into day modules.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-foreground">Personal Topic Checklists</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Check off completed concepts. Progress, daily streaks, and completion percentages save to your user ID.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-semibold text-foreground">Reports & Telemetry</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Velocity charts, HLD vs LLD completion donuts, study hour tracking, and reminder notifications.
            </p>
          </div>
        </div>

        {/* Bottom Call to Action */}
        <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground text-center sm:text-left">
            Ready to dive in? Sign in now to view cards and track your personal progress.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => openAuthModal('login')}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={handleDemo}
              disabled={isDemoLoading}
              className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition-colors"
            >
              Instant Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
