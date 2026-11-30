import axios from 'axios'

const API_URL = import.meta.env.VITE_BACKEND_URL + '/uploads'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_BYTES = 5 * 1024 * 1024
const MAX_DIMENSION = 1600

// Reduce la imagen (máx 1600px) y la convierte a WebP. Si no conviene, devuelve el original.
const optimizeImage = async (file) => {
    try {
        const bitmap = await createImageBitmap(file)
        const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
        const width = Math.round(bitmap.width * scale)
        const height = Math.round(bitmap.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
        bitmap.close?.()

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85))
        if (blob && blob.type === 'image/webp' && blob.size < file.size) return blob
    } catch {
        // Si el navegador no puede procesarla, subimos el original
    }
    return file
}

/**
 * Sube una imagen a Cloudflare R2 y devuelve su URL pública.
 * folder: 'products' | 'categories' | 'subcategories' | 'site'
 */
export const uploadImageService = async (file, folder = 'products') => {
    if (!file || !ALLOWED_TYPES.includes(file.type)) {
        throw new Error('Formato no permitido. Usá JPG, PNG, WEBP o AVIF.')
    }

    const blob = await optimizeImage(file)
    if (blob.size > MAX_BYTES) {
        throw new Error('La imagen supera los 5 MB incluso después de optimizarla.')
    }

    // 1. Pedimos al backend una URL firmada (solo admin)
    let presign
    try {
        const { data } = await axios.post(`${API_URL}/presign`, {
            contentType: blob.type,
            size: blob.size,
            folder,
        })
        presign = data
    } catch (error) {
        throw new Error(error.response?.data?.message || 'No se pudo preparar la subida', { cause: error })
    }

    // 2. Subimos el archivo directo a R2 (sin cookies)
    const response = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': blob.type },
        body: blob,
        credentials: 'omit',
    })
    if (!response.ok) {
        throw new Error(`Error al subir la imagen (${response.status})`)
    }

    return presign.publicUrl
}
