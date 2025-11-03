# 🚀 Comandos para Subir a GitHub

## ✅ Estado Actual

El repositorio Git está inicializado y el commit inicial está listo.

## 📋 Pasos Manuales Necesarios

### 1. Crear Repositorio en GitHub (Hazlo Ahora)

1. Ve a https://github.com
2. Clic en **"+"** → **"New repository"**
3. Configura:
   - **Repository name**: `stellar-bootcamp`
   - **Description**: `Bootcamp completo de Stellar - Workshops 1, 2, 3 y 4`
   - **Visibility**: Public (recomendado)
   - **NO marques** "Initialize with README" (ya tenemos uno)
4. Clic en **"Create repository"**

### 2. Copiar la URL del Repositorio

Después de crear el repositorio, GitHub te mostrará una URL como:
```
https://github.com/TU_USUARIO/stellar-bootcamp.git
```

**Copia esa URL** (reemplazará a `TU_USUARIO`)

## 🔧 Comandos para Ejecutar en tu Terminal

**Ejecuta estos comandos uno por uno** (se detendrá cuando necesites credenciales):

```bash
# 1. Agregar el remote (reemplaza TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/stellar-bootcamp.git

# 2. Verificar que se agregó correctamente
git remote -v

# 3. Cambiar a rama main
git branch -M main

# 4. Subir el código (AQUÍ te pedirá credenciales)
git push -u origin main
```

## 🔐 Cuando te Pidan Credenciales

GitHub puede pedirte:
- **Usuario**: Tu nombre de usuario de GitHub
- **Contraseña**: NO uses tu contraseña normal, usa un **Personal Access Token**

### Cómo Crear un Personal Access Token:

1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Clic en **"Generate new token (classic)"**
3. Nombre: `stellar-bootcamp`
4. Selecciona scopes: **repo** (full control)
5. Clic en **"Generate token"**
6. **COPIA EL TOKEN** (solo se muestra una vez)
7. Úsalo como contraseña cuando Git te lo pida

## ✨ Después del Push

Una vez que el push sea exitoso, podrás ver tu código en GitHub.

### Opcional: Configurar el Repositorio

1. En GitHub, clic en el **engranaje ⚙️** junto a "About"
2. Agregar topics: `stellar`, `soroban`, `blockchain`, `rust`, `react`, `typescript`
3. Guardar

## 📝 Comandos Útiles para el Futuro

```bash
# Ver estado
git status

# Agregar cambios
git add .

# Hacer commit
git commit -m "descripción del cambio"

# Subir cambios
git push

# Ver historial
git log --oneline
```

---

**¡Listo!** Ejecuta los comandos cuando estés listo. 🚀

