import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { confirmOrderPaymentService } from '../services/orderServices'
import { useCart } from '../context/cartContextData'
import {
    TbCheck,
    TbClock,
    TbAlertTriangle,
    TbShoppingBagCheck,
    TbBuildingStore,
    TbArrowBackUp
} from 'react-icons/tb'

const CheckoutStatusPage = ({ statusType }) => {
    const [searchParams] = useSearchParams()
    const { clearCart } = useCart()

    const [loading, setLoading] = useState(true)
    const [result, setResult] = useState(null)

    // Mercado Pago envía estos parámetros en la URL de retorno:
    const paymentId = searchParams.get('payment_id') || searchParams.get('collection_id')
    const orderId = searchParams.get('external_reference')
    const statusParam = searchParams.get('status') || searchParams.get('collection_status') || statusType

    useEffect(() => {
        const verifyPayment = async () => {
            // Si el pago fue aprobado, limpiamos el carrito local
            if (statusParam === 'approved' || statusType === 'success') {
                if (clearCart) clearCart()
            }

            // Si tenemos el ID de la orden, notificamos al backend para actualizar la base de datos
            if (orderId) {
                try {
                    const data = await confirmOrderPaymentService({
                        orderId,
                        paymentId,
                        status: statusParam
                    })
                    setResult(data)
                } catch (error) {
                    console.error('Error al confirmar estado en el servidor:', error)
                } finally {
                    setLoading(false)
                }
            } else {
                setLoading(false)
            }
        }

        verifyPayment()
    }, [orderId, paymentId, statusParam, statusType])

    const isSuccess = statusType === 'success' || statusParam === 'approved'
    const isPending = statusType === 'pending' || statusParam === 'pending' || statusParam === 'in_process'

    const orderCode = orderId ? orderId.slice(-6).toUpperCase() : ''

    if (loading) {
        return (
            <main className="max-w-md mx-auto px-4 py-20 text-center">
                <div className="bg-white p-8 rounded-3xl border border-gray-200/90 shadow-sm flex flex-col items-center">
                    <span className="loading loading-spinner loading-lg text-neutral"></span>
                    <h2 className="text-lg font-bold text-gray-900 mt-4">Verificando tu pago...</h2>
                    <p className="text-xs text-gray-500 mt-1">Conectando con Mercado Pago para confirmar tu orden.</p>
                </div>
            </main>
        )
    }

    return (
        <main className="max-w-lg mx-auto px-4 py-12 sm:py-16 text-center animate-in fade-in duration-300">
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-gray-200/90 shadow-sm flex flex-col items-center">

                {/* 1. ESTADO: PAGO APROBADO */}
                {isSuccess && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                            <TbCheck size={36} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">¡Pago Aprobado!</h1>
                        <p className="text-gray-500 text-xs sm:text-sm mb-6 max-w-sm">
                            Tu pago fue procesado con éxito por Mercado Pago. Tu pedido ya ingresó a la heladería y está listo para ser preparado.
                        </p>
                    </>
                )}

                {/* 2. ESTADO: PAGO PENDIENTE */}
                {isPending && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                            <TbClock size={36} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">Pago en Acreditación</h1>
                        <p className="text-gray-500 text-xs sm:text-sm mb-6 max-w-sm">
                            Mercado Pago está procesando tu pago. Tan pronto se acredite, la heladería comenzará a preparar tu pedido.
                        </p>
                    </>
                )}

                {/* 3. ESTADO: PAGO RECHAZADO / CANCELADO */}
                {!isSuccess && !isPending && (
                    <>
                        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
                            <TbAlertTriangle size={36} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">No pudimos procesar tu pago</h1>
                        <p className="text-gray-500 text-xs sm:text-sm mb-6 max-w-sm">
                            El pago fue rechazado o cancelado. Puedes volver a intentarlo con otra tarjeta o elegir abonar en efectivo.
                        </p>
                    </>
                )}

                {/* TARJETA CON DETALLES DE TRANSACCIÓN */}
                {(orderId || paymentId) && (
                    <div className="w-full bg-gray-50 rounded-2xl p-4 text-left mb-6 text-xs flex flex-col gap-2 border border-gray-200/70">
                        {orderCode && (
                            <div className="flex justify-between items-center pb-2 border-b border-gray-200/60">
                                <span className="text-gray-500 font-medium">N° de Comanda:</span>
                                <span className="font-mono font-bold text-gray-900 bg-white px-2.5 py-0.5 rounded-lg border border-gray-200">
                                    #{orderCode}
                                </span>
                            </div>
                        )}
                        {paymentId && (
                            <div className="flex justify-between items-center text-gray-500">
                                <span>ID Transacción MP:</span>
                                <span className="font-mono font-medium text-gray-800">{paymentId}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-gray-500">
                            <span>Medio de pago:</span>
                            <span className="font-semibold text-gray-800">Mercado Pago</span>
                        </div>
                    </div>
                )}

                {/* BOTONES DE NAVEGACIÓN */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                    {isSuccess || isPending ? (
                        <>
                            <Link
                                to="/mis-compras"
                                className="flex-1 rounded-xl bg-neutral hover:bg-black/90 px-4 py-2.5 text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors shadow-xs"
                            >
                                <TbShoppingBagCheck size={18} />
                                <span>Ver estado de mi pedido</span>
                            </Link>
                            <Link
                                to="/"
                                className="rounded-xl bg-gray-200 hover:bg-gray-300 px-4 py-2.5 text-sm font-medium text-gray-800 flex items-center justify-center gap-2 transition-colors"
                            >
                                <TbBuildingStore size={18} />
                                <span>Ir a la tienda</span>
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/checkout"
                                className="flex-1 rounded-xl bg-neutral hover:bg-black/90 px-4 py-2.5 text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors shadow-xs"
                            >
                                <TbArrowBackUp size={18} />
                                <span>Reintentar compra</span>
                            </Link>
                            <Link
                                to="/"
                                className="rounded-xl bg-gray-200 hover:bg-gray-300 px-4 py-2.5 text-sm font-medium text-gray-800 flex items-center justify-center gap-2 transition-colors"
                            >
                                <TbBuildingStore size={18} />
                                <span>Ir al inicio</span>
                            </Link>
                        </>
                    )}
                </div>

            </div>
        </main>
    )
}

export default CheckoutStatusPage
