import { useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import { TbPhotoUp, TbTrash, TbRefresh } from 'react-icons/tb'
import { uploadImageService } from '../../services/uploadServices'

/**
 * Campo de imagen para los formularios del admin.
 * Sube el archivo a R2 y devuelve la URL pública con onChange(url).
 * onUploadingChange(bool) permite bloquear el "Guardar" mientras se sube.
 */
const ImageUploadField = ({
    label = 'Imagen',
    value,
    onChange,
    folder = 'products',
    required = false,
    onUploadingChange,
}) => {
    const inputRef = useRef(null)
    const [uploading, setUploading] = useState(false)

    const setBusy = (busy) => {
        setUploading(busy)
        onUploadingChange?.(busy)
    }

    const handleFile = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = '' // permite volver a elegir el mismo archivo
        if (!file) return

        try {
            setBusy(true)
            const url = await uploadImageService(file, folder)
            onChange(url)
            toast.success('Imagen subida')
        } catch (error) {
            toast.error(error.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
                {label} {!required && <span className="font-normal text-gray-400">(opcional)</span>}
            </label>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFile}
                className="hidden"
            />

            {value ? (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 border border-gray-200">
                    <img
                        src={value}
                        alt="Vista previa"
                        className="w-16 h-16 rounded-lg object-cover bg-white border border-gray-200"
                    />
                    <div className="flex flex-1 gap-2 justify-end">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={uploading}
                            className="flex items-center gap-1 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 cursor-pointer disabled:opacity-50"
                        >
                            {uploading ? <span className="loading loading-spinner loading-xs" /> : <TbRefresh size={14} />}
                            Cambiar
                        </button>
                        {!required && (
                            <button
                                type="button"
                                onClick={() => onChange('')}
                                disabled={uploading}
                                className="flex items-center gap-1 rounded-lg bg-white border border-gray-200 hover:bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 cursor-pointer disabled:opacity-50"
                            >
                                <TbTrash size={14} />
                                Quitar
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={uploading}
                    className="w-full flex flex-col items-center justify-center gap-1 py-5 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-500 text-xs cursor-pointer disabled:opacity-50 transition-colors"
                >
                    {uploading ? (
                        <>
                            <span className="loading loading-spinner loading-sm" />
                            Subiendo...
                        </>
                    ) : (
                        <>
                            <TbPhotoUp size={22} />
                            Elegir imagen (JPG, PNG, WEBP · máx 5 MB)
                        </>
                    )}
                </button>
            )}
        </div>
    )
}

export default ImageUploadField
