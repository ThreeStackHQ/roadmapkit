import { Map, Mail, Palette, Code2, Check, X, Star, ChevronRight } from "lucide-react";

const EMBED_CODE = `<script src="https://roadmapkit.threestack.io/embed.js"
  data-slug="my-product"
  data-theme="dark">
</script>`;

function NavBar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/60 bg-slate-950/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <a href="/" className="text-xl font-bold text-white">
          Roadmap<span className="text-violet-500">Kit</span>
        </a>
        <div className="flex items-center gap-3">
          <a
            href="/login"
            className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-2"
          >
            Sign in
          </a>
          <a
            href="/signup"
            className="text-sm font-semibold bg-violet-500 hover:bg-violet-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Get Started Free
          </a>
        </div>
      </div>
    </nav>
  );
}

function HeroSection() {
  return (
    <section className="pt-40 pb-20 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-400 mb-8">
          <span className="text-xs">🚀</span>
          Now in public beta — free to start
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
          Your Public Roadmap,
          <br />
          <span className="text-violet-500">Finally Affordable</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Let customers vote on features without the Canny price tag.{" "}
          <span className="text-white font-semibold">$9/mo</span> vs{" "}
          <span className="line-through text-slate-600">$79</span>
          . Built for indie makers and small teams.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
          <a
            href="/signup"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-violet-500 hover:bg-violet-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Get Started Free
            <ChevronRight className="h-4 w-4" />
          </a>
          <a
            href="/r/sample-roadmap"
            className="w-full sm:w-auto flex items-center justify-center gap-2 border border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            See Live Demo
          </a>
        </div>

        {/* Code snippet preview */}
        <div className="relative max-w-2xl mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-violet-500/20 to-blue-500/20 rounded-xl blur-lg" />
          <div className="relative rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-800/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-xs text-slate-500 ml-2">embed snippet</span>
            </div>
            <pre className="p-5 text-left text-sm text-slate-300 overflow-x-auto">
              <code>
                <span className="text-slate-500">&lt;</span>
                <span className="text-blue-400">script</span>
                <span className="text-slate-400"> src</span>
                <span className="text-slate-500">=</span>
                <span className="text-amber-400">&quot;https://roadmapkit.threestack.io/embed.js&quot;</span>
                {"\n       "}
                <span className="text-slate-400">data-slug</span>
                <span className="text-slate-500">=</span>
                <span className="text-amber-400">&quot;my-product&quot;</span>
                {"\n       "}
                <span className="text-slate-400">data-theme</span>
                <span className="text-slate-500">=</span>
                <span className="text-amber-400">&quot;dark&quot;</span>
                <span className="text-slate-500">&gt;</span>
                {"\n"}
                <span className="text-slate-500">&lt;/</span>
                <span className="text-blue-400">script</span>
                <span className="text-slate-500">&gt;</span>
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: Map,
      title: "Public Roadmap",
      desc: "Share your product vision with customers. Let them see what's coming next and what you've shipped.",
    },
    {
      icon: Mail,
      title: "Email Voting",
      desc: "Customers vote with just their email — no account needed. We handle verification automatically.",
    },
    {
      icon: Palette,
      title: "Custom Branding",
      desc: "Match your product's look with custom colors, logo, and domain. White-label available on Pro.",
    },
    {
      icon: Code2,
      title: "Embed Widget",
      desc: "Drop your roadmap directly into your app or website with a single script tag.",
    },
  ];

  return (
    <section className="py-20 px-4 bg-slate-900/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            Everything you need to ship transparently
          </h2>
          <p className="text-slate-400">
            Simple, powerful tools for sharing your product direction
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-violet-500/30 transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-violet-500/10 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-violet-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  const rows = [
    { feature: "Price", roadmapkit: "$9/mo", canny: "$79/mo", productboard: "$20/mo" },
    { feature: "Public Roadmap", roadmapkit: true, canny: true, productboard: true },
    { feature: "Email Voting (no signup)", roadmapkit: true, canny: false, productboard: false },
    { feature: "Embed Widget", roadmapkit: true, canny: false, productboard: false },
    { feature: "Free tier", roadmapkit: true, canny: false, productboard: false },
    { feature: "Custom domain", roadmapkit: "Pro", canny: true, productboard: false },
    { feature: "Unlimited roadmaps", roadmapkit: "Indie+", canny: true, productboard: true },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            Why choose RoadmapKit?
          </h2>
          <p className="text-slate-400">
            All the features you need at a fraction of the cost
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-900">
            <div className="p-4 text-sm text-slate-500">Feature</div>
            <div className="p-4 text-center">
              <span className="text-sm font-bold text-violet-400">RoadmapKit</span>
            </div>
            <div className="p-4 text-center">
              <span className="text-sm font-medium text-slate-400">Canny</span>
            </div>
            <div className="p-4 text-center">
              <span className="text-sm font-medium text-slate-400">Productboard</span>
            </div>
          </div>
          {/* Rows */}
          {rows.map((row, idx) => (
            <div
              key={row.feature}
              className={`grid grid-cols-4 border-b border-slate-800 last:border-0 ${
                idx % 2 === 0 ? "bg-slate-900/30" : "bg-slate-900/10"
              }`}
            >
              <div className="p-4 text-sm text-slate-300">{row.feature}</div>
              {[row.roadmapkit, row.canny, row.productboard].map((val, i) => (
                <div key={i} className="p-4 flex items-center justify-center">
                  {typeof val === "boolean" ? (
                    val ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <X className="h-4 w-4 text-slate-600" />
                    )
                  ) : (
                    <span
                      className={`text-sm font-medium ${
                        i === 0 ? "text-violet-400" : "text-slate-400"
                      }`}
                    >
                      {val}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      desc: "For side projects and getting started",
      features: [
        "1 roadmap",
        "50 items",
        "Basic email voting",
        "Community support",
      ],
      cta: "Get Started",
      href: "/signup",
      highlight: false,
    },
    {
      name: "Indie",
      price: "$9",
      desc: "For indie makers and small teams",
      features: [
        "Unlimited roadmaps",
        "Unlimited items",
        "Email voting",
        "Custom branding",
        "Priority support",
        "Embed widget",
      ],
      cta: "Start Free Trial",
      href: "/signup",
      highlight: true,
    },
    {
      name: "Pro",
      price: "$29",
      desc: "For growing products",
      features: [
        "Everything in Indie",
        "Custom domain",
        "Advanced analytics",
        "White-label branding",
        "API access",
        "SLA support",
      ],
      cta: "Start Free Trial",
      href: "/signup",
      highlight: false,
    },
  ];

  return (
    <section className="py-20 px-4 bg-slate-900/30" id="pricing">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            Simple, transparent pricing
          </h2>
          <p className="text-slate-400">
            No hidden fees. Cancel anytime.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-6 relative ${
                plan.highlight
                  ? "border-violet-500/50 bg-violet-500/5"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-violet-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <div className="mb-5">
                <h3 className="font-semibold text-white mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">
                    {plan.price}
                  </span>
                  {plan.price !== "$0" && (
                    <span className="text-slate-500 text-sm">/mo</span>
                  )}
                </div>
                <p className="text-slate-500 text-sm mt-1">{plan.desc}</p>
              </div>
              <div className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check
                      className={`h-4 w-4 shrink-0 ${
                        plan.highlight ? "text-violet-400" : "text-emerald-400"
                      }`}
                    />
                    {f}
                  </div>
                ))}
              </div>
              <a
                href={plan.href}
                className={`flex items-center justify-center w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  plan.highlight
                    ? "bg-violet-500 hover:bg-violet-600 text-white"
                    : "border border-slate-700 text-slate-300 hover:border-slate-600 hover:text-white"
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        "RoadmapKit replaced Canny for us and saved us $70/mo. The email voting feature alone is worth it — our customers actually use it.",
      name: "Sarah Chen",
      role: "Founder @ FormFlow",
      avatar: "SC",
    },
    {
      quote:
        "Set up in 5 minutes, embedded into our docs page. Our feature requests doubled because voting is so frictionless. No sign-up for voters is genius.",
      name: "Marcus Rivera",
      role: "Solo dev @ PingAlert",
      avatar: "MR",
    },
    {
      quote:
        "The public roadmap has become our best marketing asset. Prospects see we're actively building and trust us more. Worth every penny.",
      name: "Priya Sharma",
      role: "Co-founder @ TaskBuddy",
      avatar: "PS",
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">
            Loved by indie makers
          </h2>
          <p className="text-slate-400">
            Join hundreds of builders shipping transparently
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex gap-0.5 mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className="h-4 w-4 text-amber-400 fill-amber-400"
                  />
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 text-xs font-bold shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-20 px-4 bg-slate-900/30">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Ready to build in public?
        </h2>
        <p className="text-slate-400 mb-8">
          Start free. No credit card required. Upgrade when you&apos;re ready.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="/signup"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-violet-500 hover:bg-violet-600 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Get Started Free
            <ChevronRight className="h-4 w-4" />
          </a>
          <a
            href="/r/sample-roadmap"
            className="w-full sm:w-auto text-slate-400 hover:text-white text-sm transition-colors py-3"
          >
            See a live example →
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-800 py-10 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-lg font-bold text-white">
          Roadmap<span className="text-violet-500">Kit</span>
        </span>
        <div className="flex items-center gap-6 text-sm text-slate-500">
          <a href="#pricing" className="hover:text-white transition-colors">
            Pricing
          </a>
          <a href="/r/sample-roadmap" className="hover:text-white transition-colors">
            Demo
          </a>
          <a href="/login" className="hover:text-white transition-colors">
            Sign In
          </a>
          <a href="/signup" className="hover:text-white transition-colors">
            Sign Up
          </a>
        </div>
        <p className="text-xs text-slate-600">
          © {new Date().getFullYear()} RoadmapKit by ThreeStack
        </p>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <NavBar />
      <HeroSection />
      <FeaturesSection />
      <ComparisonSection />
      <PricingSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
