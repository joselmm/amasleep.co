// El logo navideño se muestra entre el 25 de noviembre y el 31 de diciembre.
export function isChristmasSeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()

  // month es 0-indexado: 10 = noviembre, 11 = diciembre
  return (month === 10 && day >= 25) || month === 11
}

export function getLogoSrc(date = new Date()) {
  return isChristmasSeason(date) ? 'amasleep_logo.png' : 'amasleep_logo_normal.png'
}
