// Promoción "Navidad para Soñar": solo del 1 al 25 de diciembre de 2026.
export function isNavidadParaSonarPromo(date = new Date()) {
  return (
    date.getFullYear() === 2026 &&
    date.getMonth() === 11 && // diciembre (0-indexado)
    date.getDate() >= 1 &&
    date.getDate() <= 25
  )
}

// Efecto de nieve: del 25 de noviembre al 31 de diciembre, sin importar el año.
export function isSnowSeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  return (month === 10 && day >= 25) || month === 11
}
