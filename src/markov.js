// ======================= src/markov.js =======================
// Modelo de Márkov de orden 2 (trigramas) sobre palabras.
// Construye transiciones (w1,w2) -> w3 con conteos y probabilidades.

import { limpiarTextoPlano, tokenizarPalabras } from './textutils'

export function construirModeloDesdeTexto(crudo, opciones = {}) {
    const {
        umbralFrecuenciaPorc = 0, // 0..100 (% del total de tokens) para filtrar palabras raras
    } = opciones

    const limpio = limpiarTextoPlano(crudo)
    const tokens = tokenizarPalabras(limpio)

    // Frecuencias de palabras para filtrar vocabulario raro
    const freq = new Map()
    for (const w of tokens) freq.set(w, (freq.get(w) || 0) + 1)
    const total = tokens.length || 1
    const umbral = (umbralFrecuenciaPorc / 100) * total

    // Vocabulario permitido tras filtro
    const permitido = new Set(
        [...freq.entries()].filter(([, c]) => c >= umbral).map(([w]) => w)
    )
    // Si umbral=0, permitido contendrá todas (porque c>=0 siempre cierto)

    // Construcción de conteos trigramas
    const conteos = new Map() // clave "w1||w2" -> Map(w3 -> count)

    for (let i = 0; i < tokens.length - 2; i++) {
        const w1 = tokens[i]
        const w2 = tokens[i + 1]
        const w3 = tokens[i + 2]

        if (!permitido.has(w1) || !permitido.has(w2) || !permitido.has(w3)) continue

        const clave = `${w1}||${w2}`
        if (!conteos.has(clave)) conteos.set(clave, new Map())
        const fila = conteos.get(clave)
        fila.set(w3, (fila.get(w3) || 0) + 1)
    }

    // Normalizar a probabilidades
    const transiciones = {}
    for (const [clave, fila] of conteos.entries()) {
        const suma = [...fila.values()].reduce((a, b) => a + b, 0)
        const probs = {}
        for (const [w3, c] of fila.entries()) {
            probs[w3] = c / suma
        }
        transiciones[clave] = probs
    }

    const modelo = {
        version: 1,
        descripcion: 'Modelo de Márkov (orden 2) con palabras, español sin puntuación',
        totalTokens: total,
        umbralFrecuenciaPorc,
        vocabulario: [...permitido],
        transiciones, // objeto {"w1||w2": { nextWord: prob, ... }}
    }

    return modelo
}

export function exportarJSON(modelo) {
    const blob = new Blob([JSON.stringify(modelo)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'modelo_markov.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
}

export function importarJSON(archivo) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
            try {
                const obj = JSON.parse(reader.result)
                resolve(obj)
            } catch (e) {
                reject(e)
            }
        }
        reader.onerror = reject
        reader.readAsText(archivo)
    })
}

// Muestreo con temperatura: si T=0 -> greedy; si T>0 -> softmax sampling
function sampleDistribucion(dist, temperatura = 1) {
    const entradas = Object.entries(dist) // [palabra, prob]
    if (entradas.length === 0) return null

    if (!temperatura || temperatura <= 0) {
        // Greedy
        let best = entradas[0]
        for (const e of entradas) if (e[1] > best[1]) best = e
        return best[0]
    }

    // Softmax sobre log-prob / T
    const logits = entradas.map(([, p]) => Math.log(Math.max(p, 1e-12)) / temperatura)
    const maxLogit = Math.max(...logits)
    const exps = logits.map(x => Math.exp(x - maxLogit))
    const Z = exps.reduce((a, b) => a + b, 0)
    let r = Math.random() * Z
    for (let i = 0; i < entradas.length; i++) {
        r -= exps[i]
        if (r <= 0) return entradas[i][0]
    }
    return entradas[entradas.length - 1][0]
}

export function generarTexto(modelo, prompt, maxTokens = 250, temperatura = 0.7) {
    if (!modelo || !modelo.transiciones) return ''
    const tokensPrompt = tokenizarPalabras(limpiarTextoPlano(prompt))

    let salida = []
    let w1, w2

    if (tokensPrompt.length >= 2) {
        w1 = tokensPrompt[tokensPrompt.length - 2]
        w2 = tokensPrompt[tokensPrompt.length - 1]
        salida = [...tokensPrompt] // conserva el prompt en la salida
    } else {
        // Si no hay suficientes palabras en el prompt, elegimos un par inicial al azar
        const claves = Object.keys(modelo.transiciones)
        if (claves.length === 0) return prompt
        const randomClave = claves[Math.floor(Math.random() * claves.length)]
            ;[w1, w2] = randomClave.split('||')
        salida = [w1, w2]
    }

    for (let i = 0; i < maxTokens; i++) {
        const clave = `${w1}||${w2}`
        const dist = modelo.transiciones[clave]
        if (!dist) break // no hay continuación posible
        const next = sampleDistribucion(dist, temperatura)
        if (!next) break
        salida.push(next)
        w1 = w2
        w2 = next
    }

    return salida.join(' ')
}
