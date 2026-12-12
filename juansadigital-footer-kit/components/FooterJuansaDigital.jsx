import React from 'react';

/**
 * FooterJuansaDigital - Componente React / Next.js
 * 
 * Hipervínculo oficial: https://juansadigital.com/ia-lab/
 * 
 * @param {Object} props
 * @param {'dark' | 'light'} [props.theme='dark'] - Paleta de colores
 * @param {string} [props.companyName='Tu Empresa'] - Nombre del proyecto o empresa cliente
 * @param {number} [props.year=new Date().getFullYear()] - Año para el aviso de copyright
 * @param {string} [props.className=''] - Clases adicionales opcionales
 */
export default function FooterJuansaDigital({
    theme = 'dark',
    companyName = 'Tu Empresa',
    year = new Date().getFullYear(),
    className = ''
}) {
    const isDark = theme === 'dark';

    const containerStyle = {
        width: '100%',
        padding: '1.5rem 1rem',
        fontSize: '0.75rem',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        backgroundColor: isDark ? '#00232c' : '#f7f2df',
        color: isDark ? '#9db3b4' : '#56686b',
        borderTop: isDark ? '1px solid #15424d' : '1px solid #e3dbc2',
        boxSizing: 'border-box'
    };

    const flexWrapperStyle = {
        maxWidth: '1850px',
        width: '100%',
        margin: '0 auto',
        padding: '0 1rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem'
    };

    const linkStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: isDark ? '#ffffff' : '#00232c',
        textDecoration: 'none',
        transition: 'opacity 0.2s ease'
    };

    const svgPath = "M 9 10 L 102 10 L 102 28 L 45 28 L 45 29 L 41 29 L 42 32 L 44 33 L 46 39 L 48 40 L 49 44 L 51 45 L 51 47 L 53 48 L 54 51 L 58 51 L 58 52 L 102 52 L 102 70 L 44 70 L 44 69 L 42 68 L 42 66 L 41 66 L 39 60 L 36 58 L 36 56 L 35 56 L 33 50 L 32 50 L 31 47 L 29 46 L 27 40 L 25 39 L 25 37 L 23 36 L 22 32 L 21 32 L 20 29 L 18 28 L 18 26 L 17 26 L 15 20 L 13 19 L 12 15 L 10 14 Z M 117 10 L 134 10 L 134 47 L 135 47 L 135 51 L 142 51 L 142 52 L 212 52 L 212 53 L 216 53 L 216 54 L 221 55 L 222 57 L 226 58 L 228 61 L 230 61 L 230 62 L 234 65 L 234 67 L 237 69 L 237 71 L 238 71 L 238 73 L 239 73 L 239 75 L 240 75 L 240 77 L 241 77 L 241 81 L 242 81 L 242 85 L 243 85 L 243 94 L 244 94 L 244 135 L 243 135 L 243 143 L 242 143 L 242 149 L 241 149 L 239 158 L 238 158 L 236 164 L 234 165 L 234 167 L 232 168 L 232 170 L 229 172 L 229 174 L 228 174 L 218 185 L 216 185 L 214 188 L 211 188 L 210 190 L 208 190 L 208 191 L 205 192 L 204 194 L 198 196 L 197 198 L 195 198 L 195 199 L 191 200 L 190 202 L 184 204 L 183 206 L 177 208 L 176 210 L 172 211 L 171 213 L 167 214 L 166 216 L 160 218 L 159 220 L 155 221 L 154 223 L 152 223 L 152 224 L 150 224 L 150 225 L 148 224 L 148 212 L 146 211 L 145 213 L 141 214 L 141 215 L 138 216 L 137 218 L 135 218 L 135 219 L 133 219 L 133 220 L 131 220 L 131 221 L 129 221 L 129 222 L 127 222 L 127 223 L 125 223 L 125 224 L 116 226 L 116 227 L 114 227 L 114 228 L 111 229 L 113 232 L 115 232 L 115 233 L 118 234 L 119 236 L 125 238 L 126 240 L 128 240 L 128 241 L 134 243 L 135 245 L 137 245 L 137 246 L 143 248 L 144 250 L 146 250 L 146 251 L 148 251 L 148 252 L 154 250 L 155 248 L 161 246 L 162 244 L 168 242 L 169 240 L 173 239 L 174 237 L 180 235 L 181 233 L 185 232 L 186 230 L 190 229 L 191 227 L 195 226 L 196 224 L 200 223 L 201 221 L 205 220 L 206 218 L 210 217 L 211 215 L 215 214 L 216 212 L 222 210 L 222 209 L 225 208 L 227 205 L 229 205 L 230 203 L 232 203 L 237 197 L 239 197 L 239 196 L 244 192 L 244 190 L 249 186 L 249 184 L 250 184 L 250 183 L 252 182 L 252 180 L 254 179 L 256 173 L 258 172 L 258 169 L 259 169 L 259 167 L 260 167 L 260 165 L 261 165 L 261 162 L 262 162 L 262 159 L 263 159 L 263 156 L 264 156 L 264 153 L 265 153 L 265 147 L 266 147 L 266 86 L 265 86 L 265 76 L 264 76 L 263 70 L 262 70 L 262 68 L 261 68 L 261 66 L 260 66 L 260 64 L 259 64 L 257 58 L 256 58 L 255 55 L 252 53 L 252 51 L 251 51 L 242 41 L 240 41 L 239 39 L 237 39 L 237 38 L 234 37 L 233 35 L 231 35 L 231 34 L 229 34 L 229 33 L 226 33 L 226 32 L 224 32 L 224 31 L 216 30 L 216 29 L 207 29 L 207 28 L 176 28 L 176 38 L 158 38 L 158 10 L 221 11 L 221 12 L 225 12 L 225 13 L 227 13 L 227 14 L 231 14 L 231 15 L 234 15 L 234 16 L 236 16 L 236 17 L 242 19 L 243 21 L 245 21 L 246 23 L 248 23 L 249 25 L 251 25 L 252 27 L 254 27 L 258 32 L 260 32 L 260 33 L 264 36 L 264 38 L 268 41 L 268 43 L 270 44 L 271 48 L 273 49 L 273 51 L 274 51 L 274 53 L 275 53 L 275 55 L 276 55 L 276 57 L 277 57 L 277 59 L 278 59 L 278 62 L 279 62 L 279 64 L 280 64 L 280 67 L 281 67 L 281 70 L 282 70 L 282 74 L 283 74 L 283 80 L 284 80 L 284 148 L 283 148 L 283 155 L 282 155 L 282 160 L 281 160 L 281 164 L 280 164 L 279 170 L 278 170 L 278 172 L 277 172 L 277 175 L 276 175 L 276 177 L 275 177 L 275 179 L 274 179 L 274 181 L 273 181 L 271 187 L 269 188 L 268 192 L 266 193 L 266 195 L 265 195 L 265 196 L 262 198 L 262 200 L 261 200 L 247 215 L 245 215 L 243 218 L 241 218 L 240 220 L 238 220 L 237 222 L 233 223 L 233 224 L 230 225 L 229 227 L 225 228 L 224 230 L 222 230 L 222 231 L 220 231 L 219 233 L 213 235 L 212 237 L 208 238 L 208 239 L 205 240 L 204 242 L 202 242 L 202 243 L 196 245 L 195 247 L 193 247 L 193 248 L 191 248 L 190 250 L 188 250 L 188 251 L 182 253 L 181 255 L 177 256 L 176 258 L 170 260 L 169 262 L 163 264 L 162 266 L 158 267 L 157 269 L 155 269 L 155 270 L 153 270 L 153 271 L 151 271 L 151 272 L 146 272 L 146 271 L 142 270 L 141 268 L 139 268 L 139 267 L 135 266 L 134 264 L 132 264 L 132 263 L 126 261 L 125 259 L 121 258 L 120 256 L 118 256 L 118 255 L 114 254 L 113 252 L 107 250 L 106 248 L 100 246 L 99 244 L 97 244 L 97 243 L 95 243 L 94 241 L 88 239 L 87 237 L 85 237 L 84 235 L 78 233 L 77 231 L 75 231 L 75 230 L 69 228 L 68 226 L 66 226 L 66 225 L 60 223 L 59 221 L 55 220 L 54 218 L 52 218 L 52 217 L 50 217 L 48 214 L 46 214 L 44 211 L 42 211 L 42 210 L 32 201 L 32 199 L 28 196 L 28 194 L 26 193 L 25 189 L 23 188 L 23 186 L 22 186 L 22 184 L 21 184 L 21 181 L 20 181 L 20 179 L 19 179 L 19 176 L 18 176 L 18 173 L 17 173 L 17 170 L 16 170 L 16 166 L 15 166 L 15 161 L 14 161 L 14 149 L 13 149 L 13 75 L 12 75 L 12 52 L 17 52 L 17 53 L 20 55 L 20 57 L 21 57 L 22 60 L 24 61 L 25 65 L 27 66 L 27 68 L 28 68 L 28 70 L 29 70 L 29 74 L 30 74 L 31 156 L 32 156 L 32 162 L 33 162 L 33 164 L 34 164 L 34 169 L 35 169 L 35 171 L 36 171 L 36 173 L 37 173 L 39 179 L 41 180 L 41 182 L 42 182 L 43 185 L 45 186 L 45 188 L 46 188 L 54 197 L 56 197 L 58 200 L 60 200 L 60 201 L 63 202 L 64 204 L 66 204 L 66 205 L 68 205 L 68 206 L 70 206 L 70 207 L 76 208 L 76 209 L 78 209 L 78 210 L 82 210 L 82 211 L 107 211 L 107 210 L 115 209 L 115 208 L 117 208 L 117 207 L 119 207 L 119 206 L 121 206 L 121 205 L 127 203 L 127 202 L 130 201 L 132 198 L 134 198 L 134 197 L 144 188 L 144 186 L 146 185 L 148 179 L 150 178 L 150 176 L 151 176 L 151 174 L 152 174 L 152 171 L 153 171 L 154 166 L 155 166 L 155 164 L 156 164 L 156 158 L 157 158 L 158 84 L 159 84 L 159 83 L 175 83 L 175 84 L 176 84 L 176 137 L 175 137 L 175 159 L 174 159 L 173 171 L 172 171 L 172 174 L 171 174 L 171 176 L 170 176 L 169 182 L 168 182 L 168 184 L 167 184 L 167 186 L 166 186 L 166 188 L 165 188 L 165 190 L 164 190 L 164 192 L 163 192 L 163 195 L 166 195 L 168 192 L 170 192 L 170 191 L 176 189 L 177 187 L 179 187 L 179 186 L 181 186 L 182 184 L 188 182 L 188 181 L 191 180 L 192 178 L 194 178 L 194 177 L 200 175 L 201 173 L 203 173 L 206 169 L 208 169 L 208 168 L 217 160 L 217 158 L 218 158 L 218 156 L 220 155 L 221 150 L 222 150 L 222 148 L 223 148 L 223 145 L 224 145 L 224 142 L 225 142 L 225 133 L 226 133 L 226 93 L 225 93 L 224 83 L 223 83 L 223 81 L 220 79 L 220 77 L 217 76 L 215 73 L 213 73 L 213 72 L 211 72 L 211 71 L 205 71 L 205 70 L 152 70 L 152 71 L 135 71 L 135 82 L 134 82 L 134 147 L 133 147 L 133 161 L 132 161 L 132 163 L 131 163 L 129 169 L 128 169 L 127 172 L 125 173 L 125 175 L 124 175 L 123 177 L 121 177 L 121 178 L 120 178 L 118 181 L 116 181 L 115 183 L 113 183 L 113 184 L 111 184 L 111 185 L 109 185 L 109 186 L 107 186 L 107 187 L 105 187 L 105 188 L 85 188 L 85 187 L 81 187 L 81 186 L 76 185 L 75 183 L 71 182 L 71 181 L 62 173 L 62 171 L 60 170 L 60 168 L 59 168 L 59 166 L 58 166 L 58 164 L 57 164 L 57 162 L 56 162 L 55 153 L 54 153 L 54 124 L 72 124 L 72 151 L 73 151 L 73 156 L 74 156 L 75 160 L 78 162 L 78 164 L 81 165 L 82 167 L 84 167 L 84 168 L 86 168 L 86 169 L 89 169 L 89 170 L 101 170 L 101 169 L 105 168 L 106 166 L 108 166 L 108 165 L 111 163 L 111 161 L 114 159 L 114 157 L 115 157 L 115 152 L 116 152 L 116 121 L 117 121 Z";

    return (
        <footer style={containerStyle} className={className}>
            <div style={flexWrapperStyle}>
                <div>
                    {companyName} &middot; copyright &copy; {year} Todos los derechos reservados
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Desarrollado por</span>
                    <a
                        href="https://juansadigital.com/ia-lab/"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={linkStyle}
                        title="Desarrollado por Juansa Digital · IA Lab"
                    >
                        <svg
                            style={{ height: '1rem', width: 'auto', fill: 'currentColor', flexShrink: 0 }}
                            viewBox="0 0 293 281"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <path fillRule="evenodd" d={svgPath} />
                        </svg>
                        <strong style={{ fontWeight: 700, letterSpacing: '-0.025em' }}>
                            Juansa Digital
                        </strong>
                        <span style={{ color: isDark ? '#9db3b4' : '#56686b' }}>
                            by Dijumedia
                        </span>
                    </a>
                </div>
            </div>
        </footer>
    );
}

