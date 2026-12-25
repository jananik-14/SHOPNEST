export default function CategoryFilter({ categories, selected, onSelect, allLabel = 'All' }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button
        type="button"
        onClick={() => onSelect('')}
        className={`btn btn-sm ${selected === '' ? 'btn-navy' : 'btn-outline'}`}
      >
        {allLabel}
      </button>
      {categories.map((cat) => {
        const key = String(cat.id ?? cat.slug ?? cat.name);
        const isActive = String(selected) === key || String(selected) === String(cat.slug);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(String(cat.id ?? cat.name))}
            className={`btn btn-sm ${isActive ? 'btn-navy' : 'btn-outline'}`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
