import { useMemo, useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../context/userContextData.ts'
import { toast } from 'react-hot-toast'
import { useCart } from '../../context/cartContextData.js'
import {
    buildConfigurationPayload,
    buildFlavorQuantities,
    getMaxFlavorPortions,
    getTotalSelectedPortions,
    isFlavorConfigurationValid,
} from '../../utils/artisanIceCream.js'
import { getFlavorsService } from '../../services/flavorServices.js'
import QuantityStepper from './QuantityStepper.jsx'
import { TbIceCream } from 'react-icons/tb'

// Categorías oficiales de sabores
const FLAVOR_CATEGORIES = ['Cremas', 'Frutales', 'Chocolates', 'Dulce de leches']

const ArtisanIceCreamConfigModal = ({ product, categorySlug, onClose }) => {
    const { addToCart, loading } = useCart()
    const { userInfo } = useUser()
    const navigate = useNavigate()
    const { _id, name, price, imageUrl, description, stock } = product

    const maxPortions = getMaxFlavorPortions(name)

    const [globalFlavors, setGlobalFlavors] = useState([])
    const [flavorQuantities, setFlavorQuantities] = useState({})
    const [loadingFlavors, setLoadingFlavors] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('Todos')

    useEffect(() => {
        const fetchFlavors = async () => {
            try {
                const data = await getFlavorsService()
                setGlobalFlavors(data)
                setFlavorQuantities(buildFlavorQuantities(data))
            } catch (error) {
                toast.error('Error al cargar sabores')
            } finally {
                setLoadingFlavors(false)
            }
        }
        fetchFlavors()
    }, [])

    const totalPortions = getTotalSelectedPortions(flavorQuantities)
    const isConfigurationValid = isFlavorConfigurationValid(
        name,
        flavorQuantities,
    )

    const configuration = useMemo(
        () => buildConfigurationPayload(flavorQuantities),
        [flavorQuantities],
    )

    const handleFlavorChange = (flavorName, delta) => {
        setFlavorQuantities((prev) => {
            const current = prev[flavorName] || 0
            const nextValue = current + delta
            if (nextValue < 0) return prev
            if (delta > 0 && totalPortions >= maxPortions) return prev
            return { ...prev, [flavorName]: nextValue }
        })
    }

    const handleAddToCart = async () => {
        if (!userInfo?.id) {
            toast.error('Para añadir productos a tu carrito, debes iniciar sesión')
            navigate('/login')
            onClose()
            return
        }
        if (!isConfigurationValid) {
            toast.error(
                `Debés completar ${maxPortions} porciones de sabor para este producto`,
            )
            return
        }

        await addToCart({
            _id,
            name,
            price,
            imageUrl,
            description,
            stock,
            inventoryType: 'flavor',
            configuration,
            unitTotal: price,
            categorySlug,
        })

        onClose()
    }

    // Calcular porciones seleccionadas por categoría
    const selectedPortionsByCategory = useMemo(() => {
        const counts = {}
        FLAVOR_CATEGORIES.forEach(cat => {
            counts[cat] = 0
        })
        globalFlavors.forEach(flavor => {
            const cat = flavor.category || 'Cremas'
            const qty = flavorQuantities[flavor.name] || 0
            if (qty > 0) {
                counts[cat] = (counts[cat] || 0) + qty
            }
        })
        return counts
    }, [globalFlavors, flavorQuantities])

    // Filtrar o agrupar sabores según categoría activa
    const categoriesToRender = useMemo(() => {
        if (selectedCategory === 'Todos') {
            return FLAVOR_CATEGORIES
        }
        return [selectedCategory]
    }, [selectedCategory])

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            {/* Click afuera para cerrar */}
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 max-w-lg w-full border border-gray-100 shadow-xl z-10 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh] sm:max-h-[90vh]">

                {/* Cabecera idéntica a los demás modales */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 shrink-0">
                            <TbIceCream size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 leading-tight">
                                {name}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Elegí hasta {maxPortions} sabores ({totalPortions}/{maxPortions} seleccionados)
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-900 transition-colors cursor-pointer text-sm"
                        aria-label="Cerrar"
                    >
                        ✕
                    </button>
                </div>

                {/* Barra de progreso de porciones */}
                <div className="mb-3">
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span className={totalPortions === maxPortions ? "text-emerald-600" : "text-gray-600"}>
                            {totalPortions === maxPortions ? "¡Listo! Porciones completas" : "Porciones seleccionadas"}
                        </span>
                        <span className={totalPortions === maxPortions ? "text-emerald-600 font-bold" : "text-gray-900"}>
                            {totalPortions} / {maxPortions}
                        </span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-300 ${totalPortions === maxPortions ? 'bg-emerald-500' : 'bg-neutral'}`}
                            style={{ width: `${Math.min(100, (totalPortions / maxPortions) * 100)}%` }}
                        />
                    </div>
                </div>



                {/* Lista de Sabores scrolleable */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                    {/* Filtro de categorías (Píldoras tipo AdminOrders/AdminInventory) */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-3 scrollbar-none border-b border-gray-100">
                        <button
                            type="button"
                            onClick={() => setSelectedCategory('Todos')}
                            className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${selectedCategory === 'Todos'
                                ? 'bg-neutral text-white shadow-xs'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                                }`}
                        >
                            Todos
                        </button>
                        {FLAVOR_CATEGORIES.map((cat) => {
                            const selectedCount = selectedPortionsByCategory[cat] || 0
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${selectedCategory === cat
                                        ? 'bg-neutral text-white shadow-xs'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                                        }`}
                                >
                                    <span>{cat}</span>
                                    {selectedCount > 0 && (
                                        <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${selectedCategory === cat
                                            ? 'bg-white/20 text-white'
                                            : 'bg-gray-200 text-gray-800'
                                            }`}>
                                            {selectedCount}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                    {loadingFlavors ? (
                        <div className="flex flex-col items-center justify-center py-10">
                            <span className="loading loading-spinner loading-md text-neutral"></span>
                            <p className="text-gray-500 mt-3 text-xs font-medium">Cargando sabores...</p>
                        </div>
                    ) : globalFlavors.length === 0 ? (
                        <p className="text-center text-gray-400 py-8 text-xs">
                            No hay sabores disponibles en este momento.
                        </p>
                    ) : (
                        categoriesToRender.map((category) => {
                            const catFlavors = globalFlavors.filter(
                                (f) => (f.category || 'Cremas') === category
                            )

                            if (catFlavors.length === 0) return null

                            return (
                                <div key={category} className="space-y-2">
                                    {selectedCategory === 'Todos' && (
                                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 pt-1">
                                            {category}
                                        </h4>
                                    )}

                                    <ul className="space-y-2">
                                        {catFlavors.map((flavor) => {
                                            const qty = flavorQuantities[flavor.name] || 0
                                            const unavailable = !flavor.available

                                            return (
                                                <li
                                                    key={flavor._id || flavor.name}
                                                    className={`flex items-center justify-between gap-3 p-1 rounded-2xl border transition-colors ${qty > 0
                                                        ? 'bg-neutral/5 border-neutral/20'
                                                        : 'bg-white border-gray-100 hover:bg-gray-50'
                                                        } ${unavailable ? 'opacity-50 grayscale pointer-events-none' : ''}`}
                                                >
                                                    <div className="min-w-0 flex items-center gap-2">
                                                        <span className={`text-xs sm:text-sm font-medium ml-3 ${qty > 0 ? 'text-gray-900 font-semibold' : 'text-gray-800'
                                                            }`}>
                                                            {flavor.name}
                                                        </span>
                                                        {unavailable && (
                                                            <span className="block text-[10px] text-gray-800 ">
                                                                ( No disponible )
                                                            </span>
                                                        )}
                                                    </div>

                                                    <QuantityStepper
                                                        value={qty}
                                                        unavailable={unavailable}
                                                        disabledDecrease={qty <= 0}
                                                        disabledIncrease={
                                                            unavailable ||
                                                            totalPortions >= maxPortions
                                                        }
                                                        onDecrease={() =>
                                                            handleFlavorChange(flavor.name, -1)
                                                        }
                                                        onIncrease={() =>
                                                            handleFlavorChange(flavor.name, 1)
                                                        }
                                                    />
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Footer con Precio y Botones de Acción (2 Columnas) */}
                <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 mt-3">
                    <div className="flex items-center justify-between px-1">
                        <span className="text-xs text-gray-500 font-medium">Precio final:</span>
                        <span className="text-xl font-bold text-gray-900">${price}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 -mb-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl bg-gray-200 hover:bg-gray-300 px-4 py-2 text-sm font-medium text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={loading || !isConfigurationValid}
                            className="rounded-xl bg-neutral hover:bg-black/90 px-4 py-2 text-sm font-medium text-white flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? 'Agregando...' : 'Agregar al carrito'}
                        </button>
                    </div>
                </div>

            </div>
        </div>,
        document.body
    )
}

export default ArtisanIceCreamConfigModal
