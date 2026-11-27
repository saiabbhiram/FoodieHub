export default function CategoryCard({ category, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      className={`group flex flex-col items-center p-3 rounded-2xl border transition-all duration-200 text-center ${
        selected
          ? 'bg-brand-50 border-brand-500 shadow-sm ring-2 ring-brand-500/20'
          : 'bg-white border-slate-200 hover:border-brand-300 hover:shadow-md'
      }`}
    >
      <div className="w-16 h-16 rounded-full overflow-hidden mb-2.5 bg-slate-100 ring-2 ring-white shadow-sm">
        <img
          src={
            category.imageUrl ||
            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'
          }
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
      </div>
      <span
        className={`text-sm font-semibold ${
          selected ? 'text-brand-700' : 'text-slate-800'
        }`}
      >
        {category.name}
      </span>
      {category.itemCount !== undefined && (
        <span className="text-xs text-slate-500 mt-0.5">{category.itemCount} items</span>
      )}
    </button>
  );
}
