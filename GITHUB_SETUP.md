# 🚀 Guía para Crear el Repositorio en GitHub

Sigue estos pasos para subir tu proyecto a GitHub y documentarlo.

## 📋 Pasos para Crear el Repositorio

### 1. Crear el Repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón **"+"** en la esquina superior derecha
3. Selecciona **"New repository"**
4. Completa el formulario:
   - **Repository name**: `stellar-bootcamp` (o el nombre que prefieras)
   - **Description**: "Bootcamp completo de Stellar - Workshops 1, 2, 3 y 4"
   - **Visibility**: Public (recomendado) o Private
   - **NO marques** "Initialize this repository with a README" (ya tenemos uno)
   - Haz clic en **"Create repository"**

### 2. Inicializar Git Localmente (si no lo hiciste)

```bash
# Ya ejecutado en el paso anterior, pero por si acaso:
git init
```

### 3. Agregar Todos los Archivos

```bash
git add .
```

### 4. Hacer el Primer Commit

```bash
git commit -m "feat: inicial commit - Bootcamp completo de Stellar

- Workshop 1: Introducción a Stellar y gestión de cuentas
- Workshop 2: Transacciones y seguridad
- Workshop 3: Tokens personalizados y Claimable Balances
- Workshop 4: Contratos inteligentes con Soroban
- Documentación completa
- Scripts de build y deploy
- Interfaz de usuario completa"
```

### 5. Agregar el Remote de GitHub

```bash
# Reemplaza TU_USUARIO con tu usuario de GitHub
git remote add origin https://github.com/TU_USUARIO/stellar-bootcamp.git

# Verifica que se agregó correctamente
git remote -v
```

### 6. Push al Repositorio

```bash
git branch -M main
git push -u origin main
```

## 🏷️ Configurar el Repositorio

### 1. Agregar Topics/Tags

En la página del repositorio, haz clic en el engranaje ⚙️ al lado de "About" y agrega:
- `stellar`
- `soroban`
- `blockchain`
- `rust`
- `react`
- `typescript`
- `smart-contracts`
- `web3`
- `stellar-development`
- `bootcamp`

### 2. Agregar Descripción

```
Bootcamp completo de Stellar: Workshops 1-4. Aprende desde cuentas básicas hasta contratos inteligentes con Soroban. Incluye React, TypeScript, Rust y documentación completa.
```

### 3. Crear Releases (Opcional)

Cuando quieras marcar versiones:

```bash
# Crear un tag
git tag -a v1.0.0 -m "Release inicial - Bootcamp completo"
git push origin v1.0.0
```

Luego en GitHub:
1. Ve a "Releases"
2. Clic en "Create a new release"
3. Selecciona el tag v1.0.0
4. Título: "v1.0.0 - Bootcamp Completo"
5. Descripción: Lista de todas las features

## 📝 Archivos Importantes en el Repo

Tu repositorio ya incluye:
- ✅ `README.md` - Documentación principal
- ✅ `CONTRIBUTING.md` - Guía de contribución
- ✅ `LICENSE` - Licencia MIT
- ✅ `WORKSHOP4_SETUP.md` - Guía de Soroban
- ✅ `GUIA_FUNCIONALIDADES.md` - Guía detallada
- ✅ `.gitignore` - Archivos ignorados

## 🎨 Agregar Badges (Opcional)

Puedes agregar badges al inicio del README.md:

```markdown
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Stellar](https://img.shields.io/badge/Stellar-Testnet-orange.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)
![Rust](https://img.shields.io/badge/Rust-1.85-orange.svg)
```

## 🔄 Comandos Git Útiles

### Agregar cambios posteriores

```bash
git add .
git commit -m "descripción del cambio"
git push
```

### Crear una rama para una nueva feature

```bash
git checkout -b feature/nombre-feature
# ... haz cambios ...
git add .
git commit -m "feat: añade nueva feature"
git push origin feature/nombre-feature
```

### Ver historial

```bash
git log --oneline
```

## 📸 Screenshots (Opcional)

Si quieres agregar screenshots:
1. Crea una carpeta `docs/images/`
2. Agrega capturas de la aplicación
3. Inclúyelas en el README

## 🌟 Siguiente Paso

Una vez que el repositorio esté en GitHub, puedes:

1. **Compartir el enlace** con otros estudiantes del bootcamp
2. **Crear issues** para trackear mejoras
3. **Recibir contribuciones** de la comunidad
4. **Construir tu portafolio** con este proyecto

¡Felicidades por completar el Bootcamp de Stellar! 🎉

