// ======================= src/App.jsx =======================
import React, { useRef, useState } from 'react'
import { construirModeloDesdeTexto, exportarJSON, importarJSON, generarTexto } from './markov'

export default function App() {
    const [modelo, setModelo] = useState(null)
    const [textoGenerado, setTextoGenerado] = useState('')
    const [prompt, setPrompt] = useState('')
    const [maxTokens, setMaxTokens] = useState(250)
    const [temperatura, setTemperatura] = useState(0.7)
    const [umbral, setUmbral] = useState(0) // %

    const inputArchivoTxtRef = useRef(null)
    const inputArchivoJsonRef = useRef(null)

    // Cargar y entrenar desde .txt local
    const manejarCargarTXT = (e) => {
        const f = e.target.files?.[0]
        if (!f) return
        const reader = new FileReader()
        reader.onload = () => {
            const texto = reader.result
            const m = construirModeloDesdeTexto(texto, { umbralFrecuenciaPorc: Number(umbral) })
            setModelo(m)
        }
        reader.readAsText(f, 'utf-8')
    }

    const manejarImportarJSON = async (e) => {
        const f = e.target.files?.[0]
        if (!f) return
        try {
            const m = await importarJSON(f)
            setModelo(m)
        } catch (err) {
            alert('JSON inválido: ' + err.message)
        }
    }

    const manejarExportarJSON = () => {
        if (!modelo) return alert('No hay modelo para exportar')
        exportarJSON(modelo)
    }

    const manejarGenerar = () => {
        if (!modelo) {
            alert('Primero entrena o importa un modelo')
            return
        }
        const out = generarTexto(modelo, prompt, Number(maxTokens), Number(temperatura))
        setTextoGenerado(out)
    }

    const copiarSalida = async () => {
        if (!textoGenerado) return
        try {
            await navigator.clipboard.writeText(textoGenerado)
            alert('Texto copiado al portapapeles')
        } catch {
            // Fallback
            const el = document.createElement('textarea')
            el.value = textoGenerado
            document.body.appendChild(el)
            el.select()
            document.execCommand('copy')
            document.body.removeChild(el)
            alert('Texto copiado (fallback)')
        }
    }

    return (
        <div className="container py-4">
            <h1 className="mb-3">Mini IA de Márkov (orden 2)</h1>
            <p className="text-muted">Generador de palabras por trigramas — React + Vite + Bootstrap 5</p>

            <ul className="nav nav-tabs" id="tabs" role="tablist">
                <li className="nav-item" role="presentation">
                    <button className="nav-link active" id="gen-tab" data-bs-toggle="tab" data-bs-target="#gen" type="button" role="tab">Generar</button>
                </li>
                <li className="nav-item" role="presentation">
                    <button className="nav-link" id="conf-tab" data-bs-toggle="tab" data-bs-target="#conf" type="button" role="tab">Configuración</button>
                </li>
            </ul>

            <div className="tab-content border border-top-0 p-3 rounded-bottom" id="tabsContent">
                {/* Pestaña Generar */}
                <div className="tab-pane fade show active" id="gen" role="tabpanel" aria-labelledby="gen-tab">
                    <div className="row g-3">
                        <div className="col-12">
                            <label className="form-label">Prompt (al menos 2 palabras para empezar con tu contexto)</label>
                            <textarea className="form-control" rows="3" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Escribe aquí tu prompt inicial..."></textarea>
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">Máx. tokens</label>
                            <input type="number" className="form-control" min="1" max="250" value={maxTokens} onChange={(e) => setMaxTokens(e.target.value)} />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Temperatura (0 = greedy)</label>
                            <input type="number" className="form-control" step="0.1" min="0" max="2" value={temperatura} onChange={(e) => setTemperatura(e.target.value)} />
                        </div>
                        <div className="col-md-4 d-flex align-items-end">
                            <button className="btn btn-primary w-100" onClick={manejarGenerar}>Generar</button>
                        </div>

                        <div className="col-12">
                            <label className="form-label">Salida</label>
                            <textarea className="form-control" rows="8" value={textoGenerado} readOnly></textarea>
                            <div className="mt-2 d-flex gap-2">
                                <button className="btn btn-outline-secondary" onClick={copiarSalida}>Copiar</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pestaña Configuración */}
                <div className="tab-pane fade" id="conf" role="tabpanel" aria-labelledby="conf-tab">
                    <div className="row g-3">
                        <div className="col-12">
                            <h5 className="mb-2">Entrenamiento</h5>
                            <p className="small text-muted">Carga un archivo .txt en español. El texto se limpiará (minúsculas, sin tildes ni puntuación) y se entrenará el modelo de Márkov (orden 2) por palabras.</p>
                            <div className="d-flex flex-wrap gap-2">
                                <input ref={inputArchivoTxtRef} className="form-control" type="file" accept=".txt" onChange={manejarCargarTXT} />
                                <button className="btn btn-outline-secondary" onClick={() => inputArchivoTxtRef.current?.click()}>Seleccionar .txt</button>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Umbral de frecuencia (% del total de tokens)</label>
                            <input type="number" className="form-control" min="0" max="5" step="0.1" value={umbral} onChange={(e) => setUmbral(e.target.value)} />
                            <div className="form-text">0 no elimina nada. Aumenta para filtrar palabras muy raras.</div>
                        </div>

                        <div className="col-md-6 d-flex align-items-end">
                            <button className="btn btn-success w-100" onClick={() => alert('Vuelve a cargar el .txt para reentrenar con el nuevo umbral.')}>Aplicar umbral</button>
                        </div>

                        <div className="col-12">
                            <h5 className="mt-3">Cargar / Guardar modelo</h5>
                            <div className="d-flex flex-wrap gap-2">
                                <input ref={inputArchivoJsonRef} className="form-control" type="file" accept="application/json,.json" onChange={manejarImportarJSON} />
                                <button className="btn btn-outline-secondary" onClick={() => inputArchivoJsonRef.current?.click()}>Importar JSON</button>
                                <button className="btn btn-outline-primary" onClick={manejarExportarJSON}>Exportar JSON</button>
                            </div>
                            {modelo && (
                                <div className="alert alert-info mt-3">
                                    <div><strong>Modelo listo.</strong> Tokens totales: {modelo.totalTokens}</div>
                                    <div>Vocabulario: {modelo.vocabulario?.length ?? 0} palabras</div>
                                    <div>Umbral aplicado: {modelo.umbralFrecuenciaPorc}%</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <hr className="my-4" />
            <div className="small text-muted">
                Tip: si tu prompt tiene menos de 2 palabras, el modelo elegirá un par de arranque al azar.
            </div>
        </div>
    )
}

