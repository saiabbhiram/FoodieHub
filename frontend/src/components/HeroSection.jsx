import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, Truck } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold">
            Free delivery on orders over $35
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Craving something <span className="text-brand-400">extraordinary?</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
            Order from curated local kitchens—wood-fired pizza, smash burgers, fresh sushi, and
            authentic curries delivered hot to your door.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 transition"
            >
              Browse Food Menu
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/15 transition"
            >
              Explore Restaurants
            </Link>
          </div>
          <div className="pt-4 grid grid-cols-3 gap-4 max-w-md text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-400 shrink-0" />
              <span>30 min avg delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Live order tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Cash on Delivery</span>
            </div>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"
              alt="Delicious gourmet meal spread"
              className="w-full h-[420px] object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
