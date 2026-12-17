// Both shells share one mould. The circular cutout continues across the seam.
export function Hardware() {
  return <svg className="dex-hardware" viewBox="0 0 280 572" aria-hidden="true">
    <defs>
      <linearGradient id="dex-red" x2=".88" y2=".42">
        <stop stopColor="#ff98a5"/><stop offset=".18" stopColor="#f84760"/>
        <stop offset=".55" stopColor="#df1234"/><stop offset=".89" stopColor="#c10021"/>
        <stop offset=".965" stopColor="#f51c39"/><stop offset="1" stopColor="#73051a"/>
      </linearGradient>
      <linearGradient id="dex-steel" x2=".92" y2=".3">
        <stop stopColor="#718089"/><stop offset=".15" stopColor="white"/>
        <stop offset=".45" stopColor="#b1c0ca"/><stop offset=".67" stopColor="#fafaff"/>
        <stop offset="1" stopColor="#77838d"/>
      </linearGradient>
      <linearGradient id="dex-ring" x2=".8" y2=".6">
        <stop stopColor="#0b0a10"/><stop offset=".36" stopColor="#57535a"/>
        <stop offset=".56" stopColor="#242127"/><stop offset="1" stopColor="#0c0a11"/>
      </linearGradient>
      <path id="dex-grooves" d="M3 37Q32 31 38 3M3 74Q66 66 74 3M206 3Q214 66 277 74M242 3Q248 31 277 37"/>
      <g id="dex-shell" strokeLinejoin="round">
        <path d="M3 122V26Q3 3 26 3H254Q277 3 277 26V122H196A61 61 0 0 0 84 122Z" fill="url(#dex-red)" stroke="#370716" strokeWidth="4"/>
        <path d="M7 108V27Q7 7 26 7H253Q268 7 271 20" fill="none" stroke="#ffccd1" strokeOpacity=".66" strokeWidth="3"/>
        <path d="M8 97V25Q8 8 27 8H237L95 76Z" fill="#fff" opacity=".1"/>
        <use href="#dex-grooves" stroke="#ff9d9e" strokeWidth="6" opacity=".54" fill="none"/>
        <use href="#dex-grooves" stroke="#52081b" strokeWidth="4" fill="none"/>
        <circle cx="140" cy="47" r="7" fill="#45081c"/>
        <circle cx="140" cy="47" r="4" fill="url(#dex-steel)"/>
        <path d="M138 49l4-4" stroke="#211822" strokeWidth="2"/>
        <path d="M4 119H48A96 96 0 0 1 232 119H276V121H184A51 51 0 0 0 96 121H4Z" fill="url(#dex-ring)" stroke="#170d13" strokeWidth="4"/>
        <path d="M4 119H48A96 96 0 0 1 232 119H276" stroke="#260f19" strokeWidth="10" fill="none"/>
        <path d="M4 119H48A96 96 0 0 1 232 119H276" stroke="url(#dex-steel)" strokeLinecap="round" strokeWidth="6" fill="none"/>
        <path d="M96 121A51 51 0 0 1 184 121" stroke="#7699a7" strokeWidth="2" fill="none"/>
      </g>
    </defs>
    <g className="dex-upper"><use href="#dex-shell"/></g>
    <g className="dex-lower"><use href="#dex-shell" transform="translate(0 572) scale(1 -1)"/></g>
  </svg>;
}
