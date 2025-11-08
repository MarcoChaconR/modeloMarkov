export function quitarTildes(str) {
    // Conserva 'ñ' explícitamente
    let out = ''
    for (const ch of str) {
        if (ch === 'ñ' || ch === 'Ñ') {
            out += 'ñ'
            continue
        }
        const norm = ch.normalize('NFD').replace(/\p{Mn}+/gu, '')
        out += norm
    }
    return out
}


export function limpiarTextoPlano(text) {
    // Minúsculas, quitar tildes, permitir [a-zñ ] y colapsar espacios
    let t = quitarTildes(text.toLowerCase())
    t = t.replace(/[^a-zñ\s]+/g, ' ') // elimina puntuación y todo lo que no sea letra/espacio
    t = t.replace(/\s+/g, ' ').trim()
    return t
}


export function tokenizarPalabras(text) {
    if (!text) return []
    return text.split(' ').filter(Boolean)
}