# 🧠 Mini IA de Márkov (orden 2)

Generador de texto simple basado en **cadenas de Márkov**, entrenado con archivos `.txt` en español.  
Construido con **React + Vite + Bootstrap 5**.

---

## 🚀 Características principales

- Entrena un modelo de Márkov (orden 2) a partir de un archivo `.txt`.
- Genera texto nuevo con parámetros ajustables:
  - **Prompt inicial** (mínimo 2 palabras)
  - **Máx. tokens**
  - **Temperatura**
- Permite **importar/exportar modelos JSON** entrenados.
- Aplica **umbral de frecuencia** para filtrar palabras poco frecuentes.
- Interfaz moderna con **Bootstrap 5** y pestañas intuitivas.

---

## 🧩 Requisitos previos

Antes de comenzar, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (versión 18 o superior)
- [npm](https://www.npmjs.com/) o [yarn](https://yarnpkg.com/)

Verifica tus versiones ejecutando en consola:

```bash
node -v
npm -v
```

---

## 📦 Instalación

Clona este repositorio o descarga el proyecto:

```bash
git clone https://github.com/tu-usuario/mini-markov-react.git
cd mini-markov-react
```

Instala las dependencias:

```bash
npm install
```

---

## ▶️ Modo desarrollo

Inicia el entorno local con **Vite**:

```bash
npm run dev
```

Esto abrirá el proyecto en tu navegador en  
👉 `http://localhost:5173/`

---

## 🏗️ Compilar para producción

Para generar una versión optimizada:

```bash
npm run build
```

Los archivos compilados se guardarán en la carpeta `/dist`.

Puedes probar el build con:

```bash
npm run preview
```

---

## 📁 Estructura del proyecto

```
mini-markov-react/
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx          # Interfaz principal (React)
│   ├── markov.js        # Lógica del modelo de Márkov
│   └── main.jsx         # Punto de entrada
└── public/
    └── index.html       # Página base
```

---

## 🧠 Uso de la aplicación

1. En la pestaña **Configuración**:
   - Carga un archivo `.txt` (texto en español).
   - Ajusta el **umbral de frecuencia (%)** si quieres eliminar palabras muy raras.
   - Exporta o importa modelos entrenados (`.json`).

2. En la pestaña **Generar**:
   - Escribe un **prompt inicial** (mínimo 2 palabras).
   - Ajusta los parámetros **máx. tokens** y **temperatura**.
   - Pulsa **Generar** para crear texto con tu modelo.

3. Puedes **copiar la salida generada** al portapapeles con un solo clic.

---

## 💾 Guardar y cargar modelos

- **Exportar JSON:** guarda tu modelo entrenado para usarlo después sin reentrenar.
- **Importar JSON:** carga un modelo existente y genera texto inmediatamente.

---

## 🛠️ Tecnologías utilizadas

| Tecnología | Descripción |
|-------------|-------------|
| ⚛️ React 19 | Biblioteca UI para componentes interactivos |
| ⚡ Vite 7 | Servidor y empaquetador rápido para desarrollo moderno |
| 💅 Bootstrap 5 | Framework CSS para estilos y layout |
| 🧩 JavaScript (ES Modules) | Lógica modular y limpia |

---

## 💡 Consejos

- Cuanto más grande sea tu archivo `.txt`, mejor será el modelo.
- Usa textos coherentes (novelas, artículos, etc.) para resultados más naturales.
- Si tu prompt tiene menos de dos palabras, el modelo elegirá un arranque aleatorio.

---

## 📜 Licencia

Este proyecto se distribuye bajo la licencia **MIT**.  
Eres libre de usarlo, modificarlo y compartirlo.

---

**Desarrollado con ❤️ usando React + Vite.**
