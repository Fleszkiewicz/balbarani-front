import { GoogleLogin } from '@react-oauth/google'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { googleLoginService } from '../../services/authServices'
import { useUser } from '../../context/userContextData'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

/**
 * Botón oficial de Google. Sirve tanto para iniciar sesión como para registrarse:
 * si la cuenta no existe, el backend la crea.
 */
const GoogleLoginButton = ({ text = 'continue_with' }) => {
    const navigate = useNavigate()
    const { setUserInfo } = useUser()

    // Si no está configurado el Client ID, no mostramos nada
    if (!GOOGLE_CLIENT_ID) return null

    const handleSuccess = async ({ credential }) => {
        if (!credential) {
            toast.error('Google no devolvió credenciales')
            return
        }
        const result = await googleLoginService(credential)
        if (!result.success) {
            toast.error(result.message)
            return
        }
        setUserInfo(result.data)
        toast.success(`¡Hola, ${result.data.username}!`)
        navigate(result.data.isAdmin ? '/admin/dashboard' : '/', { replace: true })
    }

    return (
        <div className="flex justify-center">
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => toast.error('No se pudo iniciar sesión con Google')}
                text={text}
                shape="pill"
                locale="es"
                width="320"
            />
        </div>
    )
}

export const GoogleDivider = () =>
    GOOGLE_CLIENT_ID ? (
        <div className="relative my-1 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-base-content/10"></div>
            </div>
            <span className="relative bg-base-100/90 px-3 text-xs text-base-content/50">o</span>
        </div>
    ) : null

export default GoogleLoginButton
