import { CheckCircle2, Clock, ChefHat, Truck, PackageCheck, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Preparing', label: 'Preparing', icon: ChefHat },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: PackageCheck }
];

export default function OrderStatusTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex items-center gap-4">
        <XCircle className="w-10 h-10 text-rose-600 shrink-0" />
        <div>
          <h3 className="text-base font-bold text-rose-900">Order Cancelled</h3>
          <p className="text-sm text-rose-700">
            This order has been cancelled. Please contact support if you have questions.
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6">
        Live Order Progress
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const completed = idx <= currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                  completed
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                    : 'bg-slate-100 text-slate-400'
                } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p
                  className={`text-xs font-bold ${
                    completed ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </p>
                {isCurrent && (
                  <span className="text-[11px] font-semibold text-brand-600">Current Stage</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
