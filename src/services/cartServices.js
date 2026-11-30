import axios from 'axios'

// El backend toma el usuario de la cookie de sesión (no se envía userId).

const API_URL = import.meta.env.VITE_BACKEND_URL + '/cart'

axios.defaults.withCredentials = true

export const addToCartService = async (
    productId,
    quantity = 1,
    configuration = null,
) => {
    try {
        const response = await axios.post(`${API_URL}/add`, {
            productId,
            quantity,
            configuration,
        })
        return response.data
    } catch (error) {
        throw new Error('Error al agregar el producto al carrito', {
            cause: error,
        })
    }
}

export const getCartService = async () => {
    try {
        const response = await axios.get(`${API_URL}`)
        return response.data
    } catch (error) {
        throw new Error('Error al obtener el carrito del usuario', {
            cause: error,
        })
    }
}

export const updateCartService = async (
    productId,
    quantity,
    configuration = null,
) => {
    try {
        const response = await axios.put(`${API_URL}/update`, {
            productId,
            quantity,
            configuration,
        })
        return response.data
    } catch (error) {
        throw new Error('Error al actualizar el carrito', {
            cause: error,
        })
    }
}

export const deleteCartService = async (
    productId,
    configuration = null,
) => {
    try {
        const response = await axios.delete(`${API_URL}/delete`, {
            data: { productId, configuration },
        })
        return response.data
    } catch (error) {
        throw new Error('Error al eliminar el producto del carrito', {
            cause: error,
        })
    }
}

export const clearCartService = async () => {
    try {
        const response = await axios.delete(`${API_URL}/clear`)
        return response.data
    } catch (error) {
        throw new Error('Error al limpiar el carrito', {
            cause: error,
        })
    }
}

export const getCartTotalService = async () => {
    try {
        const response = await axios.get(`${API_URL}/total`)
        return response.data
    } catch (error) {
        throw new Error('Error al obtener el precio total del carrito', {
            cause: error,
        })
    }
}
