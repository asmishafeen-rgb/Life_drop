function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={`text-xs font-bold uppercase tracking-[0.2em] ${light ? 'text-rose-200' : 'text-rose-700'}`}>
        {eyebrow}
      </p>
      <h2 className={`mt-4 text-3xl font-semibold tracking-tight sm:text-4xl ${light ? 'text-white' : 'text-slate-950'}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-7 ${light ? 'text-rose-100/80' : 'text-slate-600'}`}>
          {description}
        </p>
      )}
    </div>
  )
}

export default SectionHeading
