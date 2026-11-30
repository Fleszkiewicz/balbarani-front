import { useState } from 'react'
import { FiTrash, FiUser } from "react-icons/fi";
import { FaMinus, FaPlus } from 'react-icons/fa'
import { useCart } from '../../context/cartContextData.js'
import { Spinner, EmptyState } from '../ui'
import { Link } from 'react-router-dom'
import ConfirmModal from '../Common/ConfirmModal'
import { createPortal } from 'react-dom'
import {
    formatExtrasSummary,
    formatFlavorSummary,
} from '../../utils/artisanIceCream.js'
import { TbShoppingCartSearch, TbShoppingCartExclamation, TbBuildingStore, TbTrash, TbCreditCardPay, TbShoppingCartX, TbX } from 'react-icons/tb'

const ModalCart = () => {
    const [isClearModalOpen, setIsClearModalOpen] = useState(false)
    const {
        cart,
        closeModal,
        isModalOpen,
        total,
        itemsQuantity,
        updateQuantity,
        removeFromCart,
        clearCart,
        loading,
    } = useCart()

    if (!isModalOpen) return null

    return createPortal(
        <>
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-6 bg-black/40 backdrop-blur-xs" onClick={(e) => {
                if (e.target === e.currentTarget) closeModal();
            }}>
                <section className="bg-white w-full max-w-2xl rounded-2xl sm:rounded-[2rem] shadow-xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
                    {/* Header */}
                    <div className="flex justify-between items-center p-3 sm:p-4 border-b border-gray-100">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                <TbShoppingCartSearch className="text-gray-600 text-lg sm:text-xl" />
                            </div>

                            <div className="flex flex-col">
                                <span className="font-bold text-gray-900 text-base sm:text-xl leading-tight">
                                    Detalles de tu carrito
                                </span>
                                <span className="text-[11px] sm:text-xs text-gray-500 leading-tight">
                                    Podés modificar tu pedido antes de finalizar la compra
                                </span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-900 transition-colors shrink-0 cursor-pointer"
                            aria-label="Cerrar carrito"
                        >
                            <TbX size={18} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="overflow-y-auto p-2.5 sm:p-6 flex-1 bg-gray-50/70">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <span className="loading loading-spinner loading-lg text-gray-300"></span>
                                <p className="text-gray-500 mt-4 font-medium">Actualizando carrito...</p>
                            </div>
                        ) : cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <TbShoppingCartExclamation size={40} className="text-gray-600" />
                                </div>
                                <h4 className="text-lg font-bold text-gray-900 mb-1">Tu carrito está vacío</h4>
                                <p className="text-gray-500 -mt-2">Parece que aún no agregaste ningún producto.</p>
                                <Link
                                    to="/"
                                    onClick={closeModal}
                                    className="flex items-center gap-2 mt-10 px-6 py-1.5 rounded-full bg-gray-200/60 text-gray-800 font-normal transition-all hover:bg-gray-200 "
                                >
                                    <TbBuildingStore size={20} className="text-gray-600" />
                                    Ir a la tienda
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2.5 sm:gap-4">
                                {cart.map((item) => {
                                    const flavorSummary = formatFlavorSummary(item.configuration)
                                    const extrasSummary = formatExtrasSummary(item.configuration)
                                    const linePrice = (item.unitTotal ?? item.price) * item.quantity

                                    return (
                                        <div
                                            key={item.cartLineKey}
                                            className="flex flex-row items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 shadow-2xs"
                                        >
                                            <div className="w-16 h-16 sm:w-20 sm:h-20 aspect-square rounded-xl bg-gray-50 overflow-hidden shrink-0">
                                                {item.imageUrl ? (
                                                    <img
                                                        className="w-full h-full object-cover"
                                                        src={item.imageUrl}
                                                        alt={item.name}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">Sin foto</div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                                                <div className="flex justify-between items-start gap-2">
                                                    <div className="min-w-0 pr-1">
                                                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 leading-snug truncate">
                                                            {item.name}
                                                        </h4>
                                                        <p className="text-[11px] sm:text-xs font-normal text-gray-500">
                                                            ${item.unitTotal ?? item.price} c/u
                                                        </p>
                                                        {flavorSummary && (
                                                            <p className="text-[10px] sm:text-xs text-gray-600 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100 mt-1 line-clamp-1">
                                                                <span className="font-medium text-gray-700">Sabores:</span> {flavorSummary}
                                                            </p>
                                                        )}
                                                        {extrasSummary && (
                                                            <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">
                                                                + Extras: {extrasSummary}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFromCart(item.cartLineKey)}
                                                        disabled={loading}
                                                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors shrink-0 cursor-pointer"
                                                        title="Eliminar producto"
                                                    >
                                                        <TbTrash size={14} className="sm:w-4 sm:h-4" />
                                                    </button>
                                                </div>

                                                <div className="flex justify-between items-center mt-2 pt-1 border-t border-gray-50">
                                                    <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => item.quantity > 1 && updateQuantity(item.cartLineKey, item.quantity - 1)}
                                                            disabled={loading || item.quantity <= 1}
                                                            className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 disabled:opacity-30 transition-colors cursor-pointer"
                                                        >
                                                            <FaMinus size={8} />
                                                        </button>
                                                        <span className="w-6 text-center text-xs sm:text-sm font-bold text-gray-900 select-none">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQuantity(item.cartLineKey, item.quantity + 1)}
                                                            disabled={loading || (!item.configuration && item.quantity >= (item.stock || 999))}
                                                            className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 disabled:opacity-30 transition-colors cursor-pointer"
                                                        >
                                                            <FaPlus size={8} />
                                                        </button>
                                                    </div>
                                                    <span className="font-bold text-sm sm:text-base text-gray-900">
                                                        ${linePrice}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {cart.length > 0 && (
                        <div className="p-3 sm:p-4 bg-white border-t border-gray-100 flex flex-col gap-2.5 z-10">
                            <div className="flex justify-between items-center px-1">
                                <span className="text-xs sm:text-sm text-gray-500 font-medium">Total ({itemsQuantity} {itemsQuantity === 1 ? 'artículo' : 'artículos'})</span>
                                <span className="text-xl sm:text-2xl font-black text-gray-900">${total}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsClearModalOpen(true)}
                                    disabled={loading}
                                    className="h-10 px-3 sm:px-5 rounded-xl font-medium text-xs sm:text-sm text-red-700 bg-red-50 hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <TbShoppingCartX size={16} className="text-red-700 shrink-0" />
                                    <span>Vaciar carrito</span>
                                </button>
                                <Link
                                    onClick={closeModal}
                                    to="/checkout"
                                    className="h-10 px-4 rounded-xl bg-neutral hover:bg-black/90 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer flex-1"
                                >
                                    <TbCreditCardPay size={17} className="text-white shrink-0" />
                                    <span>Proceder al pago</span>
                                </Link>
                            </div>
                        </div>
                    )}
                </section>
            </div>
            {/* Modal de confirmación para vaciar carrito */}
            <ConfirmModal
                isOpen={isClearModalOpen}
                title="Vaciar carrito"
                message="¿Estás seguro de que quieres eliminar todos los artículos de tu carrito de compras?"
                confirmText="Vaciar carrito"
                cancelText="Continuar comprando"
                confirmVariant="danger"
                iconType="trash"
                onConfirm={() => {
                    clearCart()
                    setIsClearModalOpen(false)
                }}
                onClose={() => setIsClearModalOpen(false)}
            />
        </>,
        document.body
    )
}

export default ModalCart
