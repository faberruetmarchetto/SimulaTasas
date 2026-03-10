# SimulaTasas

**Compara diferentes tasas TNA y simula tus inversiones en Argentina**

SimulaTasas es una herramienta simple y visual para comparar tasas nominales anuales (TNA) de plazos fijos y calcular rendimientos o montos requeridos.

## Características

- **Comparación múltiple**: Agrega todas las tasas TNA que quieras comparar
- **Dos modos de cálculo**:
  - **Inversión → Final**: Calcula cuánto ganarás con un monto inicial
  - **Objetivo → Inicial**: Calcula cuánto necesitas invertir para alcanzar un monto objetivo
- **Diseño Aurora**: Interfaz visual con gradientes iridiscentes, efectos de glassmorphism y animaciones fluidas
- **100% local**: No requiere servidor, funciona en el navegador

## Uso

1. Abre la app en tu navegador
2. Selecciona el tipo de cálculo
3. Ingresa el monto inicial (o el monto objetivo según el modo)
4. Define el plazo
5. Agrega las tasas TNA que quieres comparar
6. Haz clic en "Calcular"

## ¿Qué es TNA?

**Tasa Nominal Anual (TNA)** es la tasa de interés anual utilizada en Argentina para productos financieros como plazos fijos, préstamos y otras inversiones. Se calcula sobre el capital inicial sin considerar la capitalización de intereses.

### Fórmula (Interés Simple)

```
Interés = Capital × (TNA / 100 / 365 ) × dias
Monto Final = Capital + Interés
```

## Tech Stack

- HTML5
- CSS3 (Glassmorphism, Aurora UI)
- Vanilla JavaScript
- Google Fonts (Outfit)
