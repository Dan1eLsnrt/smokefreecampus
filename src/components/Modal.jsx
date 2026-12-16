const fmt = (t) =>
  t.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p
  )

export default function Modal({ modal, audio }) {
  const click = (fn) => () => { if (audio) audio.sfx('click'); fn() }
  if (!modal) return null
  const tone = modal.tone || 'info'
  const icon = tone === 'good' ? '✓' : tone === 'bad' ? '!' : 'i'
  return (
    <div className="overlay">
      <div className={'box ' + tone} role="dialog" aria-modal="true">
        <div className="box-head">
          <span className="box-icon">{icon}</span>
          <h2>{modal.title}</h2>
        </div>
        {modal.paras.map((p, i) => <p key={i}>{fmt(p)}</p>)}
        {modal.options && (
          <div className="opts">
            {modal.options.map((o, i) => (
              <button key={i} className="opt" onClick={click(o.onSelect)}>{o.label}</button>
            ))}
          </div>
        )}
        {modal.small && <p className="small">{modal.small}</p>}
        {modal.button && (
          <button className="btn btn-primary wide" autoFocus onClick={click(modal.button.onClick)}>
            {modal.button.label}
          </button>
        )}
      </div>
    </div>
  )
}